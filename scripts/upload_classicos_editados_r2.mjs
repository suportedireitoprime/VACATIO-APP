import { S3Client, PutObjectCommand, HeadObjectCommand } from '@aws-sdk/client-s3';
import sharp from 'sharp';
import fs from 'fs';
import path from 'path';

const envText = fs.readFileSync('.env', 'utf8');
const getEnv = (k) => {
  const m = envText.match(new RegExp(`^${k}="?([^"\\r\\n]+)"?`, 'm'));
  return m ? m[1].trim() : process.env[k];
};

const endpoint = getEnv('R2_ENDPOINT') || getEnv('VITE_R2_ENDPOINT');
const accessKeyId = getEnv('R2_ACCESS_KEY_ID') || getEnv('VITE_R2_ACCESS_KEY_ID');
const secretAccessKey = getEnv('R2_SECRET_ACCESS_KEY') || getEnv('VITE_R2_SECRET_ACCESS_KEY');
const bucketName = getEnv('VITE_R2_BUCKET_NAME') || 'vacatio-midias';
const publicUrl = (getEnv('VITE_R2_PUBLIC_URL') || 'https://pub-0c1a0e4ebbdd44dfa883dd36c269f19f.r2.dev').replace(/\/+$/, '');

if (!endpoint || !accessKeyId || !secretAccessKey) {
  console.error('❌ Credenciais R2 ausentes no .env');
  process.exit(1);
}

const r2 = new S3Client({
  region: 'auto',
  endpoint,
  credentials: { accessKeyId, secretAccessKey },
});

const CATALOG_PATH = path.resolve('scripts/data/classicos_editados_catalog.json');
const MANIFEST_PATH = path.resolve('scripts/data/classicos_editados_r2_manifest.json');

const UA =
  'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36';

