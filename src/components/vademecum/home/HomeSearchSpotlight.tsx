import { memo, useCallback } from 'react';
import { motion } from 'framer-motion';
import { Search } from 'lucide-react';
import HomeAmbientGlow from './HomeAmbientGlow';

export interface HomeSearchSpotlightProps {
  shouldAnimate: boolean;
  prefersReducedMotion: boolean;
  visitCount: number;
}

const HomeSearchSpotlight = ({
  shouldAnimate,
  prefersReducedMotion,
  visitCount,
}: HomeSearchSpotlightProps) => {
  const handleOpenSearch = useCallback(() => {
    window.dispatchEvent(new CustomEvent('vacatio:open-search'));
  }, []);

  return (
    <div className="relative overflow-hidden -mx-4 sm:-mx-6 -mt-10 px-4 sm:px-6 pt-12 pb-5 space-y-2.5 bg-[#141416] rounded-b-[2rem]">
      <HomeAmbientGlow variant="silver" active={shouldAnimate} className="z-0" />

      <h2 className="relative z-10 font-card text-[15px] sm:text-base font-semibold tracking-tight text-white/95 text-center leading-snug">
        Tudo do Direito, em segundos
      </h2>

      <button
        type="button"
        onClick={handleOpenSearch}
        aria-label="Pesquisar leis, artigos ou temas"
        className="relative z-10 overflow-hidden w-full flex items-center gap-3 px-4 py-3.5 rounded-full bg-[#09090B] border border-white/15 shadow-lg text-left hover:bg-black active:scale-[0.98] transition-all cursor-pointer"
      >
        {!prefersReducedMotion && (
          <motion.span
            key={visitCount}
            initial={{ x: '-120%' }}
            animate={{ x: '240%' }}
            transition={{ duration: 1.15, delay: 0.25, ease: 'easeInOut' }}
            className="pointer-events-none absolute inset-y-0 left-0 w-1/2 -skew-x-12 bg-gradient-to-r from-transparent via-white/20 to-transparent"
          />
        )}
        <span className="w-8 h-8 rounded-full bg-primary flex items-center justify-center shrink-0 shadow-sm">
          <Search className="w-4 h-4 text-primary-foreground" strokeWidth={2.4} />
        </span>
        <span className="font-body text-sm text-white/65 truncate">
          Digite lei, artigo ou tema...
        </span>
      </button>
    </div>
  );
};

export default memo(HomeSearchSpotlight);
