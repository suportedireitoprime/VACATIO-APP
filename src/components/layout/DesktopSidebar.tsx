import { useEffect, useMemo, useState } from "react";
import { useIsDesktop } from "@/hooks/use-desktop";
import { useNavigate, useLocation } from "react-router-dom";
import {
  Scale,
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

  const mainNav: NavItem[] = [
    {
      id: "leis",
      label: "Leis",
      icon: Scale,
      color: "#FF2E55",
      path: "/",
      matchPrefixes: ["/legislacao"],
    },
    {
      id: "biblioteca",
      label: "Biblioteca",
      icon: BookOpen,
      color: "#FF2E55",
      path: "/biblioteca",
      matchPrefixes: ["/biblioteca", "/bibliotecas"],
    },
    {
      id: "aulas",
      label: "Aulas",
      icon: GraduationCap,
      color: "#FF2E55",
      path: "/aulas",
      matchPrefixes: ["/aulas"],
    },
    {
      id: "pilulas",
      label: "Pílulas",
      icon: Pill,
      color: "#FF2E55",
      path: "/pilulas",
      matchPrefixes: ["/pilulas"],
    },
    {
      id: "chat",
      label: "Chat IA",
      icon: MessageCircle,
      color: "#FF2E55",
      path: "/chat-juridico",
      matchPrefixes: ["/chat-juridico"],
    },
    {
      id: "blog",
      label: "Blog Jurídico",
      icon: ScrollText,
      color: "#FF2E55",
      path: "/blog",
      matchPrefixes: ["/blog"],
    },
    {
      id: "feed",
      label: "Feed",
      icon: Newspaper,
      color: "#FF2E55",
      path: "/feed",
      matchPrefixes: ["/feed", "/noticias"],
    },
    {
      id: "radar",
      label: "Radar",
      icon: Radar,
      color: "#FF2E55",
      path: "/radar-360",
      matchPrefixes: ["/radar-360", "/radar", "/radares", "/novidades"],
    },
    {
      id: "boletins",
      label: "Boletins",
      icon: Clapperboard,
      color: "#FF2E55",
      path: "/boletins",
      matchPrefixes: ["/boletins", "/boletins-noticias"],
    },
    {
      id: "ferramentas",
      label: "Ferramentas",
      icon: Wrench,
      color: "#FF2E55",
      path: "/ferramentas",
      matchPrefixes: ["/ferramentas", "/tematica-juridica", "/modo-offline"],
    },
  ];

  const studyNav: NavItem[] = [
    {
      id: "aprender",
      label: "Aprender",
      icon: GraduationCap,
      color: "#FF2E55",
      path: "/aprender",
      matchPrefixes: ["/aprender", "/estudos"],
    },
    {
      id: "praticar",
      label: "Praticar",
      icon: Target,
      color: "#FF2E55",
      path: "/praticar",
      matchPrefixes: ["/praticar"],
    },
    {
      id: "jurisprudencia",
      label: "Jurisprudência",
      icon: Gavel,
      color: "#FF2E55",
      path: "/jurisprudencia",
      matchPrefixes: ["/jurisprudencia"],
    },
    {
      id: "audioaulas",
      label: "Audioaulas",
      icon: Headphones,
      color: "#FF2E55",
      path: "/audioaulas",
      matchPrefixes: ["/audioaulas", "/audio-aulas", "/audio-leis", "/audioleis"],
    },
    {
      id: "resumos",
      label: "Resumos Jurídicos",
      icon: NotebookText,
      color: "#FF2E55",
      path: "/resumos-juridicos",
      matchPrefixes: ["/resumos-juridicos", "/resumos"],
    },
  ];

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
    {
      id: "favoritos",
      label: "Favoritos",
      icon: Heart,
      color: "#FF2E55",
      path: "/pessoal/favoritos",
      matchPrefixes: ["/pessoal/favoritos", "/favoritos"],
    },
    {
      id: "anotacoes",
      label: "Anotações",
      icon: FileEdit,
      color: "#FF2E55",
      path: "/pessoal/anotacoes",
      matchPrefixes: ["/pessoal/anotacoes", "/anotacoes"],
    },
  ];

  const accountNav: NavItem[] = [
    ...(isAdmin
      ? [
          {
            id: "admin",
            label: "Funções Admin",
            icon: ShieldCheck,
            color: "#FF2E55",
            path: "/admin-funcoes",
            matchPrefixes: ["/admin"],
          },
        ]
      : []),
    {
      id: "configuracoes",
      label: "Configurações",
      icon: Settings,
      color: "#FF2E55",
      path: "/configuracoes",
      matchPrefixes: ["/configuracoes", "/ajustes"],
    },
  ];

  const isItemActive = (item: NavItem) => {
    if (item.path === "/") {
      return (
        location.pathname === "/" ||
        (item.matchPrefixes?.some((p) => location.pathname.startsWith(p)) ?? false)
      );
    }
    if (item.path && location.pathname.startsWith(item.path)) return true;
    return item.matchPrefixes?.some((p) => location.pathname.startsWith(p)) ?? false;
  };

  const renderItem = (item: NavItem) => {
    const active = isItemActive(item);
    const isLeis = item.id === "leis";
    const Icon = item.icon;
    const btn = (
      <button
        key={item.id}
        type="button"
        onClick={() => {
          if (item.onClick) item.onClick();
          else if (item.path) navigate(item.path);
        }}
        className={`relative w-full flex items-center ${
          collapsed ? "justify-center px-2 py-2.5" : "justify-between px-3 py-2.5"
        } rounded-xl cursor-pointer group ${
          isLeis
            ? "bg-[#FF2E55]/15 text-white"
            : active
              ? "bg-white/[0.08] text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.08)] transition-colors duration-200"
              : "text-white/65 hover:text-white hover:bg-white/[0.04] transition-colors duration-200"
        }`}
      >
        {(active || isLeis) && (
          <span
            className="absolute left-0 top-1/2 -translate-y-1/2 w-[3px] h-5 rounded-r-full"
            style={{ backgroundColor: item.color }}
          />
        )}
        <div className="flex items-center gap-3 min-w-0">
          <span className={`w-8 h-8 flex items-center justify-center shrink-0 ${isLeis ? "" : "transition-transform duration-200 group-hover:scale-110"}`}>
            <Icon
              className="w-[21px] h-[21px] shrink-0"
              strokeWidth={active || isLeis ? 1.7 : 1.5}
style={{ color: item.color }}
            />
          </span>
          {!collapsed && (
            <span
              className={`font-card text-[13.5px] truncate ${
                active || isLeis ? "font-semibold text-white" : "font-medium"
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
          onClick={() => navigate("/perfil")}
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
