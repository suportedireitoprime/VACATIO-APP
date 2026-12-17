import { useNavigate, useLocation } from 'react-router-dom';
import { Scale, BookOpen, Gavel, type LucideIcon } from 'lucide-react';
import DesktopHeroBanner from '@/components/vademecum/DesktopHeroBanner';
import PainelFuncao from '@/components/vademecum/PainelFuncao';
import DesktopTopHeader from '@/components/vademecum/DesktopTopHeader';
import DesktopBreadcrumb from '@/components/vademecum/DesktopBreadcrumb';
import { useIsDesktop } from '@/hooks/use-desktop';
import { prefetchRoute, type PrefetchKey } from '@/lib/routePrefetch';

const TABS: Array<{ id: string; label: string; icon: any; path: string; prefetch?: PrefetchKey }> = [
  { id: 'legislacao', label: 'Legislação', icon: Scale, path: '/' },
  { id: 'ferramentas', label: 'Ferramentas', icon: Gavel, path: '/ferramentas', prefetch: 'ferramentas' },
];

interface DesktopPageLayoutProps {
  children: React.ReactNode;
  activeId: string;
  title: string;
  subtitle?: string;
  mobileHeader?: React.ReactNode;
  hideHero?: boolean;
  /**
   * Painel padrão das funções, modelo de Pílulas, na cor própria da função.
   * Com isto, o desktop troca o banner genérico e o título simples pelo
   * painel em degradê animado. Sem isto, comportamento de sempre.
   */
  painel?: { cor: string; Icone: LucideIcon; compacto?: boolean };
  /** Tela nova com painel próprio não mostra as abas antigas Legislação e Ferramentas. */
  semAbas?: boolean;
}

const DesktopPageLayout = ({ children, activeId, title, subtitle, mobileHeader, hideHero = false, painel, semAbas = false }: DesktopPageLayoutProps) => {
  const navigate = useNavigate();
  const isDesktop = useIsDesktop();
  const location = useLocation();

  if (!isDesktop) {
    return (
      <div className="min-h-dvh bg-background pb-nav-safe">
        <div className="mx-auto w-full md:max-w-[900px] md:px-6">
          {mobileHeader}
          {children}
        </div>
      </div>
    );
  }


  return (
    <div className="min-h-dvh bg-background flex flex-col">
      {/* Painel da função no padrão de Pílulas, grudado no topo.
          Sem painel, o banner genérico de sempre. */}
      {painel ? (
        <PainelFuncao
          titulo={title}
          subtitulo={subtitle}
          cor={painel.cor}
          Icone={painel.Icone}
          compacto={painel.compacto}
        />
      ) : (
        !hideHero && <DesktopHeroBanner />
      )}





      {/* Tab bar */}
      {!semAbas && (
      <div className="sticky top-0 z-30 bg-background/95 backdrop-blur-md border-b border-border">
        <div className="flex items-center justify-center gap-1 h-12">
          {TABS.map((tab) => {
            const Icon = tab.icon;
            const isActive = tab.id === activeId;
            return (
              <button
                key={tab.id}
                onMouseEnter={() => { if (tab.prefetch) prefetchRoute(tab.prefetch); }}
                onFocus={() => { if (tab.prefetch) prefetchRoute(tab.prefetch); }}
                onClick={() => navigate(tab.path)}
                className={`relative flex items-center justify-center gap-2 px-4 py-2 rounded-lg text-sm font-body font-medium transition-colors min-w-[130px] ${
                  isActive
                    ? 'text-primary bg-primary/10'
                    : 'text-foreground/60 hover:text-foreground hover:bg-secondary/60'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span className="whitespace-nowrap">{tab.label}</span>
                {isActive && (
                  <div className="absolute bottom-0 left-3 right-3 h-0.5 bg-primary rounded-full" />
                )}
              </button>
            );
          })}
        </div>
      </div>

      )}

      {/* Content */}
      <div className="flex-1 overflow-y-auto">
        <div className="max-w-5xl mx-auto px-8 py-8">
          {!painel && (
            <div className="mb-6">
              <h1 className="font-display text-2xl text-foreground font-bold">{title}</h1>
              {subtitle && <p className="text-muted-foreground text-sm mt-1">{subtitle}</p>}
            </div>
          )}
          {children}
        </div>
      </div>
    </div>
  );
};

export default DesktopPageLayout;
