import { useState, useEffect, useCallback, useMemo, lazy, Suspense } from 'react';
import { useNavigate } from 'react-router-dom';
import { AlarmClock, Bell, BookOpen, Menu as MenuIcon, Monitor, Newspaper } from 'lucide-react';
import { useProfileSummary } from '@/hooks/useProfileSummary';
import HomeBrandBanner from './HomeBrandBanner';
import HomeAmbientGlow from './home/HomeAmbientGlow';
import { useHomeActive } from './home/useHomeActive';
import NotificationsSheet, { useUnreadNotifCount } from './NotificationsSheet';
import { leiToSlug, tipoToSlug } from '@/lib/legislacaoSlugs';
import { prefetchHeroRoutesIdle } from '@/lib/routePrefetch';

const SideMenu = lazy(() => import('./SideMenu'));
const SearchOverlay = lazy(() => import('./SearchOverlay'));

const PERFIL_TIPO_LABELS: Record<string, string> = {
  faculdade: 'Estudante de Direito',
  oab: 'Concurseiro OAB',
  concurso: 'Concurseiro',
  advogado: 'Advogado(a)',
};

export interface HomeHeaderHeroProps {
  onSearchOpenChange?: (open: boolean) => void;
  onOpenMenu?: () => void;
  onOpenSearch?: () => void;
}

