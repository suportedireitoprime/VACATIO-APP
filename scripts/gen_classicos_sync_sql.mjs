import fs from 'fs';

const raw = fs.readFileSync('C:/Users/ext_wpereira/.gemini/antigravity/brain/d513d3d1-4ce2-45b3-b42a-17cd1c1cc2da/.system_generated/steps/2743/output.txt', 'utf8');
const folders = JSON.parse(raw.split('Command output:\n')[1]);
const modified = Object.fromEntries(folders.map((f) => [f.id, f.modifiedTime]));
const manifest = JSON.parse(fs.readFileSync('scripts/data/classicos_editados_r2_manifest.json', 'utf8'));
const existing = JSON.parse(fs.readFileSync('scripts/data/classicos_existing.json', 'utf8').replace(/^\uFEFF/, ''));

const norm = (s) => String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
const q = (s) => (s == null ? 'NULL' : `'${String(s).replace(/'/g, "''")}'`);

const matchExisting = (titulo, autor) => {
  const t = norm(titulo);
  return existing.find((e) => {
    const et = norm(e.livro);
    return et === t || et.startsWith(t) || t.startsWith(et);
  });
};

let nextClassico = Math.max(...existing.map((e) => e.id)) + 1;
let nextLid = 1;
const sql = ['BEGIN;'];
const usedExisting = new Set();
let nC = 0, nL = 0, nU = 0;

for (const m of Object.values(manifest)) {
  const mod = (modified[m.folderId] || '').slice(0, 10);
  const ex = matchExisting(m.titulo, m.autor);
  const isClassico = !!ex || mod <= '2026-11-09';
  if (ex && !usedExisting.has(ex.id)) {
    usedExisting.add(ex.id);
    sql.push(`UPDATE public.biblioteca_classicos SET imagem=${q(m.coverUrl)}, capa_horizontal=NULL, download=${q(m.pdfClaroUrl)}, pdf_claro_url=${q(m.pdfClaroUrl)}, pdf_escuro_url=${q(m.pdfEscuroUrl)}, link=NULL WHERE id=${ex.id};`);
    nU++;
  } else if (isClassico) {
    sql.push(`INSERT INTO public.biblioteca_classicos (id, livro, autor, imagem, download, pdf_claro_url, pdf_escuro_url) VALUES (${nextClassico++}, ${q(m.titulo)}, ${q(m.autor)}, ${q(m.coverUrl)}, ${q(m.pdfClaroUrl)}, ${q(m.pdfClaroUrl)}, ${q(m.pdfEscuroUrl)});`);
    nC++;
  } else {
    sql.push(`INSERT INTO public.biblioteca_lideranca (id, livro, autor, imagem, download, link) VALUES (${nextLid++}, ${q(m.titulo)}, ${q(m.autor)}, ${q(m.coverUrl)}, ${q(m.pdfClaroUrl)}, ${q(m.pdfEscuroUrl)});`);
    nL++;
  }
}
// Duplicata antiga de O EspÃ­rito das Leis (Montesquieu) sem PDF novo
sql.push(`DELETE FROM public.biblioteca_classicos WHERE id=152 AND pdf_claro_url IS NULL;`);
sql.push('COMMIT;');
fs.writeFileSync('scripts/data/classicos_sync.sql', sql.join('\n'), 'utf8');
console.log({ updated: nU, newClassicos: nC, lideranca: nL });

