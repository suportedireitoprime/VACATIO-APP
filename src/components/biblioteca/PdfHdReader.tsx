import { forwardRef, memo, useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import HTMLFlipBook from 'react-pageflip';
import { ArrowLeft, Loader2, Sun, Moon, BookOpenCheck, ScrollText, ChevronLeft, ChevronRight } from 'lucide-react';
import { Capacitor } from '@capacitor/core';
import { haptic } from '@/lib/nativeHaptics';
import { syncUserPreference } from '@/lib/userPreferencesSync';
import { loadPdfDocumentFast, renderPdfPageHiDpi, releaseCanvasMemory } from './pdfHiDpiRender';
import type { PdfEdicaoTema, PdfNavegacaoModo } from './LerAgoraDialog';

interface Props {
  titulo: string;
  urlClaro?: string | null;
  urlEscuro?: string | null;
  initialEdicao: PdfEdicaoTema;
  initialModo: PdfNavegacaoModo;
  progressKey: string;
  isPreview?: boolean;
  onClose: () => void;
}

const PREFS_KEY = 'biblioteca_pdf_reader_prefs';
const PAGE_KEY = (k: string, ed: string) => `pdf-hd:${k}:${ed}:page`;
const WINDOW = 2;
// Android estreito mantem atual e vizinhas imediatas prontas, tres canvas.
// A janela de cinco paginas estourava memoria e banda da GPU na WebView.
const WINDOW_ANDROID = 1;

interface PageCanvasProps {
  pdf: any;
  pageNumber: number;
  width: number;
  height?: number;
  fit: 'width' | 'contain';
  edicao: PdfEdicaoTema;
  active: boolean;
}

/** Canvas HiDPI que só aloca memória enquanto `active` for true. */
const PageCanvas = memo(function PageCanvas({ pdf, pageNumber, width, height, fit, edicao, active }: PageCanvasProps) {
  const ref = useRef<HTMLCanvasElement>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    if (!active || !pdf || width < 10) {
      releaseCanvasMemory(canvas);
      setReady(false);
      return;
    }
    const h = renderPdfPageHiDpi({ pdf, pageNumber, canvas, cssWidth: width, cssHeight: height, fitMode: fit, edicao });
    h.promise.then(() => setReady(true)).catch(() => {});
    return () => h.cancel();
  }, [active, pdf, pageNumber, width, height, fit, edicao]);

  useEffect(() => () => releaseCanvasMemory(ref.current), []);

  return (
    <>
      <canvas ref={ref} className="block mx-auto" style={{ opacity: ready ? 1 : 0, transition: 'opacity .2s' }} />
      {!ready && active && (
        <div className="absolute inset-0 flex items-center justify-center">
          <Loader2 className="w-5 h-5 animate-spin text-white/40" />
        </div>
      )}
    </>
  );
});

const FlipPage = memo(forwardRef<HTMLDivElement, PageCanvasProps & { bg: string; side?: 'left' | 'right' | null }>(function FlipPage(
  { bg, side, ...p },
  ref,
) {
  return (
    <div ref={ref} className="relative flex items-center justify-center overflow-hidden" style={{ background: bg }}>
      <PageCanvas {...p} />
      {side && (
        <div
          aria-hidden
          className="pointer-events-none absolute inset-y-0 w-10"
          style={{
            [side === 'left' ? 'right' : 'left']: 0,
            background:
              side === 'left'
                ? 'linear-gradient(to right, transparent, rgba(0,0,0,0.22))'
                : 'linear-gradient(to left, transparent, rgba(0,0,0,0.22))',
          }}
        />
      )}
    </div>
  );
}));


/** Fundo espacial do modo paginação: preenche o vão acima e abaixo da
 * página com céu estrelado e estrelas cadentes discretas. Animação só
 * em transform e opacity, pausada com movimento reduzido pelo CSS global. */
