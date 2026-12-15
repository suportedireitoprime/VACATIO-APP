import { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Play, Pause, ArrowRight, X, Music } from 'lucide-react';
import { useAudioaulasPlayer } from '@/contexts/AudioaulasPlayerContext';
import { AudioaulasBgmModal } from '@/components/audioaulas/AudioaulasBgmModal';
import { registerMiniPlayer } from '@/lib/miniPlayerCoordinator';

/**
 * Mini Player Flutuante de Áudio Aulas — Estilo Cápsula idêntico ao Narração do Artigo.
 * Permanece ativo e flutuando acima da barra de navegação em qualquer tela do aplicativo.
 */
export default function GlobalAudioaulasMiniPlayer() {
  const { atual, tocando, togglePlay, setAberto, aberto, fechar, tempo, dur, bgmAtivo } = useAudioaulasPlayer();
  const navigate = useNavigate();
  const location = useLocation();

  const [navHeight, setNavHeight] = useState(0);
  const [bgmModalAberto, setBgmModalAberto] = useState(false);

  useEffect(() => {
    const medir = () => {
      const nav = document.querySelector<HTMLElement>('[data-bottom-nav]');
      setNavHeight(nav ? nav.getBoundingClientRect().height : 0);
    };
    medir();

    const nav = document.querySelector<HTMLElement>('[data-bottom-nav]');
    let ro: ResizeObserver | undefined;
    if (nav && 'ResizeObserver' in window) {
      ro = new ResizeObserver(medir);
      ro.observe(nav);
    }
    window.addEventListener('resize', medir);
    const t = window.setTimeout(medir, 300);
    return () => {
      ro?.disconnect();
      window.removeEventListener('resize', medir);
      window.clearTimeout(t);
    };
  }, [location.pathname]);

  const onAudioaulasPage = location.pathname.startsWith('/audioaulas');
  // Se o player full-screen estiver aberto na página de áudio aulas, esconde o mini player
  const visible = !!atual && !(aberto && onAudioaulasPage);

  useEffect(() => {
    registerMiniPlayer('audioaulas', visible);
    return () => {
      registerMiniPlayer('audioaulas', false);
    };
  }, [visible]);

  const handleReopen = () => {
    if (onAudioaulasPage) {
      setAberto(true);
    } else {
      navigate('/audioaulas');
      setTimeout(() => setAberto(true), 150);
    }
  };

  const progress = dur > 0 ? (tempo / dur) * 100 : 0;
  const eqBars = [0, 1, 2, 3];

  return (
    <AnimatePresence>
      {visible && atual && (
        <motion.div
          initial={{ y: 80, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: 80, opacity: 0 }}
          transition={{ type: 'tween', duration: 0.28, ease: [0.32, 0.72, 0, 1] }}
          className="fixed left-0 right-0 z-[80] px-3 pointer-events-none md:left-auto md:right-6 md:px-0"
          style={{
            bottom: navHeight
              ? `max(${navHeight + 24}px, calc(5.5rem + var(--sai-bottom, 0px)))`
              : `calc(5.5rem + var(--sai-bottom, 0px))`,
          }}
        >
          <div className="pointer-events-auto mx-auto max-w-md md:w-[410px] min-h-[66px] sm:min-h-[72px] rounded-2xl sm:rounded-full border border-white/20 bg-[#121214]/95 backdrop-blur-xl shadow-2xl shadow-black/90 flex items-center gap-2.5 sm:gap-3 pl-3 pr-3 py-2.5 sm:py-3 relative overflow-hidden transition-all hover:scale-[1.01] active:scale-[0.99]">
            {/* Efeito de brilho/reflexo passando */}
            <motion.div
              aria-hidden
              className="pointer-events-none absolute inset-y-0 w-1/3 -skew-x-12 bg-gradient-to-r from-transparent via-white/10 to-transparent"
              initial={{ x: '-120%' }}
              animate={{ x: '320%' }}
              transition={{ duration: 2.6, repeat: Infinity, repeatDelay: 1.4, ease: 'easeInOut' }}
            />

            {/* Barra de progresso vibrante na parte inferior da cápsula */}
            <div
              className="absolute inset-x-0 bottom-0 h-1 sm:h-1.5 bg-gradient-to-r from-primary via-emerald-400 to-amber-400 transition-[width] duration-200"
              style={{ width: `${Math.min(100, Math.max(0, progress))}%` }}
            />

            {/* Botão Play / Pause circular */}
            <button
              onClick={togglePlay}
              aria-label={tocando ? 'Pausar' : 'Continuar'}
              className="flex-shrink-0 w-12 h-12 sm:w-13 sm:h-13 rounded-full bg-primary hover:bg-primary/90 active:scale-95 transition flex items-center justify-center relative z-10 shadow-lg shadow-black/50"
            >
              {tocando ? (
                <Pause className="w-5 h-5 text-primary-foreground" fill="currentColor" />
              ) : (
                <Play className="w-5 h-5 text-primary-foreground ml-0.5" fill="currentColor" />
              )}
            </button>

            {/* Equalizador animado quando tocando */}
            <div className="flex items-end gap-[2.5px] h-6 flex-shrink-0 pl-0.5 relative z-10" aria-hidden>
              {eqBars.map((i) => (
                <motion.span
                  key={i}
                  className="w-[3px] rounded-full bg-primary"
                  initial={{ height: 4 }}
                  animate={
                    tocando
                      ? { height: [5, 18, 8, 20, 6, 14, 5] }
                      : { height: 4 }
                  }
                  transition={
                    tocando
                      ? { duration: 0.9 + i * 0.15, repeat: Infinity, ease: 'easeInOut', delay: i * 0.08 }
                      : { duration: 0.2 }
                  }
                />
              ))}
            </div>

            {/* Texto da Aula (Título e Área/Tema) */}
            <button
              onClick={handleReopen}
              className="flex-1 min-w-0 text-left px-1.5 relative z-10 flex flex-col justify-center"
              aria-label="Abrir aula"
            >
              <p className="font-card text-[14px] sm:text-[15px] font-semibold text-white truncate leading-snug">
                {atual.titulo}
              </p>
              <p className="font-card text-[11.5px] sm:text-[12.5px] text-zinc-300 truncate leading-snug mt-0.5">
                {atual.area} {atual.tema ? `• ${atual.tema}` : ''}
              </p>
            </button>

            {/* Botão de Música de Fundo (Lo-Fi) */}
            <button
              onClick={() => setBgmModalAberto(true)}
              aria-label="Música de fundo Lo-Fi"
              title="Música de Fundo (Lo-Fi)"
              className={`flex-shrink-0 w-8 h-8 sm:w-9 sm:h-9 rounded-full transition flex items-center justify-center relative z-10 ${
                bgmAtivo
                  ? 'text-blue-400 bg-blue-500/20 border border-blue-500/30'
                  : 'text-zinc-400 hover:text-white hover:bg-white/10'
              }`}
            >
              <Music className="w-4 h-4" />
            </button>

            {/* Botão Fechar (X) */}
            <button
              onClick={fechar}
              aria-label="Fechar player"
              className="flex-shrink-0 w-8 h-8 sm:w-9 sm:h-9 rounded-full text-zinc-400 hover:text-white hover:bg-white/10 active:scale-95 transition flex items-center justify-center relative z-10"
            >
              <X className="w-4 h-4 sm:w-4.5 sm:h-4.5" />
            </button>

            {/* Seta com cabinho animada para a direita que redireciona para a aula */}
            <button
              onClick={handleReopen}
              aria-label="Ir para áudio aula"
              title="Abrir aula completa"
              className="flex-shrink-0 w-8 h-8 sm:w-9 sm:h-9 rounded-full text-zinc-300 hover:text-white hover:bg-white/10 active:scale-95 transition flex items-center justify-center relative z-10 overflow-hidden"
            >
              <motion.span
                className="inline-flex"
                animate={{ x: [0, 3, 0] }}
                transition={{ duration: 1.2, repeat: Infinity, ease: 'easeInOut' }}
              >
                <ArrowRight className="w-5 h-5 text-white/90" strokeWidth={2.4} />
              </motion.span>
            </button>
          </div>

          {/* Modal de Configurações de Música de Fundo (Lo-Fi) */}
          <AudioaulasBgmModal
            isOpen={bgmModalAberto}
            onClose={() => setBgmModalAberto(false)}
          />
        </motion.div>
      )}
    </AnimatePresence>
  );
}
