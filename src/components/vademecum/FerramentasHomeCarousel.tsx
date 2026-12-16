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
// conteudo, funcoes no lugar das leis. Personagem 2D vazado por
// ferramenta, desenhado em SVG e animado so com transform e opacity,
// elegante e leve na rolagem do Galaxy.

type Personagem = {
  pele: string;
  cabelo: string;
  estilo: 'curto' | 'longo' | 'coque' | 'cacheado' | 'careca';
  roupa: string;
};

type Ferramenta = {
  id: string;
  label: string;
  sub: string;
  route: string;
  color: string;
  icon: LucideIcon;
  personagem: Personagem;
};

const FERRAMENTAS: Ferramenta[] = [
  { id: 'pilulas', label: 'Pílulas', sub: 'Áudio curto', route: '/pilulas', color: '#8B5CF6', icon: Pill,
    personagem: { pele: '#8D5524', cabelo: '#1F2937', estilo: 'cacheado', roupa: '#6D28D9' } },
  { id: 'audio-leis', label: 'Áudio Leis', sub: 'Narração', route: '/audio-leis', color: '#10B981', icon: Mic,
    personagem: { pele: '#F1C27D', cabelo: '#78350F', estilo: 'longo', roupa: '#047857' } },
  { id: 'audioaulas', label: 'Audioaulas', sub: 'Aulas em áudio', route: '/audioaulas', color: '#EC4899', icon: Headphones,
    personagem: { pele: '#FFDBAC', cabelo: '#111827', estilo: 'curto', roupa: '#BE185D' } },
  { id: 'biblioteca', label: 'Biblioteca', sub: 'Livros', route: '/biblioteca', color: '#F59E0B', icon: Library,
    personagem: { pele: '#C68642', cabelo: '#292524', estilo: 'coque', roupa: '#B45309' } },
  { id: 'dicionario', label: 'Dicionário', sub: 'Termos', route: '/ferramentas/dicionario', color: '#3B82F6', icon: BookOpenText,
    personagem: { pele: '#F1C27D', cabelo: '#44403C', estilo: 'careca', roupa: '#1D4ED8' } },
  { id: 'resumos', label: 'Resumos', sub: 'Por tema', route: '/resumos-juridicos', color: '#A855F7', icon: NotebookText,
    personagem: { pele: '#8D5524', cabelo: '#000000', estilo: 'longo', roupa: '#7E22CE' } },
  { id: 'noticias', label: 'Notícias', sub: 'Do dia', route: '/noticias', color: '#E11D48', icon: Newspaper,
    personagem: { pele: '#FFDBAC', cabelo: '#B45309', estilo: 'curto', roupa: '#9F1239' } },
  { id: 'boletins', label: 'Boletins', sub: 'Normas novas', route: '/boletins', color: '#EF4444', icon: Clapperboard,
    personagem: { pele: '#C68642', cabelo: '#111827', estilo: 'cacheado', roupa: '#B91C1C' } },
  { id: 'tematica', label: 'Temática', sub: 'Filmes e séries', route: '/tematica-juridica', color: '#0891B2', icon: Film,
    personagem: { pele: '#F1C27D', cabelo: '#7C2D12', estilo: 'coque', roupa: '#155E75' } },
  { id: 'offline', label: 'Offline', sub: 'Sem internet', route: '/modo-offline', color: '#64748B', icon: CloudDownload,
    personagem: { pele: '#8D5524', cabelo: '#1F2937', estilo: 'curto', roupa: '#334155' } },
  { id: 'blog', label: 'Blog', sub: 'Artigos', route: '/blog', color: '#DB2777', icon: ScrollText,
    personagem: { pele: '#FFDBAC', cabelo: '#581C87', estilo: 'longo', roupa: '#9D174D' } },
];

const GAP = 14;
const sidePad = 'calc(50% - 63px)';

function carouselMetrics(el: HTMLElement) {
  const w = window.innerWidth;
  if (w >= 768) return { step: 136 + GAP, offset: 4 - (el.clientWidth - 136) / 2 };
  return { step: (w >= 640 ? 136 : 124) + GAP, offset: 0 };
}

