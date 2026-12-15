import { ReactNode, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";
import { springSnap, tapPress } from "@/lib/motion";

interface AppHeaderProps {
  title?: ReactNode;
  /** Optional left action; defaults to a back button (navigate(-1)). */
  left?: ReactNode;
  /** Optional right action(s). */
  right?: ReactNode;
  /** Hide the default back button (when `left` is not provided). */
  hideBack?: boolean;
  /** Called instead of navigate(-1) when the default back button is tapped. */
  onBack?: () => void;
  /**
   * @deprecated O voltar oficial e circular de 44px, igual ao PageHeader.
   * Mantido so para compatibilidade; nao renderiza texto.
   */
  backLabel?: string;
  className?: string;
  /** Element that owns the scroll — defaults to window. */
  scrollTargetRef?: React.RefObject<HTMLElement>;
  /** Show a translucent blurred background (default true). */
  translucent?: boolean;
}

/**
 * Cabecalho unico do app, mesma metrica do PageHeader: 64px de
 * conteudo + safe area, voltar circular de 48px, margem lateral de
 * 16px + safe area e titulo centralizado sem deslocar com a acao
 * da direita (laterais flex-1 de mesmo peso).
 */
export function AppHeader({
  title,
  left,
  right,
  hideBack = false,
  onBack,
  className,
  scrollTargetRef,
  translucent = true,
}: AppHeaderProps) {
  const navigate = useNavigate();
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const el: any = scrollTargetRef?.current ?? window;
    const getY = () =>
      scrollTargetRef?.current ? scrollTargetRef.current.scrollTop : window.scrollY;
    const handler = () => setScrolled(getY() > 4);
    handler();
    el.addEventListener("scroll", handler, { passive: true });
    return () => el.removeEventListener("scroll", handler);
  }, [scrollTargetRef]);

  const handleBack = () => {
    if (onBack) onBack();
    else navigate(-1);
  };

  return (
    <header
      className={cn(
        "sticky top-0 z-40 w-full shrink-0",
        translucent
          ? "bg-background/75 backdrop-blur-xl supports-[backdrop-filter]:bg-background/60"
          : "bg-background",
        "transition-[border-color,box-shadow] duration-200",
        scrolled
          ? "border-b border-border/60"
          : "border-b border-transparent",
        className,
      )}
      style={{
        paddingTop: "var(--sai-top, env(safe-area-inset-top, 0px))",
        paddingLeft: "calc(var(--page-margin) + var(--sai-left, env(safe-area-inset-left, 0px)))",
        paddingRight: "calc(var(--page-margin) + var(--sai-right, env(safe-area-inset-right, 0px)))",
      }}
    >
      <div className="flex h-[var(--app-header-height)] items-center">
        {/* Left slot */}
        <div className="flex min-w-[var(--app-header-action-size)] flex-1 basis-0 items-center justify-start [[&>button]:min-h-11>button]:min-h-[var(--app-header-action-size)] [&>button]:min-w-[var(--app-header-action-size)]">
          {left ?? (!hideBack && (
            <motion.button
              type="button"
              onClick={handleBack}
              whileTap={tapPress}
              transition={springSnap}
              aria-label="Voltar"
              className="flex h-[var(--app-header-action-size)] w-[var(--app-header-action-size)] shrink-0 items-center justify-center rounded-full bg-muted text-foreground touch-manipulation select-none"
            >
              <ArrowLeft className="h-[22px] w-[22px]" />
            </motion.button>
          ))}
        </div>

        {/* Centered title: laterais flex-1 iguais, nao desloca */}
        <div className="min-w-0 shrink text-center">
          {typeof title === "string" ? (
            <h1 className="truncate font-display text-[17px] font-semibold leading-tight tracking-wide text-foreground">
              {title}
            </h1>
          ) : (
            title
          )}
        </div>

        {/* Right slot */}
        <div className="flex min-w-[var(--app-header-action-size)] flex-1 basis-0 items-center justify-end gap-1 [[&>button]:min-h-11>button]:min-h-[var(--app-header-action-size)] [&>button]:min-w-[var(--app-header-action-size)]">
          {right}
        </div>
      </div>
    </header>
  );
}

export default AppHeader;
