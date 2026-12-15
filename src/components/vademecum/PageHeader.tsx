import { ArrowLeft } from 'lucide-react';
import { ReactNode } from 'react';
import { useNavigate } from 'react-router-dom';

interface PageHeaderProps {
  title: string;
  subtitle?: string;
  onBack?: () => void;
  backTo?: string;
  rightAction?: ReactNode;
  leading?: ReactNode;
  className?: string;
  variant?: 'default' | 'dark';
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
}: PageHeaderProps) {
  const navigate = useNavigate();
  const handleBack = onBack || (backTo ? () => (backTo === '-1' ? navigate(-1) : navigate(backTo)) : undefined);
  const isDark = variant === 'dark';
  const baseBg = isDark ? 'bg-[#1c1c1c]' : 'bg-background';
  const borderColor = isDark ? 'border-white/5' : 'border-border';
  const textColor = isDark ? 'text-white' : 'text-foreground';
  const mutedColor = isDark ? 'text-white/60' : 'text-muted-foreground';
  const buttonBg = isDark ? 'bg-white/[0.06] border border-white/10' : 'bg-muted';

  return (
    <header
      className={`sticky top-0 z-30 flex items-center gap-3 shrink-0 ${baseBg} border-b ${borderColor} backdrop-blur-md ${className}`}
      style={{
        paddingTop: 'var(--sai-top, env(safe-area-inset-top, 0px))',
        // Notch/curvatura em landscape: respeita insets laterais além dos 16px base.
        paddingLeft: 'calc(1rem + var(--sai-left, env(safe-area-inset-left, 0px)))',
        paddingRight: 'calc(1rem + var(--sai-right, env(safe-area-inset-right, 0px)))',
        height: 'calc(var(--app-header-height) + var(--sai-top, env(safe-area-inset-top, 0px)))',
      }}
    >
      {handleBack ? (
        <button
          type="button"
          onClick={(e) => { e.preventDefault(); e.stopPropagation(); handleBack(); }}
          aria-label="Voltar"
          className={`h-[var(--app-header-action-size)] w-[var(--app-header-action-size)] rounded-full ${buttonBg} flex items-center justify-center shrink-0 active:scale-95 transition-transform touch-manipulation select-none`}
        >
          <ArrowLeft className={`w-[22px] h-[22px] ${textColor}`} />
        </button>

      ) : (
        <div className="w-[var(--app-header-action-size)] shrink-0" />
      )}

      {leading && <div className="shrink-0">{leading}</div>}

      <div className="flex-1 min-w-0 text-center">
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


      {rightAction ? (
        <div className="flex min-h-[var(--app-header-action-size)] min-w-[var(--app-header-action-size)] shrink-0 items-center justify-center [&>button]:min-h-[var(--app-header-action-size)] [&>button]:min-w-[var(--app-header-action-size)]">{rightAction}</div>
      ) : (
        <div className="w-[var(--app-header-action-size)] shrink-0" />
      )}
    </header>
  );
}
