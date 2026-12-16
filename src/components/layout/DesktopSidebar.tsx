import { useEffect, useMemo, useRef, useState, type CSSProperties } from "react";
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
  Scale,
  Feather,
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

/**
 * Brilho do item selecionado do menu lateral, versao leve do sistema dos
 * paineis (HomeAmbientGlow): brilho de horizonte na base, linha luminosa,
 * icones juridicos de traco fino subindo e brasas, concentrados no lado
 * direito da linha para nao competir com icone e texto. So transform e
 * opacity, sem clique (pointer-events-none), atras do conteudo, pausa
 * fora da tela e com a aba oculta, e some com reducao de movimento,
 * restando o brilho estatico. O item Inicio nao recebe esta camada, a
 * excecao dele e a placa vermelha permanente no icone.
 */
const ICONES_BRILHO_MENU: readonly {
  Icon: LucideIcon;
  right: string;
  drift: string;
  delay: string;
  dur: string;
  size: number;
  color: string;
}[] = [
  { Icon: Scale, right: "16px", drift: "-4px", delay: "0s", dur: "5.6s", size: 13, color: "#ff5c7a" },
  { Icon: Gavel, right: "40px", drift: "5px", delay: "1.9s", dur: "6.4s", size: 12, color: "#fbbf24" },
  { Icon: Feather, right: "64px", drift: "-3px", delay: "3.5s", dur: "6s", size: 11, color: "#fda4af" },
];

const BRASAS_BRILHO_MENU: readonly {
  right: string;
  size: number;
  delay: string;
  dur: string;
  color: string;
}[] = [
  { right: "26px", size: 2.5, delay: "0.4s", dur: "3.9s", color: "#fda4af" },
  { right: "52px", size: 2, delay: "1.6s", dur: "4.4s", color: "#fbbf24" },
  { right: "76px", size: 2.5, delay: "2.7s", dur: "4.1s", color: "#fb7185" },
];

const BrilhoItemAtivoMenu = ({ collapsed }: { collapsed: boolean }) => {
  const rootRef = useRef<HTMLSpanElement>(null);
  const [animating, setAnimating] = useState(() => {
    if (typeof window === "undefined") return true;
    const reduced = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    return !reduced && !document.hidden;
  });

  useEffect(() => {
    const el = rootRef.current;
    const mq = window.matchMedia?.("(prefers-reduced-motion: reduce)");
    let inView = true;
    const sync = () => setAnimating(inView && !document.hidden && !mq?.matches);
    sync();
    document.addEventListener("visibilitychange", sync);
    mq?.addEventListener?.("change", sync);
    let io: IntersectionObserver | undefined;
    if (el && typeof IntersectionObserver !== "undefined") {
      io = new IntersectionObserver(
        (entries) => {
          inView = entries.some((entry) => entry.isIntersecting);
          sync();
        },
        { rootMargin: "40px" },
      );
      io.observe(el);
    }
    return () => {
      document.removeEventListener("visibilitychange", sync);
      mq?.removeEventListener?.("change", sync);
      io?.disconnect();
    };
  }, []);

  const icones = collapsed ? ICONES_BRILHO_MENU.slice(0, 2) : ICONES_BRILHO_MENU;
  const brasas = collapsed ? BRASAS_BRILHO_MENU.slice(0, 2) : BRASAS_BRILHO_MENU;

  return (
    <span
      ref={rootRef}
      aria-hidden="true"
      data-menu-brilho="ativo"
      className="menu-item-brilho pointer-events-none absolute inset-0 overflow-hidden rounded-xl"
    >
      {/* Brilho de horizonte na base, mais forte no lado direito */}
      <span className="absolute bottom-0 right-0 h-11 w-3/5 bg-gradient-to-t from-[#e61942]/30 via-[#870a20]/12 to-transparent" />
      <span className="absolute inset-y-0 right-0 w-1/2 bg-gradient-to-l from-[#ff2e55]/10 to-transparent" />
      {/* Linha luminosa na base, igual a dos paineis em escala de linha */}
      <span
        style={
          animating
            ? { animation: "vacatio-horizon-pulse 3.8s ease-in-out infinite" }
            : undefined
        }
        className="absolute bottom-0 left-1/3 right-3 h-[2px] rounded-full bg-gradient-to-r from-transparent via-[#ff4d6d] to-transparent shadow-[0_0_10px_2px_rgba(230,25,66,0.55)]"
      />
      {animating &&
        icones.map(({ Icon, right, drift, delay, dur, size, color }, idx) => (
          <span
            key={`menu-brilho-icone-${idx}`}
            style={
              {
                right: collapsed ? `${6 + idx * 2}px` : right,
                bottom: "4px",
                color,
                "--drift-x": drift,
                animation: `vacatio-menu-rise-icon ${dur} ease-out ${delay} infinite`,
              } as CSSProperties
            }
            className="absolute opacity-0"
          >
            <Icon
              style={{ width: collapsed ? 10 : size, height: collapsed ? 10 : size }}
              strokeWidth={1.2}
            />
          </span>
        ))}
      {animating &&
        brasas.map((brasa, idx) => (
          <span
            key={`menu-brilho-brasa-${idx}`}
            style={
              {
                right: collapsed ? `${10 + idx * 8}px` : brasa.right,
                bottom: "4px",
                width: brasa.size,
                height: brasa.size,
                backgroundColor: brasa.color,
                "--rise-y": "-34px",
                animation: `vacatio-rise-ember ${brasa.dur} ease-out ${brasa.delay} infinite`,
              } as CSSProperties
            }
            className="absolute rounded-full opacity-0"
          />
        ))}
    </span>
  );
};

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
        aria-current={active ? "page" : undefined}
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
        {active && !isLeis && <BrilhoItemAtivoMenu collapsed={collapsed} />}
        {active && (
          <span
            aria-hidden="true"
            className="absolute left-0 top-1/2 z-10 -translate-y-1/2 w-[3px] h-6 rounded-r-full bg-gradient-to-b from-[#FF5C7A] to-[#FF2E55] shadow-[0_0_10px_rgba(255,46,85,0.55)]"
          />
        )}
        <div className="relative z-10 flex items-center gap-3 min-w-0">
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
          <span className="relative z-10 text-[10px] font-mono text-white/40 bg-white/[0.06] border border-white/10 px-1.5 py-0.5 rounded-md shrink-0">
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
