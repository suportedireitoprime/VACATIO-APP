import { useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import filosofosData from '@/data/posts/filosofosPosts.json';
import { supabase } from '@/integrations/supabase/client';
import PostsResumidosViewer, { type PostResumido } from '@/components/feed/PostsResumidosViewer';

const LS_KEY = 'vacatio:posts_resumidos_vistos';

const FeedPost = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const found = (filosofosData as any[]).find((f) => f.id === id) || (filosofosData as any[])[0];

  useEffect(() => {
    if (!found?.id) return;
    try {
      const cur = JSON.parse(localStorage.getItem(LS_KEY) || '{}');
      cur[found.id] = true;
      localStorage.setItem(LS_KEY, JSON.stringify(cur));
      supabase.auth.getSession().then(({ data: { session } }) => {
        if (!session?.user?.id) return;
        (supabase as any)
          .from('posts_resumidos_vistos')
          .upsert(
            {
              user_id: session.user.id,
              post_id: found.id,
              visto: true,
              updated_at: new Date().toISOString(),
            },
            { onConflict: 'user_id,post_id' },
          )
          .catch(() => {});
      });
    } catch { /* silent */ }
  }, [found?.id]);

  const post: PostResumido | null = found
    ? {
        id: found.id,
        drive_folder_id: found.drive_folder_id,
        titulo: found.titulo,
        subtitulo: found.subtitulo,
        capa_url: found.capa_url,
        slides: [],
        total_slides: found.total_slides,
        html_url: found.html_url,
      }
    : null;

  return (
    <div className="min-h-dvh h-dvh w-full bg-[#0B0B0D] overflow-hidden">
      <PostsResumidosViewer
        post={post}
        onClose={() => navigate(-1)}
      />
    </div>
  );
};

export default FeedPost;
