import { memo, useCallback, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { LEIS_CATALOG } from '@/data/leisCatalog';
import { leiPath } from '@/lib/legislacaoSlugs';
import HomeAtalhosLeisCarousel from './HomeAtalhosLeisCarousel';
import HomeBlogSection from './home/HomeBlogSection';
import HomeExplorarCatalogo from './home/HomeExplorarCatalogo';
import HomeMaisAcessadosGrid from './home/HomeMaisAcessadosGrid';
import HomeSearchSpotlight from './home/HomeSearchSpotlight';
import { useHomeActive } from './home/useHomeActive';

export interface MobileHomeSectionsProps {
  onTabChange?: (tab: string) => void;
  onNewsOpenChange?: (open: boolean) => void;
}

const MobileHomeSections = (_props: MobileHomeSectionsProps = {}) => {
  const navigate = useNavigate();
  const { shouldAnimate, prefersReducedMotion, visitCount } = useHomeActive();

  useEffect(() => {
    const timer = setTimeout(() => {
      void import('@/pages/CategoriaLegislacao').catch(() => {});
    }, 400);
    return () => clearTimeout(timer);
  }, []);

  const handleOpenLei = useCallback(
    (leiId: string) => {
      const lei = LEIS_CATALOG.find((l) => l.id === leiId);
      if (lei) navigate(leiPath(lei));
    },
    [navigate],
  );

  return (
    <div className="space-y-6 pt-2">
      <HomeSearchSpotlight
        shouldAnimate={shouldAnimate}
        prefersReducedMotion={prefersReducedMotion}
        visitCount={visitCount}
      />

      <HomeMaisAcessadosGrid shouldAnimate={shouldAnimate} />

      <div className="h-px bg-white/10 mx-1" aria-hidden="true" />

      <HomeExplorarCatalogo />

      <div className="h-px bg-white/10 mx-1" aria-hidden="true" />

      <div className="cv-auto">
        <HomeAtalhosLeisCarousel onOpenLei={handleOpenLei} />
      </div>

      <div className="h-px bg-white/10 mx-1" aria-hidden="true" />

      <div className="cv-auto">
        <HomeBlogSection />
      </div>
    </div>
  );
};

export default memo(MobileHomeSections);
