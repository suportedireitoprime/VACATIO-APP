import { S3Client, PutObjectCommand, HeadObjectCommand } from '@aws-sdk/client-s3';
import { createClient } from '@supabase/supabase-js';
import sharp from 'sharp';
import puppeteer from 'puppeteer';
import fs from 'fs';
import path from 'path';

const envText = fs.readFileSync('.env', 'utf8');
const getEnv = (k) => {
  const m = envText.match(new RegExp(`^${k}="?([^"\\r\\n]+)"?`, 'm'));
  return m ? m[1].trim() : process.env[k];
};

const r2 = new S3Client({
  region: 'auto',
  endpoint: getEnv('R2_ENDPOINT') || getEnv('VITE_R2_ENDPOINT'),
  credentials: {
    accessKeyId: getEnv('R2_ACCESS_KEY_ID') || getEnv('VITE_R2_ACCESS_KEY_ID'),
    secretAccessKey: getEnv('R2_SECRET_ACCESS_KEY') || getEnv('VITE_R2_SECRET_ACCESS_KEY'),
  },
});
const bucket = getEnv('VITE_R2_BUCKET_NAME') || 'vacatio-midias';
const r2PublicUrl = (getEnv('VITE_R2_PUBLIC_URL') || 'https://pub-0c1a0e4ebbdd44dfa883dd36c269f19f.r2.dev').replace(/\/+$/, '');

const sbUrl = getEnv('VITE_SUPABASE_URL');
const sbKey = getEnv('SUPABASE_SERVICE_ROLE_KEY') || getEnv('VITE_SUPABASE_PUBLISHABLE_KEY') || getEnv('VITE_SUPABASE_ANON_KEY');
const sb = createClient(sbUrl, sbKey);

const ROOT_FOLDER_ID = '1jPBXSzuYiW6Vs-nRmxX8FAd4k8K5ft3j';
const COVERS_DIR = path.resolve('public/images/biblioteca/estudos');
fs.mkdirSync(COVERS_DIR, { recursive: true });

function slugify(str) {
  return String(str || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

function titleCaseArea(str) {
  return String(str || '')
    .toLowerCase()
    .replace(/(?:^|\s)\S/g, (a) => a.toUpperCase())
    .replace(/\b(De|Da|Do|Dos|Das|E|Em)\b/g, (w) => w.toLowerCase())
    .replace(/^(.)/, (c) => c.toUpperCase());
}

async function listDriveFolder(folderId) {
  const res = await fetch(`https://drive.google.com/embeddedfolderview?id=${folderId}#list`);
  const html = await res.text();
  const re = /id="entry-([^"]+)"[^>]*>[\s\S]*?class="flip-entry-title">([^<]+)<\/div>/g;
  const items = [];
  let m;
  while ((m = re.exec(html)) !== null) {
    items.push({ id: m[1], name: m[2].trim() });
  }
  return items;
}

async function downloadDriveFile(fileId) {
  const url = `https://drive.usercontent.google.com/download?id=${fileId}&export=download&confirm=t`;
  const res = await fetch(url);
  if (!res.ok) throw new Error(`HTTP ${res.status} for ${fileId}`);
  const ab = await res.arrayBuffer();
  return Buffer.from(ab);
}

async function headR2(key) {
  try {
    const res = await r2.send(new HeadObjectCommand({ Bucket: bucket, Key: key }));
    return (res.ContentLength || 0) > 1024;
  } catch {
    return false;
  }
}

async function putR2(key, body, contentType) {
  await r2.send(
    new PutObjectCommand({
      Bucket: bucket,
      Key: key,
      Body: body,
      ContentType: contentType,
      CacheControl: 'public, max-age=31536000, immutable',
    })
  );
}

console.log('1) Listando 44 pastas no Drive...');
const areas = await listDriveFolder(ROOT_FOLDER_ID);
console.log(`Encontradas ${areas.length} áreas.`);

const allBooks = [];
for (const area of areas) {
  const files = await listDriveFolder(area.id);
  const pdfs = files.filter((f) => /\.pdf$/i.test(f.name));
  pdfs.forEach((pdf, idx) => {
    const cleanTitle = pdf.name.replace(/\.pdf$/i, '').trim();
    allBooks.push({
      areaRaw: area.name,
      areaLabel: titleCaseArea(area.name),
      areaSlug: slugify(area.name),
      title: cleanTitle,
      bookSlug: slugify(cleanTitle),
      driveId: pdf.id,
      ordem: idx + 1,
    });
  });
}
console.log(`Total de PDFs encontrados nas 44 pastas: ${allBooks.length}`);

