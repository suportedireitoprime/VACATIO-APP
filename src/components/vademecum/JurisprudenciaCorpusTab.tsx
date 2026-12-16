import React, { useEffect, useMemo, useState } from 'react';
import { ArrowRight, ExternalLink, Loader2, RefreshCw } from 'lucide-react';
import {
  buscarJurisprudenciaCorpus,
  type JurisCacheEntry,
} from '@/lib/jurisprudenciaCache';

// Aba Jurisprudência ligada na API do Corpus927, regra de Mason em
// 2026-12-16: precedente tem que ser real, vindo dessa API, com o link
// mostrando para onde redireciona antes do clique. Conteúdo gerado e salvo
// em artigo_ai_cache não aparece mais aqui. Sem precedente na API, estado
// vazio honesto. Apresentação no padrão das abas, vermelho no nível
// principal e amarelo âmbar no destaque.

interface ItemCorpus {
  id?: number | string;
  titulo?: string;
  numero_processo?: string;
  conteudo?: string;
  teses?: string[];
  tese?: string;
  ementa?: string;
  descricao?: string;
  data_publicacao?: string | null;
  url_origem?: string;
}

interface LinhaPrecedente {
  tribunal: string;
  categoria: string;
  item: ItemCorpus;
}

const GRIFO =
  'bg-yellow-300 text-neutral-900 rounded-[4px] px-1 py-[1px] shadow-[inset_0_-2px_0_rgba(245,158,11,0.95)] [box-decoration-break:clone]';

function prioridadeCategoria(label: string): number {
  const l = label.toLowerCase();
  if (l.includes('súmula') || l.includes('sumula')) return 0;
  if (l.includes('repercussão') || l.includes('repercussao')) return 1;
  if (l.includes('repetitivo')) return 2;
  if (l.includes('teses')) return 3;
  if (l.includes('arguição') || l.includes('arguicao') || l.includes('ação direta') || l.includes('acao direta')) return 4;
  if (l.includes('agrupado')) return 5;
  return 6;
}

function textoLimpo(raw?: string | null): string {
  if (!raw) return '';
  return raw
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/gi, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/&quot;/gi, '"')
    .replace(/\s+/g, ' ')
    .trim();
}

function resumoItem(item: ItemCorpus): string {
  const bruto =
    item.tese ||
    (Array.isArray(item.teses) ? item.teses.join(' ') : '') ||
    item.ementa ||
    item.descricao ||
    item.conteudo ||
    '';
  const limpo = textoLimpo(bruto);
  return limpo.length > 420 ? `${limpo.slice(0, 420).trim()}…` : limpo;
}

function dataBR(raw?: string | null): string {
  if (!raw) return '';
  const m = String(raw).match(/^(\d{4})-(\d{2})-(\d{2})/);
  return m ? `${m[3]}/${m[2]}/${m[1]}` : '';
}

