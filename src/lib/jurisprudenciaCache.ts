import { LEIS_SUPABASE_URL, leisAuthHeaders, leisSupabase } from '@/lib/legislacaoBackend';
import { supabase } from '@/integrations/supabase/client';
import { LEIS_CATALOG } from '@/data/leisCatalog';

export interface JurisCategoriaCache {
  codigo: string;
  label: string;
  tribunal: string;
  itens: any[];
}

export interface JurisCacheEntry {
  leiInfo: { corpus_lei_id: number; nome_exibicao: string } | null;
  categorias: JurisCategoriaCache[];
  totalItens: number;
  savedAt: number;
}

const memory = new Map<string, JurisCacheEntry>();
const inflight = new Map<string, Promise<JurisCacheEntry | null>>();

const key = (slug: string, numero: string) => `juris:v1:${slug}:${numero}`;

export function readJurisCache(slug: string, numero: string): JurisCacheEntry | null {
  const k = key(slug, numero);
  const mem = memory.get(k);
  if (mem) return mem;
  try {
    const raw = localStorage.getItem(k);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as JurisCacheEntry;
    memory.set(k, parsed);
    return parsed;
  } catch {
    return null;
  }
}

export function writeJurisCache(slug: string, numero: string, entry: JurisCacheEntry) {
  const k = key(slug, numero);
  memory.set(k, entry);
  try {
    localStorage.setItem(k, JSON.stringify(entry));
  } catch {
    /* ignore quota */
  }
}

async function resolveMapa(slug: string) {
  const catalogHit = LEIS_CATALOG.find(
    (l) =>
      l.id.toLowerCase() === slug.toLowerCase() ||
      l.tabela_nome.toLowerCase() === slug.toLowerCase() ||
      l.sigla.toLowerCase() === slug.toLowerCase()
  );

  const candidateSlugs = Array.from(
    new Set(
      [
        slug,
        slug.toLowerCase(),
        catalogHit?.id,
        catalogHit?.tabela_nome,
        catalogHit ? `estatuto-${catalogHit.id}` : null,
        catalogHit ? `lei-${catalogHit.id}` : null,
        catalogHit ? `codigo-${catalogHit.id}` : null,
      ].filter(Boolean) as string[]
    )
  );

  const { data: maps } = await leisSupabase
    .from('jurisprudencia_leis_map')
    .select('corpus_lei_id, nome_exibicao, ativo')
    .in('slug_local', candidateSlugs);

  const active = maps?.find((m) => m.ativo);
  if (active) {
    return { corpus_lei_id: active.corpus_lei_id as number, nome_exibicao: active.nome_exibicao as string };
  }
  return null;
}

async function fetchCorpus(corpus_lei_id: number, numero: string, force = false) {
  if (corpus_lei_id === -1) return { categorias: [], total_itens: 0 };
  const resp = await fetch(`${LEIS_SUPABASE_URL}/functions/v1/corpus927-fetch`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      ...leisAuthHeaders(),
    },
    body: JSON.stringify({ corpus_lei_id, numero_artigo: numero, force }),
  });
  const json = await resp.json().catch(() => ({}));
  if (!resp.ok) throw new Error(json?.error || 'Erro ao consultar jurisprudência');
  return json;
}

/**
 * Revalida em background. Se não houver mapa ainda, apenas retorna null
 * (a descoberta continua sendo feita na tela, com overlay).
 */
export async function revalidateJurisprudencia(
  slug: string,
  numero: string,
  force = false
): Promise<JurisCacheEntry | null> {
  const cached = readJurisCache(slug, numero);
  const mapaPromise = cached?.leiInfo
    ? Promise.resolve(cached.leiInfo)
    : resolveMapa(slug);
  const mapa = await mapaPromise;
  if (!mapa) return null;
  const json = await fetchCorpus(mapa.corpus_lei_id, numero, force);
  const entry: JurisCacheEntry = {
    leiInfo: mapa,
    categorias: json.categorias || [],
    totalItens: json.total_itens || 0,
    savedAt: Date.now(),
  };
  writeJurisCache(slug, numero, entry);
  return entry;
}

