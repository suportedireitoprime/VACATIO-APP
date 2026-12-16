// Prefetches routes that are likely to come next from the current path.
// Runs on idle so it never competes with the current transition.
// Reuses the same import() factories as React.lazy so Suspense resolves
// instantly from the module cache.
import { routePrefetch, type PrefetchKey } from './routePrefetch';

// Map: current path prefix -> keys likely to be visited next.
const NEARBY: Array<[RegExp, PrefetchKey[]]> = [
  [/^\/$/,                    ['ferramentas', 'estudos', 'biblioteca', 'blog', 'assistenteHorus', 'aprender']],
  [/^\/legislacao\//,         ['assistenteHorus', 'ferramentas']],
  [/^\/ferramentas/,          ['estudos', 'perfil']],
  [/^\/blog/,                 ['noticias', 'boletins']],
  [/^\/biblioteca/,           ['modoOffline', 'pessoal']],
  [/^\/aprender/,             ['estudos', 'tematica']],
  [/^\/radar/,                ['radares', 'boletins']],
  [/^\/estudos/,              ['tematica', 'resumosJuridicos']],
  [/^\/perfil/,               ['pessoal']],
];

/**
 * Economia de dados ou conexao lenta do aparelho: nao pre-carregar nada
 * por conta propria. Pre-carga no toque, foco e hover continua valendo,
 * porque ali a pessoa ja mostrou intencao.
 */
export function conexaoEconomica(): boolean {
  if (typeof navigator === 'undefined') return false;
  const conn = (navigator as any).connection;
  if (!conn) return false;
  if (conn.saveData) return true;
  return conn.effectiveType === 'slow-2g' || conn.effectiveType === '2g';
}

function idle(cb: () => void, timeout = 2500) {
  if (typeof window === 'undefined') return;
  const ric = (window as any).requestIdleCallback as
    | ((c: () => void, o?: { timeout?: number }) => number) | undefined;
  if (ric) ric(cb, { timeout }); else setTimeout(cb, 800);
}

/**
 * Prefetch route chunks likely to be visited next from `path`.
 * Also inserts <link rel="prefetch"> hints so nearby chunks land in HTTP cache
 * even before the module import runs.
 */
export function prefetchNearby(path: string, autenticado = false): void {
  if (typeof window === 'undefined') return;
  // Visitante deslogado nao baixa telas internas do aplicativo.
  // Era cerca de 1,1 MB de JavaScript na pagina inicial de vendas.
  if (!autenticado || conexaoEconomica()) return;
  const match = NEARBY.find(([re]) => re.test(path));
  if (!match) return;
  idle(() => {
    for (const key of match[1]) {
      try { 
        routePrefetch[key](); 
        if (key === 'blog') {
          import('@/hooks/useBlogPostsCache').then((m) => m.prefetchBlogPosts()).catch(() => {});
        } else if (key === 'pessoal') {
          import('@/services/pessoalPrefetch').then((m) => {
            m.fetchPessoalArtigos().catch(() => {});
            m.fetchPessoalLivros().catch(() => {});
          }).catch(() => {});
        }
      } catch {}
    }
  });
}

/** Prefetch a single asset URL via <link rel="prefetch"> (dedup by href). */
export function prefetchAsset(href: string, as: 'image' | 'fetch' | 'script' = 'fetch') {
  if (typeof window === 'undefined' || !href) return;
  try {
    const existing = document.head.querySelector(`link[rel="prefetch"][href="${href}"]`);
    if (existing) return;
    const link = document.createElement('link');
    link.rel = 'prefetch';
    link.href = href;
    link.as = as;
    if (as === 'image') link.crossOrigin = 'anonymous';
    document.head.appendChild(link);
  } catch {}
}