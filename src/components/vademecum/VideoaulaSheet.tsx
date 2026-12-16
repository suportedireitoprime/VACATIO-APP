import { motion, AnimatePresence } from 'framer-motion';
import { ArrowLeft, Play, X } from 'lucide-react';

interface VideoaulaSheetProps {
  open: boolean;
  onClose: () => void;
  video: { titulo: string; url: string; canal: string; videoId: string } | null;
  tabelaNome: string;
  artigoNumero: string;
  artigoTexto: string;
}

/**
 * Videoaula do artigo, minimalista a pedido de Mason (2026-12-16):
 * só o vídeo, o título e voltar/fechar. Sem Praticar, sem descrição,
 * sem resumo, comentários, reações, PDF ou chat, para não confundir.
 */
const VideoaulaSheet = ({ open, onClose, video }: VideoaulaSheetProps) => {
  if (!video) return null;

  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/80 z-[70]"
            onClick={onClose}
          />
          <motion.div
            initial={{ y: '4%', opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: '4%', opacity: 0 }}
            transition={{ type: 'spring', damping: 30, stiffness: 320 }}
            className="fixed inset-0 z-[71] flex items-center justify-center p-0 sm:p-6 pointer-events-none"
            role="dialog"
            aria-modal="true"
            aria-label={video.titulo}
          >
            <div className="pointer-events-auto w-full max-w-4xl h-full sm:h-auto flex flex-col bg-background sm:rounded-3xl overflow-hidden shadow-2xl">
              {/* Título e fechar, nada mais */}
              <div className="flex items-center gap-2 px-3 sm:px-4 py-3 shrink-0">
                <button
                  onClick={onClose}
                  aria-label="Voltar"
                  className="p-2 rounded-full hover:bg-secondary transition-colors shrink-0"
                >
                  <ArrowLeft className="w-5 h-5 text-foreground" />
                </button>
                <h2 className="flex-1 min-w-0 text-[15px] sm:text-base font-bold text-foreground leading-snug line-clamp-2">
                  {video.titulo}
                </h2>
                <button
                  onClick={onClose}
                  aria-label="Fechar"
                  className="p-2 rounded-full hover:bg-secondary transition-colors shrink-0"
                >
                  <X className="w-5 h-5 text-foreground" />
                </button>
              </div>

              {/* Só o vídeo */}
              {video.videoId ? (
                <div className="aspect-video w-full shrink-0 bg-black">
                  <iframe
                    src={`https://www.youtube.com/embed/${video.videoId}?autoplay=1&rel=0&playsinline=1`}
                    title={video.titulo}
                    className="w-full h-full"
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                    allowFullScreen
                  />
                </div>
              ) : (
                <div className="aspect-video w-full shrink-0 bg-secondary flex items-center justify-center">
                  <Play className="w-12 h-12 text-muted-foreground" />
                </div>
              )}
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
};

export default VideoaulaSheet;
