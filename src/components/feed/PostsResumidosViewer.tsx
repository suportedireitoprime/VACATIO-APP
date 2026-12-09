import { useEffect, useRef, useState } from 'react';
import { X, ChevronLeft, ChevronRight } from 'lucide-react';
import { haptic } from '@/lib/nativeHaptics';

export interface PostResumido {
  id: string;
  drive_folder_id: string;
  titulo: string;
  capa_url: string;
  slides: string[];
  total_slides: number;
  html_url?: string;
}

interface PostsResumidosViewerProps {
  post: PostResumido | null;
  onClose: () => void;
}

/**
 * Visualizador estilo carrossel do Instagram para passar os slides de um post.
 * Suporta tanto posts em HTML autocontido (html_url via iframe) quanto arrays de imagens (slides).
 */
const PostsResumidosViewer = ({ post, onClose }: PostsResumidosViewerProps) => {
  const trackRef = useRef<HTMLDivElement>(null);
  const [current, setCurrent] = useState(0);

  useEffect(() => {
    setCurrent(0);
    if (trackRef.current) {
      trackRef.current.scrollTo({ left: 0, behavior: 'instant' as ScrollBehavior });
    }
  }, [post?.id]);

  useEffect(() => {
    if (!post) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      else if (!post.html_url && e.key === 'ArrowRight') goTo(current + 1);
      else if (!post.html_url && e.key === 'ArrowLeft') goTo(current - 1);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [post, current]);

  if (!post) return null;

  if (post.html_url) {
    return (
      <div className="fixed inset-0 z-[120] bg-black flex flex-col overflow-hidden">
        <header className="shrink-0 flex items-center justify-between gap-3 px-4 pt-[calc(0.65rem+var(--sai-top,0px))] pb-2.5 border-b border-white/10 bg-[#0B0B0D]">
          <p className="font-display font-bold text-sm sm:text-base text-white truncate">
            {post.titulo}
          </p>
          <button
            type="button"
            onClick={onClose}
            aria-label="Fechar post"
            className="w-10 h-10 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center text-white shrink-0 active:scale-95 transition-transform cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </header>
        <iframe
          src={post.html_url}
          title={post.titulo}
          scrolling="no"
          className="flex-1 min-h-0 w-full border-0 bg-transparent overflow-hidden"
        />
      </div>
    );
  }

  const slides = post.slides?.length ? post.slides : [post.capa_url];

  const goTo = (idx: number) => {
    const clamped = Math.max(0, Math.min(slides.length - 1, idx));
    setCurrent(clamped);
    const el = trackRef.current;
    if (el) {
      el.scrollTo({ left: clamped * el.clientWidth, behavior: 'smooth' });
    }
    haptic.selection();
  };

  const handleScroll = () => {
    const el = trackRef.current;
    if (!el || el.clientWidth === 0) return;
    const idx = Math.round(el.scrollLeft / el.clientWidth);
    if (idx !== current && idx >= 0 && idx < slides.length) {
      setCurrent(idx);
    }
  };

  return (
    <div className="fixed inset-0 z-[120] bg-black/95 flex flex-col">
      <header className="flex items-center justify-between gap-3 px-4 pt-[calc(0.75rem+var(--sai-top,0px))] pb-3 border-b border-white/10">
        <div className="min-w-0">
          <p className="font-display font-bold text-sm sm:text-base text-white truncate">
            {post.titulo}
          </p>
          <p className="font-body text-[11px] text-white/55">
            Slide {current + 1} de {slides.length}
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
      </header>

      <div className="relative flex-1 min-h-0 flex items-center justify-center">
        <div
          ref={trackRef}
          onScroll={handleScroll}
          className="w-full h-full flex overflow-x-auto snap-x snap-mandatory no-scrollbar"
        >
          {slides.map((src, i) => (
            <div
              key={`${post.id}-slide-${i}`}
              className="w-full h-full shrink-0 snap-center flex items-center justify-center p-3 sm:p-6"
            >
              <img
                src={src}
                alt={`${post.titulo} — slide ${i + 1}`}
                loading={i <= 1 ? 'eager' : 'lazy'}
                decoding="async"
                className="max-w-full max-h-full object-contain rounded-2xl shadow-2xl select-none"
              />
            </div>
          ))}
        </div>

        {current > 0 && (
          <button
            type="button"
            onClick={() => goTo(current - 1)}
            aria-label="Slide anterior"
            className="hidden sm:flex absolute left-4 top-1/2 -translate-y-1/2 w-11 h-11 rounded-full bg-black/60 border border-white/20 items-center justify-center text-white hover:bg-black/80 cursor-pointer"
          >
            <ChevronLeft className="w-6 h-6" />
          </button>
        )}
        {current < slides.length - 1 && (
          <button
            type="button"
            onClick={() => goTo(current + 1)}
            aria-label="Próximo slide"
            className="hidden sm:flex absolute right-4 top-1/2 -translate-y-1/2 w-11 h-11 rounded-full bg-black/60 border border-white/20 items-center justify-center text-white hover:bg-black/80 cursor-pointer"
          >
            <ChevronRight className="w-6 h-6" />
          </button>
        )}
      </div>

      {slides.length > 1 && (
        <div className="flex items-center justify-center gap-1.5 py-4 pb-[calc(1rem+var(--sai-bottom,0px))]">
          {slides.map((_, i) => (
            <button
              key={`dot-${i}`}
              type="button"
              onClick={() => goTo(i)}
              aria-label={`Ir para slide ${i + 1}`}
              className={`h-2 rounded-full transition-all cursor-pointer ${
                i === current ? 'w-5 bg-primary' : 'w-2 bg-white/30 hover:bg-white/50'
              }`}
            />
          ))}
        </div>
      )}
    </div>
  );
};

export default PostsResumidosViewer;