/** Destino oficial do precedente, com domínio para mostrar antes do clique. */
function destinoItem(item: ItemCorpus): { href: string; dominio: string } | null {
  const url = (item.url_origem || '').trim();
  if (!/^https?:\/\//i.test(url)) return null;
  try {
    const u = new URL(url);
    // Busca genérica do SCON sem termo não leva ao julgado. Completa com o
    // número do processo, no mesmo domínio oficial do STJ.
    if (/scon\.stj\.jus\.br$/i.test(u.hostname) && !u.searchParams.get('livre')) {
      const termo = textoLimpo(item.titulo || item.numero_processo || '');
      if (termo) u.searchParams.set('livre', termo);
    }
    return { href: u.toString(), dominio: u.hostname.replace(/^www\./, '') };
  } catch {
    return null;
  }
}

interface Props {
  tabelaNome?: string;
  artigoNumero?: string;
  onExploreMore?: () => void;
  fontSize?: number;
}

export const JurisprudenciaCorpusTab: React.FC<Props> = ({
  tabelaNome,
  artigoNumero,
  onExploreMore,
  fontSize = 15,
}) => {
  const size = Math.max(14, Math.min(Math.round(fontSize * 0.94), 19));
  const [entry, setEntry] = useState<JurisCacheEntry | null>(null);
  const [loading, setLoading] = useState(true);
  const [erro, setErro] = useState<string | null>(null);
  const [tentativa, setTentativa] = useState(0);

  useEffect(() => {
    let vivo = true;
    if (!tabelaNome || !artigoNumero) {
      setLoading(false);
      return;
    }
    setLoading(true);
    setErro(null);
    buscarJurisprudenciaCorpus(tabelaNome, artigoNumero)
      .then((e) => {
        if (vivo) setEntry(e);
      })
      .catch(() => {
        if (vivo) setErro('Não foi possível consultar a jurisprudência agora.');
      })
      .finally(() => {
        if (vivo) setLoading(false);
      });
    return () => {
      vivo = false;
    };
  }, [tabelaNome, artigoNumero, tentativa]);

  const linhas = useMemo<LinhaPrecedente[]>(() => {
    if (!entry) return [];
    const categorias = [...entry.categorias].sort(
      (a, b) => prioridadeCategoria(a.label || '') - prioridadeCategoria(b.label || '')
    );
    const out: LinhaPrecedente[] = [];
    for (const cat of categorias) {
      const itens = (cat.itens || []) as ItemCorpus[];
      for (const item of itens.slice(0, 3)) {
        if (out.length >= 12) break;
        out.push({ tribunal: cat.tribunal || '', categoria: cat.label || '', item });
      }
      if (out.length >= 12) break;
    }
    return out;
  }, [entry]);

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-12 gap-3">
        <Loader2 className="w-6 h-6 animate-spin text-primary" />
        <p className="text-sm text-muted-foreground font-body">
          Buscando precedentes reais no Corpus927…
        </p>
      </div>
    );
  }

  if (erro) {
    return (
      <div className="max-w-2xl mx-auto px-1 sm:px-2 py-8 text-center">
        <p className="text-sm text-muted-foreground font-body">{erro}</p>
        <button
          type="button"
          onClick={() => setTentativa((t) => t + 1)}
          className="mt-4 inline-flex items-center gap-2 rounded-full border border-rose-500/40 px-4 py-2 text-sm font-semibold text-rose-300"
        >
          <RefreshCw className="w-4 h-4" /> Tentar de novo
        </button>
      </div>
    );
  }

  if (!entry || entry.totalItens === 0 || linhas.length === 0) {
    return (
      <div className="max-w-2xl mx-auto px-1 sm:px-2 py-8 text-center">
        <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-rose-400">
          Jurisprudência real · Corpus927
        </p>
        <p className="mt-3 text-sm text-muted-foreground font-body leading-relaxed">
          Nenhum precedente encontrado para este artigo na base do Corpus927.
          Quando houver julgado vinculado, ele aparece aqui com link para a fonte oficial.
        </p>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto px-1 sm:px-2">
      <div className="flex items-baseline justify-between gap-3 pt-1">
        <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-rose-400">
          Precedentes reais · Corpus927
        </p>
        <span className="text-[11px] font-semibold text-amber-300 shrink-0">
          mostrando {linhas.length} de {entry.totalItens}
        </span>
      </div>

      {linhas.map(({ tribunal, categoria, item }, idx) => {
        const destino = destinoItem(item);
        const titulo = textoLimpo(item.titulo || item.numero_processo || 'Precedente');
        const resumo = resumoItem(item);
        const data = dataBR(item.data_publicacao);
        return (
          <article
            key={`${item.id ?? titulo}-${idx}`}
            className="mt-7 pt-7 border-t border-border/50 first:mt-5 first:pt-0 first:border-t-0"
          >
            <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-rose-400">
              {tribunal}
              {categoria ? <span className="text-amber-300"> · {categoria}</span> : null}
              {data ? <span className="text-muted-foreground normal-case tracking-normal"> · {data}</span> : null}
            </p>
            <h3 className="mt-1.5 font-card font-bold text-foreground text-[17px] sm:text-lg leading-snug">
              <span className={GRIFO}>{titulo}</span>
            </h3>
            {resumo && (
              <p
                className="mt-3 font-body leading-[1.7] text-foreground/90"
                style={{ fontSize: `${size}px` }}
              >
                {resumo}
              </p>
            )}
            {destino && (
              <a
                href={destino.href}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-3 inline-flex items-center gap-1.5 text-sm font-semibold text-amber-300 underline decoration-amber-300/40 underline-offset-4"
              >
                <ExternalLink className="w-4 h-4 shrink-0" />
                Ver na fonte oficial · {destino.dominio}
                <span className="text-[11px] font-medium text-muted-foreground no-underline">
                  abre em nova aba
                </span>
              </a>
            )}
          </article>
        );
      })}

      {onExploreMore && entry.totalItens > linhas.length && (
        <button
          type="button"
          onClick={onExploreMore}
          className="mt-8 inline-flex items-center gap-2 rounded-full bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground"
        >
          Ver todos os {entry.totalItens} precedentes
          <ArrowRight className="w-4 h-4" />
        </button>
      )}
    </div>
  );
};

export default JurisprudenciaCorpusTab;
