import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  BookOpenText, ChevronLeft, ChevronRight, Clapperboard, CloudDownload, Film,
  Headphones, Library, Mic, Newspaper, NotebookText, Pill, ScrollText,
  type LucideIcon,
} from 'lucide-react';
import { shade } from '@/lib/leiTheme';

// Ferramentas no lugar do antigo Em Alta do inicio: mesmo esquema de
// carrossel, mesmos quadrados, cores e animacao de centro, so muda o
// conteudo, funcoes no lugar das leis. Elemento da funcao vazado por
// ferramenta, desenhado em SVG e animado so com transform e opacity,
// elegante e leve na rolagem do Galaxy.

type Ferramenta = {
  id: string;
  label: string;
  sub: string;
  route: string;
  color: string;
  icon: LucideIcon;
};

const FERRAMENTAS: Ferramenta[] = [
  { id: 'pilulas', label: 'Pílulas', sub: 'Áudio curto', route: '/pilulas', color: '#8B5CF6', icon: Pill },
  { id: 'audio-leis', label: 'Áudio Leis', sub: 'Narração', route: '/audio-leis', color: '#10B981', icon: Mic },
  { id: 'audioaulas', label: 'Audioaulas', sub: 'Aulas em áudio', route: '/audioaulas', color: '#EC4899', icon: Headphones },
  { id: 'biblioteca', label: 'Biblioteca', sub: 'Livros', route: '/biblioteca', color: '#F59E0B', icon: Library },
  { id: 'dicionario', label: 'Dicionário', sub: 'Termos', route: '/ferramentas/dicionario', color: '#3B82F6', icon: BookOpenText },
  { id: 'resumos', label: 'Resumos', sub: 'Por tema', route: '/resumos-juridicos', color: '#A855F7', icon: NotebookText },
  { id: 'noticias', label: 'Notícias', sub: 'Do dia', route: '/noticias', color: '#E11D48', icon: Newspaper },
  { id: 'boletins', label: 'Boletins', sub: 'Normas novas', route: '/boletins', color: '#EF4444', icon: Clapperboard },
  { id: 'tematica', label: 'Temática', sub: 'Filmes e séries', route: '/tematica-juridica', color: '#0891B2', icon: Film },
  { id: 'offline', label: 'Offline', sub: 'Sem internet', route: '/modo-offline', color: '#64748B', icon: CloudDownload },
  { id: 'blog', label: 'Blog', sub: 'Artigos', route: '/blog', color: '#DB2777', icon: ScrollText },
];

// Titulo de todas as ferramentas no mesmo tamanho, sempre: 15px no
// mobile e 17px no desktop, medida que cabe o nome mais longo
// (Biblioteca, Audioaulas) inteiro no card, sem abreviacao nem corte.
// O bloco de texto compensa a escala do card central para o titulo
// nao parecer maior no centro do que nos lados.

const GAP = 14;
const sidePad = 'calc(50% - 63px)';

function carouselMetrics(el: HTMLElement) {
  const w = window.innerWidth;
  if (w >= 768) return { step: 136 + GAP, offset: 4 - (el.clientWidth - 136) / 2 };
  return { step: (w >= 640 ? 136 : 124) + GAP, offset: 0 };
}

