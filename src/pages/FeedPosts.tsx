import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, CheckCircle2, Circle } from 'lucide-react';
import filosofosData from '@/data/posts/filosofosPosts.json';
import { supabase } from '@/integrations/supabase/client';
import { haptic } from '@/lib/nativeHaptics';

const LS_KEY = 'vacatio:posts_resumidos_vistos';

function readLocalVistos(): Record<string, boolean> {
  try {
    return JSON.parse(localStorage.getItem(LS_KEY) || '{}');
  } catch {
    return {};
  }
}

const FeedPosts = () => {
  const navigate = useNavigate();
  const [vistos, setVistos] = useState<Record<string, boolean>>(readLocalVistos);

  const posts = filosofosData as Array<{
    id: string;
    titulo: string;
    subtitulo?: string;
    capa_url: string;
    capa_thumb_url?: string;
  }>;

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const { data: { session } } = await supabase.auth.getSession();
        if (!session?.user?.id) return;
        const { data, error } = await (supabase as any)
          .from('posts_resumidos_vistos')
          .select('post_id, visto')
          .eq('user_id', session.user.id);
        if (cancelled || error || !Array.isArray(data)) return;
        const merged = { ...readLocalVistos() };
        for (const r of data) {
          merged[r.post_id] = Boolean(r.visto);
        }
        setVistos(merged);
        localStorage.setItem(LS_KEY, JSON.stringify(merged));
      } catch { /* silent */ }
    })();
    return () => { cancelled = true; };
  }, []);

  const toggleVisto = async (e: React.MouseEvent, postId: string) => {
    e.stopPropagation();
    const next = !vistos[postId];
    haptic.selection();
    const updated = { ...vistos, [postId]: next };
    setVistos(updated);
    try {
      localStorage.setItem(LS_KEY, JSON.stringify(updated));
      const { data: { session } } = await supabase.auth.getSession();
      if (session?.user?.id) {
        await (supabase as any)
          .from('posts_resumidos_vistos')
          .upsert(
            {
              user_id: session.user.id,
              post_id: postId,
              visto: next,
              updated_at: new Date().toISOString(),
            },
            { onConflict: 'user_id,post_id' },
          );
      }
    } catch { /* silent */ }
  };

  return (
    <main className="min-h-dvh overflow-x-clip bg-[#0B0B0D] pt-[calc(var(--app-header-height)+var(--sai-top,0px))] pb-[calc(3rem+var(--sai-bottom,env(safe-area-inset-bottom,0px)))]">
      {createPortal(
        <header className="fixed top-0 inset-x-0 z-40 bg-[#0B0B0D]/95 backdrop-blur-md border-b border-white/10 px-4 pt-[var(--sai-top,0px)]">
          <div className="mx-auto flex h-[var(--app-header-height)] max-w-3xl items-center gap-3">
            <button
              type="button"
              onClick={() => navigate(-1)}
              aria-label="Voltar"
              className="h-[var(--app-header-action-size)] w-[var(--app-header-action-size)] shrink-0 rounded-full bg-white/10 hover:bg-white/15 flex items-center justify-center text-white active:scale-95 transition-transform cursor-pointer"
            >
              <ArrowLeft className="w-5 h-5" />
            </button>
            <div>
              <h1 className="font-display font-semibold text-[17px] uppercase tracking-wide text-white leading-tight">
                Posts Resumidos
              </h1>
              <p className="font-body text-xs leading-tight text-white/55">
                {posts.length} conteúdos disponíveis
              </p>
            </div>
          </div>
        </header>,
        document.body,
      )}

      <div className="max-w-3xl mx-auto px-4 sm:px-6 pt-4 space-y-2.5">
        {posts.map((post) => {
          const isVisto = Boolean(vistos[post.id]);
          return (
            <div
              key={post.id}
              onClick={() => {
                haptic.selection();
                navigate(`/feed/post/${post.id}`);
              }}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  navigate(`/feed/post/${post.id}`);
                }
              }}
              className="w-full flex items-center gap-3.5 p-2.5 rounded-2xl bg-[#141416] border border-white/10 hover:border-white/25 text-left active:scale-[0.99] transition-transform cursor-pointer touch-manipulation"
            >
              <div className="relative w-16 h-20 rounded-xl overflow-hidden bg-[#18181B] shrink-0 border border-white/10">
                <img
                  src={post.capa_thumb_url ?? post.capa_url}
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
              </div>

              <button
                type="button"
                onClick={(e) => toggleVisto(e, post.id)}
                aria-label={isVisto ? 'Marcar como não visto' : 'Marcar como visto'}
                className={`shrink-0 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border text-[11px] font-bold transition-colors cursor-pointer active:scale-95 ${
                  isVisto
                    ? 'bg-emerald-500/20 border-emerald-400/50 text-emerald-300'
                    : 'bg-white/5 border-white/15 text-white/55 hover:text-white/80'
                }`}
              >
                {isVisto ? (
                  <>
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                    <span>Visto</span>
                  </>
                ) : (
                  <>
                    <Circle className="w-3.5 h-3.5 text-white/45" />
                    <span>Não visto</span>
                  </>
                )}
              </button>
            </div>
          );
        })}
      </div>
    </main>
  );
};

export default FeedPosts;
