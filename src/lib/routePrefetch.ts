// Centralized prefetchable route imports for the 4 hero shortcuts.
// Sharing the same import() factory between React.lazy and idle/hover prefetch
// ensures the browser/bundler cache is hit — Suspense resolves without a
// visible fallback.

export const routePrefetch = {
  categoriaLegislacao: () => import("@/pages/CategoriaLegislacao.tsx"),
  radares:  () => import("@/pages/Radares.tsx"),
  radar:    () => import("@/pages/RadarLegislativo.tsx"),
  novidades: () => import("@/pages/Novidades.tsx"),
  boletins: () => import("@/pages/BoletinsJuridicos.tsx"),
  noticias: () => import("@/pages/Noticias.tsx"),
  desktop:  () => import("@/pages/DesktopPromo.tsx"),
  blog:     () => import("@/pages/Blog.tsx"),
  biblioteca: () => import("@/pages/Bibliotecas.tsx"),
  assistenteHorus: () => import("@/pages/AssistenteHorus.tsx"),
  resumosJuridicos: () => import("@/pages/resumos-juridicos/ResumosJuridicosAreas.tsx"),
  modoOffline: () => import("@/pages/ModoOffline.tsx"),
  tematica: () => import("@/pages/TematicaJuridica.tsx"),
  estudos: () => import("@/pages/Estudar.tsx"),
  ferramentas: () => import("@/pages/Ferramentas.tsx"),
  pessoal: () => import("@/pages/pessoal/Avisos.tsx"),
  perfil: () => import("@/pages/Perfil.tsx"),
  aprender: () => import("@/pages/Aprender.tsx"),
  dicionario: () => import("@/pages/DicionarioJuridicoPage.tsx"),
  radar360: () => import("@/pages/Radar360.tsx"),
  newsletter: () => import("@/pages/Newsletter.tsx"),
  categoriaAprender: () => import("@/pages/CategoriaAprender.tsx"),
  aprenderAula: () => import("@/pages/AprenderAula.tsx"),
  praticar: () => import("@/pages/Praticar.tsx"),
  jurisprudencia: () => import("@/pages/Jurisprudencia.tsx"),
  sumulasTribunal: () => import("@/pages/SumulasTribunal.tsx"),
  pesquisasProntasLista: () => import("@/pages/PesquisasProntasLista.tsx"),
  pesquisasProntasTema: () => import("@/pages/PesquisasProntasTema.tsx"),
  informativosTribunal: () => import("@/pages/InformativosTribunal.tsx"),
  tesesTribunal: () => import("@/pages/TesesTribunal.tsx"),
  audioaulas: () => import("@/pages/AudioAulas.tsx"),
  audioLeis: () => import("@/pages/AudioLeisPage.tsx"),
} as const;

export type PrefetchKey = keyof typeof routePrefetch;

let idleScheduled = false;

/** Prefetches all main navigation chunks after the browser is idle. */
export function prefetchHeroRoutesIdle(): void {
  if (idleScheduled || typeof window === "undefined") return;
  idleScheduled = true;
  const run = () => {
    // Tempo ocioso só para as rotas principais da navegação. As demais
    // carregam por intenção, hover, foco ou toque, via prefetchRoute,
    // para não baixar dezenas de chunks de quem nunca abre essas telas.
    const principais: PrefetchKey[] = ['categoriaLegislacao', 'biblioteca', 'noticias', 'praticar'];
    for (const key of principais) {
      try { routePrefetch[key](); } catch { /* noop */ }
    }
  };
  const ric = (window as any).requestIdleCallback as
    | ((cb: () => void, opts?: { timeout?: number }) => number)
    | undefined;
  if (ric) ric(run, { timeout: 2500 });
  else setTimeout(run, 800);
}

/** Fires a single route prefetch (safe to call repeatedly — dedup by browser). */
export function prefetchRoute(key: PrefetchKey): void {
  try { routePrefetch[key](); } catch { /* noop */ }
}

const intentMap: Array<[RegExp, PrefetchKey]> = [
  [/biblioteca/, 'biblioteca'], [/blog/, 'blog'], [/noticia|feed/, 'noticias'],
  [/boletim/, 'boletins'], [/radar/, 'radares'], [/pilula|audioaula/, 'audioaulas'],
  [/chat|horus/, 'assistenteHorus'], [/perfil|pessoal/, 'perfil'],
  [/praticar|questo/, 'praticar'], [/aprender|estudar/, 'aprender'],
  [/ferramenta/, 'ferramentas'], [/lei|categoria|legislacao/, 'categoriaLegislacao'],
  [/aula/, 'aprenderAula'], [/resumo/, 'resumosJuridicos'], [/tematica/, 'tematica'],
  [/dicionario/, 'dicionario'], [/jurisprudencia/, 'jurisprudencia'],
  [/sumula/, 'sumulasTribunal'], [/pesquisa/, 'pesquisasProntasLista'],
  [/informativo/, 'informativosTribunal'], [/tese/, 'tesesTribunal'],
  [/offline/, 'modoOffline'], [/newsletter/, 'newsletter'],
  [/novidade/, 'novidades'], [/audio-lei|audiolei/, 'audioLeis'],
];
let intentInstalled = false;
export function installRoutePrefetchOnIntent(): void {
  if (intentInstalled || typeof document === 'undefined') return;
  intentInstalled = true;
  const fire = (e: Event) => {
    const el = (e.target as HTMLElement)?.closest?.('a[href],button[data-route],[data-prefetch]') as HTMLElement | null;
    if (!el) return;
    const raw = el.getAttribute('data-prefetch') || el.getAttribute('data-route') || el.getAttribute('href') || '';
    const hit = intentMap.find(([re]) => re.test(raw.toLowerCase()));
    if (hit) prefetchRoute(hit[1]);
  };
  document.addEventListener('pointerdown', fire, { passive: true, capture: true });
  document.addEventListener('focusin', fire, { capture: true });
  document.addEventListener('mouseover', fire, { passive: true, capture: true });
}
