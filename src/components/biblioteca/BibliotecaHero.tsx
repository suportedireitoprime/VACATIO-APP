import { useNavigate } from 'react-router-dom';
import { ArrowLeft, BookOpen, Heart, FolderUp } from 'lucide-react';
import { haptic } from '@/lib/nativeHaptics';
import HeroAnimatedWave from '@/components/vademecum/HeroAnimatedWave';
import { motion, AnimatePresence } from 'framer-motion';
import { useTotalLivrosCount } from '@/hooks/useTotalLivrosCount';

interface Props {
  onBuscar?: () => void;
  children?: React.ReactNode;
}

const BibliotecaHero = ({ children }: Props) => {
  const navigate = useNavigate();
  const { data: totalCount = 2000, isLoading } = useTotalLivrosCount();

  return (
    <div
      className="bg-hero-panel relative overflow-hidden rounded-b-[2rem] shadow-2xl shadow-black/60 pt-[var(--sai-top,0px)] flex flex-col z-20 min-h-[calc(250px+var(--sai-top,0px))] sm:min-h-[calc(265px+var(--sai-top,0px))] lg:min-h-[215px] lg:max-h-[235px]"
      style={{
        transform: 'translateZ(0)',
        backgroundColor: '#050505',
      }}
    >
      {/* Blindagem de overscroll superior contra vazamento do fundo */}
      <div
        className="pointer-events-none absolute -top-[1200px] left-0 right-0 h-[1200px] z-0"
        style={{ backgroundColor: '#050505' }}
        aria-hidden="true"
      />

      {/* Imagem de Fundo (Mobile/Tablet) */}
      <AnimatePresence>
        <motion.img
          key="biblioteca-cover-mobile"
          src={`${import.meta.env.BASE_URL}images/biblioteca-hero-philosopher.webp`}
          alt="Biblioteca Jurídica"
          initial={{ opacity: 0, scale: 1.03 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 1.2 }}
          className="lg:hidden absolute inset-0 w-full h-full object-cover object-top z-0 pointer-events-none select-none"
        />
      </AnimatePresence>
      {/* Imagem Panorâmica Desktop (Grécia + Livros) */}
      <img
        src={`${import.meta.env.BASE_URL}images/biblioteca-greece-desktop.webp`}
        alt="Biblioteca Jurídica"
        className="hidden lg:block absolute inset-0 w-full h-full object-cover object-top z-0 pointer-events-none select-none"
       loading="lazy" decoding="async" />

      {/* Onda 3D Fluida e Animada na base (substitui o painel diagonal rígido) */}
      <HeroAnimatedWave colorScheme="red" />

      {/* Botões do topo absolutos */}
      <header className="lg:hidden absolute top-0 right-0 left-0 z-30 pt-[calc(0.75rem+var(--sai-top,env(safe-area-inset-top,0px)))] pointer-events-none">
        <div className="pointer-events-auto px-4 pb-2 pt-2 flex items-center justify-between">
          <button
            onClick={() => { haptic.selection(); navigate('/'); }}
            aria-label="Voltar"
            className="grid w-12 h-12 sm:w-[52px] sm:h-[52px] shrink-0 place-items-center rounded-full bg-black/40 border border-white/10 text-white transition-colors hover:bg-black/60 active:opacity-70"
          >
            <ArrowLeft className="w-6 h-6 sm:w-7 sm:h-7" strokeWidth={2.4} />
          </button>
        </div>
      </header>

      {/* Conteúdo idêntico à altura da Home (Textos animando) */}
      <div className="relative z-10 pt-8 sm:pt-10 flex-1 flex flex-col justify-start min-h-[100px]">
        <div className="flex flex-col items-center text-center gap-1 z-[10] relative w-[52%] max-w-[220px] ml-6 sm:ml-8 lg:ml-14">
          <div className="h-[65px] mb-1 w-full" />
          
          <div className="h-[90px] w-full flex flex-col items-center">
            <AnimatePresence mode="wait">
              <motion.div
                key="biblioteca-hero"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.6 }}
                className="flex flex-col items-center w-full"
              >
                <h1 className="font-serif italic text-white text-[22px] sm:text-[24px] leading-[1.05] font-bold tracking-tight drop-shadow-md whitespace-nowrap">
                  Biblioteca Jurídica
                </h1>
                
                <div className="mt-2 flex items-center text-left gap-2 w-full justify-center">
                  <div className="w-[2px] h-auto self-stretch bg-white/40 rounded-full shrink-0 min-h-[24px]" />
                  <p className="font-serif italic text-white/90 text-[11px] sm:text-[12px] leading-snug drop-shadow-[0_2px_4px_rgba(0,0,0,0.8)]">
                    Acervo permanente com <span className="text-amber-400 font-bold not-italic">+{isLoading ? '...' : totalCount} livros</span> ao seu dispor.
                  </p>
                </div>
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </div>

      {/* 3 funções circulares no canto inferior direito do painel, igual ao início do app */}
      <div className="absolute bottom-3.5 right-6 lg:right-14 z-20 flex items-center gap-2">
        {[
          { id: 'leitura', label: 'Leitura', Icon: BookOpen },
          { id: 'favoritos', label: 'Favoritos', Icon: Heart },
          { id: 'personalizado', label: 'Personalizável', Icon: FolderUp },
        ].map(({ id, label, Icon }) => (
          <button
            key={id}
            type="button"
            title={label}
            aria-label={label}
            onClick={() => {
              haptic.selection();
              window.dispatchEvent(new CustomEvent('biblioteca-atalho', { detail: { tab: id } }));
            }}
            className="grid w-12 h-12 shrink-0 place-items-center rounded-full bg-[#4a0512]/90 border border-[#ff4d6d]/30 text-white shadow-lg transition-transform hover:bg-[#690718] active:scale-95 cursor-pointer touch-manipulation"
          >
            <Icon className="w-6 h-6" strokeWidth={2.2} />
          </button>
        ))}
      </div>

      {children && (
        <div className="relative z-10 px-6 sm:px-8 lg:px-14 w-full pb-5">
          {children}
        </div>
      )}
    </div>
  );
};

export default BibliotecaHero;