const HomeHeaderHero = ({
  onSearchOpenChange,
  onOpenMenu,
  onOpenSearch,
}: HomeHeaderHeroProps = {}) => {
  const navigate = useNavigate();
  const { data: profileSummary } = useProfileSummary();
  const { shouldAnimate } = useHomeActive();
  const [menuOpen, setMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const unreadCount = useUnreadNotifCount();

  const perfilLabel = useMemo(() => {
    const summary = profileSummary as { perfilContexto?: string; perfilTipos?: string[] } | undefined;
    if (summary?.perfilContexto) return String(summary.perfilContexto);
    if (Array.isArray(summary?.perfilTipos) && summary.perfilTipos.length > 0) {
      return PERFIL_TIPO_LABELS[summary.perfilTipos[0]] || 'Estudante de Direito';
    }
    return '';
  }, [profileSummary]);

  useEffect(() => {
    prefetchHeroRoutesIdle();
    const win = window as Window & {
      requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => number;
      cancelIdleCallback?: (id: number) => void;
    };
    const preloadSearch = () => {
      void import('./SearchOverlay').catch(() => {});
    };
    const id = win.requestIdleCallback
      ? win.requestIdleCallback(preloadSearch, { timeout: 1500 })
      : window.setTimeout(preloadSearch, 400);
    return () => {
      if (win.cancelIdleCallback) win.cancelIdleCallback(id);
      else window.clearTimeout(id);
    };
  }, []);

  useEffect(() => {
    onSearchOpenChange?.(searchOpen);
  }, [searchOpen, onSearchOpenChange]);

  const handleOpenMenu = useCallback(() => {
    if (onOpenMenu) onOpenMenu();
    else setMenuOpen(true);
  }, [onOpenMenu]);

  const handleOpenSearch = useCallback(() => {
    if (onOpenSearch) onOpenSearch();
    else setSearchOpen(true);
  }, [onOpenSearch]);

  useEffect(() => {
    window.addEventListener('vacatio:open-search', handleOpenSearch);
    return () => window.removeEventListener('vacatio:open-search', handleOpenSearch);
  }, [handleOpenSearch]);

  return (
    <>
      <div
        className="bg-hero-panel-yellow relative overflow-hidden rounded-b-[2rem] pt-[var(--sai-top,0px)] flex flex-col z-20 shadow-xl min-h-[calc(265px+var(--sai-top,0px))] sm:min-h-[calc(275px+var(--sai-top,0px))]"
        style={{
          transform: 'translateZ(0)',
          backgroundColor: '#1C1C1E',
        }}
      >
        {/* Blindagem de overscroll superior contra vazamento do fundo */}
        <div
          className="pointer-events-none absolute -top-[1200px] left-0 right-0 h-[1200px] z-0"
          style={{ backgroundColor: '#1C1C1E' }}
          aria-hidden="true"
        />

        {/* Imagem de Capa do Painel do Início (LCP) */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none z-0">
          <img
            src="/images/hero-themis-v4.jpg"
            alt=""
            aria-hidden="true"
            width={1280}
            height={720}
            loading="eager"
            decoding="async"
            fetchPriority="high"
            className="w-full h-full object-cover object-right-top select-none"
          />
        </div>

        {/* Feixes de luz volumétricos, brasas luminosas, ícones jurídicos e horizonte carmesim */}
        <HomeAmbientGlow variant="crimson" active={shouldAnimate} className="z-[5]" />

        {/* Botão de Menu flutuante no topo direito */}
        <header className="absolute top-0 right-0 left-0 z-20 pt-[calc(0.75rem+var(--sai-top,0px))] md:pt-[calc(1rem+var(--sai-top,0px))] lg:pt-[calc(1.5rem+var(--sai-top,0px))] pointer-events-none">
          <div className="pointer-events-auto px-4 pb-2 pt-2 flex justify-end">
            <button
              type="button"
              onClick={handleOpenMenu}
              aria-label="Abrir menu"
              className="grid w-11 h-11 sm:w-12 sm:h-12 shrink-0 place-items-center rounded-full bg-[#4a0512]/80 border border-[#ff4d6d]/30 text-white backdrop-blur-md shadow-lg transition-colors hover:bg-[#690718]/90 active:scale-95"
            >
              <MenuIcon className="w-5 h-5 sm:w-6 sm:h-6" strokeWidth={2.2} />
            </button>
          </div>
        </header>

        {/* Barra de ações rápidas alinhada na parte de baixo do painel (ao lado de Notificação) */}
        <div className="absolute bottom-4 right-4 z-20 flex items-center gap-2">
          <button
            type="button"
            onClick={() => navigate('/desktop')}
            title="Versão para Computador"
            aria-label="Versão para Computador"
            className="grid w-10 h-10 sm:w-11 sm:h-11 shrink-0 place-items-center rounded-full bg-[#4a0512]/80 border border-[#ff4d6d]/30 text-white backdrop-blur-md shadow-lg transition-colors hover:bg-[#690718]/90 active:scale-95 cursor-pointer"
          >
            <Monitor className="w-[18px] h-[18px] sm:w-5 sm:h-5" strokeWidth={2.1} />
          </button>

          <button
            type="button"
            onClick={() => navigate('/meus-lembretes')}
            title="Lembretes rápidos"
            aria-label="Lembretes rápidos"
            className="grid w-10 h-10 sm:w-11 sm:h-11 shrink-0 place-items-center rounded-full bg-[#4a0512]/80 border border-[#ff4d6d]/30 text-white backdrop-blur-md shadow-lg transition-colors hover:bg-[#690718]/90 active:scale-95 cursor-pointer"
          >
            <AlarmClock className="w-[18px] h-[18px] sm:w-5 sm:h-5" strokeWidth={2.1} />
          </button>

          <button
            type="button"
            onClick={() => navigate('/ferramentas/dicionario')}
            title="Dicionário Jurídico"
            aria-label="Dicionário Jurídico"
            className="grid w-10 h-10 sm:w-11 sm:h-11 shrink-0 place-items-center rounded-full bg-[#4a0512]/80 border border-[#ff4d6d]/30 text-white backdrop-blur-md shadow-lg transition-colors hover:bg-[#690718]/90 active:scale-95 cursor-pointer"
          >
            <BookOpen className="w-[18px] h-[18px] sm:w-5 sm:h-5" strokeWidth={2.1} />
          </button>

          <button
            type="button"
            onClick={() => navigate('/noticias')}
            title="Notícias Jurídicas"
            aria-label="Notícias Jurídicas"
            className="grid w-10 h-10 sm:w-11 sm:h-11 shrink-0 place-items-center rounded-full bg-[#4a0512]/80 border border-[#ff4d6d]/30 text-white backdrop-blur-md shadow-lg transition-colors hover:bg-[#690718]/90 active:scale-95 cursor-pointer"
          >
            <Newspaper className="w-[18px] h-[18px] sm:w-5 sm:h-5" strokeWidth={2.1} />
          </button>

          <button
            type="button"
            onClick={() => setNotifOpen(true)}
            title="Notificações"
            aria-label={`Abrir notificações${unreadCount > 0 ? ` (${unreadCount} não lidas)` : ''}`}
            className="relative grid w-10 h-10 sm:w-11 sm:h-11 shrink-0 place-items-center rounded-full bg-[#4a0512]/80 border border-[#ff4d6d]/30 text-white backdrop-blur-md shadow-lg transition-colors hover:bg-[#690718]/90 active:scale-95 cursor-pointer"
          >
            <Bell className="w-[18px] h-[18px] sm:w-5 sm:h-5" strokeWidth={2.2} />
            {unreadCount > 0 && (
              <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-primary text-white text-[10px] font-bold leading-none flex items-center justify-center border border-neutral-900 shadow">
                {unreadCount > 99 ? '99+' : unreadCount}
              </span>
            )}
          </button>
        </div>

        {/* Conteúdo: Logo e Marca à esquerda */}
        <div className="relative z-10 pt-6 sm:pt-8 pb-16 flex-1 flex flex-col justify-start min-h-[100px]">
          <HomeBrandBanner perfilLabel={perfilLabel} />
        </div>
      </div>

      <Suspense fallback={null}>
        {!onOpenMenu && menuOpen && (
          <SideMenu open={menuOpen} onClose={() => setMenuOpen(false)} />
        )}
        {notifOpen && (
          <NotificationsSheet open={notifOpen} onClose={() => setNotifOpen(false)} />
        )}
        {!onOpenSearch && searchOpen && (
          <SearchOverlay
            open={searchOpen}
            onClose={() => setSearchOpen(false)}
            onSelectLei={(lei) => {
              setSearchOpen(false);
              const slug = leiToSlug({ id: lei.leiId, nome: lei.nome });
              const base = `/legislacao/${tipoToSlug(lei.tipo)}/${slug}`;
              navigate(lei.artigoNumero ? `${base}/${encodeURIComponent(lei.artigoNumero)}` : base);
            }}
          />
        )}
      </Suspense>
    </>
  );
};

export default HomeHeaderHero;
