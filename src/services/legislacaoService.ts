import type { ArtigoLei } from '@/data/mockData';
import { getPersistedArtigosCache, setPersistedArtigosCache } from '@/services/offlineDb';
import { LEIS_SUPABASE_URL, LEIS_SUPABASE_ANON_KEY } from '@/lib/legislacaoBackend';

const supabaseUrl = LEIS_SUPABASE_URL;
const supabaseKey = LEIS_SUPABASE_ANON_KEY;

import { LEIS_CATALOG, getLeisPorTipo as _getLeisPorTipo } from '@/data/leisCatalog';
import { splitArtigosEmbutidos } from '@/lib/artigosEmbutidos';
import { isLeiRemovida, LEI_REMOVIDA_EQUIVALENTE } from '@/lib/leisRemovidas';

export { LEIS_CATALOG };

// ─────────────────────────────────────────────────────────────────────────
//  Ponte com o novo schema unificado (vade_mecum_leis / vade_mecum_artigos)
// ─────────────────────────────────────────────────────────────────────────

function normName(s: string): string {
  return (s || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '');
}

type LeiRef = { id: string; slug: string };

// Registros duplicados na base apontam para o registro principal.
// O eme do catalogo esta vazio na base e o texto completo da LC 123
// vive em lc-simples-nacional, com as narracoes ja restauradas nele.
const LEI_ALIASES: Record<string, string> = {
  eme: 'lc-simples-nacional',
  EME_ESTATUTO_MICROEMPRESA: 'lc-simples-nacional',
  'estatuto-mpe': 'lc-simples-nacional',
  'pacto-san-jose-costa-rica': 'cadh',
  'pacto-san-jose': 'cadh',
  'lei-juizados-especiais': 'lje',
  'lei-eleicoes': 'lele',
  'lei-partidos': 'lpp',
  // Catalogo chama Lei de Inelegibilidades, base guarda lc-inelegibilidades.
  LINE_INELEGIBILIDADES: 'lc-inelegibilidades',
  line: 'lc-inelegibilidades',
  'lei-de-inelegibilidades': 'lc-inelegibilidades',
  // Auditoria 2026-12-16 das 138 leis: nome do catalogo diverge do nome
  // da base nestas, alias direto nao depende de sigla nem de URL oficial.
  LOC_ORGANIZACAO_CRIMINOSA: 'lei-organizacoes-criminosas',
  L8112_SERVIDORES_FEDERAIS: 'lei-servidor',
  NLL_LICITACOES: 'lei-licitacoes',
  LF_FALENCIAS: 'lei-falencia',
  LA_ARBITRAGEM: 'lei-arbitragem',
  LOMAN_LEI_ORGANICA_MAGISTRATURA: 'lc-loman',
  LPAF_PROCESSO_ADMINISTRATIVO: 'lei-processo-administrativo',
  LCP_CONTRAVENCOES_PENAIS: 'lei-contravencoes',
  LSA_SOCIEDADES_ACOES: 'lei-sa',
  LPI_PROPRIEDADE_INDUSTRIAL: 'cpi',
  LACE_ANTICORRUPCAO: 'lei-anticorrupcao',
  LPPP_PARCERIAS_PUBLICO_PRIVADAS: 'lei-ppp',
  LCSF_CRIMES_SISTEMA_FINANCEIRO: 'lei-crimes-financeiro',
  LBPS_BENEFICIOS_PREVIDENCIA: 'lei-beneficios',
  LCSS_CUSTEIO_SEGURIDADE: 'lei-custeio',
  // Pregao revogado: link antigo cai na Nova Lei de Licitacoes.
  'lei-pregao': LEI_REMOVIDA_EQUIVALENTE['lei-pregao'],
};
let _leiIndexPromise: Promise<Map<string, LeiRef>> | null = null;

const STRUCTURAL_SUFFIX_RE = /(^|[.;:)])\s+(?=(?:PARTE|LIVRO|T[ÍI]TULO|CAP[ÍI]TULO|SE[ÇC][ÃA]O|SUBSE[ÇC][ÃA]O)\s+(?:[IVXLCDM]+|[0-9]+|[ÚU]NICO|PRELIMINAR)\b)[\s\S]*$/i;

