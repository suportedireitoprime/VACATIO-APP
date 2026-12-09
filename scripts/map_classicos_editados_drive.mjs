import fs from 'fs';
import path from 'path';

const ROOT_FOLDER_ID = '1faVFeCnA5SlrZTFE88l7zsRRA4XtgBix';
const OUT_DIR = path.resolve('scripts/data');
const OUT_FILE = path.join(OUT_DIR, 'classicos_editados_catalog.json');

fs.mkdirSync(OUT_DIR, { recursive: true });

function decodeHtmlEntities(s) {
  return String(s || '')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&#x([0-9a-fA-F]+);/g, (_, h) => String.fromCodePoint(parseInt(h, 16)))
    .replace(/&#(\d+);/g, (_, d) => String.fromCodePoint(parseInt(d, 10)));
}

function slugify(str) {
  return String(str || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

function parseFolderTitleAuthor(folderName) {
  const parts = folderName.split(/\s+[—–-]\s+/);
  if (parts.length >= 2) {
    return {
      titulo: parts[0].trim(),
      autor: parts.slice(1).join(' — ').trim(),
    };
  }
  return { titulo: folderName.trim(), autor: null };
}

async function listEmbeddedFolder(folderId, retries = 4) {
  const url = `https://drive.google.com/embeddedfolderview?id=${folderId}#list`;
  for (let attempt = 1; attempt <= retries; attempt++) {
    try {
      const res = await fetch(url, {
        headers: {
          'User-Agent':
            'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36',
        },
        signal: AbortSignal.timeout(20000),
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const html = await res.text();

      const items = [];
      // Match each flip-entry block: id="entry-<FILE_ID>" ... <a href="..."> ... <div class="flip-entry-title">...</div>
      const blockRegex = /<div class="flip-entry" id="entry-([A-Za-z0-9_-]+)"[\s\S]*?<a href="([^"]+)"[\s\S]*?<div class="flip-entry-title">([\s\S]*?)<\/div>/g;
      let m;
      while ((m = blockRegex.exec(html)) !== null) {
        const id = m[1];
        const href = decodeHtmlEntities(m[2]);
        const name = decodeHtmlEntities(m[3].replace(/<[^>]+>/g, '').trim());
        const isFolder = /\/folders\//.test(href);
        items.push({ id, name, href, isFolder });
      }
      return items;
    } catch (err) {
      if (attempt === retries) throw err;
      await new Promise((r) => setTimeout(r, attempt * 1000));
    }
  }
  return [];
}

async function main() {
  console.log(`🔍 Listando pasta raiz CLASSICOS EDITADOS (${ROOT_FOLDER_ID})...`);
  const rootItems = await listEmbeddedFolder(ROOT_FOLDER_ID);
  const bookFolders = rootItems.filter(
    (f) => f.isFolder && !/poss[ií]veis para editar/i.test(f.name)
  );
  console.log(`📚 Pastas de livros editados encontradas: ${bookFolders.length}`);

  const results = [];
  const CONCURRENCY = 6;
  for (let i = 0; i < bookFolders.length; i += CONCURRENCY) {
    const chunk = bookFolders.slice(i, i + CONCURRENCY);
    const mapped = await Promise.all(
      chunk.map(async (f) => {
        const files = await listEmbeddedFolder(f.id);
        const { titulo, autor } = parseFolderTitleAuthor(f.name);
        const slug = slugify(titulo);

        const nonFolders = files.filter((x) => !x.isFolder);
        const pdfCandidates = nonFolders.filter(
          (x) =>
            /\.pdf$/i.test(x.name) ||
            /vers[aã]o\s+(clara|escura)/i.test(x.name)
        );

        const claro =
          pdfCandidates.find((x) => /clara/i.test(x.name)) ||
          pdfCandidates.find((x) => !/escura/i.test(x.name) && !/leia-me/i.test(x.name));
        const escuro = pdfCandidates.find((x) => /escura/i.test(x.name));
        const leiaMe = nonFolders.find((x) => /leia-me\.md$/i.test(x.name));
        const coverImg = nonFolders.find((x) => /\.(png|jpe?g|webp)$/i.test(x.name));

        return {
          folderId: f.id,
          folderName: f.name,
          titulo,
          autor,
          slug,
          claroId: claro?.id || null,
          claroName: claro?.name || null,
          escuroId: escuro?.id || null,
          escuroName: escuro?.name || null,
          leiaMeId: leiaMe?.id || null,
          coverFileId: coverImg?.id || null,
          allFiles: nonFolders,
        };
      })
    );
    results.push(...mapped);
    console.log(`   Progresso: ${results.length}/${bookFolders.length}`);
  }

  results.sort((a, b) => a.titulo.localeCompare(b.titulo, 'pt-BR'));
  fs.writeFileSync(OUT_FILE, JSON.stringify(results, null, 2), 'utf8');

  const missingClaro = results.filter((r) => !r.claroId);
  const missingEscuro = results.filter((r) => !r.escuroId);
  console.log(`\n✅ Catálogo completo salvo em ${OUT_FILE}`);
  console.log(`   Total de livros: ${results.length}`);
  console.log(`   Com Versão Clara: ${results.length - missingClaro.length}/${results.length}`);
  console.log(`   Com Versão Escura: ${results.length - missingEscuro.length}/${results.length}`);
  if (missingClaro.length) console.log('   ⚠️ Sem Clara:', missingClaro.map((x) => x.folderName));
  if (missingEscuro.length) console.log('   ⚠️ Sem Escura:', missingEscuro.map((x) => x.folderName));
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
