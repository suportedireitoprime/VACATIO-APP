import { memo, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { BookOpen, ChevronRight, Clock } from 'lucide-react';
import { useBlogPostsCache } from '@/hooks/useBlogPostsCache';

const MAX_HOME_BLOG_POSTS = 10;

const HomeBlogSection = () => {
  const navigate = useNavigate();
  const { posts: blogPosts, loaded } = useBlogPostsCache();

  const visiblePosts = useMemo(
    () => blogPosts.slice(0, MAX_HOME_BLOG_POSTS),
    [blogPosts],
  );

  return (
    <section aria-labelledby="home-blog-heading" className="space-y-3 px-1 pt-1 pb-12 sm:pb-16">
      <div className="flex items-center justify-between">
        <h3
          id="home-blog-heading"
          className="font-display text-foreground text-[18px] font-bold uppercase flex items-center gap-2"
        >
          <span className="w-1 h-5 rounded-full bg-primary shrink-0" />
          <span className="truncate">Blog</span>
        </h3>
        <button
          type="button"
          onClick={() => navigate('/blog')}
          className="bg-primary text-primary-foreground rounded-full px-3 py-1 text-[11px] font-semibold shadow-sm hover:brightness-110 active:scale-95 transition-[transform,opacity] cursor-pointer"
        >
          Ver todos
        </button>
      </div>

      {!loaded && visiblePosts.length === 0 ? (
        <div className="space-y-2.5" aria-busy="true">
          {[0, 1, 2].map((i) => (
            <div
              key={i}
              className="w-full h-[100px] rounded-2xl bg-[#1C1C1E] border border-white/10 animate-pulse"
            />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
          {visiblePosts.map((post) => (
            <button
              key={post.id}
              type="button"
              onClick={() => navigate(`/blog/${post.id}`)}
              className="w-full flex items-center gap-3 p-2.5 rounded-2xl bg-[#1C1C1E] border border-white/10 text-left hover:bg-[#242428] active:scale-[0.99] transition-[transform,opacity] cursor-pointer"
            >
              <div className="w-24 h-20 rounded-xl overflow-hidden bg-white/5 shrink-0 border border-white/10">
                {post.imagem_url ? (
                  <img
                    src={post.imagem_url}
                    alt={post.titulo}
                    loading="lazy"
                    decoding="async"
                    width={96}
                    height={80}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-white/30">
                    <BookOpen className="w-6 h-6" />
                  </div>
                )}
              </div>

              <div className="min-w-0 flex-1 space-y-1">
                {post.tema && (
                  <span className="inline-block text-[10px] font-bold uppercase tracking-wider text-primary">
                    {post.tema.replace(/^[0-9]{2}\s*-\s*/, '')}
                  </span>
                )}
                <p className="font-card text-[13.5px] font-semibold text-white line-clamp-2 leading-snug">
                  {post.titulo}
                </p>
                {post.tempo_leitura_min ? (
                  <p className="text-[11px] text-white/55 flex items-center gap-1">
                    <Clock className="w-3 h-3" />
                    <span>{post.tempo_leitura_min} min de leitura</span>
                  </p>
                ) : null}
              </div>

              <ChevronRight className="w-4 h-4 text-white/35 shrink-0" />
            </button>
          ))}
        </div>
      )}
    </section>
  );
};

export default memo(HomeBlogSection);
