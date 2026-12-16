import { ReactNode } from "react";
import { useNavigate } from "react-router-dom";
import { PageHeader } from "@/components/vademecum/PageHeader";
import { Heart, LucideIcon, WifiOff } from "lucide-react";

interface Props {
  title: string;
  count?: number;
  icon?: LucideIcon;
  accentClass?: string; // ex.: "bg-primary/15 text-primary"
  children: ReactNode;
  isOffline?: boolean;
  emptyState?: ReactNode;
  loading?: boolean;
  onClose?: () => void;
  rightAction?: ReactNode;
  /** Cor própria da lista no painel padrão. */
  corPainel?: string;
  subtituloPainel?: string;
}

export default function PessoalListLayout({
  title,
  count,
  icon: Icon,
  accentClass = "bg-primary/15 text-primary",
  children,
  isOffline,
  emptyState,
  loading,
  onClose,
  rightAction,
  corPainel = "#BE123C",
  subtituloPainel,
}: Props) {
  const navigate = useNavigate();
  return (
    <div className={onClose ? "pb-[calc(2.5rem+var(--sai-bottom,env(safe-area-inset-bottom,0px)))]" : "min-h-dvh bg-background text-foreground pb-nav-safe"}>
      <PageHeader
        title={title}
        subtitle={subtituloPainel ?? (typeof count === "number" ? `${count} ${count === 1 ? "item" : "itens"} guardados para você.` : undefined)}
        onBack={onClose || (() => navigate(-1))}
        painel={{ cor: corPainel, Icone: Icon ?? Heart }}
        rightAction={
          rightAction ?? (
            isOffline ? (
              <div className="h-9 px-3 rounded-full bg-amber-500/15 text-amber-500 text-[11px] font-semibold inline-flex items-center gap-1">
                <WifiOff className="w-3.5 h-3.5" /> Offline
              </div>
            ) : undefined
          )
        }
      />
      <div className="max-w-2xl mx-auto px-6 pt-6 pb-4 sm:px-8 lg:max-w-5xl lg:px-14">
        {loading && !children ? (
          <div className="space-y-3 lg:grid lg:grid-cols-2 lg:gap-3 lg:space-y-0">
            {[0, 1, 2, 3].map((i) => (
              <div key={i} className="h-20 rounded-2xl bg-secondary/40 animate-pulse" />
            ))}
          </div>
        ) : (
          children ?? emptyState
        )}
      </div>
    </div>
  );
}
