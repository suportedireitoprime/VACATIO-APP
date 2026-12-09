import { useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { ArrowLeft, ArrowUpRight, ChevronRight, Clock, Newspaper } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { haptic } from '@/lib/nativeHaptics';
import PostsResumidosCarousel from '@/components/feed/PostsResumidosCarousel';
import type { PostResumido } from '@/components/feed/PostsResumidosViewer';

interface NoticiaItem {
  id: string;
  titulo: string;
  imagem_url: string | null;
  categoria: string | null;
  fonte?: string | null;
  data_publicacao: string | null;
}

const Feed = () => {
  const navigate = useNavigate();
  const [activeNewsDot, setActiveNewsDot] = useState(0);
  const newsTrackRef = useRef<HTMLDivElement>(null);

  const { data: noticias = [] } = useQuery({
    queryKey: ['feed-noticias-carrossel'],
    staleTime: 5 * 60 * 1000,
    queryFn: async () => {
      const { data, error } = await (supabase as any)
        .from('noticias_juridicas')
        .select('id, titulo, imagem_url, categoria, data_publicacao')
        .order('data_publicacao', { ascending: false })
        .limit(8);
      if (error || !Array.isArray(data)) return [] as NoticiaItem[];
      return data as NoticiaItem[];
    },
  });

  const handleNewsScroll = () => {
    const el = newsTrackRef.current;
    if (!el) return;
    const cardW = 280 + 12;
    const idx = Math.round(el.scrollLeft / cardW);
    if (idx !== activeNewsDot && idx >= 0 && idx < noticias.length) {
      setActiveNewsDot(idx);
    }
  };

  return (
    <main className="min-h-dvh overflow-x-clip bg-[#0B0B0D] pt-[calc(4.75rem+var(--sai-top,0px))] pb-[calc(6.5rem+var(--sai-bottom,env(safe-area-inset-bottom,0px)))]">
      {/* Cabeçalho fixo via Portal para ficar fora do transform de PageTransition */}
      {createPortal(
        <header className="fixed top-0 inset-x-0 z-40 bg-[#0B0B0D]/95 backdrop-blur-md border-b border-white/10 px-4 pt-[calc(0.75rem+var(--sai-top,0px))] pb-3">
          <div className="max-w-3xl mx-auto flex items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => navigate('/')}
                aria-label="Voltar"
                className="w-10 h-10 rounded-full bg-white/10 hover:bg-white/15 flex items-center justify-center text-white active:scale-95 transition-transform cursor-pointer"
              >
                <ArrowLeft className="w-5 h-5" />
              </button>
              <div>
                <h1 className="font-display font-black text-xl uppercase tracking-wide text-white leading-none">
                  Feed Jurídico
                </h1>
                <p className="font-body text-[11px] text-white/55 mt-0.5">
                  Notícias e posts resumidos em carrossel
                </p>
              </div>
            </div>
          </div>
        </header>,
        document.body,
      )}

      <div className="max-w-3xl mx-auto w-full space-y-6 pt-5">
        {/* 1. Notícias Jurídicas em Carrossel (mesmo estilo de Ferramentas) + botão Ver todos */}
        <section>
          <div className="px-4 sm:px-6 mb-3 flex items-center justify-between gap-2">
            <div>
              <div className="flex items-center gap-2.5">
                <span className="w-[3px] h-5 rounded-full bg-primary shrink-0" aria-hidden="true" />
                <h2 className="font-display text-lg sm:text-xl font-black uppercase tracking-wide text-white leading-none">
                  Notícias Jurídicas
                </h2>
              </div>
              <p className="font-body text-xs text-white/55 mt-1 pl-3.5">
                Notícias do mundo jurídico em tempo real
              </p>
            </div>
            <button
              type="button"
              onClick={() => {
                haptic.selection();
                navigate('/noticias');
              }}
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-white/10 hover:bg-white/15 border border-white/10 text-xs font-bold text-white active:scale-95 transition-transform cursor-pointer shrink-0"
            >
              <span>Ver todos</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div
            ref={newsTrackRef}
            onScroll={handleNewsScroll}
            className="flex items-stretch gap-3 overflow-x-auto no-scrollbar px-4 sm:px-6 snap-x snap-mandatory"
          >
            {noticias.map((n) => (
              <button
                key={n.id}
                type="button"
                onClick={() => {
                  haptic.selection();
                  navigate('/noticias');
                }}
                className="snap-start shrink-0 relative w-[280px] sm:w-[300px] h-[168px] rounded-2xl overflow-hidden bg-[#18181B] border border-white/10 text-left active:scale-[0.98] transition-transform cursor-pointer touch-manipulation"
              >
                {n.imagem_url ? (
                  <img
                    src={n.imagem_url}
                    alt={n.titulo}
                    loading="lazy"
                    decoding="async"
                    onError={(e) => {
                      e.currentTarget.style.display = 'none';
                    }}
                    className="absolute inset-0 w-full h-full object-cover"
                  />
                ) : (
                  <div className="absolute inset-0 flex items-center justify-center bg-gradient-to-br from-[#2a0710] to-[#121214]">
                    <Newspaper className="w-8 h-8 text-white/25" />
                  </div>
                )}

                {/* Gradiente escuro sobre a foto */}
                <div className="absolute inset-0 bg-gradient-to-t from-black/95 via-black/55 to-black/15" />

                {/* Seta diagonal no canto superior direito */}
                <span className="absolute top-3 right-3 w-8 h-8 rounded-full bg-black/55 border border-white/15 flex items-center justify-center text-white">
                  <ArrowUpRight className="w-4 h-4" />
                </span>

                {/* Data + Título sobreposto embaixo */}
                <div className="absolute inset-x-0 bottom-0 p-3.5">
                  {n.data_publicacao && (
                    <div className="flex items-center gap-1.5 text-[11px] font-medium text-white/80 mb-1">
                      <Clock className="w-3 h-3 text-primary" />
                      <span>
                        {new Date(n.data_publicacao).toLocaleDateString('pt-BR', {
                          day: '2-digit',
                          month: 'short',
                        })}
                        {' · Migalhas'}
                      </span>
                    </div>
                  )}
                  <p className="font-display font-black text-[13.5px] uppercase tracking-wide text-white leading-snug line-clamp-2 drop-shadow">
                    {n.titulo}
                  </p>
                </div>
              </button>
            ))}
          </div>

          {/* Bolinhas indicadoras igual ao de Ferramentas */}
          {noticias.length > 1 && (
            <div className="flex items-center justify-center gap-1.5 mt-3">
              {noticias.map((n, i) => (
                <span
                  key={`ndot-${n.id}`}
                  className={`h-1.5 rounded-full transition-all ${
                    i === activeNewsDot ? 'w-5 bg-primary' : 'w-1.5 bg-white/25'
                  }`}
                />
              ))}
            </div>
          )}
        </section>

        <div className="h-px bg-white/10 mx-4 sm:mx-6" aria-hidden="true" />

        {/* 2. Posts Resumidos em Carrossel Destacado */}
        <PostsResumidosCarousel onSelectPost={(post: PostResumido) => navigate(`/feed/post/${post.id}`)} />
      </div>
    </main>
  );
};

export default Feed;
