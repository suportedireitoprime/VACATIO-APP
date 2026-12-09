import { memo } from 'react';
import { useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { ChevronRight, Layers } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { haptic } from '@/lib/nativeHaptics';
import filosofosData from '@/data/posts/filosofosPosts.json';
import type { PostResumido } from './PostsResumidosViewer';

interface PostsResumidosCarouselProps {
  onSelectPost: (post: PostResumido) => void;
}

const BUILTIN_POSTS: PostResumido[] = (filosofosData as any[]).map((f) => ({
  id: f.id,
  drive_folder_id: f.drive_folder_id,
  titulo: f.titulo,
  subtitulo: f.subtitulo,
  capa_url: f.capa_url,
  slides: [],
  total_slides: f.total_slides,
  html_url: f.html_url,
}));

/**
 * Carrossel destacado de "Posts Resumidos" exibindo a primeira imagem de cada post.
 */
const PostsResumidosCarousel = ({ onSelectPost }: PostsResumidosCarouselProps) => {
  const navigate = useNavigate();
  const { data: remotePosts = [], isLoading } = useQuery({
    queryKey: ['posts-resumidos'],
    staleTime: 10 * 60 * 1000,
    queryFn: async () => {
      const { data, error } = await (supabase as any)
        .from('posts_resumidos')
        .select('id, drive_folder_id, titulo, capa_url, slides, total_slides')
        .order('ordem', { ascending: true });
      if (error || !Array.isArray(data)) return [] as PostResumido[];
      return data as PostResumido[];
    },
  });

  const posts = remotePosts.length > 0 ? remotePosts : BUILTIN_POSTS;

  return (
    <section className="pt-2 pb-4">
      <div className="px-4 sm:px-6 mb-3 flex items-center justify-between gap-2">
        <div>
          <div className="flex items-center gap-2.5">
            <span className="w-[3px] h-5 rounded-full bg-primary shrink-0" aria-hidden="true" />
            <h2 className="font-display text-lg sm:text-xl font-black uppercase tracking-wide text-white leading-none">
              Posts Resumidos
            </h2>
          </div>
          <p className="font-body text-xs text-white/55 mt-1 pl-3.5">
            Toque para passar os slides estilo carrossel
          </p>
        </div>
        <button
          type="button"
          onClick={() => {
            haptic.selection();
            navigate('/feed/posts');
          }}
          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-white/10 hover:bg-white/15 border border-white/10 text-xs font-bold text-white active:scale-95 transition-transform cursor-pointer shrink-0"
        >
          <span>Ver todos</span>
          <ChevronRight className="w-3.5 h-3.5" />
        </button>
      </div>

      {isLoading ? (
        <div className="flex gap-3.5 px-4 sm:px-6 overflow-hidden">
          {[1, 2, 3].map((n) => (
            <div
              key={n}
              className="shrink-0 w-[230px] sm:w-[260px] aspect-[4/5] rounded-2xl bg-white/5 animate-pulse"
            />
          ))}
        </div>
      ) : posts.length === 0 ? (
        <div className="px-4 sm:px-6">
          <div className="rounded-2xl bg-[#141416] border border-white/10 p-6 text-center text-sm text-white/55">
            Nenhum post resumido disponível ainda.
          </div>
        </div>
      ) : (
        <div className="flex items-stretch gap-3.5 overflow-x-auto no-scrollbar px-4 sm:px-6 snap-x snap-mandatory">
          {posts.map((post) => (
            <button
              key={post.id}
              type="button"
              onClick={() => {
                haptic.selection();
                onSelectPost(post);
              }}
              className="snap-start shrink-0 w-[230px] sm:w-[260px] flex flex-col text-left group cursor-pointer active:scale-[0.98] transition-transform touch-manipulation"
            >
              <div className="relative w-full aspect-[4/5] rounded-2xl overflow-hidden bg-[#18181B] border border-white/12 shadow-xl">
                <img
                  src={post.capa_url}
                  alt={post.titulo}
                  loading="lazy"
                  decoding="async"
                  className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-300"
                />
                {post.total_slides > 1 && (
                  <div className="absolute top-2.5 right-2.5 inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-black/75 border border-white/15 text-[11px] font-bold text-white shadow">
                    <Layers className="w-3.5 h-3.5 text-primary" />
                    <span>{post.total_slides}</span>
                  </div>
                )}
              </div>
              <p className="font-card font-bold text-[14px] text-white leading-snug line-clamp-1 mt-2 px-0.5">
                {post.titulo}
              </p>
              {post.subtitulo && (
                <p className="font-body text-[11.5px] text-white/55 leading-snug line-clamp-1 px-0.5 mt-0.5">
                  {post.subtitulo}
                </p>
              )}
            </button>
          ))}
        </div>
      )}
    </section>
  );
};

export default memo(PostsResumidosCarousel);
