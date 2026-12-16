import { useEffect, useState } from 'react';

/**
 * Busca por termo nos artigos, com slugs e pesos por artigo.
 *
 * O indice public/busca-artigos.json e gerado artigo por artigo a partir
 * de vade_mecum_artigos: tema do artigo, slugs do que ele trata,
 * sinonimos na linguagem do aluno e da pessoa comum, por exemplo briga
 * puxando rixa e lesao corporal, e peso base por lei, epigrafe e
 * incidencia em prova. A mesma base vai para a tabela
 * artigo_busca_slugs no banco, ver migration
 * 20261216190000_artigo_busca_slugs.sql.
 */

export interface ArtigoTermoResultado {
  leiSlug: string;
  leiNome: string;
  catalogoId: string | null;
  tipo: string;
  tabelaNome: string;
  descricao: string;
  numero: string;
  tema: string;
  score: number;
}

type Indice = {
  leis: [string, string, string | null, string, string, string][];
  artigos: [number, string, string, number, string][];
};

let indicePromise: Promise<Indice> | null = null;
function carregarIndice(): Promise<Indice> {
  if (!indicePromise) {
    const base = import.meta.env.BASE_URL || '/';
    indicePromise = fetch(`${base.replace(/\/?$/, '/')}busca-artigos.json`, { cache: 'force-cache' })
      .then((r) => {
        if (!r.ok) throw new Error(String(r.status));
        return r.json() as Promise<Indice>;
      })
      .catch((e) => {
        indicePromise = null;
        throw e;
      });
  }
  return indicePromise;
}

const norm = (s: string) =>
  (s || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();

export function buscarNoIndice(idx: Indice, q: string, limite = 30): ArtigoTermoResultado[] {
  const termo = norm(q);
  if (termo.length < 3) return [];
  const slugQ = termo.replace(/ /g, '-');
  const palavras = termo.split(' ').filter((w) => w.length >= 3);
  const out: ArtigoTermoResultado[] = [];
  for (const [li, numero, tema, pesoBase, termos] of idx.artigos) {
    let score = 0;
    for (const t of termos.split(' ')) {
      const sep = t.lastIndexOf(':');
      const slug = t.slice(0, sep);
      const peso = Number(t.slice(sep + 1));
      if (slug === slugQ) score += peso * 2;
      else if (palavras.includes(slug)) score += peso;
    }
    const temaN = norm(tema);
    if (temaN === termo) score += 120;
    else if (temaN.includes(termo)) score += 70;
    if (score <= 0) continue;
    const [leiSlug, leiNome, catalogoId, tipo, tabelaNome, descricao] = idx.leis[li];
    out.push({
      leiSlug, leiNome, catalogoId, tipo, tabelaNome, descricao,
      numero, tema, score: score + pesoBase,
    });
  }
  return out.sort((a, b) => b.score - a.score).slice(0, limite);
}

export function useBuscaArtigosTermo(termo: string, ativo: boolean) {
  const [resultados, setResultados] = useState<ArtigoTermoResultado[]>([]);
  const [loading, setLoading] = useState(false);
  const [erro, setErro] = useState(false);

  useEffect(() => {
    const q = termo.trim();
    if (!ativo || q.length < 3) {
      setResultados([]);
      setLoading(false);
      setErro(false);
      return;
    }
    let vivo = true;
    setLoading(true);
    const t = setTimeout(() => {
      carregarIndice()
        .then((idx) => {
          if (!vivo) return;
          setResultados(buscarNoIndice(idx, q));
          setErro(false);
        })
        .catch(() => {
          if (!vivo) return;
          setResultados([]);
          setErro(true);
        })
        .finally(() => {
          if (vivo) setLoading(false);
        });
    }, 220);
    return () => {
      vivo = false;
      clearTimeout(t);
    };
  }, [termo, ativo]);

  return { resultados, loading, erro };
}