/** Elemento da funcao vazado, sem pessoas, animacao elegante. */
function ElementoFuncao({ ferramenta, centro }: { ferramenta: Ferramenta; centro: boolean }) {
  const c = ferramenta.color;
  const escuro = shade(c, -0.35);
  const claro = '#FFFFFF';
  const cena = () => {
    switch (ferramenta.id) {
      case 'pilulas': return (<>
        <g transform="rotate(-32 38 46)"><rect x="14" y="34" width="48" height="24" rx="12" fill={claro}/><path d="M38 34 h12 a12 12 0 0 1 0 24 h-12 Z" fill={escuro}/></g>
        <circle cx="58" cy="24" r="7" fill={claro} opacity="0.9"/><circle cx="18" cy="70" r="5" fill={claro} opacity="0.7"/>
      </>);
      case 'audio-leis': return (<>
        <rect x="30" y="12" width="16" height="34" rx="8" fill={claro}/><rect x="30" y="12" width="16" height="14" rx="7" fill={escuro}/>
        <path d="M22 38 a16 16 0 0 0 32 0" stroke={claro} strokeWidth="5" fill="none" strokeLinecap="round"/>
        <path d="M38 56 v14 M26 78 h24" stroke={claro} strokeWidth="5" strokeLinecap="round"/>
        <path d="M58 24 q6 8 0 16 M64 18 q10 14 0 28" stroke={claro} strokeWidth="4" fill="none" strokeLinecap="round" opacity="0.85"/>
      </>);
      case 'audioaulas': return (<>
        <path d="M16 58 v-8 a22 22 0 0 1 44 0 v8" stroke={claro} strokeWidth="7" fill="none" strokeLinecap="round"/>
        <rect x="10" y="52" width="14" height="26" rx="7" fill={escuro}/><rect x="52" y="52" width="14" height="26" rx="7" fill={escuro}/>
        <path d="M59 78 q0 8 -12 8" stroke={claro} strokeWidth="4" fill="none" strokeLinecap="round"/><circle cx="44" cy="86" r="4" fill={claro}/>
      </>);
      case 'biblioteca': return (<>
        <rect x="14" y="66" width="48" height="12" rx="3" fill={escuro}/><rect x="18" y="52" width="42" height="12" rx="3" fill={claro}/>
        <rect x="22" y="38" width="36" height="12" rx="3" fill={escuro} opacity="0.85"/><rect x="28" y="20" width="10" height="18" rx="2" fill={claro} transform="rotate(14 33 29)"/>
      </>);
      case 'dicionario': return (<>
        <path d="M16 22 q11 -6 22 0 v52 q-11 -6 -22 0 Z" fill={claro}/><path d="M60 22 q-11 -6 -22 0 v52 q11 -6 22 0 Z" fill={claro} opacity="0.82"/>
        <path d="M38 22 v52" stroke={escuro} strokeWidth="3"/>
        <circle cx="52" cy="58" r="11" fill="none" stroke={escuro} strokeWidth="5"/><path d="M60 66 l9 9" stroke={escuro} strokeWidth="6" strokeLinecap="round"/>
      </>);
      case 'resumos': return (<>
        <rect x="18" y="14" width="36" height="64" rx="5" fill={claro}/>
        <path d="M26 28 h20 M26 38 h20 M26 48 h14" stroke={escuro} strokeWidth="4" strokeLinecap="round"/>
        <g transform="rotate(24 58 62)"><rect x="53" y="38" width="9" height="34" rx="3" fill={escuro}/><path d="M53 72 h9 l-4.5 9 Z" fill={claro}/></g>
      </>);
      case 'noticias': return (<>
        <rect x="12" y="18" width="46" height="60" rx="4" fill={claro}/>
        <rect x="18" y="25" width="34" height="9" rx="2" fill={escuro}/>
        <rect x="18" y="39" width="16" height="16" rx="2" fill={c}/>
        <path d="M39 42 h13 M39 49 h13 M18 62 h34 M18 69 h26" stroke={escuro} strokeWidth="3.5" strokeLinecap="round" opacity="0.75"/>
        <path d="M58 24 q8 4 6 14 v34 q-1 6 -6 6" fill={claro} opacity="0.65"/>
      </>);
      case 'boletins': return (<>
        <rect x="12" y="34" width="52" height="42" rx="5" fill={claro}/>
        <g transform="rotate(-12 14 34)"><rect x="12" y="20" width="52" height="13" rx="4" fill={escuro}/>
        <path d="M20 20 l7 13 M34 20 l7 13 M48 20 l7 13" stroke={claro} strokeWidth="4"/></g>
        <path d="M33 46 l18 9 l-18 9 Z" fill={c}/>
      </>);
      case 'tematica': return (<>
        <rect x="14" y="14" width="48" height="64" rx="6" fill={escuro}/>
        <path d="M24 14 v64 M52 14 v64" stroke={claro} strokeWidth="3" opacity="0.7"/>
        <path d="M20 24 h0 M20 38 h0 M20 52 h0 M20 66 h0 M56 24 h0 M56 38 h0 M56 52 h0 M56 66 h0" stroke={claro} strokeWidth="5" strokeLinecap="round"/>
        <path d="M32 36 l16 10 l-16 10 Z" fill={claro}/>
      </>);
      case 'offline': return (<>
        <path d="M24 62 a14 14 0 1 1 4 -27 a18 18 0 0 1 34 6 a12 12 0 1 1 -4 21 Z" fill={claro}/>
        <path d="M38 44 v22 M28 56 l10 10 l10 -10" stroke={c} strokeWidth="6" fill="none" strokeLinecap="round" strokeLinejoin="round"/>
      </>);
      default: return (<>
        <path d="M22 16 h30 a6 6 0 0 1 6 6 v46 q0 8 -8 8 h-28 Z" fill={claro}/>
        <path d="M22 16 q-8 0 -8 8 v44 q0 8 8 8" fill={claro} opacity="0.75"/>
        <path d="M30 32 h20 M30 43 h20 M30 54 h13" stroke={escuro} strokeWidth="4" strokeLinecap="round" opacity="0.8"/>
        <circle cx="58" cy="70" r="9" fill={escuro}/><path d="M54 70 l3 3 l6 -6" stroke={claro} strokeWidth="3" fill="none" strokeLinecap="round"/>
      </>);
    }
  };
  return (
    <div aria-hidden="true" className="absolute -top-4 right-0 z-10 h-[92px] w-[76px] pointer-events-none"
      style={{ animation: centro ? 'ferramenta-flutua 2.6s ease-in-out infinite' : undefined, transformOrigin: '50% 100%' }}>
      <svg viewBox="0 0 76 92" className="h-full w-full drop-shadow-[0_6px_10px_rgba(0,0,0,0.45)]">{cena()}</svg>
    </div>
  );
}

