import fs from 'fs';
// Uso: baixar leis.json e artigos.json da API para /tmp/busca-termo, depois rodar este script na raiz do repo.
const H = process.env.BUSCA_TERMO_DIR || '/tmp/busca-termo/';
const WT = process.cwd() + '/';
const arts = JSON.parse(fs.readFileSync(H + 'artigos.json', 'utf8'));
const leis = JSON.parse(fs.readFileSync(H + 'leis.json', 'utf8'));
const leiById = new Map(leis.map(l => [l.id, l]));

// catalogo
const catSrc = fs.readFileSync(WT + 'src/data/leisCatalog.ts', 'utf8');
const catalog = [...catSrc.matchAll(/\{ id: '([^']+)', nome: '([^']+)', sigla: '([^']+)', descricao: '([^']*)', tipo: '([^']+)', tabela_nome: '([^']+)'/g)]
  .map(m => ({ id: m[1], nome: m[2], sigla: m[3], descricao: m[4], tipo: m[5], tabela: m[6] }));

export const norm = s => (s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, ' ').trim();
const slugify = s => norm(s).replace(/ /g, '-');

function matchCatalog(lei) {
  return catalog.find(i => i.id === lei.slug)
    || catalog.find(i => norm(i.nome) === norm(lei.nome))
    || catalog.find(i => norm(i.tabela) === norm(lei.slug))
    || null;
}

// Prioridade da lei no peso: codigos e leis que mais caem primeiro.
const LEI_PESO = { cp: 30, cf: 30, cc: 28, cpc: 26, cpp: 26, clt: 24, cdc: 24, ctn: 22, eca: 20, ctb: 18, 'lei-8112': 18, l8112: 18, 'lei-maria-da-penha': 16, 'lei-drogas': 16, 'lei-licitacoes': 16, 'lei-improbidade': 14, lgpd: 14 };
const CAT_PESO = { codigo: 12, constituicao: 12, estatuto: 8, 'lei-especial': 8, previdenciario: 8 };

// Artigos de alta incidencia em prova, bonus de peso.
const PROVA = new Set([
  'cp:1','cp:14','cp:18','cp:23','cp:59','cp:121','cp:129','cp:147','cp:155','cp:157','cp:158','cp:171','cp:213','cp:217','cp:288','cp:312','cp:317','cp:333','cp:334','cp:359',
  'cf:5','cf:6','cf:7','cf:14','cf:37','cf:39','cf:40','cf:41','cf:44','cf:48','cf:49','cf:51','cf:52','cf:60','cf:62','cf:64','cf:84','cf:102','cf:103','cf:105','cf:109','cf:144','cf:150','cf:155','cf:156','cf:170','cf:182','cf:196','cf:205','cf:225','cf:226','cf:227','cf:230',
  'cc:2','cc:3','cc:4','cc:5','cc:104','cc:138','cc:166','cc:171','cc:186','cc:187','cc:188','cc:189','cc:205','cc:421','cc:422','cc:927','cc:928','cc:932','cc:933','cc:935','cc:966','cc:1044','cc:1228','cc:1238','cc:1240','cc:1511','cc:1514','cc:1515','cc:1517','cc:1521','cc:1523','cc:1525','cc:1538','cc:1558','cc:1566','cc:1571','cc:1572','cc:1596','cc:1597','cc:1616','cc:1784','cc:1788','cc:1829','cc:1845','cc:1846','cc:1857','cc:1858','cc:1868','cc:1878',
  'cdc:2','cdc:3','cdc:6','cdc:12','cdc:14','cdc:18','cdc:26','cdc:27','cdc:30','cdc:31','cdc:35','cdc:37','cdc:39','cdc:42','cdc:43','cdc:46','cdc:47','cdc:49','cdc:51','cdc:52','cdc:54','cdc:81','cdc:82','cdc:83','cdc:84','cdc:90','cdc:91','cdc:92','cdc:93','cdc:94','cdc:95','cdc:96','cdc:97','cdc:98','cdc:99','cdc:100','cdc:101','cdc:102','cdc:103','cdc:104','cdc:105','cdc:106','cdc:107','cdc:108','cdc:109','cdc:110','cdc:111','cdc:112','cdc:113','cdc:114','cdc:115','cdc:116','cdc:117','cdc:118','cdc:119',
  'cpc:1','cpc:3','cpc:5','cpc:6','cpc:7','cpc:8','cpc:9','cpc:10','cpc:11','cpc:12','cpc:13','cpc:14','cpc:15','cpc:16','cpc:17','cpc:18','cpc:19','cpc:20','cpc:21','cpc:22','cpc:23','cpc:24','cpc:25','cpc:26','cpc:27','cpc:28','cpc:29','cpc:30','cpc:31','cpc:32','cpc:33','cpc:34','cpc:35','cpc:36','cpc:37','cpc:38','cpc:39','cpc:40','cpc:41','cpc:42','cpc:43','cpc:44','cpc:45','cpc:46','cpc:47','cpc:48','cpc:49','cpc:50','cpc:51','cpc:52','cpc:53','cpc:54','cpc:55','cpc:56','cpc:57','cpc:58','cpc:59','cpc:60','cpc:61','cpc:62','cpc:63','cpc:64','cpc:65','cpc:66','cpc:67','cpc:68','cpc:69','cpc:70','cpc:71','cpc:72','cpc:73','cpc:74','cpc:75','cpc:76','cpc:77','cpc:78','cpc:79','cpc:80','cpc:81','cpc:82','cpc:83','cpc:84','cpc:85','cpc:86','cpc:87','cpc:88','cpc:89','cpc:90','cpc:91','cpc:92','cpc:93','cpc:94','cpc:95','cpc:96','cpc:97','cpc:98','cpc:99','cpc:100',
]);

// Intencao na linguagem da pessoa -> termos juridicos alvo com peso.
// Se o artigo trata do alvo, ganha o slug coloquial.
const INTENCAO = [
  ['briga', [['rixa', 95], ['lesao corporal', 85], ['vias de fato', 80], ['ameaca', 65], ['constrangimento ilegal', 55], ['participar de rixa', 95]]],
  ['brigou', [['rixa', 95], ['lesao corporal', 85], ['vias de fato', 80]]],
  ['pancadaria', [['rixa', 95], ['lesao corporal', 80], ['vias de fato', 75]]],
  ['bateu', [['lesao corporal', 90], ['vias de fato', 75], ['rixa', 60]]],
  ['agressao', [['lesao corporal', 90], ['vias de fato', 70], ['ameaca', 55], ['violencia domestica', 65]]],
  ['matar', [['homicidio', 95], ['matar alguem', 95]]],
  ['matou', [['homicidio', 95]]],
  ['assassinato', [['homicidio', 95], ['homicidio qualificado', 90]]],
  ['morte', [['homicidio', 80], ['latrocinio', 60]]],
  ['roubou', [['roubo', 95]]],
  ['assalto', [['roubo', 95], ['extorsao', 70]]],
  ['furtou', [['furto', 95]]],
  ['roubo de celular', [['furto', 80], ['roubo', 85]]],
  ['golpe', [['estelionato', 130], ['fraude', 80]]],
  ['enganou', [['estelionato', 90], ['fraude', 75]]],
  ['pix', [['estelionato', 75], ['fraude eletronica', 85], ['furto mediante fraude', 80]]],
  ['ameacou', [['ameaca', 95]]],
  ['xingou', [['injuria', 90], ['difamacao', 70], ['calunia', 60]]],
  ['ofendeu', [['injuria', 90], ['difamacao', 75]]],
  ['fofoca', [['difamacao', 90], ['calunia', 75]]],
  ['mentiu sobre', [['calunia', 90], ['difamacao', 80]]],
  ['estupro', [['estupro', 95], ['estupro de vulneravel', 90]]],
  ['abuso sexual', [['estupro', 90], ['importunacao sexual', 85], ['assedio sexual', 80]]],
  ['assedio', [['assedio sexual', 90], ['importunacao sexual', 75]]],
  ['droga', [['trafico de drogas', 85], ['drogas', 80], ['entorpecente', 75]]],
  ['maconha', [['drogas', 85], ['trafico', 70], ['posse de droga', 80]]],
  ['traficante', [['trafico de drogas', 95]]],
  ['arma', [['arma de fogo', 90], ['porte de arma', 85], ['posse de arma', 85]]],
  ['tiro', [['disparo de arma', 85], ['homicidio', 60], ['lesao corporal', 55]]],
  ['bebado dirigindo', [['embriaguez ao volante', 95], ['dirigir sob influencia', 90]]],
  ['bebida e direcao', [['embriaguez ao volante', 95]]],
  ['multa de transito', [['infracao de transito', 85], ['multa', 75]]],
  ['cnh', [['habilitacao', 90], ['carteira nacional de habilitacao', 90]]],
  ['carteira de motorista', [['habilitacao', 90]]],
  ['preso', [['prisao', 85], ['pena privativa', 65]]],
  ['cadeia', [['prisao', 85], ['reclusao', 70], ['detencao', 70]]],
  ['delegacia', [['inquerito policial', 85], ['prisao em flagrante', 75]]],
  ['flagrante', [['prisao em flagrante', 95]]],
  ['fianca', [['fianca', 95]]],
  ['habeas corpus', [['habeas corpus', 95]]],
  ['divorcio', [['divorcio', 95], ['dissolucao do casamento', 85]]],
  ['separacao', [['divorcio', 85], ['separacao', 80]]],
  ['casamento', [['casamento', 90]]],
  ['pensao alimenticia', [['alimentos', 90], ['pensao alimenticia', 95]]],
  ['pensao', [['alimentos', 80]]],
  ['guarda do filho', [['guarda', 90]]],
  ['heranca', [['sucessao', 90], ['heranca', 95], ['inventario', 75]]],
  ['inventario', [['inventario', 95], ['sucessao', 75]]],
  ['testamento', [['testamento', 95]]],
  ['aluguel', [['locacao', 90], ['aluguel', 90]]],
  ['despejo', [['despejo', 95], ['locacao', 75]]],
  ['inquilino', [['locatario', 90], ['locacao', 80]]],
  ['compra e venda', [['compra e venda', 95]]],
  ['contrato', [['contrato', 85]]],
  ['divida', [['obrigacao', 75], ['inadimplemento', 70], ['cobranca', 70]]],
  ['nome sujo', [['cadastros fichas registros', 130], ['cadastro de inadimplentes', 110], ['negativacao', 110]]],
  ['negativado', [['cadastros fichas registros', 130], ['negativacao', 110]]],
  ['produto com defeito', [['vicio do produto', 90], ['defeito', 80], ['fato do produto', 75]]],
  ['defeito', [['vicio', 80], ['defeito', 85]]],
  ['troca de produto', [['vicio do produto', 80], ['substituicao do produto', 80]]],
  ['arrependimento da compra', [['direito de arrependimento', 95], ['desistencia', 80]]],
  ['propaganda enganosa', [['publicidade enganosa', 95]]],
  ['demissao', [['dispensa', 85], ['rescisao do contrato de trabalho', 85], ['aviso previo', 75]]],
  ['mandado embora', [['dispensa', 85], ['aviso previo', 75], ['fgts', 65]]],
  ['ferias', [['ferias', 95]]],
  ['hora extra', [['horas extras', 95], ['jornada de trabalho', 75]]],
  ['fgts', [['fgts', 95], ['fundo de garantia', 90]]],
  ['salario', [['salario', 90], ['remuneracao', 80]]],
  ['carteira assinada', [['contrato de trabalho', 85], ['anotacao na carteira', 85]]],
  ['aposentadoria', [['aposentadoria', 95]]],
  ['inss', [['previdencia social', 85], ['beneficio', 70]]],
  ['auxilio doenca', [['auxilio por incapacidade', 90], ['auxilio doenca', 90]]],
  ['imposto', [['tributo', 85], ['imposto', 90]]],
  ['iptu', [['iptu', 95], ['imposto sobre a propriedade predial', 90]]],
  ['icms', [['icms', 95], ['imposto sobre operacoes relativas a circulacao', 90]]],
  ['sonegacao', [['sonegacao fiscal', 95], ['crime contra a ordem tributaria', 85]]],
  ['concurso publico', [['concurso publico', 95]]],
  ['servidor publico', [['servidor publico', 90]]],
  ['improbidade', [['improbidade administrativa', 95]]],
  ['corrupcao', [['corrupcao passiva', 90], ['corrupcao ativa', 90]]],
  ['propina', [['corrupcao passiva', 90], ['corrupcao ativa', 85], ['vantagem indevida', 80]]],
  ['licitacao', [['licitacao', 95]]],
  ['meio ambiente', [['meio ambiente', 90], ['crime ambiental', 80]]],
  ['desmatamento', [['desmatamento', 90], ['floresta', 75]]],
  ['crianca', [['crianca', 80], ['adolescente', 70]]],
  ['adolescente', [['adolescente', 90], ['ato infracional', 75]]],
  ['idoso', [['idoso', 90], ['pessoa idosa', 90]]],
  ['deficiencia', [['pessoa com deficiencia', 90], ['deficiencia', 90]]],
  ['racismo', [['racismo', 95], ['preconceito de raca', 90], ['injuria racial', 90]]],
  ['homofobia', [['homofobia', 90], ['preconceito', 70]]],
  ['violencia domestica', [['violencia domestica', 95], ['maria da penha', 90], ['medida protetiva', 85]]],
  ['bateu na mulher', [['violencia domestica', 90], ['lesao corporal', 80], ['feminicidio', 70]]],
  ['feminicidio', [['feminicidio', 95]]],
  ['stalking', [['perseguicao', 95]]],
  ['perseguicao', [['perseguicao', 95]]],
  ['privacidade', [['privacidade', 90], ['dados pessoais', 80], ['lgpd', 75]]],
  ['dados pessoais', [['dados pessoais', 95], ['lgpd', 85]]],
  ['internet', [['internet', 85], ['marco civil', 75]]],
  ['usucapiao', [['usucapiao', 95]]],
  ['posse', [['posse', 90]]],
  ['propriedade', [['propriedade', 90]]],
  ['dano moral', [['dano moral', 90], ['indenizacao', 75]]],
  ['indenizacao', [['indenizacao', 90], ['responsabilidade civil', 80]]],
  ['acidente de transito', [['acidente de transito', 85], ['lesao corporal culposa', 75], ['homicidio culposo', 70]]],
  ['atropelou', [['homicidio culposo', 80], ['lesao corporal culposa', 80]]],
  ['legitima defesa', [['legitima defesa', 95]]],
  ['tentativa', [['tentativa', 90]]],
  ['prescricao', [['prescricao', 95]]],
  ['decadencia', [['decadencia', 95]]],
  ['recurso', [['recurso', 85], ['apelacao', 75]]],
  ['apelacao', [['apelacao', 95]]],
  ['sentenca', [['sentenca', 90]]],
  ['juiz', [['juiz', 80]]],
  ['advogado', [['advogado', 85], ['advocacia', 80]]],
  ['oab', [['oab', 85], ['ordem dos advogados', 90]]],
  ['voto', [['voto', 90], ['eleicao', 75]]],
  ['eleicao', [['eleicao', 90]]],
  ['empresa', [['empresa', 75], ['sociedade', 70]]],
  ['falencia', [['falencia', 95], ['recuperacao judicial', 85]]],
  ['recuperacao judicial', [['recuperacao judicial', 95]]],
];

const STOP = new Set('de da do das dos e ou a o as os um uma uns umas em no na nos nas por pelo pela pelos pelas para com sem que se ao aos ser sao foi como mais muito ja nao sim seu sua seus suas este esta estes estas esse essa isso aquele aquela aquilo entre sobre apos antes durante mediante conforme segundo artigo art paragrafo inciso alinea lei numero'.split(' '));

function caput(texto) {
  let t = (texto || '').replace(/\s+/g, ' ').trim();
  t = t.replace(/^Art\.?\s*[\dºo.\-A-Za-z]*\s*[-–.]?\s*/i, '');
  const corte = t.search(/\(Redação|\(Incluído|\(Acrescentado|Pena\s*[-–:]|§\s*1/);
  if (corte > 40) t = t.slice(0, corte).trim();
  return t;
}
function temaDerivado(a, contexto) {
  if (a.epigrafe) return a.epigrafe.trim();
  const c = caput(a.texto);
  const frase = c.split(/[.:;]/)[0].trim();
  if (frase.length >= 12 && frase.length <= 90) return frase[0].toUpperCase() + frase.slice(1);
  if (contexto) return contexto;
  return frase.slice(0, 80);
}
function palavras(texto, max) {
  const freq = new Map();
  for (const w of norm(texto).split(' ')) {
    if (w.length < 4 || STOP.has(w) || /^\d+$/.test(w)) continue;
    freq.set(w, (freq.get(w) || 0) + 1);
  }
  return [...freq.entries()].sort((a, b) => b[1] - a[1]).slice(0, max).map(([w]) => w);
}

// contexto titulo/capitulo por lei na ordem
const porLei = new Map();
for (const a of arts) {
  if (!porLei.has(a.lei_id)) porLei.set(a.lei_id, []);
  porLei.get(a.lei_id).push(a);
}
const real = a => /^\d/.test(a.numero || '');
const registros = [];
let semTema = 0;
for (const [leiId, lista] of porLei) {
  const lei = leiById.get(leiId);
  if (!lei) continue;
  const cat = matchCatalog(lei);
  lista.sort((x, y) => (x.ordem || 0) - (y.ordem || 0));
  let contexto = '';
  for (const a of lista) {
    if (!real(a)) {
      const linhas = (a.texto || '').split('\n').map(s => s.trim()).filter(Boolean);
      const titulo = linhas.length > 1 ? linhas.slice(1).join(' ') : '';
      if (titulo && /^(CAPÍTULO|SEÇÃO|SUBSEÇÃO)/i.test(a.numero)) contexto = titulo.toLowerCase().replace(/^d[aeo]s?\s+/i, '');
      continue;
    }
    const tema = temaDerivado(a, contexto);
    if (!tema) semTema++;
    const trecho = caput(a.texto).slice(0, 95);
    const baseTexto = norm(`${a.epigrafe || ''} ${tema} ${contexto} ${caput(a.texto).slice(0, 400)}`);
    const slugs = new Map(); // slug -> peso
    const add = (s, p) => { const k = slugify(s); if (k && (slugs.get(k) || 0) < p) slugs.set(k, p); };
    if (a.epigrafe) { add(a.epigrafe, 100); for (const w of palavras(a.epigrafe, 6)) add(w, 88); }
    add(tema, 82);
    for (const w of palavras(tema, 6)) add(w, 72);
    if (contexto) { add(contexto, 60); for (const w of palavras(contexto, 4)) add(w, 52); }
    for (const w of palavras(caput(a.texto).slice(0, 500), 10)) add(w, 45);
    for (const [intencao, alvos] of INTENCAO) {
      for (const [alvo, peso] of alvos) {
        if (baseTexto.includes(alvo)) { add(intencao, peso); break; }
      }
    }
    let pesoBase = (LEI_PESO[lei.slug] || 0) + (CAT_PESO[lei.categoria] || 4);
    if (a.epigrafe) pesoBase += 15;
    if (PROVA.has(`${lei.slug}:${String(a.numero).replace(/[^0-9]/g, '')}`)) pesoBase += 25;
    if (a.revogado) pesoBase -= 40;
    const termos = [...slugs.entries()].sort((x, y) => y[1] - x[1]).slice(0, 12);
    registros.push({
      artigo_id: a.id, lei_id: leiId, lei_slug: lei.slug, lei_nome: lei.nome,
      catalogo_id: cat?.id || null, tipo: cat?.tipo || lei.categoria || 'lei-especial',
      tabela_nome: cat?.tabela || lei.slug, descricao: cat?.descricao || lei.nome,
      numero: String(a.numero), tema, trecho, peso_base: pesoBase,
      slugs: termos.map(([s, p]) => ({ slug: s, peso: p })),
    });
  }
}
console.log('registros', registros.length, 'sem tema', semTema);
console.log('leis cobertas', new Set(registros.map(r => r.lei_slug)).size);
fs.writeFileSync(H + 'registros.json', JSON.stringify(registros));

// indice compacto para o app: leis e artigos com termos ponderados
const leisIdx = [];
const leiPos = new Map();
for (const r of registros) {
  if (!leiPos.has(r.lei_slug)) {
    leiPos.set(r.lei_slug, leisIdx.length);
    leisIdx.push([r.lei_slug, r.lei_nome, r.catalogo_id, r.tipo, r.tabela_nome, r.descricao]);
  }
}
const indice = {
  v: 1,
  gerado_em: new Date().toISOString().slice(0, 10),
  leis: leisIdx,
  artigos: registros.map(r => [
    leiPos.get(r.lei_slug), r.numero, r.tema.slice(0,64), r.peso_base,
    r.slugs.map(s => `${s.slug}:${s.peso}`).join(' '),
  ]),
};
const json = JSON.stringify(indice);
fs.writeFileSync(WT + 'public/busca-artigos.json', json);
console.log('indice bytes', json.length);

// SQL de populacao para a VPS, gerado, nao commitado
const esc = s => String(s ?? '').replace(/'/g, "''");
let sql = 'BEGIN;\nTRUNCATE public.artigo_busca_slugs;\n';
for (let i = 0; i < registros.length; i += 500) {
  const lote = registros.slice(i, i + 500).map(r =>
    `('${r.artigo_id}','${r.lei_id}','${esc(r.lei_slug)}','${esc(r.numero)}','${esc(r.tema)}','${esc(r.trecho)}',${r.peso_base},'${esc(JSON.stringify(r.slugs))}'::jsonb)`
  ).join(',\n');
  sql += `INSERT INTO public.artigo_busca_slugs (artigo_id,lei_id,lei_slug,numero,tema,trecho,peso_base,slugs) VALUES\n${lote};\n`;
}
sql += 'COMMIT;\n';
fs.writeFileSync(H + 'popular-artigo-busca-slugs.sql', sql);
console.log('sql bytes', sql.length);
