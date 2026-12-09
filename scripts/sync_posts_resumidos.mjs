import puppeteer from 'puppeteer';
import fs from 'fs';

const ROOT_FOLDER_ID = '1Y6NtK5oJ3C97YVMTay23ULYiB6M0vFp6';

async function listDriveFolder(page, folderId) {
  try {
    await page.goto(`https://drive.google.com/drive/folders/${folderId}`, {
      waitUntil: 'domcontentloaded',
      timeout: 15000,
    });
    await new Promise((r) => setTimeout(r, 1200));
  } catch (e) {
    console.warn(`Timeout/erro na pasta ${folderId}, pulando...`);
    return { folders: [], files: [] };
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
        !/\.[a-z0-9]{2,5}$/i.test(text);
      seen.add(id);
      if (isFolder) folders.push({ id, name: text });
      else files.push({ id, name: text });
    });
    return { folders, files };
  });
}

async function collectPostFolders(page, folderId, prefix = '', depth = 0) {
  const { folders, files } = await listDriveFolder(page, folderId);
  const results = [];

  if (files.length > 0) {
    results.push({ id: folderId, name: prefix || 'Post', files });
  }

  if (depth < 2) {
    for (const sub of folders) {
      const cleanName = sub.name.replace(/Propriet[áa]rio oculto.*$/i, '').trim();
      const subResults = await collectPostFolders(
        page,
        sub.id,
        prefix ? `${prefix} — ${cleanName}` : cleanName,
        depth + 1,
      );
      results.push(...subResults);
    }
  }
  return results;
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

  console.log('Varrendo pastas de', ROOT_FOLDER_ID);
  const filledFolders = await collectPostFolders(page, ROOT_FOLDER_ID, '', 0);
  await browser.close();

  const posts = filledFolders.map((folder, i) => {
    const files = [...folder.files].sort((a, b) => a.name.localeCompare(b.name, 'pt-BR', { numeric: true }));
    const slides = files.map((f) => `https://lh3.googleusercontent.com/d/${f.id}=w1200`);
    return {
      drive_folder_id: folder.id,
      titulo: folder.name,
      capa_url: slides[0],
      slides,
      total_slides: slides.length,
      ordem: i + 1,
    };
  });

  console.log(`Total de posts preenchidos encontrados: ${posts.length}`);
  fs.writeFileSync(
    'C:\\Users\\ext_wpereira\\.gemini\\antigravity\\brain\\d513d3d1-4ce2-45b3-b42a-17cd1c1cc2da\\scratch\\posts_resumidos.json',
    JSON.stringify(posts, null, 2),
  );
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
