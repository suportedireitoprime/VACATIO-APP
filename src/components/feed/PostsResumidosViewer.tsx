import { useEffect, useRef, useState } from 'react';
import { X, Bookmark, Hand, CheckCircle2, XCircle, Sparkles } from 'lucide-react';
import { haptic } from '@/lib/nativeHaptics';
import type { NativePostSlide } from '@/data/posts/aristotelesPost';

export interface PostResumido {
  id: string;
  drive_folder_id: string;
  titulo: string;
  subtitulo?: string;
  capa_url: string;
  slides: string[];
  total_slides: number;
  html_url?: string;
  native_slides?: NativePostSlide[];
}

interface PostsResumidosViewerProps {
  post: PostResumido | null;
  onClose: () => void;
}

/**
 * Visualizador 100% nativo em React (sem iframe), estilo Instagram:
 * - Zero scroll vertical (h-dvh overflow-hidden)
 * - Sem setas laterais (navegação fluida por gesto de deslizar / CSS Scroll Snap 60/120 FPS)
 * - Animação de dedo deslizando toda vez que abre o post
 */
const PostsResumidosViewer = ({ post, onClose }: PostsResumidosViewerProps) => {
  const trackRef = useRef<HTMLDivElement>(null);
  const [current, setCurrent] = useState(0);
  const [showSwipeHint, setShowSwipeHint] = useState(true);
  const [quizAnswers, setQuizAnswers] = useState<Record<number, number>>({});

  useEffect(() => {
    if (!post) return;
    setCurrent(0);
    setQuizAnswers({});
    setShowSwipeHint(true);
    const resetScroll = () => {
      if (trackRef.current) {
        trackRef.current.scrollLeft = 0;
      }
    };
    resetScroll();
    const raf = requestAnimationFrame(resetScroll);
    const timer = setTimeout(() => setShowSwipeHint(false), 2600);
    return () => {
      cancelAnimationFrame(raf);
      clearTimeout(timer);
    };
  }, [post]);

  useEffect(() => {
    if (!post) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [post, onClose]);

  if (!post) return null;

  if (post.html_url) {
    return (
      <div className="fixed inset-0 z-[120] h-dvh overflow-hidden bg-[#0B0B0D] flex flex-col select-none">
        <header className="shrink-0 flex items-center justify-between gap-3 px-4 pt-[calc(0.65rem+var(--sai-top,0px))] pb-2.5 border-b border-white/10 bg-[#0B0B0D]">
          <div className="min-w-0">
            <p className="font-display font-bold text-sm sm:text-base text-white truncate">
              {post.titulo}
            </p>
            {post.subtitulo && (
              <p className="font-body text-[11px] text-white/55 truncate">
                {post.subtitulo}
              </p>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Fechar post"
            className="w-10 h-10 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center text-white shrink-0 active:scale-95 transition-transform cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </header>

        <div
          className="relative flex-1 min-h-0 flex overflow-hidden"
          onTouchStart={() => showSwipeHint && setShowSwipeHint(false)}
          onMouseDown={() => showSwipeHint && setShowSwipeHint(false)}
        >
          <iframe
            src={post.html_url}
            title={post.titulo}
            scrolling="no"
            className="flex-1 min-h-0 w-full border-0 bg-[#0B0B0D] overflow-hidden"
          />

          {showSwipeHint && (
            <div className="pointer-events-none absolute inset-0 flex items-center justify-center z-20">
              <div className="flex flex-col items-center gap-2 px-5 py-3.5 rounded-3xl bg-black/75 border border-white/20 shadow-2xl animate-in fade-in duration-300">
                <div className="animate-[bounce_1.2s_infinite]">
                  <Hand className="w-8 h-8 text-amber-400 -rotate-12" strokeWidth={2} />
                </div>
                <span className="font-body text-xs font-bold uppercase tracking-wider text-white">
                  Deslize para passar
                </span>
              </div>
            </div>
          )}
        </div>
      </div>
    );
  }

  const nativeSlides = post.native_slides;
  const total = nativeSlides ? nativeSlides.length : Math.max(1, post.slides?.length || 1);

  const handleScroll = () => {
    if (showSwipeHint) setShowSwipeHint(false);
    const el = trackRef.current;
    if (!el || el.clientWidth === 0) return;
    const idx = Math.round(el.scrollLeft / el.clientWidth);
    if (idx !== current && idx >= 0 && idx < total) {
      setCurrent(idx);
    }
  };

  const progressPct = Math.round(((current + 1) / total) * 100);

  return (
    <div className="fixed inset-0 z-[120] h-dvh overflow-hidden bg-[#0B0B0D] flex flex-col select-none">
      {/* Cabeçalho compacto + barra de progresso */}
      <header className="shrink-0 px-4 pt-[calc(0.65rem+var(--sai-top,0px))] pb-2 bg-[#0B0B0D]">
        <div className="max-w-md mx-auto w-full flex items-center justify-between gap-3">
          <div className="min-w-0">
            <p className="font-display font-bold text-sm sm:text-base text-white truncate">
              {post.titulo}
            </p>
            <p className="font-body text-[11px] text-white/55">
              {current + 1} de {total}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Fechar post"
            className="w-10 h-10 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center text-white shrink-0 active:scale-95 transition-transform cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
        <div className="max-w-md mx-auto w-full mt-2 h-1 rounded-full bg-white/10 overflow-hidden">
          <div
            className="h-full rounded-full bg-gradient-to-r from-amber-400 to-primary transition-[transform,opacity] duration-300"
            style={{ width: `${progressPct}%` }}
          />
        </div>
      </header>

      {/* Palco do Carrossel (CSS Scroll Snap 60/120 FPS, zero setas) */}
      <div
        className="relative flex-1 min-h-0 flex items-center justify-center overflow-hidden"
        onTouchStart={() => showSwipeHint && setShowSwipeHint(false)}
      >
        <div
          ref={trackRef}
          onScroll={handleScroll}
          className="w-full h-full flex overflow-x-auto snap-x snap-mandatory no-scrollbar items-center"
        >
          {nativeSlides
            ? nativeSlides.map((slide, idx) => (
                <div
                  key={`${post.id}-s-${idx}`}
                  className="w-full h-full shrink-0 snap-center flex items-center justify-center px-4 py-2"
                >
                  <div
                    className={`w-full max-w-[360px] aspect-[4/5] max-h-full rounded-3xl border border-amber-500/25 bg-gradient-to-br from-[#231a0e] via-[#17120b] to-[#0f0c08] shadow-2xl p-5 sm:p-6 flex flex-col justify-between overflow-hidden transition-[transform,opacity] duration-300 ${
                      idx === current ? 'scale-100 opacity-100' : 'scale-[0.94] opacity-70'
                    }`}
                  >
                    <span className="self-start px-3 py-1 rounded-full bg-amber-400/15 border border-amber-400/30 text-[10px] font-bold uppercase tracking-widest text-amber-300">
                      {slide.tag}
                    </span>

                    {slide.kind === 'cover' && (
                      <div className="my-auto text-center space-y-3">
                        <h2 className="font-display font-black text-3xl sm:text-4xl tracking-tight text-amber-50">
                          {slide.title}
                        </h2>
                        <div className="h-0.5 w-24 mx-auto bg-gradient-to-r from-transparent via-amber-400 to-transparent" />
                        <p className="font-body text-sm text-amber-100/85 leading-relaxed">
                          {slide.subtitle}
                        </p>
                        <p className="font-serif italic text-base font-bold text-amber-300 leading-snug">
                          {slide.hook}
                        </p>
                        <span className="inline-block px-3.5 py-1 rounded-lg border border-amber-400/50 text-xs font-bold uppercase tracking-wider text-amber-300">
                          {slide.badge}
                        </span>
                      </div>
                    )}

                    {slide.kind === 'concept' && (
                      <div className="my-auto space-y-3">
                        <h3 className="font-display font-black text-xl sm:text-2xl text-white leading-tight">
                          {slide.title}
                        </h3>
                        <p className="font-body text-sm text-white/80 leading-relaxed">
                          {slide.body}
                        </p>
                        {slide.bullets && (
                          <ul className="space-y-1.5 pt-1">
                            {slide.bullets.map((b, bi) => (
                              <li key={bi} className="flex items-start gap-2 text-xs sm:text-[13px] text-amber-100/90">
                                <span className="w-1.5 h-1.5 rounded-full bg-amber-400 mt-1.5 shrink-0" />
                                <span>{b}</span>
                              </li>
                            ))}
                          </ul>
                        )}
                        {slide.highlight && (
                          <div className="p-3 rounded-2xl bg-amber-400/10 border border-amber-400/25 text-xs sm:text-[13px] font-semibold text-amber-200">
                            {slide.highlight}
                          </div>
                        )}
                      </div>
                    )}

                    {slide.kind === 'compare' && (
                      <div className="my-auto space-y-3">
                        <h3 className="font-display font-black text-xl text-white leading-tight">
                          {slide.title}
                        </h3>
                        <div className="rounded-2xl overflow-hidden border border-white/10 bg-black/30">
                          <div className="grid grid-cols-2 text-center text-xs font-bold uppercase tracking-wider">
                            <div className="py-2 bg-amber-500/20 text-amber-200">{slide.leftTitle}</div>
                            <div className="py-2 bg-primary/25 text-rose-200">{slide.rightTitle}</div>
                          </div>
                          {slide.rows.map((r, ri) => (
                            <div key={ri} className="grid grid-cols-2 text-[11.5px] border-t border-white/10">
                              <div className="p-2.5 text-white/85">{r.left}</div>
                              <div className="p-2.5 text-white/85 border-l border-white/10">{r.right}</div>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {slide.kind === 'causes' && (
                      <div className="my-auto space-y-2.5">
                        <h3 className="font-display font-black text-xl text-white leading-tight">
                          {slide.title}
                        </h3>
                        <div className="space-y-2">
                          {slide.items.map((it, ii) => (
                            <div key={ii} className="flex items-center gap-3 p-2.5 rounded-2xl bg-white/5 border border-white/10">
                              <span
                                className="w-2.5 h-2.5 rounded-full shrink-0"
                                style={{ backgroundColor: it.color }}
                              />
                              <div className="min-w-0">
                                <p className="font-display font-bold text-xs text-white">{it.name}</p>
                                <p className="font-body text-[11.5px] text-white/75 leading-snug">{it.desc}</p>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {slide.kind === 'scale' && (
                      <div className="my-auto space-y-4">
                        <h3 className="font-display font-black text-xl text-white leading-tight">
                          {slide.title}
                        </h3>
                        <div className="space-y-2">
                          <div className="flex justify-between text-[11px] font-bold text-amber-200">
                            <span>{slide.leftLabel}</span>
                            <span className="text-lime-300">{slide.centerLabel}</span>
                            <span>{slide.rightLabel}</span>
                          </div>
                          <div className="relative h-2.5 rounded-full bg-gradient-to-r from-red-500 via-amber-400 to-red-500">
                            <span className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-5 h-5 rounded-full bg-white border-4 border-lime-500 shadow" />
                          </div>
                        </div>
                        <p className="font-body text-sm text-white/80 leading-relaxed">{slide.body}</p>
                      </div>
                    )}

                    {slide.kind === 'quiz' && (() => {
                      const picked = quizAnswers[idx];
                      return (
                        <div className="my-auto space-y-2.5">
                          <p className="font-display font-bold text-[15px] text-white leading-snug">
                            {slide.question}
                          </p>
                          <div className="space-y-1.5">
                            {slide.options.map((opt, oi) => {
                              const isPicked = picked === oi;
                              const showResult = picked !== undefined;
                              return (
                                <button
                                  key={oi}
                                  type="button"
                                  onClick={() => {
                                    haptic.selection();
                                    setQuizAnswers((prev) => ({ ...prev, [idx]: oi }));
                                  }}
                                  className={`w-full flex items-center gap-2.5 p-2.5 rounded-2xl border text-left text-xs font-medium transition-colors cursor-pointer ${
                                    showResult && opt.correct
                                      ? 'bg-emerald-500/20 border-emerald-400 text-emerald-100'
                                      : isPicked && !opt.correct
                                        ? 'bg-red-500/20 border-red-400 text-red-100'
                                        : 'bg-white/5 border-white/15 text-white/85 hover:bg-white/10'
                                  }`}
                                >
                                  <span className="w-6 h-6 rounded-full bg-white/10 flex items-center justify-center font-bold shrink-0">
                                    {opt.letter}
                                  </span>
                                  <span className="flex-1 leading-snug">{opt.text}</span>
                                  {showResult && opt.correct && <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />}
                                  {isPicked && !opt.correct && <XCircle className="w-4 h-4 text-red-400 shrink-0" />}
                                </button>
                              );
                            })}
                          </div>
                          {picked !== undefined && (
                            <p className="text-[11.5px] text-amber-200 bg-amber-400/10 border border-amber-400/25 rounded-xl p-2 leading-snug">
                              {slide.explanation}
                            </p>
                          )}
                        </div>
                      );
                    })()}

                    {slide.kind === 'closing' && (
                      <div className="my-auto text-center space-y-4">
                        <Sparkles className="w-8 h-8 text-amber-400 mx-auto" />
                        <p className="font-serif italic text-xl font-bold text-amber-100 leading-snug">
                          {slide.quote}
                        </p>
                        <p className="font-body text-xs text-white/70">{slide.summary}</p>
                      </div>
                    )}

                    <div className="flex items-center justify-between text-[10px] font-bold uppercase tracking-wider text-white/35">
                      <span>Vacatio App</span>
                      <span>{idx + 1}/{total}</span>
                    </div>
                  </div>
                </div>
              ))
            : (post.slides?.length ? post.slides : [post.capa_url]).map((src, i) => (
                <div
                  key={`${post.id}-img-${i}`}
                  className="w-full h-full shrink-0 snap-center flex items-center justify-center px-4 py-2"
                >
                  <img
                    src={src}
                    alt={`${post.titulo} — slide ${i + 1}`}
                    loading={i <= 1 ? 'eager' : 'lazy'}
                    decoding="async"
                    className="max-w-full max-h-full object-contain rounded-2xl shadow-2xl"
                  />
                </div>
              ))}
        </div>

        {/* Animação de dedo indicando swipe ao entrar no post */}
        {showSwipeHint && total > 1 && (
          <div className="pointer-events-none absolute inset-0 flex items-center justify-center z-20">
            <div className="flex flex-col items-center gap-2 px-5 py-3.5 rounded-3xl bg-black/75 border border-white/20 shadow-2xl animate-in fade-in duration-300">
              <div className="animate-[bounce_1.2s_infinite]">
                <Hand className="w-8 h-8 text-amber-400 -rotate-12" strokeWidth={2} />
              </div>
              <span className="font-body text-xs font-bold uppercase tracking-wider text-white">
                Deslize para passar
              </span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default PostsResumidosViewer;