export default function FerramentasHomeCarousel() {
  const navigate = useNavigate();
  const scrollerRef = useRef<HTMLDivElement>(null);
  const [activeIdx, setActiveIdx] = useState(FERRAMENTAS.length);
  const [paused, setPaused] = useState(false);
  const activeIdxRef = useRef(FERRAMENTAS.length);
  const visibleRef = useRef(true);
  const metricsRef = useRef({ step: 124 + GAP, offset: 0 });
  const didInitRef = useRef(false);

  const lista = useMemo(() => [...FERRAMENTAS, ...FERRAMENTAS, ...FERRAMENTAS], []);
  const BASE_LEN = FERRAMENTAS.length;
  const scrollLeftFor = useCallback((idx: number) => idx * metricsRef.current.step + metricsRef.current.offset, []);

  const updateActive = useCallback(() => {
    const el = scrollerRef.current;
    if (!el) return;
    const { step, offset } = metricsRef.current;
    const idx = Math.max(0, Math.min(lista.length - 1, Math.round((el.scrollLeft - offset) / step)));
    if (idx !== activeIdxRef.current) {
      activeIdxRef.current = idx;
      setActiveIdx(idx);
    }
  }, [lista.length]);

  useLayoutEffect(() => {
    const el = scrollerRef.current;
    if (!el || didInitRef.current) return;
    metricsRef.current = carouselMetrics(el);
    el.scrollLeft = scrollLeftFor(BASE_LEN);
    didInitRef.current = true;
    updateActive();
  }, [BASE_LEN, scrollLeftFor, updateActive]);

  useEffect(() => {
    const el = scrollerRef.current;
    if (!el) return;
    let raf = 0;
    const onScroll = () => {
      if (raf) return;
      raf = requestAnimationFrame(() => { raf = 0; updateActive(); });
    };
    el.addEventListener('scroll', onScroll, { passive: true });
    const onResize = () => { metricsRef.current = carouselMetrics(el); updateActive(); };
    window.addEventListener('resize', onResize, { passive: true });
    const io = new IntersectionObserver(([e]) => { visibleRef.current = e.isIntersecting; }, { threshold: 0.1 });
    io.observe(el);
    return () => { el.removeEventListener('scroll', onScroll); window.removeEventListener('resize', onResize); io.disconnect(); if (raf) cancelAnimationFrame(raf); };
  }, [updateActive]);

  // Loop infinito: recentra sem salto quando para de interagir
  useEffect(() => {
    if (paused) return;
    const t = window.setTimeout(() => {
      const el = scrollerRef.current;
      if (!el) return;
      const idx = activeIdxRef.current;
      if (idx < BASE_LEN * 0.5) el.scrollLeft = scrollLeftFor(idx + BASE_LEN);
      else if (idx >= BASE_LEN * 2.5) el.scrollLeft = scrollLeftFor(idx - BASE_LEN);
    }, 200);
    return () => clearTimeout(t);
  }, [paused, activeIdx, BASE_LEN, scrollLeftFor]);

  // Auto-avanco a cada 3.5s, mesmo ritmo do carrossel antigo
  useEffect(() => {
    if (paused) return;
    const el = scrollerRef.current;
    if (!el) return;
    const id = window.setInterval(() => {
      if (document.hidden || !visibleRef.current || window.location.pathname !== '/') return;
      if (document.querySelector('[role="dialog"],[data-state="open"][data-radix-dialog-content]')) return;
      const next = (activeIdxRef.current + 1) % lista.length;
      el.scrollTo({ left: scrollLeftFor(next), behavior: 'smooth' });
    }, 3500);
    return () => clearInterval(id);
  }, [paused, lista.length, scrollLeftFor]);

  const irPara = (delta: number) => {
    const el = scrollerRef.current;
    if (!el) return;
    const alvo = (activeIdxRef.current + delta + lista.length) % lista.length;
    el.scrollTo({ left: scrollLeftFor(alvo), behavior: 'smooth' });
  };

  return (
    <section className="space-y-3">
      <style>{`
        @keyframes ferramenta-flutua { 0%,100% { transform: translateY(0) } 50% { transform: translateY(-4px) } }
        @keyframes ferramenta-acena { 0%,100% { transform: rotate(0deg) } 50% { transform: rotate(-14deg) } }
        @keyframes ferramenta-pulso { 0%,100% { transform: scale(1) } 50% { transform: scale(1.14) } }
        @media (prefers-reduced-motion: reduce) {
          .ferramentas-carrossel * { animation: none !important; }
        }
      `}</style>

      <div className="px-1 min-h-[50px] flex items-center justify-between gap-3">
        <div className="min-w-0 flex-1">
          <h3 className="font-home-title text-foreground text-[22px] uppercase flex items-center gap-2">
            <span className="w-1 h-5 rounded-full bg-primary shrink-0" />
            <span className="truncate">Ferramentas</span>
          </h3>
          <p className="font-body text-muted-foreground text-[12.5px] leading-snug ml-3 truncate">
            Funções para potencializar seus estudos
          </p>
        </div>
        <div className="hidden md:flex items-center gap-1">
          <button type="button" onClick={() => irPara(-1)} aria-label="Ferramenta anterior"
            className="w-8 h-8 rounded-full border border-white/10 bg-card hover:bg-neutral-800 flex items-center justify-center text-foreground hover:text-primary transition-[transform,opacity] active:scale-95 cursor-pointer shadow-sm">
            <ChevronLeft className="w-4 h-4" />
          </button>
          <button type="button" onClick={() => irPara(1)} aria-label="Próxima ferramenta"
            className="w-8 h-8 rounded-full border border-white/10 bg-card hover:bg-neutral-800 flex items-center justify-center text-foreground hover:text-primary transition-[transform,opacity] active:scale-95 cursor-pointer shadow-sm">
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      <div className="relative -mx-4 sm:-mx-6 md:mx-0 -mt-6">
        <div
          ref={scrollerRef}
          className="ferramentas-carrossel overflow-x-auto no-scrollbar snap-x snap-mandatory md:cursor-grab select-none pb-4 pt-6"
          style={{ scrollPaddingInline: typeof window !== 'undefined' && window.innerWidth >= 768 ? '4px' : sidePad }}
          onPointerDown={() => setPaused(true)}
          onPointerUp={() => setTimeout(() => setPaused(false), 1500)}
          onPointerCancel={() => setTimeout(() => setPaused(false), 1500)}
          onPointerLeave={() => setPaused(false)}
          tabIndex={0}
          aria-label="Carrossel de ferramentas"
        >
          <div className="flex items-center md:!px-1" style={{ gap: `${GAP}px`, paddingInline: sidePad }}>
            {lista.map((ferramenta, index) => {
              const Icon = ferramenta.icon;
              const isCenter = index === activeIdx;
              return (
                <button
                  key={`${ferramenta.id}-${index}`}
                  data-cover-item
                  data-route={ferramenta.route}
                  type="button"
                  onClick={() => navigate(ferramenta.route)}
                  draggable={false}
                  aria-label={`Abrir ${ferramenta.label}`}
                  className={`border-0 w-[124px] sm:w-[136px] h-[106px] sm:h-[114px] shrink-0 snap-center rounded-2xl relative flex flex-col text-left cursor-pointer select-none transition-[transform,opacity] duration-300 shadow-md group transform-gpu outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 ${
                    isCenter ? 'scale-105 z-20' : 'scale-95 opacity-80 z-10'
                  }`}
                  style={{ touchAction: 'manipulation' }}
                >
                  <div
                    className="absolute inset-0 rounded-2xl overflow-hidden pointer-events-none"
                    style={{ background: `linear-gradient(135deg, ${ferramenta.color} 0%, ${shade(ferramenta.color, -0.3)} 100%)` }}
                  >
                    <Icon
                      className="absolute -right-2 -bottom-2 w-16 h-16 sm:w-20 sm:h-20 text-white/[0.15] group-hover:scale-105 transition-[transform,opacity] duration-300"
                      strokeWidth={1.3}
                    />
                    <div
                      className="absolute -right-6 -top-6 w-20 h-20 rounded-full pointer-events-none"
                      style={{ background: 'radial-gradient(circle, rgba(255,255,255,0.16) 0%, transparent 70%)' }}
                    />
                  </div>

                  <ElementoFuncao ferramenta={ferramenta} centro={isCenter} />

                  <div className="relative z-20 flex flex-col justify-between w-full h-full p-2.5 pointer-events-none">
                    <Icon
                      className="w-4 h-4 sm:w-5 sm:h-5 text-white shrink-0 drop-shadow-[0_2px_4px_rgba(0,0,0,0.5)] group-hover:scale-110 transition-transform duration-200"
                      strokeWidth={1.8}
                    />
                    <div className="flex justify-between items-end mt-auto">
                      <div
                        className="flex flex-col min-w-0 flex-1 origin-bottom-left transition-transform duration-300"
                        style={{ transform: `scale(${isCenter ? 1 / 1.05 : 1 / 0.95})` }}
                      >
                        <span className="font-display text-white text-[15px] sm:text-[17px] font-black tracking-tight drop-shadow-[0_2px_4px_rgba(0,0,0,0.6)] leading-none whitespace-nowrap">
                          {ferramenta.label}
                        </span>
                        <span className="text-white/80 text-[9px] sm:text-[10px] font-bold uppercase tracking-wide mt-0.5 whitespace-nowrap">
                          {ferramenta.sub}
                        </span>
                      </div>
                      <ChevronRight
                        className="w-3.5 h-3.5 text-white/70 group-hover:text-white group-hover:translate-x-0.5 transition-[transform,opacity] duration-200 shrink-0 drop-shadow-[0_1px_3px_rgba(0,0,0,0.6)] mb-0.5"
                        strokeWidth={2.4}
                      />
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
