import { useEffect, useState } from 'react';
import BottomNav from '@/components/vademecum/BottomNav';
import HomeHeaderHero from '@/components/vademecum/HomeHeaderHero';
import MobileHomeSections from '@/components/vademecum/MobileHomeSections';
import { prefetchAllArtigos } from '@/services/legislacaoService';
import { prefetchResenha } from '@/services/atualizacaoService';
import { prefetchNoticias } from '@/services/noticiasService';
import { warmCoverCache } from '@/lib/coverLoader';
import { markAppReady } from '@/lib/appReadyState';

const IndexMobile = () => {
  const [heroSearchOpen, setHeroSearchOpen] = useState(false);
  const [bottomNavHidden, setBottomNavHidden] = useState(false);

  useEffect(() => {
    const handler = (e: Event) => {
      const detail = (e as CustomEvent<{ hidden?: boolean }>).detail;
      if (detail && typeof detail.hidden === 'boolean') {
        setBottomNavHidden(detail.hidden);
      }
    };
    window.addEventListener('vacatio:bottom-nav-visibility', handler);
    return () => window.removeEventListener('vacatio:bottom-nav-visibility', handler);
  }, []);

  useEffect(() => {
    warmCoverCache();
    markAppReady();
  }, []);

  useEffect(() => {
    const win = window as Window & {
      requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => number;
      cancelIdleCallback?: (id: number) => void;
    };
    const runIdlePrefetch = () => {
      prefetchAllArtigos(2, true);
      prefetchResenha();
      prefetchNoticias();
    };
    let idleId: number | null = null;
    const delayId = window.setTimeout(() => {
      if (win.requestIdleCallback) {
        idleId = win.requestIdleCallback(runIdlePrefetch, { timeout: 2500 });
      } else {
        runIdlePrefetch();
      }
    }, 2200);

    return () => {
      window.clearTimeout(delayId);
      if (idleId !== null && win.cancelIdleCallback) win.cancelIdleCallback(idleId);
    };
  }, []);

  return (
    <div className="min-h-dvh bg-background pb-[calc(6.5rem+var(--sai-bottom,0px)+var(--active-mini-player-offset,0px))] relative overflow-hidden">
      <div className="relative z-10">
        <HomeHeaderHero onSearchOpenChange={setHeroSearchOpen} />
        <main className="max-w-5xl lg:max-w-7xl mx-auto px-4 sm:px-6 md:px-8 lg:px-12 py-2">
          <MobileHomeSections />
        </main>
      </div>
      {!heroSearchOpen && !bottomNavHidden && <BottomNav />}
    </div>
  );
};

export default IndexMobile;
