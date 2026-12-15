import { memo, useCallback, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { LEIS_CATALOG } from '@/data/leisCatalog';
import { leiPath } from '@/lib/legislacaoSlugs';
import HomeAtalhosLeisCarousel from './HomeAtalhosLeisCarousel';
import HomeAreasDireitoSection from './home/HomeAreasDireitoSection';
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
    // Pré-carga da página da lei fora da janela de abertura, no ocioso
    const win = window as Window & {
      requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => number;
      cancelIdleCallback?: (id: number) => void;
    };
    let idleId: number | null = null;
    const timer = setTimeout(() => {
      const load = () => { void import('@/pages/CategoriaLegislacao').catch(() => {}); };
      if (win.requestIdleCallback) idleId = win.requestIdleCallback(load, { timeout: 4000 });
      else load();
    }, 3500);
    return () => {
      clearTimeout(timer);
      if (idleId !== null && win.cancelIdleCallback) win.cancelIdleCallback(idleId);
    };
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

      <div className="cv-auto-lg" style={{ containIntrinsicSize: 'auto 340px' }}>
        <HomeExplorarCatalogo />
      </div>

      <div className="h-px bg-white/10 mx-1" aria-hidden="true" />

      <HomeAtalhosLeisCarousel onOpenLei={handleOpenLei} />

      <div className="h-px bg-white/10 mx-1" aria-hidden="true" />

      <div className="cv-auto">
        <HomeAreasDireitoSection />
      </div>
    </div>
  );
};

export default memo(MobileHomeSections);
