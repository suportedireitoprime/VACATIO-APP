import { useNavigate, useParams } from 'react-router-dom';
import filosofosData from '@/data/posts/filosofosPosts.json';
import PostsResumidosViewer, { type PostResumido } from '@/components/feed/PostsResumidosViewer';

const FeedPost = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const found = (filosofosData as any[]).find((f) => f.id === id) || (filosofosData as any[])[0];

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