function slugify(str) {
  return String(str || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

async function headR2(key, minBytes = 1024) {
  try {
    const res = await r2.send(new HeadObjectCommand({ Bucket: bucketName, Key: key }));
    return (res.ContentLength || 0) >= minBytes ? res.ContentLength : 0;
  } catch {
    return 0;
  }
}

async function putR2(key, body, contentType) {
  await r2.send(
    new PutObjectCommand({
      Bucket: bucketName,
      Key: key,
      Body: body,
      ContentType: contentType,
      CacheControl: 'public, max-age=31536000, immutable',
    })
  );
}

async function downloadDrivePdf(fileId, retries = 5) {
  const url = `https://drive.usercontent.google.com/download?id=${fileId}&export=download&confirm=t`;
  for (let attempt = 1; attempt <= retries; attempt++) {
    try {
      const res = await fetch(url, {
        headers: { 'User-Agent': UA },
        redirect: 'follow',
        signal: AbortSignal.timeout(180000),
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      let buf = Buffer.from(await res.arrayBuffer());

      // Check if Google Drive returned an HTML virus-scan confirmation form
      if (buf.slice(0, 5).toString('ascii') !== '%PDF-') {
        const html = buf.toString('utf8');
        const uuidMatch = html.match(/name="uuid"\s+value="([^"]+)"/i);
        const confirmMatch = html.match(/name="confirm"\s+value="([^"]+)"/i);
        if (uuidMatch) {
          const confirmVal = confirmMatch ? confirmMatch[1] : 't';
          const url2 = `https://drive.usercontent.google.com/download?id=${fileId}&export=download&confirm=${encodeURIComponent(confirmVal)}&uuid=${encodeURIComponent(uuidMatch[1])}`;
          const res2 = await fetch(url2, {
            headers: { 'User-Agent': UA },
            redirect: 'follow',
            signal: AbortSignal.timeout(180000),
          });
          if (!res2.ok) throw new Error(`Confirm HTTP ${res2.status}`);
          buf = Buffer.from(await res2.arrayBuffer());
        }
      }

      if (buf.slice(0, 5).toString('ascii') !== '%PDF-') {
        throw new Error(`Resposta não é PDF válido (primeiros bytes: ${buf.slice(0, 32).toString('utf8')})`);
      }
      return buf;
    } catch (err) {
      if (attempt === retries) throw err;
      const wait = attempt * 2500;
      console.warn(`   ⏳ Retry PDF ${fileId} (${attempt}/${retries}) em ${wait}ms: ${err.message}`);
      await new Promise((r) => setTimeout(r, wait));
    }
  }
}

async function fetchCoverWebp(claroId, escuroId, coverFileId, retries = 4) {
  const candidateUrls = [];
  if (coverFileId) {
    candidateUrls.push(`https://drive.usercontent.google.com/download?id=${coverFileId}&export=download&confirm=t`);
  }
  if (claroId) candidateUrls.push(`https://drive.google.com/thumbnail?id=${claroId}&sz=w1200`);
  if (escuroId) candidateUrls.push(`https://drive.google.com/thumbnail?id=${escuroId}&sz=w1200`);

  let lastErr = null;
  for (const url of candidateUrls) {
    for (let attempt = 1; attempt <= retries; attempt++) {
      try {
        const res = await fetch(url, {
          headers: { 'User-Agent': UA },
          redirect: 'follow',
          signal: AbortSignal.timeout(45000),
        });
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const raw = Buffer.from(await res.arrayBuffer());
        if (raw.length < 2048) throw new Error(`Imagem muito pequena (${raw.length}B)`);

        const webp = await sharp(raw)
          .resize({ width: 900, withoutEnlargement: true })
          .webp({ quality: 88, effort: 4 })
          .toBuffer();

        return webp;
      } catch (err) {
        lastErr = err;
        await new Promise((r) => setTimeout(r, attempt * 1500));
      }
    }
  }
  throw lastErr || new Error('Não foi possível gerar a capa WebP');
}

async function main() {
  const limitArgIdx = process.argv.indexOf('--limit');
  const limit = limitArgIdx !== -1 ? Number(process.argv[limitArgIdx + 1]) : Infinity;
  const concurrencyArgIdx = process.argv.indexOf('--concurrency');
  const CONCURRENCY = concurrencyArgIdx !== -1 ? Number(process.argv[concurrencyArgIdx + 1]) : 4;

  const catalog = JSON.parse(fs.readFileSync(CATALOG_PATH, 'utf8'));

  // Ensure unique slugs
  const seenSlugs = new Set();
  for (const item of catalog) {
    let s = item.slug || slugify(item.titulo);
    if (seenSlugs.has(s)) {
      s = `${s}-${slugify(item.autor || item.folderId.slice(0, 6))}`;
    }
    seenSlugs.add(s);
    item.slug = s;
  }

  let manifest = {};
  if (fs.existsSync(MANIFEST_PATH)) {
    try {
      manifest = JSON.parse(fs.readFileSync(MANIFEST_PATH, 'utf8'));
    } catch {
      manifest = {};
    }
  }

  let saveLock = Promise.resolve();
  const saveManifest = () => {
    saveLock = saveLock.then(() =>
      fs.promises.writeFile(MANIFEST_PATH, JSON.stringify(manifest, null, 2), 'utf8')
    );
    return saveLock;
  };

  const items = catalog.slice(0, Math.min(limit, catalog.length));
  console.log(`🚀 Upload R2 — Processando ${items.length}/${catalog.length} clássicos (concorrência=${CONCURRENCY})`);
  const t0 = Date.now();

  let cursor = 0;
  let completed = 0;
  const errors = [];

  async function worker() {
    while (true) {
      const idx = cursor++;
      if (idx >= items.length) break;
      const item = items[idx];
      const tag = `[${String(idx + 1).padStart(2, '0')}/${items.length}]`;

      const coverKey = `capas/classicos/${item.slug}.webp`;
      const claroKey = `pdfs/classicos/${item.slug}/claro.pdf`;
      const escuroKey = `pdfs/classicos/${item.slug}/escuro.pdf`;

      try {
        // 1. Capa WebP
        let coverBytes = await headR2(coverKey, 2048);
        if (!coverBytes) {
          const webp = await fetchCoverWebp(item.claroId, item.escuroId, item.coverFileId);
          await putR2(coverKey, webp, 'image/webp');
          coverBytes = webp.length;
        }

        // 2. PDF Claro
        let claroBytes = await headR2(claroKey, 10000);
        if (!claroBytes && item.claroId) {
          const pdfClaro = await downloadDrivePdf(item.claroId);
          await putR2(claroKey, pdfClaro, 'application/pdf');
          claroBytes = pdfClaro.length;
        }

        // 3. PDF Escuro
        let escuroBytes = await headR2(escuroKey, 10000);
        if (!escuroBytes && item.escuroId) {
          const pdfEscuro = await downloadDrivePdf(item.escuroId);
          await putR2(escuroKey, pdfEscuro, 'application/pdf');
          escuroBytes = pdfEscuro.length;
        }

        manifest[item.slug] = {
          slug: item.slug,
          folderId: item.folderId,
          titulo: item.titulo,
          autor: item.autor,
          coverUrl: `${publicUrl}/${coverKey}`,
          pdfClaroUrl: `${publicUrl}/${claroKey}`,
          pdfEscuroUrl: `${publicUrl}/${escuroKey}`,
          coverBytes,
          claroBytes,
          escuroBytes,
          updatedAt: new Date().toISOString(),
        };
        await saveManifest();
        completed++;
        console.log(
          `${tag} ✅ ${item.titulo} | Capa=${Math.round(coverBytes / 1024)}KB | Claro=${(claroBytes / 1048576).toFixed(1)}MB | Escuro=${(escuroBytes / 1048576).toFixed(1)}MB`
        );
      } catch (err) {
        console.error(`${tag} ❌ ERRO em ${item.titulo}:`, err.message);
        errors.push({ titulo: item.titulo, slug: item.slug, error: err.message });
      }
    }
  }

  await Promise.all(Array.from({ length: Math.min(CONCURRENCY, items.length) }, () => worker()));
  await saveLock;

  const elapsedSec = ((Date.now() - t0) / 1000).toFixed(1);
  console.log(`\n🏁 Finalizado em ${elapsedSec}s — Sucesso: ${completed}/${items.length} | Erros: ${errors.length}`);
  if (errors.length > 0) {
    console.log('Erros:', JSON.stringify(errors, null, 2));
    process.exitCode = 1;
  }
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