const FundoEspaco = memo(function FundoEspaco({ estatico = false }: { estatico?: boolean }) {
  return (
    <div aria-hidden className={`leitor-espaco absolute inset-0 overflow-hidden pointer-events-none ${estatico ? 'leitor-espaco--estatico' : ''}`}>
      <span className="estrela-cadente" style={{ top: '12%', left: '78%', animationDelay: '0.6s' }} />
      <span className="estrela-cadente" style={{ top: '30%', left: '92%', animationDelay: '3.4s' }} />
      <span className="estrela-cadente" style={{ top: '68%', left: '84%', animationDelay: '5.8s' }} />
      <span className="estrela-cadente" style={{ top: '86%', left: '66%', animationDelay: '8.2s' }} />
    </div>
  );
});

const PdfHdReader = ({ titulo, urlClaro, urlEscuro, initialEdicao, initialModo, progressKey, isPreview, onClose }: Props) => {
  const hasBoth = !!urlClaro && !!urlEscuro;
  const [edicao, setEdicao] = useState<PdfEdicaoTema>(
    hasBoth ? initialEdicao : urlClaro ? 'claro' : 'escuro',
  );
  // Regra de Mason em 2026-12-15: no mobile e em tela estreita o PDF
  // só rola, sem opção de folhear. Folhear fica só no desktop largo.
  const [modo, setModo] = useState<PdfNavegacaoModo>(() =>
    Capacitor.isNativePlatform() ||
    (typeof window !== 'undefined' && window.innerWidth < 1024)
      ? 'scrollar'
      : initialModo,
  );
  const url = edicao === 'claro' ? urlClaro || urlEscuro : urlEscuro || urlClaro;

  const [pdf, setPdf] = useState<any>(null);
  const [total, setTotal] = useState(0);
  const [aspect, setAspect] = useState(1.414);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [pct, setPct] = useState(0);
  const [current, setCurrent] = useState(1);
  const currentRef = useRef(1);
  const areaRef = useRef<HTMLDivElement>(null);
  const [dims, setDims] = useState(() => ({ w: typeof window !== 'undefined' ? window.innerWidth : 0, h: typeof window !== 'undefined' ? window.innerHeight : 0 }));
  const flipRef = useRef<any>(null);
  const bg = edicao === 'escuro' ? '#121215' : '#FFFFFF';

  const persistPrefs = (e: PdfEdicaoTema, m: PdfNavegacaoModo) => {
    const next = { edicao: e, navegacao: m };
    try {
      localStorage.setItem(PREFS_KEY, JSON.stringify(next));
      syncUserPreference(PREFS_KEY, next);
    } catch { /* ignore */ }
  };

  // Carrega o PDF (recarrega ao trocar edição, preservando a página atual)
  useEffect(() => {
    if (!url) return;
    let cancelled = false;
    let doc: any = null;
    setLoading(true);
    setError(null);
    setPct(0);
    (async () => {
      try {
        doc = await loadPdfDocumentFast(url, setPct);
        if (cancelled) return;
        const p1 = await doc.getPage(1);
        const vp = p1.getViewport({ scale: 1 });
        const n = isPreview ? Math.min(doc.numPages, 5) : doc.numPages;
        const saved = Number(localStorage.getItem(PAGE_KEY(progressKey, 'shared')) || '1');
        const startAt = Math.min(Math.max(currentRef.current > 1 ? currentRef.current : saved, 1), n);
        setAspect(vp.height / vp.width);
        setTotal(n);
        setCurrent(startAt);
        currentRef.current = startAt;
        setPdf(doc);
        setLoading(false);
      } catch (e: any) {
        if (!cancelled) {
          setError(e?.message || 'Falha ao carregar o PDF.');
          setLoading(false);
        }
      }
    })();
    return () => {
      cancelled = true;
      try { doc?.destroy?.(); } catch { /* ignore */ }
    };
  }, [url, progressKey, isPreview]);

  useLayoutEffect(() => {
    const el = areaRef.current;
    if (!el) return;
    const measure = () => {
      const r = el.getBoundingClientRect();
      setDims({ w: Math.floor(r.width), h: Math.floor(r.height) });
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  useEffect(() => {
    currentRef.current = current;
    try { localStorage.setItem(PAGE_KEY(progressKey, 'shared'), String(current)); } catch { /* ignore */ }
  }, [current, progressKey]);

  // Bloqueia scroll do body atrás do leitor
  useEffect(() => {
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => { document.body.style.overflow = prev; };
  }, []);

  const changeEdicao = (e: PdfEdicaoTema) => {
    if (e === edicao || !hasBoth) return;
    haptic.selection();
    setPdf(null);
    setEdicao(e);
    persistPrefs(e, modo);
  };
  const changeModo = (m: PdfNavegacaoModo) => {
    if (m === modo) return;
    if (m === 'folhear' && (Capacitor.isNativePlatform() || (dims.w > 0 && dims.w < 1024))) return;
    haptic.selection();
    setModo(m);
    persistPrefs(edicao, m);
  };

  // Dimensões da página. Desktop largo folheia como livro aberto, duas
  // páginas lado a lado, capa sozinha e pares seguintes. Tela estreita e
  // celular continuam em página única.
  // Celular: página de ponta a ponta, sem respiro lateral, enchendo a
  // largura da tela na proporção real do PDF. Desktop mantém respiro.
  const telaEstreita = Capacitor.isNativePlatform() || (dims.w > 0 && dims.w < 1024);
  // Se a janela encolher para mobile com o livro aberto, cai para rolar.
  useEffect(() => {
    if (telaEstreita && modo !== 'scrollar') setModo('scrollar');
  }, [telaEstreita, modo]);
  const androidEstreito = telaEstreita && Capacitor.isNativePlatform();
  const pad = dims.w > 0 && dims.w < 1024 ? 0 : 12;
  const maxW = Math.max(1, dims.w - pad * 2);
  const maxH = Math.max(1, dims.h - pad * 2);
  const twoPage = modo === 'folhear' && dims.w >= 1024;
  const flipW = Math.floor(Math.min(twoPage ? maxW / 2 : maxW, maxH / aspect));
  const flipH = Math.floor(flipW * aspect);
  // Par visível a partir da página atual: capa sozinha, depois pares
  // par e ímpar, última página sozinha quando sobra.
  const leftPage = twoPage && current > 1 && current % 2 === 1 ? current - 1 : current;
  const rightPage = twoPage && leftPage > 1 && leftPage < total ? leftPage + 1 : null;
  const lastVisible = rightPage ?? leftPage;
  const scrollW = Math.min(maxW, 900);
  const scrollH = Math.floor(scrollW * aspect);

  // ---- Scroll mode
  const scrollRef = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState<Set<number>>(new Set());
  useEffect(() => {
    if (modo !== 'scrollar' || !pdf || !scrollRef.current) return;
    const root = scrollRef.current;
    const io = new IntersectionObserver(
      (entries) => {
        setVisible((prev) => {
          const next = new Set(prev);
          entries.forEach((en) => {
            const n = Number((en.target as HTMLElement).dataset.page);
            if (en.isIntersecting) next.add(n);
            else next.delete(n);
          });
          return next;
        });
        entries.forEach((en) => {
          if (en.isIntersecting && en.intersectionRatio > 0.5) {
            setCurrent(Number((en.target as HTMLElement).dataset.page));
          }
        });
      },
      { root, rootMargin: '700px 0px', threshold: [0, 0.5] },
    );
    root.querySelectorAll('[data-page]').forEach((n) => io.observe(n));
    const t = requestAnimationFrame(() => {
      root.querySelector<HTMLElement>(`[data-page="${currentRef.current}"]`)?.scrollIntoView({ block: 'start' });
    });
    return () => { cancelAnimationFrame(t); io.disconnect(); };
  }, [modo, pdf, total, scrollW]);

  const go = useCallback((delta: number) => {
    if (modo === 'folhear') {
      const pf = flipRef.current?.pageFlip?.();
      if (!pf) return;
      delta > 0 ? pf.flipNext() : pf.flipPrev();
    } else {
      const n = Math.min(Math.max(currentRef.current + delta, 1), total);
      scrollRef.current?.querySelector<HTMLElement>(`[data-page="${n}"]`)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }, [modo, total]);

  const chip = (active: boolean) =>
    `h-10 px-3.5 rounded-full flex items-center gap-1.5 text-[12px] font-semibold transition-colors ${
      active ? 'bg-white text-black' : 'bg-white/10 text-white/80'
    }`;

  const reader = (
    <div className="fixed inset-0 z-[1300] h-[100dvh] flex flex-col" style={{ background: modo === 'folhear' ? '#05060F' : edicao === 'escuro' ? '#0B0B0D' : '#E7E4DC' }}>
      <header
        className={`shrink-0 bg-neutral-950/95 border-b border-white/10 px-3 flex items-center gap-2 ${telaEstreita ? 'absolute inset-x-0 top-0 z-10 bg-gradient-to-b from-black/85 to-black/40 border-b-0' : 'backdrop-blur'}`}
        style={{ paddingTop: 'calc(var(--sai-top, 0px) + 8px)', paddingBottom: 8, minHeight: 'calc(var(--sai-top, 0px) + 64px)' }}
      >
        <button onClick={onClose} aria-label="Voltar" className="w-12 h-12 rounded-full bg-white/10 flex items-center justify-center shrink-0 active:scale-95 transition-transform">
          <ArrowLeft className="w-5 h-5 text-white" />
        </button>
        <p className="flex-1 min-w-0 text-sm font-semibold text-white truncate">{titulo}</p>
        {hasBoth && (
          <div className="flex gap-1 shrink-0">
            <button aria-label="Versão clara" onClick={() => changeEdicao('claro')} className={chip(edicao === 'claro')}>
              <Sun className="w-4 h-4" />
            </button>
            <button aria-label="Versão escura" onClick={() => changeEdicao('escuro')} className={chip(edicao === 'escuro')}>
              <Moon className="w-4 h-4" />
            </button>
          </div>
        )}
        {!telaEstreita && (
          <div className="flex gap-1 shrink-0">
            <button aria-label="Folhear" onClick={() => changeModo('folhear')} className={chip(modo === 'folhear')}>
              <BookOpenCheck className="w-4 h-4" />
            </button>
            <button aria-label="Scrollar" onClick={() => changeModo('scrollar')} className={chip(modo === 'scrollar')}>
              <ScrollText className="w-4 h-4" />
            </button>
          </div>
        )}
      </header>

      <div ref={areaRef} className={`${telaEstreita ? 'absolute inset-0' : 'flex-1 min-h-0 relative'} overflow-hidden`}>
        {modo === 'folhear' && <FundoEspaco estatico={androidEstreito} />}
        {loading && (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 text-white/70">
            <Loader2 className="w-8 h-8 animate-spin" />
            <p className="text-xs">Carregando PDF… {pct > 0 ? `${pct}%` : ''}</p>
          </div>
        )}
        {error && (
          <div className="absolute inset-0 flex items-center justify-center px-6 text-center text-sm text-white/80">{error}</div>
        )}

        {!loading && !error && pdf && modo === 'scrollar' && (
          <div ref={scrollRef} className={`absolute inset-0 overflow-y-auto overscroll-contain ${telaEstreita ? '' : 'py-3'}`} style={{ touchAction: 'pan-y pinch-zoom', paddingBottom: telaEstreita ? 'calc(76px + var(--sai-bottom, 0px))' : undefined, paddingTop: telaEstreita ? 'calc(76px + var(--sai-top, 0px))' : undefined }}>
            {Array.from({ length: total }, (_, i) => i + 1).map((n) => (
              <div
                key={`${edicao}-${n}`}
                data-page={n}
                className={`relative mx-auto shadow-lg ${telaEstreita ? 'mb-1.5' : 'mb-3'}`}
                style={{ width: scrollW, height: scrollH, background: bg }}
              >
                <PageCanvas
                  pdf={pdf}
                  pageNumber={n}
                  width={scrollW}
                  fit="width"
                  edicao={edicao}
                  active={visible.has(n) || Math.abs(n - current) <= 1}
                />
              </div>
            ))}
          </div>
        )}

        {!loading && !error && pdf && modo === 'folhear' && dims.w > 0 && (
          <div className="absolute inset-0 flex items-center justify-center">
            <HTMLFlipBook
              key={`${edicao}-${twoPage ? 'par' : 'unica'}-${flipW}x${flipH}`}
              ref={flipRef}
              width={flipW}
              height={flipH}
              size="fixed"
              minWidth={flipW}
              maxWidth={flipW}
              minHeight={flipH}
              maxHeight={flipH}
              usePortrait={!twoPage}
              showCover={twoPage}
              startPage={Math.max(0, leftPage - 1)}
              drawShadow
              maxShadowOpacity={androidEstreito ? 0.28 : 0.6}
              flippingTime={androidEstreito ? 620 : 780}
              mobileScrollSupport={false}
              swipeDistance={18}
              showPageCorners
              clickEventForward
              useMouseEvents
              autoSize={false}
              startZIndex={0}
              style={{}}
              className={`pdf-hd-flip ${androidEstreito ? 'pdf-hd-flip--android' : ''}`}
              onFlip={(e: any) => {
                if (typeof e?.data === 'number') {
                  setCurrent(e.data + 1);
                  haptic.selection();
                }
              }}
            >
              {Array.from({ length: total }, (_, i) => i + 1).map((n) => (
                <FlipPage
                  key={n}
                  bg={bg}
                  side={twoPage && n > 1 ? (n % 2 === 0 ? 'left' : 'right') : null}
                  pdf={pdf}
                  pageNumber={n}
                  width={flipW}
                  height={flipH}
                  fit="contain"
                  edicao={edicao}
                  active={Math.abs(n - leftPage) <= (twoPage ? WINDOW + 1 : androidEstreito ? WINDOW_ANDROID : WINDOW)}
                />
              ))}
            </HTMLFlipBook>
          </div>
        )}
      </div>

      {!loading && !error && total > 0 && (
        <footer
          className={`shrink-0 border-t border-white/10 px-4 flex items-center gap-3 text-white ${telaEstreita ? 'absolute inset-x-0 bottom-0 z-10 bg-gradient-to-t from-black/90 to-black/45 border-t-0' : 'bg-neutral-950/95'}`}
          style={{ paddingBottom: 'calc(var(--sai-bottom, 0px) + 8px)', paddingTop: 8 }}
        >
          <button aria-label={twoPage ? 'Páginas anteriores' : 'Página anterior'} onClick={() => go(-1)} disabled={leftPage <= 1} className="w-10 h-10 rounded-full bg-white/10 flex items-center justify-center disabled:opacity-30">
            <ChevronLeft className="w-5 h-5" />
          </button>
          <div className="flex-1">
            <div className="h-1 rounded-full bg-white/10 overflow-hidden">
              <div className="h-full bg-primary" style={{ width: `${(lastVisible / total) * 100}%` }} />
            </div>
            <p className="text-[11px] text-white/60 text-center mt-1 tabular-nums">
              {rightPage ? `${leftPage}–${rightPage}` : leftPage} / {total}
            </p>
          </div>
          <button aria-label={twoPage ? 'Próximas páginas' : 'Próxima página'} onClick={() => go(1)} disabled={lastVisible >= total} className="w-10 h-10 rounded-full bg-white/10 flex items-center justify-center disabled:opacity-30">
            <ChevronRight className="w-5 h-5" />
          </button>
        </footer>
      )}
    </div>
  );

  return createPortal(reader, document.body);
};

export default PdfHdReader;