/** Personagem 2D vazado, animacao elegante de flutuar e acenar. */
function Personagem2D({ ferramenta, centro }: { ferramenta: Ferramenta; centro: boolean }) {
  const p = ferramenta.personagem;
  const Icon = ferramenta.icon;
  return (
    <div
      aria-hidden="true"
      className="absolute -top-4 right-0 z-10 h-[92px] w-[76px] pointer-events-none"
      style={{
        animation: centro ? 'ferramenta-flutua 2.6s ease-in-out infinite' : undefined,
        transformOrigin: '50% 100%',
      }}
    >
      <svg viewBox="0 0 76 92" className="h-full w-full drop-shadow-[0_6px_10px_rgba(0,0,0,0.45)]">
        {/* tronco */}
        <path d="M22 92 C22 70 28 60 38 60 C48 60 54 70 54 92 Z" fill={p.roupa} />
        <path d="M34 60 L38 68 L42 60 L38 57 Z" fill="#FFFFFF" opacity="0.9" />
        {/* braco esquerdo segurando a ferramenta */}
        <path d="M25 68 C16 66 11 60 10 52" stroke={p.pele} strokeWidth="7" strokeLinecap="round" fill="none" />
        {/* braco direito acenando */}
        <g style={{ animation: centro ? 'ferramenta-acena 1.8s ease-in-out infinite' : undefined, transformOrigin: '52px 66px' }}>
          <path d="M51 68 C60 64 65 56 66 46" stroke={p.pele} strokeWidth="7" strokeLinecap="round" fill="none" />
          <circle cx="66" cy="44" r="4.5" fill={p.pele} />
        </g>
        {/* pescoco e cabeca */}
        <rect x="34" y="48" width="8" height="10" rx="3" fill={p.pele} />
        <circle cx="38" cy="36" r="15" fill={p.pele} />
        {/* cabelo */}
        {p.estilo === 'curto' && <path d="M23 36 C23 24 30 20 38 20 C46 20 53 24 53 36 C53 30 47 27 38 27 C29 27 23 30 23 36 Z" fill={p.cabelo} />}
        {p.estilo === 'longo' && <path d="M22 58 C19 34 25 19 38 19 C51 19 57 34 54 58 L47 58 C49 40 47 28 38 28 C29 28 27 40 29 58 Z" fill={p.cabelo} />}
        {p.estilo === 'coque' && (<><circle cx="38" cy="18" r="6" fill={p.cabelo} /><path d="M23 36 C23 24 30 20 38 20 C46 20 53 24 53 36 C53 29 47 26 38 26 C29 26 23 29 23 36 Z" fill={p.cabelo} /></>)}
        {p.estilo === 'cacheado' && (<><circle cx="27" cy="26" r="7" fill={p.cabelo} /><circle cx="38" cy="21" r="8" fill={p.cabelo} /><circle cx="49" cy="26" r="7" fill={p.cabelo} /></>)}
        {p.estilo === 'careca' && <path d="M26 30 C30 23 46 23 50 30 C44 26 32 26 26 30 Z" fill={p.cabelo} opacity="0.55" />}
        {/* rosto */}
        <circle cx="32.5" cy="37" r="1.7" fill="#1F2937" />
        <circle cx="43.5" cy="37" r="1.7" fill="#1F2937" />
        <path d="M33 44 C35.5 46.5 40.5 46.5 43 44" stroke="#1F2937" strokeWidth="1.8" strokeLinecap="round" fill="none" />
        <circle cx="28" cy="42" r="2.6" fill="#F9A8D4" opacity="0.55" />
        <circle cx="48" cy="42" r="2.6" fill="#F9A8D4" opacity="0.55" />
      </svg>
      {/* ferramenta na mao, pulsando de leve */}
      <div
        className="absolute left-0 top-[38px] flex h-7 w-7 items-center justify-center rounded-full bg-white shadow-md"
        style={{ animation: centro ? 'ferramenta-pulso 2.2s ease-in-out infinite' : undefined }}
      >
        <Icon className="h-4 w-4" style={{ color: ferramenta.color }} strokeWidth={2.2} />
      </div>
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
          <h3 className="font-display text-foreground text-[18px] font-bold uppercase flex items-center gap-2">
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

                  <Personagem2D ferramenta={ferramenta} centro={isCenter} />

                  <div className="relative z-20 flex flex-col justify-between w-full h-full p-2.5 pointer-events-none">
                    <Icon
                      className="w-4 h-4 sm:w-5 sm:h-5 text-white shrink-0 drop-shadow-[0_2px_4px_rgba(0,0,0,0.5)] group-hover:scale-110 transition-transform duration-200"
                      strokeWidth={1.8}
                    />
                    <div className="flex justify-between items-end mt-auto">
                      <div className="flex flex-col min-w-0">
                        <span className="font-display text-white text-[19px] sm:text-[21px] font-black tracking-tight drop-shadow-[0_2px_4px_rgba(0,0,0,0.6)] leading-none truncate">
                          {ferramenta.label}
                        </span>
                        <span className="text-white/80 text-[9px] sm:text-[10px] font-bold uppercase tracking-wider mt-0.5 truncate">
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
