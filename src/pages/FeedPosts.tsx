import { useNavigate } from 'react-router-dom';
import { ArrowLeft, ChevronRight, Layers } from 'lucide-react';
import filosofosData from '@/data/posts/filosofosPosts.json';
import { haptic } from '@/lib/nativeHaptics';

const FeedPosts = () => {
  const navigate = useNavigate();
  const posts = filosofosData as Array<{
    id: string;
    titulo: string;
    subtitulo?: string;
    capa_url: string;
    total_slides: number;
  }>;

  return (
    <main className="min-h-dvh bg-[#0B0B0D] pb-[calc(3rem+var(--sai-bottom,env(safe-area-inset-bottom,0px)))]">
      <header className="sticky top-0 z-20 bg-[#0B0B0D]/90 backdrop-blur-md border-b border-white/10 px-4 pt-[calc(0.75rem+var(--sai-top,0px))] pb-3">
        <div className="max-w-3xl mx-auto flex items-center gap-3">
          <button
            type="button"
            onClick={() => navigate(-1)}
            aria-label="Voltar"
            className="w-10 h-10 rounded-full bg-white/10 hover:bg-white/15 flex items-center justify-center text-white active:scale-95 transition-transform cursor-pointer"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div>
            <h1 className="font-display font-black text-xl uppercase tracking-wide text-white leading-none">
              Posts Resumidos
            </h1>
            <p className="font-body text-[11px] text-white/55 mt-0.5">
              {posts.length} conteúdos disponíveis
            </p>
          </div>
        </div>
      </header>

      <div className="max-w-3xl mx-auto px-4 sm:px-6 pt-4 space-y-2.5">
        {posts.map((post) => (
          <button
            key={post.id}
            type="button"
            onClick={() => {
              haptic.selection();
              navigate(`/feed/post/${post.id}`);
            }}
            className="w-full flex items-center gap-3.5 p-2.5 rounded-2xl bg-[#141416] border border-white/10 hover:border-white/25 text-left active:scale-[0.99] transition-transform cursor-pointer touch-manipulation"
          >
            <div className="relative w-16 h-20 rounded-xl overflow-hidden bg-[#18181B] shrink-0 border border-white/10">
              <img
                src={post.capa_url}
                alt={post.titulo}
                loading="lazy"
                decoding="async"
                className="w-full h-full object-cover"
              />
            </div>

            <div className="min-w-0 flex-1">
              <p className="font-card font-bold text-[15px] text-white leading-snug truncate">
                {post.titulo}
              </p>
              {post.subtitulo && (
                <p className="font-body text-xs text-white/55 truncate mt-0.5">
                  {post.subtitulo}
                </p>
              )}
              <div className="inline-flex items-center gap-1 mt-1.5 text-[11px] font-semibold text-amber-400">
                <Layers className="w-3 h-3" />
                <span>{post.total_slides} slides</span>
              </div>
            </div>

            <ChevronRight className="w-4 h-4 text-white/40 shrink-0 mr-1" />
          </button>
        ))}
      </div>
    </main>
  );
};

export default FeedPosts;