// Inicia Puppeteer com pdf.js para renderizar a página 1 de cada PDF em WebP otimizado
const browser = await puppeteer.launch({
  executablePath: 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
  headless: 'new',
  protocolTimeout: 120000,
  args: ['--no-sandbox'],
});
const page = await browser.newPage();
await page.setContent(`
  <!DOCTYPE html>
  <html>
  <head>
    <script src="https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js"></script>
  </head>
  <body style="margin:0;background:#fff;">
    <canvas id="c"></canvas>
    <script>
      pdfjsLib.GlobalWorkerOptions.workerSrc = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';
      window.renderPdfCover = async (base64) => {
        const raw = atob(base64);
        const bytes = new Uint8Array(raw.length);
        for (let i = 0; i < raw.length; i++) bytes[i] = raw.charCodeAt(i);
        const pdf = await pdfjsLib.getDocument({ data: bytes }).promise;
        const p = await pdf.getPage(1);
        const vp = p.getViewport({ scale: 1.0 });
        const targetW = 420;
        const scale = targetW / vp.width;
        const svp = p.getViewport({ scale });
        const canvas = document.getElementById('c');
        canvas.width = Math.round(svp.width);
        canvas.height = Math.round(svp.height);
        const ctx = canvas.getContext('2d');
        await p.render({ canvasContext: ctx, viewport: svp }).promise;
        return canvas.toDataURL('image/png');
      };
    </script>
  </body>
  </html>
`, { waitUntil: 'networkidle0' });

const rowsToInsert = [];
let okCount = 0;
let failCount = 0;

for (let i = 0; i < allBooks.length; i++) {
  const b = allBooks[i];
  const r2Key = `biblioteca/estudos/${b.areaSlug}/${b.bookSlug}.pdf`;
  const coverFile = `${b.areaSlug}__${b.bookSlug}.webp`;
  const coverPath = path.join(COVERS_DIR, coverFile);
  const coverPublicPath = `/images/biblioteca/estudos/${coverFile}`;
  const r2Url = `${r2PublicUrl}/${r2Key}`;

  try {
    const existsR2 = await headR2(r2Key);
    const existsCover = fs.existsSync(coverPath) && fs.statSync(coverPath).size > 500;

    if (!existsR2 || !existsCover) {
      const pdfBuf = await downloadDriveFile(b.driveId);
      if (!existsR2) {
        await putR2(r2Key, pdfBuf, 'application/pdf');
      }
      if (!existsCover) {
        const dataUrl = await page.evaluate((b64) => window.renderPdfCover(b64), pdfBuf.toString('base64'));
        const pngBuf = Buffer.from(dataUrl.split(',')[1], 'base64');
        await sharp(pngBuf).resize({ width: 400, withoutEnlargement: true }).webp({ quality: 80 }).toFile(coverPath);
      }
    }

    rowsToInsert.push({
      id: i + 1,
      area: b.areaLabel,
      tema: b.title,
      download: r2Url,
      capa_livro: coverPublicPath,
      ordem: b.ordem,
      sobre: `Material de estudo completo de ${b.areaLabel}: ${b.title}.`,
    });
    okCount++;
    if ((i + 1) % 10 === 0 || i === allBooks.length - 1) {
      console.log(`Progresso: ${i + 1}/${allBooks.length} (OK: ${okCount}, Falhas: ${failCount})`);
    }
  } catch (err) {
    failCount++;
    console.error(`Falha [${b.areaLabel} / ${b.title}]:`, err.message);
  }
}

await browser.close();

if (rowsToInsert.length > 0) {
  console.log('Limpando registros antigos de public.biblioteca_estudos...');
  const { error: delErr } = await sb.from('biblioteca_estudos').delete().gt('id', 0);
  if (delErr) {
    console.error('Erro ao limpar tabela:', delErr.message);
  } else {
    console.log(`Inserindo ${rowsToInsert.length} novos livros em public.biblioteca_estudos...`);
    for (let i = 0; i < rowsToInsert.length; i += 50) {
      const chunk = rowsToInsert.slice(i, i + 50);
      const { error: insErr } = await sb.from('biblioteca_estudos').insert(chunk);
      if (insErr) console.error('Erro insert chunk:', insErr.message);
    }
    console.log('IMPORT_ESTUDOS_DONE');
  }
}