/** Dispara em background, deduplicado. Silencia erros. */
export function prefetchJurisprudenciaArtigo(slug?: string | null, numero?: string | number | null) {
  if (!slug || numero == null) return;
  const num = numeroCorpus(numero);
  const k = key(slug, num);
  if (inflight.has(k)) return;
  const cached = readJurisCache(slug, num);
  const fresh = cached && Date.now() - cached.savedAt < 24 * 60 * 60 * 1000;
  if (fresh) return;
  const p = revalidateJurisprudencia(slug, num).catch(() => null).finally(() => {
    inflight.delete(k);
  });
  inflight.set(k, p);
}

/** Número na forma que a API do Corpus927 espera: sem ordinal e sem ponto de milhar. */
export function numeroCorpus(numero: string | number): string {
  return String(numero).replace(/[º°]/g, '').replace(/\.(?=\d{3}\b)/g, '').trim();
}

/**
 * Descobre o vínculo da lei no Corpus927 quando ainda não há mapa salvo,
 * mesmo caminho da tela cheia de jurisprudência. Retorna null sem vínculo
 * confiável, nunca inventa correspondência.
 */
async function descobrirLeiCorpus(slug: string) {
  const catalogHit = LEIS_CATALOG.find(
    (l) =>
      l.id.toLowerCase() === slug.toLowerCase() ||
      l.tabela_nome.toLowerCase() === slug.toLowerCase() ||
      l.sigla.toLowerCase() === slug.toLowerCase()
  );
  const { data: lei } = await leisSupabase
    .from('vade_mecum_leis')
    .select('slug, nome, numero_lei, ano_lei')
    .or(`slug.eq.${slug},tabela_nome.eq.${slug}`)
    .maybeSingle();
  const nomeBusca = lei?.nome || catalogHit?.nome || slug;
  const numeroLei = lei?.numero_lei || catalogHit?.descricao?.match(/\d[\d.]*/)?.[0] || null;
  try {
    const resp = await fetch(`${LEIS_SUPABASE_URL}/functions/v1/corpus927-descobrir`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', ...leisAuthHeaders() },
      body: JSON.stringify({
        slug_local: slug,
        nome: nomeBusca,
        numero_lei: numeroLei,
        ano_lei: lei?.ano_lei || null,
        apply: true,
      }),
    });
    const json = await resp.json().catch(() => ({}));
    if (!resp.ok || !json.confident || !json.matched) return null;
    return {
      corpus_lei_id: json.matched.corpus_lei_id as number,
      nome_exibicao: nomeBusca || json.matched.nome,
    };
  } catch {
    return null;
  }
}

/**
 * Busca precedentes reais do artigo na API do Corpus927, regra de Mason em
 * 2026-12-16: jurisprudência da aba vem dessa API, nunca de texto gerado.
 * Usa cache local quando fresco, revalida quando velho e descobre o vínculo
 * da lei quando o mapa ainda não existe. Lei sem vínculo ou sem precedente
 * retorna entrada vazia, para a tela mostrar estado vazio honesto.
 */
export async function buscarJurisprudenciaCorpus(
  slug: string,
  numero: string | number
): Promise<JurisCacheEntry> {
  const num = numeroCorpus(numero);
  const cached = readJurisCache(slug, num);
  if (cached && Date.now() - cached.savedAt < 24 * 60 * 60 * 1000) return cached;
  const mapa = cached?.leiInfo || (await resolveMapa(slug)) || (await descobrirLeiCorpus(slug));
  if (!mapa || mapa.corpus_lei_id === -1) {
    return { leiInfo: mapa, categorias: [], totalItens: 0, savedAt: Date.now() };
  }
  const json = await fetchCorpus(mapa.corpus_lei_id, num);
  const entry: JurisCacheEntry = {
    leiInfo: mapa,
    categorias: json.categorias || [],
    totalItens: json.total_itens || 0,
    savedAt: Date.now(),
  };
  writeJurisCache(slug, num, entry);
  return entry;
}
