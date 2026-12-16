import { memo, useCallback } from 'react';
import { motion } from 'framer-motion';
import { Search } from 'lucide-react';
import HomeAmbientGlow from './HomeAmbientGlow';
import { HOME_SEARCH_TITLES } from './homeConstants';

const TITLE_IDX_KEY = 'home_search_title_idx';

/** Avalia uma vez por abertura do app (carga do módulo): sempre avança para o próximo título. */
const pickSessionTitle = (): string => {
  const total = HOME_SEARCH_TITLES.length;
  try {
    const raw = Number(localStorage.getItem(TITLE_IDX_KEY));
    const next = Number.isFinite(raw) && localStorage.getItem(TITLE_IDX_KEY) !== null
      ? (raw + 1) % total
      : Math.floor(Math.random() * total);
    localStorage.setItem(TITLE_IDX_KEY, String(next));
    return HOME_SEARCH_TITLES[next];
  } catch {
    return HOME_SEARCH_TITLES[Math.floor(Math.random() * total)];
  }
};

const SESSION_TITLE = pickSessionTitle();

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

      <h2 className="relative z-10 font-body font-light text-[17px] sm:text-lg tracking-[0.03em] text-white/95 text-center leading-snug">
        {SESSION_TITLE}
      </h2>

      <button
        type="button"
        onClick={handleOpenSearch}
        aria-label="Pesquisar leis, artigos ou temas"
        className="relative z-10 overflow-hidden w-full flex items-center gap-3 px-4 py-3.5 rounded-full bg-[#09090B] border border-white/15 shadow-lg text-left hover:bg-black active:scale-[0.98] transition-[transform,opacity] cursor-pointer"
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
