import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { ArrowLeft, ChevronRight, Clock, Newspaper } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { haptic } from '@/lib/nativeHaptics';
import PostsResumidosCarousel from '@/components/feed/PostsResumidosCarousel';
import PostsResumidosViewer, { type PostResumido } from '@/components/feed/PostsResumidosViewer';

interface NoticiaItem {
  id: string;
  titulo: string;
  imagem_url: string | null;
  categoria: string | null;
  data_publicacao: string | null;
}

const Feed = () => {
  const navigate = useNavigate();
  const [selectedPost, setSelectedPost] = useState<PostResumido | null>(null);

  const { data: noticias = [] } = useQuery({
    queryKey: ['feed-noticias-carrossel'],
    staleTime: 5 * 60 * 1000,
    queryFn: async () => {
      const { data, error } = await (supabase as any)
        .from('noticias_juridicas')
        .select('id, titulo, imagem_url, categoria, data_publicacao')
        .order('data_publicacao', { ascending: false })
        .limit(10);
      if (error || !Array.isArray(data)) return [] as NoticiaItem[];
      return data as NoticiaItem[];
    },
  });

  return (
    <main className="min-h-dvh bg-[#0B0B0D] pb-[calc(6.5rem+var(--sai-bottom,env(safe-area-inset-bottom,0px)))]">
      {/* Cabeçalho compacto do Feed */}
      <header className="sticky top-0 z-20 bg-[#0B0B0D]/90 backdrop-blur-md border-b border-white/10 px-4 pt-[calc(0.75rem+var(--sai-top,0px))] pb-3">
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
      </header>

      <div className="max-w-3xl mx-auto w-full space-y-6 pt-5">
        {/* 1. Notícias Jurídicas em Carrossel + botão Ver todos */}
        <section>
          <div className="px-4 sm:px-6 mb-3 flex items-center justify-between gap-2">
            <div className="flex items-center gap-2.5">
              <span className="w-[3px] h-5 rounded-full bg-primary shrink-0" aria-hidden="true" />
              <h2 className="font-display text-lg sm:text-xl font-black uppercase tracking-wide text-white leading-none">
                Notícias Jurídicas
              </h2>
            </div>
            <button
              type="button"
              onClick={() => {
                haptic.selection();
                navigate('/noticias');
              }}
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-white/10 hover:bg-white/15 border border-white/10 text-xs font-bold text-white active:scale-95 transition-transform cursor-pointer"
            >
              <span>Ver todos</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="flex items-stretch gap-3 overflow-x-auto no-scrollbar px-4 sm:px-6 snap-x snap-mandatory">
            {noticias.map((n) => (
              <button
                key={n.id}
                type="button"
                onClick={() => {
                  haptic.selection();
                  navigate('/noticias');
                }}
                className="snap-start shrink-0 w-[250px] sm:w-[270px] rounded-2xl overflow-hidden bg-[#141416] border border-white/10 hover:border-white/25 text-left flex flex-col active:scale-[0.98] transition-transform cursor-pointer touch-manipulation"
              >
                <div className="relative w-full h-32 bg-[#1C1C1E]">
                  {n.imagem_url ? (
                    <img
                      src={n.imagem_url}
                      alt={n.titulo}
                      loading="lazy"
                      decoding="async"
                      onError={(e) => {
                        e.currentTarget.style.display = 'none';
                      }}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center">
                      <Newspaper className="w-7 h-7 text-white/25" />
                    </div>
                  )}
                </div>
                <div className="p-3 flex-1 flex flex-col justify-between gap-2">
                  <p className="font-card font-bold text-[13px] text-white leading-snug line-clamp-2">
                    {n.titulo}
                  </p>
                  {n.data_publicacao && (
                    <div className="flex items-center gap-1 text-[10.5px] text-white/50">
                      <Clock className="w-3 h-3" />
                      <span>
                        {new Date(n.data_publicacao).toLocaleDateString('pt-BR', {
                          day: '2-digit',
                          month: 'short',
                        })}
                      </span>
                    </div>
                  )}
                </div>
              </button>
            ))}
          </div>
        </section>

        <div className="h-px bg-white/10 mx-4 sm:mx-6" aria-hidden="true" />

        {/* 2. Posts Resumidos em Carrossel Destacado */}
        <PostsResumidosCarousel onSelectPost={setSelectedPost} />
      </div>

      {/* Visualizador estilo Carrossel do Instagram */}
      <PostsResumidosViewer
        post={selectedPost}
        onClose={() => setSelectedPost(null)}
      />
    </main>
  );
};

export default Feed;
