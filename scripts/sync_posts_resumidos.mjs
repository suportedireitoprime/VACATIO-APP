import puppeteer from 'puppeteer';
import fs from 'fs';
import { S3Client, PutObjectCommand } from '@aws-sdk/client-s3';

const env = fs.readFileSync('.env', 'utf-8');
const getEnv = (k) => {
  const m = env.match(new RegExp(`${k}="?([^"\\r\\n]+)"?`));
  return m ? m[1] : process.env[k] || '';
};

const ROOT_FOLDER_ID = '1Y6NtK5oJ3C97YVMTay23ULYiB6M0vFp6';
const R2_BUCKET = getEnv('VITE_R2_BUCKET_NAME');
const R2_PUBLIC = getEnv('VITE_R2_PUBLIC_URL').replace(/\/$/, '');

const s3 = new S3Client({
  region: 'auto',
  endpoint: getEnv('R2_ENDPOINT'),
  credentials: {
    accessKeyId: getEnv('R2_ACCESS_KEY_ID'),
    secretAccessKey: getEnv('R2_SECRET_ACCESS_KEY'),
  },
});

async function listDriveFolder(page, folderId) {
  await page.goto(`https://drive.google.com/drive/folders/${folderId}`, {
    waitUntil: 'networkidle2',
    timeout: 45000,
  });
  await new Promise((r) => setTimeout(r, 2000));

  // Scroll down to load all items
  for (let i = 0; i < 4; i++) {
    await page.evaluate(() => window.scrollBy(0, 1200));
    await new Promise((r) => setTimeout(r, 600));
  }

  return page.evaluate(() => {
    const folders = [];
    const files = [];
    const seen = new Set();

    document.querySelectorAll('[data-id]').forEach((el) => {
      const id = el.getAttribute('data-id');
      if (!id || seen.has(id) || id.length < 15) return;
      const text = (el.getAttribute('aria-label') || el.textContent || '').trim().split('\n')[0].trim();
      if (!text) return;
      const isFolder =
        el.querySelector('[data-tooltip*="Pasta"], [aria-label*="Pasta"], [aria-label*="Folder"]') !== null ||
        !/\.(png|jpe?g|webp|pdf|mp4|txt)$/i.test(text);
      seen.add(id);
      if (isFolder) folders.push({ id, name: text });
      else if (/\.(png|jpe?g|webp)$/i.test(text)) files.push({ id, name: text });
    });
    return { folders, files };
  });
}

async function downloadDriveImage(fileId) {
  const urls = [
    `https://drive.usercontent.google.com/download?id=${fileId}&export=download`,
    `https://drive.google.com/uc?export=download&id=${fileId}`,
  ];
  for (const url of urls) {
    const res = await fetch(url, { redirect: 'follow' });
    if (!res.ok) continue;
    const ct = res.headers.get('content-type') || '';
    if (ct.includes('text/html')) continue;
    const buf = Buffer.from(await res.arrayBuffer());
    if (buf.length > 500) return { buf, ct: ct || 'image/jpeg' };
  }
  return null;
}

async function main() {
  const chromePaths = [
    'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
    'C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe',
    'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
  ];
  const executablePath = chromePaths.find((p) => fs.existsSync(p));
  const browser = await puppeteer.launch({
    headless: true,
    executablePath,
    args: ['--no-sandbox'],
  });
  const page = await browser.newPage();
  await page.setUserAgent(
    'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
  );

  console.log('Listando subpastas de', ROOT_FOLDER_ID);
  const root = await listDriveFolder(page, ROOT_FOLDER_ID);
  console.log(`Encontradas ${root.folders.length} subpastas.`);

  const posts = [];
  for (let i = 0; i < root.folders.length; i++) {
    const folder = root.folders[i];
    const { files } = await listDriveFolder(page, folder.id);
    if (files.length === 0) {
      console.log(`- [VAZIA] ${folder.name}`);
      continue;
    }

    // Ordena slides numericamente (1.png, 2.png...)
    files.sort((a, b) => a.name.localeCompare(b.name, 'pt-BR', { numeric: true }));
    console.log(`+ [PREENCHIDA] ${folder.name} (${files.length} slides)`);

    const slideUrls = [];
    for (let s = 0; s < files.length; s++) {
      const f = files[s];
      const img = await downloadDriveImage(f.id);
      if (!img) continue;
      const ext = f.name.split('.').pop()?.toLowerCase() || 'jpg';
      const key = `posts_resumidos/${folder.id}/${String(s + 1).padStart(2, '0')}.${ext}`;
      await s3.send(
        new PutObjectCommand({
          Bucket: R2_BUCKET,
          Key: key,
          Body: img.buf,
          ContentType: img.ct,
        }),
      );
      slideUrls.push(`${R2_PUBLIC}/${key}`);
    }

    if (slideUrls.length > 0) {
      posts.push({
        drive_folder_id: folder.id,
        titulo: folder.name,
        capa_url: slideUrls[0],
        slides: slideUrls,
        total_slides: slideUrls.length,
        ordem: i + 1,
      });
    }
  }

  await browser.close();
  fs.writeFileSync(
    'C:\\Users\\ext_wpereira\\.gemini\\antigravity\\brain\\d513d3d1-4ce2-45b3-b42a-17cd1c1cc2da\\scratch\\posts_resumidos.json',
    JSON.stringify(posts, null, 2),
  );
  console.log(`Total de posts preenchidos prontos: ${posts.length}`);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