const LEGAL_LINE_START_RE = /^(?:Art(?:igo)?\s*\.|§|Parágrafo\b|[IVXLCDM]+\s*[-–—.)]|[a-z]\s*(?:\)|\s*[-–—.]\s+)|\d+\s*(?:\)|\s*[-–—.]\s+)|LIVRO\b|PARTE\b|TÍTULO\b|CAPÍTULO\b|SEÇÃO\b|SUBSEÇÃO\b)/i;
const LEGAL_NOTE_ONLY_RE = /^[([]\s*(?:Reda[çc][ãa]o|Inclu[íi]d[oa]|Acrescid[oa]|Alterad[oa]|Vide|Vig[êe]ncia|Vigente|Regulamento|Revogad[oa]|Vetado|Promulga[çc][ãa]o|Produ[çc][ãa]o\s+de\s+efeitos?)\b/i;

export function normalizeLegalLineBreaks(text: string): string {
  if (!text) return '';
  const raw = text.replace(/\r/g, '').split('\n').map(l => l.trim());
  const merged: string[] = [];
  for (const line of raw) {
    if (!line) continue;
    if (
      merged.length === 0 ||
      LEGAL_LINE_START_RE.test(line) ||
      LEGAL_NOTE_ONLY_RE.test(line)
    ) {
      merged.push(line);
    } else {
      const prev = merged[merged.length - 1];
      if (/[a-zA-ZÀ-ÿ][-–]$/.test(prev)) {
        merged[merged.length - 1] = prev.replace(/[-–]$/, '') + line;
      } else {
        merged[merged.length - 1] = prev + ' ' + line;
      }
    }
  }
  return merged.join('\n');
}

function cleanArticleText(value?: string | null): string {
  return normalizeLegalLineBreaks(
    (value || '')
      .replace(/(\d)o\b/g, '$1º')
      .replace(/°/g, 'º')
      .replace(/^(Art(?:igo)?\.?\s*\d+(?:\.\d+)*[º]?)\s*\.?\s*[-–—]([A-Za-z]{1,2})\b/i, (_, head, letter) => `${head}-${String(letter).toUpperCase()}`)
      .replace(STRUCTURAL_SUFFIX_RE, '$1')
      .trim()
  );
}

const LEI_INDEX_CACHE_KEY = 'leis_index_v1';

function readPersistedLeiIndex(): Map<string, LeiRef> | null {
  try {
    const raw = localStorage.getItem(LEI_INDEX_CACHE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Array<[string, LeiRef]>;
    if (!Array.isArray(parsed) || parsed.length === 0) return null;
    return new Map(parsed);
  } catch {
    return null;
  }
}

async function getLegacyToVMIndex(forceRefresh = false): Promise<Map<string, LeiRef>> {
  if (forceRefresh) _leiIndexPromise = null;
  if (_leiIndexPromise) return _leiIndexPromise;
  // Índice guardado no aparelho: abrir lei não espera listar mil leis
  // no Supabase antes de buscar os artigos. Atualiza por trás.
  if (!forceRefresh) {
    const persisted = readPersistedLeiIndex();
    if (persisted && persisted.size > 0) {
      _leiIndexPromise = Promise.resolve(persisted);
      // Renova a cópia guardada sem trocar a promessa em uso.
      refreshLeiIndexInBackground();
      return _leiIndexPromise;
    }
  }
  _leiIndexPromise = fetchLeiIndex();
  return _leiIndexPromise;
}

let _leiIndexRefreshing = false;
function refreshLeiIndexInBackground() {
  if (_leiIndexRefreshing) return;
  _leiIndexRefreshing = true;
  fetchLeiIndex()
    .then((map) => { if (map.size > 0) _leiIndexPromise = Promise.resolve(map); })
    .catch(() => {})
    .finally(() => { _leiIndexRefreshing = false; });
}

async function fetchLeiIndex(): Promise<Map<string, LeiRef>> {
    const res = await fetch(
      `${supabaseUrl}/rest/v1/vade_mecum_leis?select=id,slug,nome,nome_curto,planalto_url&limit=1000`,
      { headers: { apikey: supabaseKey, Authorization: `Bearer ${supabaseKey}` } }
    );
    const rows: Array<{ id: string; slug: string; nome: string; nome_curto: string | null; planalto_url: string | null }> =
      res.ok ? await res.json() : [];
    const byKey = new Map<string, LeiRef>();
    const bySlug = new Map<string, LeiRef>();
    const byPlanalto = new Map<string, LeiRef>();
    const planaltoAmbiguo = new Set<string>();
    // URL oficial com e sem compilado e a mesma lei, ex. constituicao.htm
    // no catalogo e constituicaocompilado.htm na base, caso da CF/88.
    const normPlanalto = (u: string) =>
      normName(u).replace(/compilad[oa](?=\.|$)/, '').replace(/compilad[oa]htm$/, 'htm');
    for (const r of rows) {
      if (isLeiRemovida(r.slug)) continue;
      const ref = { id: r.id, slug: r.slug };
      bySlug.set(r.slug, ref);
      // Primeira lei dona da chave fica, nome curto repetido nao rouba.
      if (!byKey.has(normName(r.nome))) byKey.set(normName(r.nome), ref);
      if (r.nome_curto && !byKey.has(normName(r.nome_curto))) byKey.set(normName(r.nome_curto), ref);
      if (!byKey.has(normName(r.slug))) byKey.set(normName(r.slug), ref);
      if (r.planalto_url) {
        const k = normPlanalto(r.planalto_url);
        const dono = byPlanalto.get(k);
        if (dono && dono.slug !== r.slug) planaltoAmbiguo.add(k);
        else byPlanalto.set(k, ref);
      }
    }
    const map = new Map<string, LeiRef>();
    for (const lei of LEIS_CATALOG) {
      // Alias direto e tabela igual ao slug da base vem antes de nome,
      // sigla e URL, sao os caminhos que nao desencontram.
      let hit: LeiRef | undefined =
        bySlug.get(LEI_ALIASES[lei.tabela_nome] || '') || bySlug.get(lei.tabela_nome);
      if (!hit) {
        const cand = [lei.nome, (lei as any).sigla, lei.id]
          .map((x) => normName(String(x || '')))
          .filter(Boolean);
        for (const key of cand) {
          hit = byKey.get(key);
          if (hit) break;
        }
      }
      // Nome do catalogo pode divergir do nome da base, a URL oficial
      // do Planalto amarra os dois registros, so quando e unica.
      if (!hit && (lei as any).url_planalto) {
        const k = normPlanalto(String((lei as any).url_planalto));
        if (!planaltoAmbiguo.has(k)) hit = byPlanalto.get(k);
      }
      if (hit) map.set(lei.tabela_nome, hit);
    }
    try {
      if (map.size > 0) localStorage.setItem(LEI_INDEX_CACHE_KEY, JSON.stringify(Array.from(map.entries())));
    } catch { /* ignore */ }
    return map;
}

async function resolveLeiRef(tabelaNome: string): Promise<LeiRef | undefined> {
  if (isLeiRemovida(tabelaNome) && !LEI_REMOVIDA_EQUIVALENTE[tabelaNome]) return undefined;
  const alias = LEI_ALIASES[tabelaNome];
  if (alias) tabelaNome = alias;
  const idx = await getLegacyToVMIndex();
  const hit = idx.get(tabelaNome);
  if (hit) return hit;
  const fresh = await getLegacyToVMIndex(true);
  const hit2 = fresh.get(tabelaNome);
  if (hit2) return hit2;
  // Fallback: pode ser um slug direto do vade_mecum_leis (ex.: estaduais)
  try {
    const res = await fetch(
      `${supabaseUrl}/rest/v1/vade_mecum_leis?select=id,slug,planalto_url&slug=eq.${encodeURIComponent(tabelaNome)}&limit=1`,
      { headers: { apikey: supabaseKey, Authorization: `Bearer ${supabaseKey}` } }
    );
    if (res.ok) {
      const rows: Array<{ id: string; slug: string; planalto_url: string | null }> = await res.json();
      if (rows[0]) {
        if (rows[0].planalto_url) DYNAMIC_PLANALTO_URLS.set(rows[0].slug, rows[0].planalto_url);
        return { id: rows[0].id, slug: rows[0].slug };
      }
    }
  } catch {}

  return undefined;
}


// Leis do catalogo que realmente tem o artigo pedido na base.
// Busca por numero nao pode listar lei pelo catalogo: Maria da Penha
// tem 46 artigos e aparecia para o art. 232. Consulta a existencia
// real em vade_mecum_artigos e devolve as tabela_nome donas do artigo.
// null = nao deu para conferir, quem chama nao mostra lista chutada.
const leisComArtigoCache = new Map<string, Promise<Set<string> | null>>();

export function fetchTabelasComArtigo(numeroRaw: string): Promise<Set<string> | null> {
  const m = String(numeroRaw || '').trim().match(/^(\d+)\s*[º°o]?\s*(?:[-–—]\s*([A-Za-z]{1,2}))?$/);
  if (!m) return Promise.resolve(new Set());
  const base = String(Number(m[1]));
  const sufixo = m[2] ? `-${m[2].toUpperCase()}` : '';
  const variantes = sufixo
    ? [`${base}${sufixo}`, `${base}º${sufixo}`]
    : [base, `${base}º`];
  const chave = variantes[0];
  const cached = leisComArtigoCache.get(chave);
  if (cached) return cached;
  const promise = (async (): Promise<Set<string> | null> => {
    try {
      const inList = variantes.map((v) => `"${v}"`).join(',');
      const [res, idx] = await Promise.all([
        fetch(
          `${supabaseUrl}/rest/v1/vade_mecum_artigos?select=lei_id&numero=in.(${encodeURIComponent(inList)})&limit=1000`,
          { headers: { apikey: supabaseKey, Authorization: `Bearer ${supabaseKey}` } },
        ),
        getLegacyToVMIndex(),
      ]);
      if (!res.ok) return null;
      const rows: Array<{ lei_id: string }> = await res.json();
      const donas = new Set(rows.map((r) => r.lei_id));
      const tabelas = new Set<string>();
      for (const [tabela, ref] of idx.entries()) {
        if (donas.has(ref.id)) tabelas.add(tabela);
      }
      return tabelas;
    } catch {
      return null;
    }
  })();
  leisComArtigoCache.set(chave, promise);
  // Falha nao fica guardada: proxima abertura tenta de novo.
  promise.then((r) => { if (r === null) leisComArtigoCache.delete(chave); });
  return promise;
}

async function fetchFromVadeMecum(leiId: string, offset: number, limit: number): Promise<ArtigoLei[]> {
  try {
    const res = await fetch(
      `${supabaseUrl}/rest/v1/vade_mecum_artigos?lei_id=eq.${leiId}&select=id,numero,texto,ordem,epigrafe,narracao_url&order=ordem.asc&offset=${offset}&limit=${limit}`,
      { headers: { apikey: supabaseKey, Authorization: `Bearer ${supabaseKey}` } }
    );
    if (!res.ok) {
      // Silencioso: rotas públicas podem chamar isso sem sessão; devolvemos vazio.
      if (res.status !== 401 && res.status !== 403) {
        console.warn('vade_mecum_artigos fetch failed', res.status);
      }
      return [];
    }
    const ct = res.headers.get('content-type') || '';
    if (!ct.includes('json')) {
      return [];
    }
    const rows = await res.json();
    return splitArtigosEmbutidos((rows || [])
      .map((r: any) => {
        const caput = cleanArticleText(r.texto);
        return {
          id: r.id,
          numero: normalizeArtigoLabel(r.numero, caput),
          caput,
          titulo: r.epigrafe || undefined,
          capitulo: undefined,
          ordem: typeof r.ordem === 'number' ? r.ordem : undefined,
          narracao_url: r.narracao_url || undefined,
        };
      })
      .filter((a: ArtigoLei) => a.caput.trim() !== ''));
  } catch (e) {
    console.error('fetchFromVadeMecum error', e);
    return [];
  }
}


export async function getLeisPorTipo(tipo: string) {
  // Tipos dinâmicos (estaduais/municipais) vêm direto do banco unificado.
  if (/^(estadual|municipal)_/.test(tipo)) {
    try {
      const res = await fetch(
        `${supabaseUrl}/rest/v1/vade_mecum_leis?select=id,slug,nome,nome_curto,categoria,planalto_url&categoria=eq.${encodeURIComponent(tipo)}&order=nome.asc&limit=1000`,
        { headers: { apikey: supabaseKey, Authorization: `Bearer ${supabaseKey}` } }
      );
      if (!res.ok) return [];
      const rows: Array<{ id: string; slug: string; nome: string; nome_curto: string | null; planalto_url: string | null }> = await res.json();
      return rows.filter(r => !isLeiRemovida(r.slug)).map(r => {
        if (r.planalto_url) DYNAMIC_PLANALTO_URLS.set(r.slug, r.planalto_url);
        return {
          id: r.id,
          nome: r.nome_curto || r.nome,
          sigla: (r.nome_curto || r.slug || '').toUpperCase(),
          descricao: r.nome,
          tipo,
          tabela_nome: r.slug,
          url_planalto: r.planalto_url || undefined,
        };
      });


    } catch { return []; }
  }
  return _getLeisPorTipo(tipo);
}


export function getTodosOsTipos(): string[] {
  return ['constituicao', 'codigo', 'estatuto', 'lei-especial', 'previdenciario', 'lei-ordinaria', 'decreto', 'sumula'];
}

// In-memory cache
const artigosCache = new Map<string, ArtigoLei[]>();

function normalizeArtigoLabel(value?: string | null, caput?: string | null): string {
  const raw = (value || '').trim();
  if (!raw) return '';

  let normalized = raw
    .replace(/°/g, 'º')
    .replace(/^(Art\.\s*)?(\d+)o\b/i, '$1$2º')
    .replace(/^(Art\.\s*)?(\d+)\s*º?\s*\.?\s*[-–—]([A-Za-z]{1,2})\b/i, (_, prefix = '', numero, sufixo) => {
      const artigoNumero = Number(numero);
      const ord = artigoNumero >= 1 && artigoNumero <= 9 ? 'º' : '';
      return `${prefix}${artigoNumero}${ord}-${String(sufixo).toUpperCase()}`;
    });

  // Se o numero não tiver sufixo de letra, verifica se o caput começa com "Art. 3º-A" / "Art. 3º. -A"
  if (caput && !/-[A-Z]{1,2}$/i.test(normalized)) {
    const caputSuffixMatch = caput.match(
      /^Art(?:igo)?\.?\s*(\d+(?:\.\d+)*)\s*[º°o]?\s*\.?\s*[-–—]([A-Za-z]{1,2})\b/i
    );
    if (caputSuffixMatch) {
      const baseNum = caputSuffixMatch[1];
      const letter = caputSuffixMatch[2].toUpperCase();
      const plainNum = normalized.replace(/^Art\.\s*/i, '').replace(/[º°]$/g, '').trim();
      if (plainNum === baseNum) {
        const hasPrefix = /^Art\.\s*/i.test(normalized);
        const n = Number(baseNum.replace(/\./g, ''));
        const ord = n >= 1 && n <= 9 ? 'º' : '';
        return `${hasPrefix ? 'Art. ' : ''}${baseNum}${ord}-${letter}`;
      }
    }
  }

  const plainMatch = normalized.match(/^(Art\.\s*)?(\d+)$/i);
  if (plainMatch) {
    const prefix = plainMatch[1] || '';
    const artigoNumero = Number(plainMatch[2]);
    return artigoNumero >= 1 && artigoNumero <= 9
      ? `${prefix}${artigoNumero}º`
      : `${prefix}${artigoNumero}`;
  }

  return normalized;
}

// Leis Ordinárias por ano
export const ANOS_LEIS_ORDINARIAS = [2026];
export const ANOS_DECRETOS = [2026];

export interface LeiOrdinaria {
  id: string;
  numero_lei: string;
  data_publicacao: string | null;
  ementa: string;
  url: string | null;
  ano: number;
  ordem: number;
  texto_completo: string | null;
  explicacao?: string | null;
}

const leisCache = new Map<string, LeiOrdinaria[]>();

export async function fetchLeisOrdinariasPorAno(ano: number): Promise<LeiOrdinaria[]> {
  const key = `leis:${ano}`;
  if (leisCache.has(key)) return leisCache.get(key)!;
  const res = await fetch(
    `${supabaseUrl}/rest/v1/leis_ordinarias?ano=eq.${ano}&select=id,numero_lei,data_publicacao,ementa,url,ano,ordem,texto_completo&order=ordem.desc&limit=10000`,
    {
      headers: {
        apikey: supabaseKey,
        Authorization: `Bearer ${supabaseKey}`,
      },
    }
  );

  if (!res.ok) {
    console.error(`Erro ao buscar leis ordinárias de ${ano}:`, res.status);
    return [];
  }

  const data: LeiOrdinaria[] = await res.json();
  leisCache.set(key, data);
  return data;
}

export async function fetchDecretosPorAno(ano: number): Promise<LeiOrdinaria[]> {
  const key = `decretos:${ano}`;
  if (leisCache.has(key)) return leisCache.get(key)!;
  const res = await fetch(
    `${supabaseUrl}/rest/v1/decretos?ano=eq.${ano}&select=id,numero_lei,data_publicacao,ementa,url,ano,ordem,texto_completo&order=ordem.desc&limit=10000`,
    {
      headers: {
        apikey: supabaseKey,
        Authorization: `Bearer ${supabaseKey}`,
      },
    }
  );

  if (!res.ok) {
    console.error(`Erro ao buscar decretos de ${ano}:`, res.status);
    return [];
  }

  const data2: LeiOrdinaria[] = await res.json();
  leisCache.set(key, data2);
  return data2;
}

export function getCachedArtigos(tabelaNome: string): ArtigoLei[] | null {
  const cached = artigosCache.get(tabelaNome) || null;
  return cached ? splitArtigosEmbutidos(cached).map((artigo) => ({ ...artigo, numero: normalizeArtigoLabel(artigo.numero, artigo.caput) })) : null;
}

export async function fetchArtigosLei(_leiId: string, tabelaNome?: string | null): Promise<ArtigoLei[]> {
  if (!tabelaNome) return [];
  const cached = artigosCache.get(tabelaNome);
  if (cached) return splitArtigosEmbutidos(cached).map((artigo) => ({ ...artigo, numero: normalizeArtigoLabel(artigo.numero, artigo.caput) }));
  return fetchArtigosPaginado(tabelaNome, 0, 2000);
}

export async function fetchArtigosInstant(tabelaNome: string, count = 10): Promise<ArtigoLei[]> {
  const cached = artigosCache.get(tabelaNome);
  if (cached) return cached.slice(0, count).map((a) => ({ ...a, numero: normalizeArtigoLabel(a.numero, a.caput) }));

  // Bundle nativo — se existir JSON embutido no APK, usa direto (offline, instantâneo).
  try {
    const { loadManifest, loadBundledLei, getBundleSlugForTabela } = await import('@/services/lawsBundle');
    const manifest = await loadManifest();
    if (manifest) {
      const slug = getBundleSlugForTabela(tabelaNome);
      if (slug) {
        const bundled = await loadBundledLei(slug);
        if (bundled && bundled.length > 0) {
          artigosCache.set(tabelaNome, bundled);
          setPersistedArtigosCache(tabelaNome, bundled);
          return bundled.slice(0, count);
        }
      }
    }
  } catch { /* segue pro fallback remoto */ }

  // Tenta primeiro na base unificada
  try {
    const ref = await resolveLeiRef(tabelaNome);
    if (ref) {
      const rows = await fetchFromVadeMecum(ref.id, 0, count);
      if (rows.length > 0 && !isPartialArtigos(rows)) return rows;
      if (rows.length > 0) {
        const bundled = await fetchBundledLeiFallback(ref.slug);
        if (bundled.length > rows.length) return bundled.slice(0, count);
        return rows;
      }
    }
  } catch (e) { console.error('vm instant', e); }

  try {
    const res = await fetch(
      `${supabaseUrl}/rest/v1/${encodeURIComponent(tabelaNome)}?select=id,numero,rotulo,texto,ordem_numero,titulo,capitulo&order=ordem_numero.asc&offset=0&limit=${count}`,
      {
        headers: {
          apikey: supabaseKey,
          Authorization: `Bearer ${supabaseKey}`,
        },
      }
    );

    if (!res.ok) return [];
    const ct = res.headers.get('content-type') || '';
    if (!ct.includes('json')) return [];
    const data = await res.json();
    return splitArtigosEmbutidos((data || [])
      .map((row: any) => ({
        id: row.id,
        numero: normalizeArtigoLabel(row.rotulo || row.numero),
        caput: cleanArticleText(row.texto || row.caput),
        titulo: row.titulo || undefined,
        capitulo: row.capitulo || undefined,
        ordem: typeof row.ordem_numero === 'number' ? row.ordem_numero : undefined,
      }))
      .filter((a: ArtigoLei) => a.caput.trim() !== ''));
  } catch (e) {
    console.error('fetchArtigosInstant legacy fallback error', e);
    return [];
  }
}



// Uma lei completa comeca no artigo 1 ou em linha estrutural. Resultado
// curto comecando em artigo alto e base parcial, como o CPC em 2026-12-14:
// 27 linhas na base unificada, primeiro artigo 344, e a tela mostrava so
// esse pedaco sem nunca buscar outra fonte.
export function isPartialArtigos(artigos: ArtigoLei[]): boolean {
  if (!artigos.length || artigos.length >= 100) return false;
  const firstNumeric = artigos.find((a) => /^\d/.test((a.numero || '').trim()));
  if (!firstNumeric) return false;
  const n = Number((firstNumeric.numero || '').replace(/[^0-9]/g, ''));
  return Number.isFinite(n) && n > 1;
}

async function fetchBundledLeiFallback(slug: string): Promise<ArtigoLei[]> {
  try {
    const { temBundleNativo } = await import('@/services/lawsBundle');
    if (!temBundleNativo()) return [];
    const res = await fetch(`/laws-bundle/${encodeURIComponent(slug)}.json`, { cache: 'force-cache' });
    if (!res.ok) return [];
    const raw = await res.json();
    if (!Array.isArray(raw)) return [];
    return splitArtigosEmbutidos(raw
      .map((r: any) => ({
        id: r.id,
        numero: normalizeArtigoLabel(r.numero, r.texto),
        caput: cleanArticleText(r.texto),
        titulo: r.epigrafe || undefined,
        capitulo: undefined,
        ordem: typeof r.ordem === 'number' ? r.ordem : undefined,
      }))
      .filter((a: ArtigoLei) => a.caput.trim() !== ''));
  } catch {
    return [];
  }
}

export async function fetchArtigosPaginado(tabelaNome: string, offset: number, limit: number): Promise<ArtigoLei[]> {
  // 0) Bundle nativo — se existir manifest e essa lei tiver JSON embutido, usa direto.
  //    Isso vale para todos os offsets em builds Android (o arquivo é servido do APK).
  try {
    const { loadManifest, loadBundledLei, getBundleSlugForTabela } = await import('@/services/lawsBundle');
    const manifest = await loadManifest();
    if (manifest) {
      const slug = getBundleSlugForTabela(tabelaNome);
      if (slug) {
        const bundled = await loadBundledLei(slug);
        if (bundled && bundled.length > 0) {
          if (offset === 0) {
            artigosCache.set(tabelaNome, bundled);
            setPersistedArtigosCache(tabelaNome, bundled);
          }
          return bundled.slice(offset, offset + limit);
        }
      }
    }
  } catch (e) { /* segue pro fetch remoto */ }

  // Tenta primeiro na base unificada
  try {
    const ref = await resolveLeiRef(tabelaNome);
    if (ref) {
      // Paginação em blocos de 1000 (limite do PostgREST)
      const pageSize = 1000;
      const all: ArtigoLei[] = [];
      let cursor = offset;
      const target = Math.min(limit, 10000);
      while (all.length < target) {
        const remaining = target - all.length;
        const take = Math.min(pageSize, remaining);
        const rows = await fetchFromVadeMecum(ref.id, cursor, take);
        all.push(...rows);
        if (rows.length < take) break;
        cursor += take;
      }
      // Base unificada parcial nao vence fonte completa: tenta o bundle
      // da lei e, se ele for maior, usa e guarda ele no cache.
      if (offset === 0 && isPartialArtigos(all)) {
        const bundled = await fetchBundledLeiFallback(ref.slug);
        if (bundled.length > all.length) {
          artigosCache.set(tabelaNome, bundled);
          setPersistedArtigosCache(tabelaNome, bundled);
          return bundled.slice(0, Math.min(limit, 10000));
        }
      }
      if (all.length > 0 && offset === 0) {
        artigosCache.set(tabelaNome, all);
        setPersistedArtigosCache(tabelaNome, all);
      }
      if (all.length > 0) return all;
    }
  } catch (e) { console.error('vm paginado', e); }

  try {
    const res = await fetch(
      `${supabaseUrl}/rest/v1/${encodeURIComponent(tabelaNome)}?select=id,numero,rotulo,texto,ordem_numero,titulo,capitulo&order=ordem_numero.asc&offset=${offset}&limit=${limit}`,
      {
        headers: {
          apikey: supabaseKey,
          Authorization: `Bearer ${supabaseKey}`,
        },
      }
    );

    if (!res.ok) {
      console.error(`Erro ao buscar de ${tabelaNome}:`, res.status);
      return [];
    }
    const ct = res.headers.get('content-type') || '';
    if (!ct.includes('json')) {
      console.error(`Erro ao buscar de ${tabelaNome}: resposta não-JSON (${ct})`);
      return [];
    }
    const data = await res.json();

    const artigos = splitArtigosEmbutidos((data || [])
      .map((row: any) => ({
        id: row.id,
        numero: normalizeArtigoLabel(row.rotulo || row.numero),
        caput: cleanArticleText(row.texto || row.caput),
        titulo: row.titulo || undefined,
        capitulo: row.capitulo || undefined,
        ordem: typeof row.ordem_numero === 'number' ? row.ordem_numero : undefined,
      }))
      .filter((a: ArtigoLei) => a.caput.trim() !== ''));

    if (offset === 0) {
      artigosCache.set(tabelaNome, artigos);
      setPersistedArtigosCache(tabelaNome, artigos);
    }

    return artigos;
  } catch (e) {
    console.error(`fetchArtigosPaginado (${tabelaNome}) error`, e);
    return [];
  }
}


export function setCachedArtigos(tabelaNome: string, artigosBrutos: ArtigoLei[]) {
  const artigos = splitArtigosEmbutidos(artigosBrutos);
  artigosCache.set(tabelaNome, artigos);
  setPersistedArtigosCache(tabelaNome, artigos);
  // Auto-aquece o cache de novidades para abertura instantânea do carrossel
  import('@/lib/novidadesCache').then(({ parseNovidadesFromArtigos, saveCachedNovidades, getCachedNovidades }) => {
    if (!getCachedNovidades(tabelaNome)) {
      const nov = parseNovidadesFromArtigos(artigos);
      if (nov && nov.length > 0) saveCachedNovidades(tabelaNome, nov);
    }
  }).catch(() => {});
}

export function hasCachedArtigos(tabelaNome: string): boolean {
  const c = artigosCache.get(tabelaNome);
  return !!c && c.length > 0;
}

/**
 * Stale-while-revalidate loader.
 * Returns persisted (IndexedDB) artigos instantly if available, and
 * kicks a background revalidation. Falls back to null if nothing is stored.
 */
export async function loadPersistedArtigos(tabelaNome: string): Promise<ArtigoLei[] | null> {
  // Memory hit first — synchronous fast path
  const mem = artigosCache.get(tabelaNome);
  if (mem && mem.length > 0) {
    return splitArtigosEmbutidos(mem).map((a) => ({ ...a, numero: normalizeArtigoLabel(a.numero, a.caput) }));
  }
  try {
    const persisted = await getPersistedArtigosCache(tabelaNome);
    if (persisted && persisted.length > 0 && !isPartialArtigos(persisted as ArtigoLei[])) {
      // Warm memory cache
      const corrigidos = splitArtigosEmbutidos(persisted as ArtigoLei[]);
      artigosCache.set(tabelaNome, corrigidos);
      if (corrigidos.length !== persisted.length) setPersistedArtigosCache(tabelaNome, corrigidos);
      return corrigidos.map((a) => ({ ...a, numero: normalizeArtigoLabel(a.numero, a.caput) }));
    }
  } catch { /* ignore */ }
  return null;
}

// Prefetch all artigos from LEIS_CATALOG with controlled concurrency
let prefetchPromise: Promise<void> | null = null;

// Priority tables to prefetch first (most used laws)
const PRIORITY_TABLES = new Set([
  'CF88_CONSTITUICAO_FEDERAL', 'CP_CODIGO_PENAL', 'CC_CODIGO_CIVIL',
  'CPC_CODIGO_PROCESSO_CIVIL', 'CPP_CODIGO_PROCESSO_PENAL',
  'CLT_CONSOLIDACAO_LEIS_TRABALHO', 'CDC_CODIGO_DEFESA_CONSUMIDOR',
  'CTN_CODIGO_TRIBUTARIO_NACIONAL', 'ECA_ESTATUTO_CRIANCA_ADOLESCENTE',
  'CTB_CODIGO_TRANSITO_BRASILEIRO',
]);

// Boot: apenas hidrata em memória o cache já persistido em IndexedDB para as leis
// prioritárias — SEM fazer requisições à rede. O prefetch remoto de "todas as leis"
// era o principal ofensor de egress (217k chamadas a vade_mecum_artigos por ciclo).
// Agora só buscamos remotamente quando o usuário abre a lei de fato.
if (typeof window !== 'undefined') {
  const kick = () => {
    // Indexa a ponte legacy→VM só quando algo pedir (lazy)
    // e hidrata cache local sem tráfego de rede.
    (async () => {
      for (const tabela of PRIORITY_TABLES) {
        if (artigosCache.has(tabela)) continue;
        try {
          const persisted = await getPersistedArtigosCache(tabela);
          if (persisted && persisted.length > 0) {
            artigosCache.set(tabela, splitArtigosEmbutidos(persisted as ArtigoLei[]));
            import('@/lib/novidadesCache').then(({ parseNovidadesFromArtigos, saveCachedNovidades, getCachedNovidades }) => {
              if (!getCachedNovidades(tabela)) {
                const nov = parseNovidadesFromArtigos(persisted as ArtigoLei[]);
                if (nov && nov.length > 0) saveCachedNovidades(tabela, nov);
              }
            }).catch(() => {});
          }
        } catch { /* ignore */ }
      }
    })();
  };
  const w = window as any;
  if (typeof w.requestIdleCallback === 'function') {
    w.requestIdleCallback(kick, { timeout: 4000 });
  } else {
    setTimeout(kick, 2000);
  }
}


// Prefetch tables by type for contextual priority
// Economia de dados: sem prefetch remoto em Save-Data ou rede 2G.
function prefetchRemotoPermitido(): boolean {
  try {
    const conn = (navigator as any)?.connection;
    if (!conn) return true;
    if (conn.saveData) return false;
    return !/^(slow-)?2g$/i.test(String(conn.effectiveType || ''));
  } catch { return true; }
}

export function prefetchByTipo(tipo: string, concurrency = 4): Promise<void> {
  if (!prefetchRemotoPermitido()) return Promise.resolve();
  const tabelas = LEIS_CATALOG.filter(l => l.tipo === tipo && !artigosCache.has(l.tabela_nome));
  if (!tabelas.length) return Promise.resolve();
  let i = 0;
  const worker = async () => {
    while (i < tabelas.length) {
      const lei = tabelas[i++];
      if (!lei || artigosCache.has(lei.tabela_nome)) continue;
      try { await fetchArtigosPaginado(lei.tabela_nome, 0, 2000); } catch {}
    }
  };
  return Promise.all(Array.from({ length: Math.min(concurrency, tabelas.length) }, () => worker())).then(() => {});
}

export function prefetchAllArtigos(concurrency = 4, priorityOnly = false): Promise<void> {
  if (!prefetchRemotoPermitido()) return Promise.resolve();
  if (priorityOnly && prefetchPromise) return prefetchPromise;
  if (!priorityOnly && _fullPrefetchPromise) return _fullPrefetchPromise;

  const promise = (async () => {
    // Carrega o índice legacy→VM 1× e filtra o catálogo:
    // só prefetcha leis que tenham mapeamento no vade_mecum_leis ou bundle nativo.
    // Isso elimina a rajada de 404s (LCI_*, LINE_*, LAI_*, ...) no boot.
    let vmIndex: Map<string, LeiRef> | null = null;
    try { vmIndex = await getLegacyToVMIndex(); } catch { /* segue com null */ }

    let bundleSlugs: ((t: string) => string | null) | null = null;
    try {
      const mod = await import('@/services/lawsBundle');
      const manifest = await mod.loadManifest();
      if (manifest) bundleSlugs = (t) => mod.getBundleSlugForTabela(t);
    } catch { /* opcional */ }

    const queue = LEIS_CATALOG.filter(lei => {
      if (artigosCache.has(lei.tabela_nome)) return false;
      if (priorityOnly && !PRIORITY_TABLES.has(lei.tabela_nome)) return false;
      if (!priorityOnly && PRIORITY_TABLES.has(lei.tabela_nome)) return false;
      // Existe no VM unificado ou no bundle nativo? Caso contrário, pula
      // (a tabela legacy correspondente não existe mais e só gera 404).
      const hasVM = vmIndex?.has(lei.tabela_nome) ?? false;
      const hasBundle = bundleSlugs?.(lei.tabela_nome) != null;
      return hasVM || hasBundle;
    });
    let i = 0;

    const worker = async () => {
      while (i < queue.length) {
        const lei = queue[i++];
        if (!lei || artigosCache.has(lei.tabela_nome)) continue;
        try {
          await fetchArtigosPaginado(lei.tabela_nome, 0, 2000);
        } catch (e) {
          // Silently skip tables that don't exist yet
        }
      }
    };

    await Promise.all(Array.from({ length: concurrency }, () => worker()));
  })();

  if (priorityOnly) {
    prefetchPromise = promise;
  } else {
    _fullPrefetchPromise = promise;
  }

  return promise;
}

let _fullPrefetchPromise: Promise<void> | null = null;

export function getLeisCatalog() {
  return LEIS_CATALOG;
}

// Map dinâmico slug -> URL do portal (para leis estaduais/municipais que não estão no LEIS_CATALOG estático).
const DYNAMIC_PLANALTO_URLS = new Map<string, string>();

export function getPlanaltoUrl(tabelaNome: string): string | null {
  const din = DYNAMIC_PLANALTO_URLS.get(tabelaNome);
  if (din) return din;
  const lei = LEIS_CATALOG.find(l => l.tabela_nome === tabelaNome);
  return lei?.url_planalto || null;
}

export function buildPlanaltoArticleUrl(tabelaNome: string, artigoNumero: string): string | null {
  const baseUrl = getPlanaltoUrl(tabelaNome);
  if (!baseUrl) return null;
  // Portais estaduais/municipais não usam #artN — devolve só a URL base.
  if (!/planalto\.gov\.br/i.test(baseUrl)) return baseUrl;
  const match = artigoNumero.match(/Art\.\s*(\d+)[º°]?(?:-([A-Z]))?/i);
  if (!match) return baseUrl;
  const num = match[1];
  const suffix = match[2] ? match[2].toLowerCase() : '';
  return `${baseUrl}#art${num}${suffix}`;
}

