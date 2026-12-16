import { ArrowLeft, type LucideIcon } from 'lucide-react';
import { ReactNode } from 'react';
import { useNavigate } from 'react-router-dom';
import PainelFuncao from '@/components/vademecum/PainelFuncao';

interface PageHeaderProps {
  title: string;
  subtitle?: string;
  onBack?: () => void;
  backTo?: string;
  rightAction?: ReactNode;
  leading?: ReactNode;
  className?: string;
  variant?: 'default' | 'dark';
  /**
   * Painel padrão das funções, modelo de Pílulas: degradê rico na cor da
   * função, título serifado itálico e animação de brilho. Sem isto, segue
   * o cabeçalho fino de sempre, para telas internas e admin.
   */
  painel?: { cor: string; Icone: LucideIcon; compacto?: boolean };
}

export function PageHeader({
  title,
  subtitle,
  onBack,
  backTo,
  rightAction,
  leading,
  className = '',
  variant = 'default',
  painel,
}: PageHeaderProps) {
  const navigate = useNavigate();
  const handleBack = onBack || (backTo ? () => (backTo === '-1' ? navigate(-1) : navigate(backTo)) : undefined);

  if (painel) {
    return (
      <PainelFuncao
        titulo={title}
        subtitulo={subtitle}
        cor={painel.cor}
        Icone={painel.Icone}
        compacto={painel.compacto}
        onBack={handleBack}
        rightAction={rightAction}
        className={className}
      />
    );
  }
  const isDark = variant === 'dark';
  const baseBg = isDark ? 'bg-[#1c1c1c]' : 'bg-background';
  const borderColor = isDark ? 'border-white/5' : 'border-border';
  const textColor = isDark ? 'text-white' : 'text-foreground';
  const mutedColor = isDark ? 'text-white/60' : 'text-muted-foreground';
  const buttonBg = isDark ? 'bg-white/[0.06] border border-white/10' : 'bg-muted';

  return (
    <header
      className={`sticky top-0 z-40 shrink-0 ${baseBg} border-b ${borderColor} backdrop-blur-md ${className}`}
      style={{
        paddingTop: 'var(--sai-top, env(safe-area-inset-top, 0px))',
        // Margem de tela 16px + safe area lateral (notch/landscape).
        paddingLeft: 'calc(var(--page-margin) + var(--sai-left, env(safe-area-inset-left, 0px)))',
        paddingRight: 'calc(var(--page-margin) + var(--sai-right, env(safe-area-inset-right, 0px)))',
      }}
    >
      {/* Mesma metrica do AppHeader: 64px, voltar circular 48px e
          titulo centralizado sem deslocar (laterais flex-1 iguais). */}
      <div className="flex h-[var(--app-header-height)] items-center">
        <div className="flex min-w-[var(--app-header-action-size)] flex-1 basis-0 items-center justify-start gap-2">
          {handleBack ? (
            <button
              type="button"
              onClick={(e) => { e.preventDefault(); e.stopPropagation(); handleBack(); }}
              aria-label="Voltar"
              className={`flex h-[var(--app-header-action-size)] w-[var(--app-header-action-size)] shrink-0 items-center justify-center rounded-full ${buttonBg} active:scale-95 transition-transform touch-manipulation select-none`}
            >
              <ArrowLeft className={`h-[22px] w-[22px] ${textColor}`} />
            </button>
          ) : null}
          {leading && <div className="shrink-0">{leading}</div>}
        </div>

        <div className="min-w-0 shrink text-center">
          <h1
            className={`font-display text-[17px] leading-tight font-semibold ${textColor} tracking-wide truncate`}
          >
            {title}
          </h1>
          {subtitle && (
            <p className={`text-xs leading-tight font-body ${mutedColor} truncate`}>
              {subtitle}
            </p>
          )}
        </div>

        <div className="flex min-w-[var(--app-header-action-size)] flex-1 basis-0 items-center justify-end [[&>button]:min-h-11>button]:min-h-[var(--app-header-action-size)] [&>button]:min-w-[var(--app-header-action-size)]">
          {rightAction}
        </div>
      </div>
    </header>
  );
}
