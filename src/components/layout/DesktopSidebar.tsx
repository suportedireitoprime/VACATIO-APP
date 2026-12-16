import { useEffect, useMemo, useState } from "react";
import { useIsDesktop } from "@/hooks/use-desktop";
import { useNavigate, useLocation } from "react-router-dom";
import {
  Home,
  Newspaper,
  BookOpen,
  MessageCircle,
  Wrench,
  Search,
  Heart,
  FileEdit,
  ShieldCheck,
  Settings,
  User2,
  PanelLeftClose,
  PanelLeftOpen,
  Crown,
  Radar,
  Clapperboard,
  ScrollText,
  GraduationCap,
  Target,
  Gavel,
  Headphones,
  NotebookText,
  Pill,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { useProfileSummary } from "@/hooks/useProfileSummary";
import { useAuth } from "@/hooks/useAuth";
import { isAdminEmail } from "@/lib/adminEmails";
import { pickAsset } from "@/lib/assetUrl";
import logoVacatioAsset from "@/assets/logo-vacatio-v2.png.asset.json";
import logoVacatioBundled from "@/assets/bundled/logo-vacatio-v2.webp";
import {
  ROTAS_MENU_DESKTOP,
  ROTA_PERFIL,
  rotaMenuAtiva,
  type RotaMenuDesktop,
} from "@/lib/rotasMenuDesktop";

const logoVacatio = pickAsset(logoVacatioBundled, logoVacatioAsset.url);

const STORAGE_KEY = "vacatio_desktop_sidebar_collapsed";

const EXCLUDED_EXACT = new Set([
  "/auth",
  "/landing",
  "/privacidade",
  "/termos",
  "/excluir-conta",
  "/reset-password",
  "/onboarding",
]);
const EXCLUDED_PREFIXES = ["/desktop-link/"];

interface NavItem {
  id: string;
  label: string;
  icon: LucideIcon;
  color: string;
  path?: string;
  shortcut?: string;
  onClick?: () => void;
  matchPrefixes?: string[];
}

const ICONES_MENU: Record<string, LucideIcon> = {
  leis: Home,
  biblioteca: BookOpen,
  pilulas: Pill,
  chat: MessageCircle,
  blog: ScrollText,
  feed: Newspaper,
  radar: Radar,
  boletins: Clapperboard,
  ferramentas: Wrench,
  aprender: GraduationCap,
  praticar: Target,
  jurisprudencia: Gavel,
  audioaulas: Headphones,
  resumos: NotebookText,
  favoritos: Heart,
  anotacoes: FileEdit,
  admin: ShieldCheck,
  configuracoes: Settings,
};

const itemDaRota = (rota: RotaMenuDesktop): NavItem => ({
  id: rota.id,
  label: rota.label,
  icon: ICONES_MENU[rota.id],
  color: "#FF2E55",
  path: rota.path,
  matchPrefixes: rota.matchPrefixes,
});

export const DesktopSidebar = () => {
  const isDesktop = useIsDesktop();
  const navigate = useNavigate();
  const location = useLocation();
  const { user } = useAuth();
  const { data: profile } = useProfileSummary();

  // Aberto por padrão (collapsed = false -> 248px)
  const [collapsed, setCollapsed] = useState<boolean>(() => {
    if (typeof window === "undefined") return false;
    return window.localStorage.getItem(STORAGE_KEY) === "1";
  });

  const isExcluded = useMemo(() => {
    if (!user) return true;
    if (EXCLUDED_EXACT.has(location.pathname)) return true;
    if (EXCLUDED_PREFIXES.some((p) => location.pathname.startsWith(p))) return true;
    return false;
  }, [user, location.pathname]);

  const isVisible = isDesktop && !isExcluded;

  useEffect(() => {
    if (typeof document === "undefined") return;
    if (!isVisible) {
      document.documentElement.style.setProperty("--desktop-sidebar-w", "0px");
      return;
    }
    document.documentElement.style.setProperty(
      "--desktop-sidebar-w",
      collapsed ? "76px" : "248px"
    );
    return () => {
      document.documentElement.style.setProperty("--desktop-sidebar-w", "0px");
    };
  }, [isVisible, collapsed]);

  const toggleCollapsed = () => {
    setCollapsed((prev) => {
      const next = !prev;
      try {
        window.localStorage.setItem(STORAGE_KEY, next ? "1" : "0");
      } catch {
        // ignore storage errors
      }
      return next;
    });
  };

  if (!isVisible) return null;

  const isAdmin = isAdminEmail(user?.email);
  const displayName =
    profile?.displayName ||
    (user?.user_metadata as { nome?: string; full_name?: string } | undefined)?.nome ||
    (user?.user_metadata as { nome?: string; full_name?: string } | undefined)?.full_name ||
    "Usuário";
  const avatarUrl =
    profile?.avatarUrl ||
    (user?.user_metadata as { avatar_url?: string; picture?: string } | undefined)?.avatar_url ||
    (user?.user_metadata as { avatar_url?: string; picture?: string } | undefined)?.picture ||
    "";

  const rotasDoGrupo = (grupo: RotaMenuDesktop["grupo"]) =>
    ROTAS_MENU_DESKTOP.filter(
      (rota) => rota.grupo === grupo && (!rota.somenteAdmin || isAdmin),
    ).map(itemDaRota);

  const mainNav = rotasDoGrupo("navegacao");
  const studyNav = rotasDoGrupo("estudar");
  const workspaceNav: NavItem[] = [
    {
      id: "busca",
      label: "Pesquisar",
      icon: Search,
      color: "#FF2E55",
      shortcut: "Ctrl+K",
      onClick: () => {
        if (location.pathname === "/") {
          window.dispatchEvent(new CustomEvent("vacatio:open-search"));
        } else {
          navigate("/");
          window.setTimeout(() => {
            window.dispatchEvent(new CustomEvent("vacatio:open-search"));
          }, 120);
        }
      },
    },
    ...rotasDoGrupo("meu-espaco"),
  ];
  const accountNav = rotasDoGrupo("sistema");

  const isItemActive = (item: NavItem) => {
    const rota = ROTAS_MENU_DESKTOP.find((r) => r.id === item.id);
    return rota ? rotaMenuAtiva(rota, location.pathname) : false;
  };

  const renderItem = (item: NavItem) => {
    const active = isItemActive(item);
    const isLeis = item.id === "leis";
    const Icon = item.icon;
    const btn = (
      <button
        key={item.id}
        type="button"
        data-route={item.path || undefined}
        onClick={() => {
          if (item.onClick) item.onClick();
          else if (item.path) navigate(item.path);
        }}
        className={`relative w-full flex items-center ${
          collapsed ? "justify-center px-2 py-2.5" : "justify-between px-3 py-2.5"
        } rounded-xl cursor-pointer group transition-colors duration-200 ${
          active
            ? isLeis
              ? "text-white"
              : "bg-white/[0.08] text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.08)]"
            : "text-white/65 hover:text-white hover:bg-white/[0.04]"
        }`}
      >
        {active && (
          <span
            aria-hidden="true"
            className="absolute left-0 top-1/2 -translate-y-1/2 w-[3px] h-6 rounded-r-full bg-gradient-to-b from-[#FF5C7A] to-[#FF2E55] shadow-[0_0_10px_rgba(255,46,85,0.55)]"
          />
        )}
        <div className="flex items-center gap-3 min-w-0">
          <span
            className={`w-8 h-8 flex items-center justify-center shrink-0 transition-transform duration-200 group-hover:scale-110 ${
              isLeis
                ? "rounded-[10px] bg-[#FF2E55] shadow-[0_6px_16px_rgba(255,46,85,0.35)]"
                : ""
            }`}
          >
            <Icon
              className={`${isLeis ? "w-[18px] h-[18px]" : "w-[21px] h-[21px]"} shrink-0`}
              strokeWidth={active || isLeis ? 1.9 : 1.5}
              style={{ color: isLeis ? "#FFFFFF" : item.color }}
            />
          </span>
          {!collapsed && (
            <span
              className={`font-card text-[13.5px] truncate ${
                active ? "font-semibold text-white" : "font-medium"
              }`}
            >
              {item.label}
            </span>
          )}
        </div>
        {!collapsed && item.shortcut && (
          <span className="text-[10px] font-mono text-white/40 bg-white/[0.06] border border-white/10 px-1.5 py-0.5 rounded-md shrink-0">
            {item.shortcut}
          </span>
        )}
      </button>
    );

    if (!collapsed) return btn;

    return (
      <Tooltip delayDuration={180} key={item.id}>
        <TooltipTrigger asChild>{btn}</TooltipTrigger>
        <TooltipContent side="right" className="ml-2 flex items-center gap-2">
          <span>{item.label}</span>
          {item.shortcut && (
            <span className="text-[10px] text-white/60 bg-white/10 px-1.5 py-0.5 rounded">
              {item.shortcut}
            </span>
          )}
        </TooltipContent>
      </Tooltip>
    );
  };

  return (
    <aside
      aria-label="Menu principal desktop"
      style={{ width: collapsed ? 76 : 248 }}
      className="fixed top-0 left-0 h-dvh bg-[#0D0D10] border-r border-white/[0.07] transition-[width] duration-300 ease-out z-50 flex flex-col select-none shrink-0"
    >
      {/* Topo da Marca + Botão de Recolher */}
      <div
        className={`h-[68px] flex items-center ${
          collapsed ? "justify-center px-2" : "justify-between px-4"
        } border-b border-white/[0.06] shrink-0`}
      >
        <button
          type="button"
          data-route="/"
          onClick={() => navigate("/")}
          className="flex items-center gap-2.5 min-w-0 cursor-pointer group"
          title="Ir para o Início"
        >
          <div className="w-9 h-9 rounded-full border border-white/80 bg-primary overflow-hidden shrink-0 shadow-md">
            <img
              src={logoVacatio}
              alt="Vacatio"
              className="w-full h-full object-cover scale-[1.08]"
            />
          </div>
          {!collapsed && (
            <div className="flex flex-col items-start min-w-0 leading-none">
              <span className="font-serif italic font-semibold text-[16px] text-white tracking-tight truncate">
                Vade Mecum
              </span>
              <span className="text-[9.5px] font-bold tracking-[0.22em] uppercase text-primary/90 mt-1">
                VACATIO
              </span>
            </div>
          )}
        </button>

        {!collapsed && (
          <button
            type="button"
            onClick={toggleCollapsed}
            title="Recolher menu lateral"
            aria-label="Recolher menu lateral"
            className="w-8 h-8 rounded-lg text-white/45 hover:text-white hover:bg-white/[0.06] flex items-center justify-center transition-colors cursor-pointer shrink-0"
          >
            <PanelLeftClose className="w-4 h-4 text-[#FF2E55]" strokeWidth={1.5} />
          </button>
        )}
      </div>

      {collapsed && (
        <div className="px-2 pt-2.5 pb-1 flex justify-center shrink-0">
          <button
            type="button"
            onClick={toggleCollapsed}
            title="Expandir menu lateral"
            aria-label="Expandir menu lateral"
            className="w-9 h-9 rounded-lg text-white/55 hover:text-white hover:bg-white/[0.06] flex items-center justify-center transition-colors cursor-pointer"
          >
            <PanelLeftOpen className="w-4 h-4 text-[#FF2E55]" strokeWidth={1.5} />
          </button>
        </div>
      )}

      {/* Navegação agrupada */}
      <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-5 [scrollbar-width:none]">
        <div className="space-y-1">
          {!collapsed && (
            <p className="px-3 pb-1 text-[10px] font-bold uppercase tracking-[0.18em] text-white/35">
              Navegação
            </p>
          )}
          {mainNav.map(renderItem)}
        </div>

        <div className="space-y-1 pt-2 border-t border-white/[0.06]">
          {!collapsed && (
            <p className="px-3 pb-1 pt-1 text-[10px] font-bold uppercase tracking-[0.18em] text-white/35">
              Estudar
            </p>
          )}
          {studyNav.map(renderItem)}
        </div>

        <div className="space-y-1 pt-2 border-t border-white/[0.06]">
          {!collapsed && (
            <p className="px-3 pb-1 pt-1 text-[10px] font-bold uppercase tracking-[0.18em] text-white/35">
              Meu Espaço
            </p>
          )}
          {workspaceNav.map(renderItem)}
        </div>

        <div className="space-y-1 pt-2 border-t border-white/[0.06]">
          {!collapsed && (
            <p className="px-3 pb-1 pt-1 text-[10px] font-bold uppercase tracking-[0.18em] text-white/35">
              Sistema
            </p>
          )}
          {accountNav.map(renderItem)}
        </div>
      </nav>

      {/* Rodapé de Perfil do Usuário */}
      <div className="p-3 border-t border-white/[0.07] bg-[#0A0A0D] shrink-0">
        <button
          type="button"
          onClick={() => navigate(ROTA_PERFIL)}
          title="Meu Perfil"
          className={`w-full flex items-center ${
            collapsed ? "justify-center p-1.5" : "gap-3 px-2.5 py-2"
          } rounded-xl hover:bg-white/[0.05] transition-colors cursor-pointer text-left`}
        >
          <div className="relative w-9 h-9 rounded-full overflow-hidden shrink-0 bg-white/10 border border-white/20 flex items-center justify-center">
            {avatarUrl ? (
              <img
                src={avatarUrl}
                alt={displayName}
                className="w-full h-full object-cover"
                referrerPolicy="no-referrer"
              />
            ) : (
              <User2 className="w-4 h-4 text-[#FF2E55]" strokeWidth={1.5} />
            )}
          </div>
          {!collapsed && (
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-1.5">
                <span className="font-card font-semibold text-[13px] text-white truncate">
                  {displayName}
                </span>
                {profile?.isPremium && (
                  <Crown className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                )}
              </div>
              <span className="block text-[11px] text-white/45 truncate">
                {profile?.isPremium ? "Assinante Premium" : "Meu Perfil"}
              </span>
            </div>
          )}
        </button>
      </div>
    </aside>
  );
};
