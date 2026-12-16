import { Suspense, useEffect, useRef, useState, useCallback } from "react";
import { lazyWithRetry as lazy } from "@/lib/lazyWithRetry";
import { AnimatePresence, MotionConfig } from "framer-motion";
import { CustomSplashScreen } from "@/components/CustomSplashScreen";
import { initAnalytics, trackPageview, setAnalyticsUserWithProfile } from "@/lib/analytics";
import { useScreenTracking } from "@/lib/screenTracking";
import { initNavTelemetry, markRouteChange } from "@/lib/navTelemetry";
import { prefetchNearby, conexaoEconomica } from "@/lib/nearbyPrefetch";
import { SkipToContent } from "@/components/a11y/SkipToContent";


// Boot GA4 o mais cedo possível (Consent Mode v2 default = denied).
if (typeof window !== "undefined") {
  if ('scrollRestoration' in window.history) {
    window.history.scrollRestoration = 'manual';
  }
  initAnalytics();
  initNavTelemetry();
  installRoutePrefetchOnIntent();
  import("@/lib/enableMouseDragScroll").then((m) => m.enableMouseDragScroll());
  import("@/lib/appMetrics").then((m) => m.startAppMetrics());
}
import { QueryClient } from "@tanstack/react-query";
import { PersistQueryClientProvider } from "@tanstack/react-query-persist-client";
import { createAsyncStoragePersister } from "@tanstack/query-async-storage-persister";
import { get as idbGet, set as idbSet, del as idbDel } from "idb-keyval";
import { BrowserRouter, HashRouter, Route, Routes, Navigate, useLocation, useNavigate } from "react-router-dom";

// Electron carrega o app via file:// — BrowserRouter quebra (404 em qualquer rota).
// HashRouter usa /#/rota, funciona em file:// e mantém deep-links.
const Router = typeof window !== "undefined" && (window as any).desktopApp?.isElectron
  ? HashRouter
  : BrowserRouter;

const routerBasename = import.meta.env.VITE_BASE_URL || "/";

import PageTransition from "@/components/PageTransition";
import RouteSkeleton from "@/components/ui/RouteSkeleton";
import InstantRouteFeedback from "@/components/InstantRouteFeedback";
import ScrollToTop from "@/components/layout/ScrollToTop";
const ListasFlutuantesGlobais = lazy(() => import("@/components/layout/ListasFlutuantesGlobais"));
import { resetGlobalScroll } from "@/lib/scrollUtils";
import { ErrorBoundary } from "@/components/ErrorBoundary";
import { routePrefetch, installRoutePrefetchOnIntent } from "@/lib/routePrefetch";
import { Toaster as Sonner } from "@/components/ui/sonner";
import OfflineStatusBadge from "@/components/OfflineStatusBadge";
import OfflineWatcher from "@/components/OfflineWatcher";
import { TooltipProvider } from "@/components/ui/tooltip";
import { AuthProvider, useAuth } from "@/hooks/useAuth";
import { isAdminEmail } from "@/lib/adminEmails";
import { usePresenceTracker } from "@/hooks/usePresenceTracker";
import { useNativePermissions } from "@/hooks/useNativePermissions";
import AtivarNotificacoesGate from "@/components/notificacoes/AtivarNotificacoesGate";
import { usePushJourneyTracker } from "@/hooks/usePushJourneyTracker";
import { ThemeProvider } from "@/hooks/useTheme";
import { useHorusStatsSync } from "@/hooks/useHorusStatsSync";
import { useSessionTracker } from "@/hooks/useSessionTracker";
import { useDesktopSessionGuard } from "@/hooks/useDesktopSessionGuard";
import { useProfileSummary } from "@/hooks/useProfileSummary";
import { useIsDesktop } from "@/hooks/use-desktop";
import { useLeituraStore } from "@/stores/useLeituraStore";
import { useDesktopPaneStore } from "@/stores/useDesktopPaneStore";
const DesktopSupportingPane = lazy(() => import("@/components/desktop/DesktopSupportingPane"));
import brasaoImgAsset from '@/assets/brasao-republica.webp';
const brasaoImg = brasaoImgAsset;
import { Loader2 } from "lucide-react";
import { Analytics } from "@vercel/analytics/react";
import { SpeedInsights } from "@vercel/speed-insights/react";
import { RecordingProvider } from "@/contexts/RecordingContext";
const GravacaoFlutuante = lazy(() => import("@/components/GravacaoFlutuante").then((m) => ({ default: m.GravacaoFlutuante })));
const ReminderInAppBanner = lazy(() => import("@/components/ReminderInAppBanner").then((m) => ({ default: m.ReminderInAppBanner })));
const HorusTakeoverNoticeDialog = lazy(() => import("@/components/horus/HorusTakeoverNoticeDialog"));

// Landing fica no caminho inicial do visitante. Home interna e telas
// publicas secundarias entram sob demanda, sem pesar a abertura.
const PersistentHome = lazy(() => import("./components/PersistentHome"));
const Auth = lazy(() => import("./pages/Auth.tsx"));
import Landing from "./pages/Landing.tsx";
const SmartLink = lazy(() => import("./pages/SmartLink.tsx"));
const ResetPassword = lazy(() => import("./pages/ResetPassword.tsx"));
const Onboarding = lazy(() => import("./pages/Onboarding.tsx"));
const AdminFuncoes = lazy(() => import("./pages/AdminFuncoes.tsx"));
const AdminRotas = lazy(() => import("./pages/AdminRotas.tsx"));
const AdminPush = lazy(() => import("./pages/AdminPush.tsx"));
const AdminCadastros = lazy(() => import("./pages/AdminCadastros.tsx"));
const AdminPushSection = lazy(() => import("./pages/AdminPushSection.tsx"));
import { supabase } from "@/integrations/supabase/client";
import { markAppReady } from "@/lib/appReadyState";

// Lazy loaded
const CategoriaLegislacao = lazy(routePrefetch.categoriaLegislacao);
const PaginaLegislacaoHub = lazy(() => import("./pages/PaginaLegislacaoHub.tsx"));
const Noticias = lazy(routePrefetch.noticias);
const Feed = lazy(() => import("./pages/Feed.tsx"));
const FeedPost = lazy(() => import("./pages/FeedPost.tsx"));
const FeedPosts = lazy(() => import("./pages/FeedPosts.tsx"));
const Novidades = lazy(() => import("./pages/Novidades.tsx"));
const Anotacoes = lazy(() => import("./pages/Anotacoes.tsx"));
const PessoalAvisos = lazy(() => import("./pages/pessoal/Avisos.tsx"));
const PessoalGrifos = lazy(() => import("./pages/pessoal/Grifos.tsx"));
const PessoalArtigos = lazy(() => import("./pages/pessoal/Artigos.tsx"));
const PessoalFavoritos = lazy(() => import("./pages/pessoal/Favoritos.tsx"));
const PessoalLeis = lazy(() => import("./pages/pessoal/Leis.tsx"));
const PessoalAnotacoes = lazy(() => import("./pages/pessoal/Anotacoes.tsx"));
const PessoalLivros = lazy(() => import("./pages/pessoal/Livros.tsx"));
const PessoalFilmes = lazy(() => import("./pages/pessoal/Filmes.tsx"));
const PessoalJurisprudencias = lazy(() => import("./pages/pessoal/Jurisprudencias.tsx"));
const PessoalTematicas = lazy(() => import("./pages/pessoal/Tematicas.tsx"));
const NotFound = lazy(() => import("./pages/NotFound.tsx"));
const Configuracoes = lazy(() => import("./pages/Configuracoes.tsx"));
const RadarDeputados = lazy(() => import("./pages/RadarDeputados.tsx"));
const RadarVotacoes = lazy(() => import("./pages/RadarVotacoes.tsx"));
const RadarRankings = lazy(() => import("./pages/RadarRankings.tsx"));
const RadarProposicoes = lazy(() => import("./pages/RadarProposicoes.tsx"));
const RadarLegislativo = lazy(() => import("./pages/RadarLegislativo.tsx"));
const RadarDeputadoDetalhe = lazy(() => import("./pages/RadarDeputadoDetalhe.tsx"));
const LegislacaoEstadual = lazy(() => import("./pages/LegislacaoEstadual.tsx"));
const EstadoDetalhe = lazy(() => import("./pages/EstadoDetalhe.tsx"));
const LeiEstadualView = lazy(() => import("./pages/LeiEstadualView.tsx"));
const ExplicacaoLei = lazy(() => import("./pages/ExplicacaoLei.tsx"));
const RadarPLDetalhe = lazy(() => import("./pages/RadarPLDetalhe.tsx"));
const NarracaoLei = lazy(() => import("./pages/NarracaoLei.tsx"));
const GrafoArtigos = lazy(() => import("./pages/GrafoArtigos.tsx"));
const Ferramentas = lazy(() => import("./pages/Ferramentas.tsx"));
const DicionarioJuridicoPage = lazy(() => import("./pages/DicionarioJuridicoPage.tsx"));
const TematicaJuridica = lazy(() => import("./pages/TematicaJuridica.tsx"));
const Compartilhado = lazy(() => import("./pages/Compartilhado.tsx"));
const Radar360 = lazy(() => import("./pages/Radar360.tsx"));
const OutrasNormasLista = lazy(() => import("./pages/OutrasNormasLista.tsx"));
const Radares = lazy(routePrefetch.radares);
const Praticar = lazy(routePrefetch.praticar);
const PraticarArea = lazy(() => import("./pages/PraticarArea.tsx"));
const PraticarLei = lazy(() => import("./pages/PraticarLei.tsx"));
const PraticarSessao = lazy(() => import("./pages/PraticarSessao.tsx"));
const Estudar = lazy(() => import("./pages/Estudar.tsx"));
const EstudosHub = lazy(() => import("./pages/EstudosHub.tsx"));
const Aprender = lazy(() => import("./pages/Aprender.tsx"));
const ArtigoEducacional = lazy(() => import("./pages/ArtigoEducacional.tsx"));
const CategoriaAprender = lazy(() => import("./pages/CategoriaAprender.tsx"));
const AprenderArea = lazy(() => import("./pages/AprenderArea.tsx"));
const AprenderTeoria = lazy(() => import("./pages/AprenderTeoria.tsx"));
const AprenderTrilhas = lazy(() => import("./pages/AprenderTrilhas.tsx"));
const AprenderQuestoes = lazy(() => import("./pages/AprenderQuestoes.tsx"));
const AprenderFlashcards = lazy(() => import("./pages/AprenderFlashcards.tsx"));
const AprenderDesempenho = lazy(() => import("./pages/AprenderDesempenho.tsx"));
const AprenderAula = lazy(() => import("./pages/AprenderAula.tsx"));
const JurisprudenciaArtigo = lazy(() => import("./pages/JurisprudenciaArtigo.tsx"));
const Jurisprudencia = lazy(() => import("./pages/Jurisprudencia.tsx"));
const PesquisasProntasLista = lazy(() => import("./pages/PesquisasProntasLista.tsx"));
const SumulasVinculantes = lazy(() => import("./pages/SumulasTribunal.tsx").then(m => ({ default: m.SumulasVinculantes })));
const SumulasSTF = lazy(() => import("./pages/SumulasTribunal.tsx").then(m => ({ default: m.SumulasSTF })));
const SumulasSTJ = lazy(() => import("./pages/SumulasTribunal.tsx").then(m => ({ default: m.SumulasSTJ })));
const InformativosSTJ = lazy(() => import("./pages/InformativosTribunal.tsx").then(m => ({ default: m.InformativosSTJ })));
const InformativosSTF = lazy(() => import("./pages/InformativosTribunal.tsx").then(m => ({ default: m.InformativosSTF })));
const TesesSTJ = lazy(() => import("./pages/TesesTribunal.tsx").then(m => ({ default: m.TesesSTJ })));
const TesesSTF = lazy(() => import("./pages/TesesTribunal.tsx").then(m => ({ default: m.TesesSTF })));
const PesquisasProntasTema = lazy(() => import("./pages/PesquisasProntasTema.tsx"));
const AdminPesquisasProntas = lazy(() => import("./pages/AdminPesquisasProntas.tsx"));
const NarracaoMiniPlayer = lazy(() => import("./components/vademecum/NarracaoMiniPlayer.tsx"));
import { AudioaulasPlayerProvider } from "@/contexts/AudioaulasPlayerContext";
const GlobalAudioaulasMiniPlayer = lazy(() => import("./components/audioaulas/GlobalAudioaulasMiniPlayer"));

const ResumosJuridicosAreas = lazy(() => import("./pages/resumos-juridicos/ResumosJuridicosAreas.tsx"));
const ResumosJuridicosTemas = lazy(() => import("./pages/resumos-juridicos/ResumosJuridicosTemas.tsx"));
const ResumosJuridicosSubtemas = lazy(() => import("./pages/resumos-juridicos/ResumosJuridicosSubtemas.tsx"));
const AdminMonitor = lazy(() => import("./pages/AdminMonitor.tsx"));
const Perfil = lazy(() => import("./pages/Perfil.tsx"));
const SobreApp = lazy(() => import("./pages/SobreApp.tsx"));
const GeradorPost = lazy(() => import("./pages/GeradorPost.tsx"));
const Blog = lazy(() => import("./pages/Blog.tsx"));
const Pilulas = lazy(() => import("./pages/Pilulas.tsx"));
const Aulas = lazy(() => import("./pages/Aulas.tsx"));
const Newsletter = lazy(() => import("./pages/Newsletter.tsx"));
const DesktopLinkConfirm = lazy(() => import("./pages/DesktopLinkConfirm.tsx"));
const Bibliotecas = lazy(routePrefetch.biblioteca);
const BibliotecaCategoria = lazy(() => import("./pages/BibliotecaCategoria.tsx"));
const BibliotecaOffline = lazy(() => import("./pages/BibliotecaOffline.tsx"));

const CompressaoImagens = lazy(() => import("./pages/CompressaoImagens.tsx"));
const AdminFuncoesAssinantes = lazy(() => import("./pages/AdminFuncoesAssinantes.tsx"));
const AdminLembretes = lazy(() => import("./pages/AdminLembretes.tsx"));
const AdminLembretesBiblioteca = lazy(() => import("./pages/AdminLembretesBiblioteca.tsx"));
const AdminNarracaoConteudo = lazy(() => import("./pages/AdminNarracaoConteudo.tsx"));
const AdminNarracaoBiblioteca = lazy(() => import("./pages/AdminNarracaoBiblioteca.tsx"));
const AdminNarracaoBlog = lazy(() => import("./pages/AdminNarracaoBlog.tsx"));
const AdminNarracaoApresentacao = lazy(() => import("./pages/AdminNarracaoApresentacao.tsx"));
const ApresentacaoPlayer = lazy(() => import("./pages/ApresentacaoPlayer.tsx"));
const AdminAssinantes = lazy(() => import("./pages/AdminAssinantes.tsx"));
const TestePush = lazy(() => import("./pages/TestePush.tsx"));
const MeExplique = lazy(() => import("./pages/MeExplique.tsx"));
const AdminMonitorUsuarios = lazy(() => import("./pages/AdminMonitorUsuarios.tsx"));
const AdminMonitoramento = lazy(() => import("./pages/AdminMonitoramento.tsx"));
const AdminMonitorApis = lazy(() => import("./pages/AdminMonitorApis.tsx"));
const AdminOmniRoute = lazy(() => import("./pages/AdminOmniRoute.tsx"));
const AdminFontesLegislacao = lazy(() => import("./pages/AdminFontesLegislacao.tsx"));
const AdminAprender = lazy(() => import("./pages/AdminAprender.tsx"));
const AdminAprenderLeis = lazy(() => import("./pages/AdminAprenderLeis.tsx"));
const AdminAprenderLeisLaboratorio = lazy(() => import("./pages/AdminAprenderLeisLaboratorio.tsx"));
const AdminAprenderLeisCriar = lazy(() => import("./pages/AdminAprenderLeisCriar.tsx"));
const AdminAudioAulas = lazy(() => import("./pages/AdminAudioAulas.tsx"));
const AudioAulas = lazy(routePrefetch.audioaulas);
const AudioLeisPage = lazy(routePrefetch.audioLeis);
const AdminNarracaoArtigos = lazy(() => import("./pages/AdminNarracaoArtigos.tsx"));
const AdminRoboResumos = lazy(() => import("./pages/AdminRoboResumos.tsx"));
const AdminPopularConteudo = lazy(() => import("./pages/AdminPopularConteudo.tsx"));
const AdminAprenderArea = lazy(() => import("./pages/AdminAprenderArea.tsx"));
const AdminAprenderAulas = lazy(() => import("./pages/AdminAprenderAulas.tsx"));
const AdminJurisprudencia = lazy(() => import("./pages/AdminJurisprudencia.tsx"));
const AdminHorus = lazy(() => import("./pages/AdminHorus.tsx"));
const AdminTriagem = lazy(() => import("./pages/AdminTriagem.tsx"));
const AdminTriagemEntrada = lazy(() => import("./pages/AdminTriagemEntrada.tsx"));
const AdminTriagemHub = lazy(() => import("./pages/AdminTriagemHub.tsx"));
const AdminLaboratorioTriagem = lazy(() => import("./pages/AdminLaboratorioTriagem.tsx"));
const HorusWhatsApp = lazy(() => import("./pages/HorusWhatsApp.tsx"));
const AdminBlogEdicao = lazy(() => import("./pages/AdminBlogEdicao.tsx"));
const AdminDesignImagens = lazy(() => import("./pages/AdminDesignImagens.tsx"));
const AdminHeroHome = lazy(() => import("./pages/AdminHeroHome.tsx"));
const AdminHomeCuriosidades = lazy(() => import("./pages/AdminHomeCuriosidades.tsx"));
const AdminOverlayFrases = lazy(() => import("./pages/AdminOverlayFrases.tsx"));
const BibliotecaEditar = lazy(() => import("./pages/BibliotecaEditar.tsx"));
const AdminLeituraNativa = lazy(() => import("./pages/AdminLeituraNativa.tsx"));
const Assinatura = lazy(() => import("./pages/Assinatura.tsx"));
const PlanosAtivos = lazy(() => import("./pages/PlanosAtivos.tsx"));
const DesktopPromo = lazy(routePrefetch.desktop);
const AdminRadaresLeis = lazy(() => import("./pages/AdminRadaresLeis.tsx"));
const AdminBibliotecaLeis = lazy(() => import("./pages/AdminBibliotecaLeis.tsx"));
const AdminBibliotecaLeisEstaduais = lazy(() => import("./pages/AdminBibliotecaLeisEstaduais.tsx"));
const AdminBibliotecaLeisGeral = lazy(() => import("./pages/AdminBibliotecaLeisGeral.tsx"));
const AdminLegislacaoEditar = lazy(() => import("./pages/AdminLegislacaoEditar.tsx"));
const AdminBuscadorLeis = lazy(() => import("./pages/AdminBuscadorLeis.tsx"));
const NovidadesRadarOverlay = lazy(() => import("./components/NovidadesRadarOverlay"));
const GlobalDesktopHeader = lazy(() => import("./components/layout/GlobalDesktopHeader"));
import GlobalDesktopFooter from "./components/layout/GlobalDesktopFooter";
const DesktopSidebar = lazy(() => import("./components/layout/DesktopSidebar").then((m) => ({ default: m.DesktopSidebar })));
const DesktopFileDropOverlay = lazy(() => import("./components/desktop/DesktopFileDropOverlay"));
const ModoOffline = lazy(() => import("./pages/ModoOffline.tsx"));
const ModoOfflineLeis = lazy(() => import("./pages/ModoOfflineLeis.tsx"));
const ModoOfflineLivros = lazy(() => import("./pages/ModoOfflineLivros.tsx"));
const AdminSecretsDownload = lazy(() => import("./pages/AdminSecretsDownload.tsx"));
const AdminAppleCsr = lazy(() => import("./pages/AdminAppleCsr.tsx"));
const BoletinsJuridicos = lazy(routePrefetch.boletins);
const AdminBoletins = lazy(() => import("./pages/AdminBoletins.tsx"));
const AdminFeedbacks = lazy(() => import("./pages/AdminFeedbacks.tsx"));

const Privacidade = lazy(() => import("./pages/Privacidade.tsx"));
const Termos = lazy(() => import("./pages/Termos.tsx"));
const Seguranca = lazy(() => import("./pages/Seguranca.tsx"));
const ExcluirConta = lazy(() => import("./pages/ExcluirConta.tsx"));
const ExcluirContaPublico = lazy(() => import("./pages/ExcluirContaPublico.tsx"));
const Lembretes = lazy(() => import("./pages/Lembretes.tsx"));
const MeusLembretes = lazy(() => import("./pages/MeusLembretes.tsx"));
const Suporte = lazy(() => import("./pages/Suporte.tsx"));
const SuportePublico = lazy(() => import("./pages/SuportePublico.tsx"));
const PreferenciasLembretes = lazy(() => import("./pages/PreferenciasLembretes.tsx"));
const AssistenteHorus = lazy(() => import("./pages/AssistenteHorus.tsx"));
const ChatJuridico = lazy(() => import("./pages/ChatJuridico.tsx"));

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 5 * 60 * 1000,
      gcTime: 24 * 60 * 60 * 1000, // 24h para persistência
      retry: 2,
      refetchOnWindowFocus: false,
      networkMode: 'offlineFirst',
    },
    mutations: {
      networkMode: 'offlineFirst',
    },
  },
});

const queryPersister = typeof window !== 'undefined'
  ? createAsyncStoragePersister({
      storage: {
        getItem: (key) => idbGet(key).then((v) => (v == null ? null : v as string)).catch(() => null),
        setItem: (key, value) => idbSet(key, value).then(() => undefined).catch(() => undefined),
        removeItem: (key) => idbDel(key).then(() => undefined).catch(() => undefined),
      },
      key: 'rq-cache-v1',
      throttleTime: 1500,
    })
  : undefined;

const preloadImage = new Image();
preloadImage.src = brasaoImg;
preloadImage.decoding = 'async';

function AdminOnlyRoute({ children }: { children: React.ReactNode }) {
  const { user, loading } = useAuth();
  if (loading) return null;
  if (!isAdminEmail(user?.email)) return <Navigate to="/" replace />;
  return <>{children}</>;
}

function ProtectedRoute({ children, requireOnboarding = true }: { children: React.ReactNode; requireOnboarding?: boolean }) {
  const { user, loading } = useAuth();
  const location = useLocation();

  // Leitura síncrona do cache — não bloqueia o paint.
  const cacheKey = user ? `onboarding_completed:${user.id}` : null;
  const isCacheDone = () => {
    if (!cacheKey || typeof window === 'undefined') return false;
    try {
      return localStorage.getItem(cacheKey) === '1';
    } catch {
      return false;
    }
  };

  const isJustSignedUp = () => {
    if (typeof window === 'undefined') return false;
    try {
      return window.sessionStorage.getItem('just_signed_up') === '1';
    } catch {
      return false;
    }
  };

  const [needsOnboarding, setNeedsOnboarding] = useState(() => {
    if (!user) return false;
    if (isCacheDone() && !isJustSignedUp()) return false;
    return true;
  });

  const [initialCheckDone, setInitialCheckDone] = useState(() => {
    if (!user) return true;
    if (isCacheDone() && !isJustSignedUp()) return true;
    if (typeof navigator !== 'undefined' && navigator.onLine === false) return true;
    return false;
  });

  // Ouve evento global quando a triagem for finalizada
  useEffect(() => {
    import('@/lib/userPreferencesSync').then(({ initUserPreferencesSync }) => {
      initUserPreferencesSync();
    }).catch(() => {});
    const handleCompleted = () => {
      setNeedsOnboarding(false);
      setInitialCheckDone(true);
    };
    window.addEventListener('onboarding_completed', handleCompleted);
    window.addEventListener('storage', handleCompleted);
    return () => {
      window.removeEventListener('onboarding_completed', handleCompleted);
      window.removeEventListener('storage', handleCompleted);
    };
  }, []);

  useEffect(() => {
    import('@/lib/userPreferencesSync').then(({ initUserPreferencesSync }) => {
      initUserPreferencesSync();
    }).catch(() => {});
    let cancelled = false;
    if (!user) {
      setInitialCheckDone(true);
      setNeedsOnboarding(false);
      return;
    }

    if (isCacheDone() && !isJustSignedUp()) {
      setInitialCheckDone(true);
      setNeedsOnboarding(false);
      return;
    }

    if (typeof navigator !== 'undefined' && navigator.onLine === false) {
      setInitialCheckDone(true);
      return;
    }

    setInitialCheckDone(false);
    (async () => {
      try {
        let done = false;
        let ok = false;
        for (let i = 0; i < 3; i++) {
          const [{ data: profRaw, error: errProf }, { data: triagemRaw, error: errTriagem }] = await Promise.all([
            supabase
              .from('profiles' as any)
              .select('status_perfil, categoria_perfil, desktop_onboarding_done_at')
              .eq('id', user.id)
              .maybeSingle(),
            supabase
              .from('triagem_respostas' as any)
              .select('id')
              .eq('user_id', user.id)
              .limit(1)
              .maybeSingle(),
          ]);
          if (cancelled) return;
          const prof = profRaw as any;
          const triagem = triagemRaw as any;
          if (errProf && errTriagem) break;
          ok = true;
          const temPerfil = !!(
            prof?.desktop_onboarding_done_at ||
            prof?.status_perfil ||
            prof?.categoria_perfil
          );
          const temTriagem = !!triagem?.id;
          if (temPerfil || temTriagem) {
            done = true;
            break;
          }
          await new Promise((r) => setTimeout(r, 400));
        }
        if (cancelled) return;
        if (ok) {
          setNeedsOnboarding(!done);
          if (done && cacheKey) {
            try { localStorage.setItem(cacheKey, '1'); } catch {}
            try { window.sessionStorage.removeItem('just_signed_up'); } catch {}
          }
        }
      } catch {}
      if (!cancelled) setInitialCheckDone(true);
    })();

    return () => { cancelled = true; };
  }, [user, cacheKey, location.pathname]);

  useEffect(() => {
    import('@/lib/userPreferencesSync').then(({ initUserPreferencesSync }) => {
      initUserPreferencesSync();
    }).catch(() => {});
    if (!loading && user && initialCheckDone) {
      markAppReady();
    }
  }, [loading, user, initialCheckDone]);

  if (loading) {
    return (
      <div className="min-h-dvh flex items-center justify-center bg-background">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!user) {
    const target = location.pathname === '/' ? '/landing' : '/auth';
    return <Navigate to={target} replace state={{ from: location.pathname }} />;
  }

  // Checagem de onboarding roda em background para não bloquear a abertura
  // das telas protegidas/admin com spinner.
  if (!initialCheckDone) {
    return (
      <div className="min-h-dvh flex items-center justify-center bg-background">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  const currentDone = isCacheDone() && !isJustSignedUp();
  if (requireOnboarding && needsOnboarding && !currentDone) {
    return <Navigate to="/onboarding" replace />;
  }

  return <>{children}</>;
}

// Preload critical chunks in idle time
if (typeof window !== 'undefined') {
  const preloadChunks = () => {
    import('./pages/CategoriaLegislacao.tsx');
    import('./pages/Estudar.tsx');
    import('./pages/Ferramentas.tsx');
    import('./pages/Radar360.tsx');
    import('./pages/Blog.tsx');
  };
  if ('requestIdleCallback' in window) {
    (window as any).requestIdleCallback(preloadChunks);
  } else {
    setTimeout(preloadChunks, 1500);
  }
}

function EstudosRouter() {
  const location = useLocation();
  const params = new URLSearchParams(location.search);
  const hasStudyParams = ['mode', 'view', 'room', 'tabela', 'artigo'].some(k => params.has(k));
  return hasStudyParams ? <Estudar /> : <EstudosHub />;
}

function LazyFallback() {
  const isDesktop = useIsDesktop();
  const location = useLocation();
  return <RouteSkeleton pathname={location.pathname} desktop={isDesktop} />;
}

function PresenceWrapper() {
  const { user } = useAuth();
  usePresenceTracker();
  useHorusStatsSync();
  useSessionTracker();
  useDesktopSessionGuard(!!user);
  return <AtivarNotificacoesGate />;
}

function NativeBootstrap() {
  useNativePermissions();
  const { user } = useAuth();
  const userId = user?.id ?? null;
  useEffect(() => {
    import('@/lib/userPreferencesSync').then(({ initUserPreferencesSync }) => {
      initUserPreferencesSync();
    }).catch(() => {});
    // Visitante deslogado nao aquece dados nem baixa telas internas.
    // Aquecimento e para quem ja entrou, e mesmo assim respeita
    // economia de dados e conexao lenta do aparelho.
    if (!userId) {
      if (typeof window !== 'undefined' && window.location.search.includes('_pc=')) {
        import("@/lib/webPush").then((m) => m.trackPushLandingIfAny()).catch(() => {});
      }
      return;
    }
    if (conexaoEconomica()) return;
    // Adia tudo para após o primeiro paint, não compete pela primeira renderização.
    const run = () => {
      import("@/lib/webPush").then((m) => m.trackPushLandingIfAny()).catch(() => {});
      import("@/services/noticiasService").then((m) => m.prefetchNoticias()).catch(() => {});
      import("@/lib/tematicaStore").then((m) => m.hydrateTematicaCache()).catch(() => {});
      import("@/services/syncQueue").then((m) => m.startSyncQueueWorker()).catch(() => {});
      import("@/services/jurisprudenciaWarmup").then((m) => m.warmupJurisprudencia()).catch(() => {});
      import("@/services/bibliotecaWarmup").then((m) => m.scheduleWarmBiblioteca(queryClient)).catch(() => {});
      import("@/services/audioaulasWarmup").then((m) => m.warmAudioaulasCache()).catch(() => {});
      import("@/hooks/useBlogPostsCache").then((m) => m.prefetchBlogPosts()).catch(() => {});
      import("@/lib/backgroundRunner").then(async (m) => {
        try {
          await m.ensureBackgroundPermissions();
          m.runPrefetchNow();
        } catch {}
      });
    };
    if (typeof window !== 'undefined' && 'requestIdleCallback' in window) {
      const id = (window as any).requestIdleCallback(run, { timeout: 3000 });
      return () => { try { (window as any).cancelIdleCallback?.(id); } catch {} };
    }
    const t = setTimeout(run, 1500);
    return () => clearTimeout(t);
  }, [userId]);

  return null;
}

function PushNavListener() {
  const navigate = useNavigate();
  usePushJourneyTracker();
  useEffect(() => {
    import('@/lib/userPreferencesSync').then(({ initUserPreferencesSync }) => {
      initUserPreferencesSync();
    }).catch(() => {});
    const handler = (e: Event) => {
      const detail = (e as CustomEvent).detail as { path?: string } | undefined;
      if (detail?.path) navigate(detail.path);
    };
    window.addEventListener('vacatio:push-navigate', handler as EventListener);
    return () => window.removeEventListener('vacatio:push-navigate', handler as EventListener);
  }, [navigate]);
  return null;
}

function DeepLinkBootstrap() {
  const navigate = useNavigate();
  useEffect(() => {
    import('@/lib/userPreferencesSync').then(({ initUserPreferencesSync }) => {
      initUserPreferencesSync();
    }).catch(() => {});
    import('@/lib/nativeDeepLinks').then((m) => m.initDeepLinkRouter(navigate));
    import('@/lib/nativeSharedIntent').then((m) => m.initSharedIntentListener(navigate));
    return () => {
      import('@/lib/nativeDeepLinks').then((m) => m.disposeDeepLinkRouter());
    };
  }, [navigate]);
  return null;
}

function AppBootSplash() {
  const [show, setShow] = useState(true);
  const handleComplete = useCallback(() => setShow(false), []);

  return (
    <AnimatePresence>
      {show && <CustomSplashScreen onComplete={handleComplete} />}
    </AnimatePresence>
  );
}

function AnimatedRoutes() {
  const location = useLocation();
  const [isDesktop, setIsDesktop] = useState(() => typeof window !== 'undefined' && window.matchMedia('(min-width: 1024px)').matches);
  const previousLocationRef = useRef(location.pathname !== '/perfil' ? location : null);
  const { user, loading } = useAuth();

  useEffect(() => {
    const mql = window.matchMedia('(min-width: 1024px)');
    const onChange = () => setIsDesktop(mql.matches);
    onChange();
    mql.addEventListener('change', onChange);
    return () => mql.removeEventListener('change', onChange);
  }, []);

  useEffect(() => {
    if (location.pathname !== '/perfil') previousLocationRef.current = location;
  }, [location]);

  const perfilDesktop = isDesktop && location.pathname === '/perfil';
  const backgroundLocation = perfilDesktop
    ? (previousLocationRef.current ?? { ...location, pathname: '/', search: '', hash: '' })
    : location;
  const { data: profile } = useProfileSummary();

  // Se não houver usuário após o término da verificação de auth, app está pronto para rotas públicas (Landing/Auth)
  useEffect(() => {
    import('@/lib/userPreferencesSync').then(({ initUserPreferencesSync }) => {
      initUserPreferencesSync();
    }).catch(() => {});
    if (!loading && !user) {
      markAppReady();
    }
  }, [loading, user]);

  // Screen tracking unificado (page_view + screen_view + scroll + screen_exit).
  useScreenTracking();

  // GA4: pageview em cada route change (mantido para compatibilidade).
  useEffect(() => {
    import('@/lib/userPreferencesSync').then(({ initUserPreferencesSync }) => {
      initUserPreferencesSync();
    }).catch(() => {});
    trackPageview(location.pathname + location.search);
    markRouteChange(location.pathname + location.search);
    prefetchNearby(location.pathname, !!user);
  }, [location.pathname, location.search, user]);

  // Sempre voltar ao topo ao navegar (voltar, avançar, clique).
  useEffect(() => {
    import('@/lib/userPreferencesSync').then(({ initUserPreferencesSync }) => {
      initUserPreferencesSync();
    }).catch(() => {});
    if (!perfilDesktop) resetGlobalScroll();
  }, [location.pathname, location.search, perfilDesktop]);

  // GA4/Meta: vincular user_id e propriedades quando autentica / desloga.
  useEffect(() => {
    import('@/lib/userPreferencesSync').then(({ initUserPreferencesSync }) => {
      initUserPreferencesSync();
    }).catch(() => {});
    setAnalyticsUserWithProfile(user?.id ?? null, {
      email: user?.email,
      is_premium: profile?.isPremium ?? false,
    });
  }, [user?.id, profile?.isPremium]);

  // Sem usuário logado, a Home persistente não monta.
  // Renderiza a landing imediatamente na raiz para nunca deixar tela preta,
  // mesmo enquanto a autenticação ainda está resolvendo.
  const HomeGate = () => {
    if (!user) return <Landing />;
    return null;
  };



  const { focusMode } = useLeituraStore();
  const { isOpen: isPaneOpen } = useDesktopPaneStore();
  // Chat Jurídico desktop no padrão ChatGPT: a lateral padrão do app some
  // e quem ocupa a esquerda é a lateral do próprio chat.
  const isChatJuridico = backgroundLocation.pathname === '/chat-juridico';
  // Dentro de uma lei no desktop, o menu padrao some e quem ocupa a
  // esquerda sao os capitulos da lei, igual ao padrao do Chat Juridico.
  // A CF/88 vigente e a unica lei com rota canonica de um segmento so,
  // /legislacao/constituicao. Sem esse caso, o menu padrao ficava sobre
  // os capitulos somente nela.
  const isLeiDetalhe = backgroundLocation.pathname === '/legislacao/constituicao'
    || /^\/legislacao\/[^/]+\/[^/]+/.test(backgroundLocation.pathname);
  // Dentro de uma área da biblioteca no desktop, o menu normal some e quem
  // ocupa a esquerda é a lateral das áreas, igual aos capítulos na lei.
  const isBibliotecaArea = /^\/bibliotecas\/[^/]+\/[^/]+/.test(backgroundLocation.pathname);
  const hideAppChrome = focusMode || isChatJuridico || isLeiDetalhe || isBibliotecaArea;

  return (
    // Sem transicao de padding: ao entrar numa lei, o recuo da lateral
    // animava por 300ms e relayoutava a pagina inteira da direita para
    // a esquerda, painel, capitulos e artigos repintando a cada quadro.
    <div className={`overflow-x-clip min-h-dvh flex flex-col ${hideAppChrome ? '' : 'lg:pl-[var(--desktop-sidebar-w,0px)]'} ${isPaneOpen && !isChatJuridico && !isLeiDetalhe && !isBibliotecaArea ? 'lg:pr-[320px]' : ''}`}>
      <NativeBootstrap />
      <PushNavListener />
      <InstantRouteFeedback />
      <DeepLinkBootstrap />
      {user && <PresenceWrapper />}
      <Suspense fallback={null}>
        {user && <NovidadesRadarOverlay />}
        {!hideAppChrome && <DesktopSidebar />}
        {!hideAppChrome && <GlobalDesktopHeader />}
        <DesktopFileDropOverlay />
        {!isChatJuridico && !isLeiDetalhe && !isBibliotecaArea && <DesktopSupportingPane />}
      </Suspense>
      <main id="main-content" tabIndex={-1} className="flex-1 flex flex-col outline-none">
      <Suspense fallback={null}>
        <PersistentHome />
      </Suspense>
      <Suspense fallback={<LazyFallback />}>
        <Routes location={backgroundLocation}>
          <Route path="/auth" element={<Auth />} />
          <Route path="/landing" element={<Landing />} />
          <Route path="/ir/*" element={<SmartLink />} />
          <Route path="/privacidade" element={<Privacidade />} />
          <Route path="/termos" element={<Termos />} />
          <Route path="/excluir-conta" element={<ExcluirContaPublico />} />
          <Route path="/suporte-publico" element={<SuportePublico />} />

          <Route path="/reset-password" element={<ResetPassword />} />
          <Route path="/desktop-link/:token" element={<DesktopLinkConfirm />} />
          <Route path="/onboarding" element={<ProtectedRoute requireOnboarding={false}><Onboarding /></ProtectedRoute>} />
          <Route path="/" element={<ProtectedRoute><HomeGate /></ProtectedRoute>} />

          <Route path="/legislacao/codigos" element={<ProtectedRoute><PageTransition><PaginaLegislacaoHub tipo="codigo" /></PageTransition></ProtectedRoute>} />
          <Route path="/legislacao/estatutos" element={<ProtectedRoute><PageTransition><PaginaLegislacaoHub tipo="estatuto" /></PageTransition></ProtectedRoute>} />
          <Route path="/legislacao/:tipo" element={<ProtectedRoute><PageTransition><CategoriaLegislacao /></PageTransition></ProtectedRoute>} />
          <Route path="/legislacao/:tipo/:leiSlug" element={<ProtectedRoute><PageTransition><CategoriaLegislacao /></PageTransition></ProtectedRoute>} />
          <Route path="/legislacao/:tipo/:leiSlug/:artigoNumero" element={<ProtectedRoute><PageTransition><CategoriaLegislacao /></PageTransition></ProtectedRoute>} />
          <Route path="/feed" element={<ProtectedRoute><PageTransition><Feed /></PageTransition></ProtectedRoute>} />
          <Route path="/feed/post/:id" element={<ProtectedRoute><PageTransition><FeedPost /></PageTransition></ProtectedRoute>} />
          <Route path="/feed/posts" element={<ProtectedRoute><PageTransition><FeedPosts /></PageTransition></ProtectedRoute>} />
          <Route path="/noticias" element={<ProtectedRoute><PageTransition><Noticias /></PageTransition></ProtectedRoute>} />
          <Route path="/novidades" element={<ProtectedRoute><PageTransition><Novidades /></PageTransition></ProtectedRoute>} />
          <Route path="/anotacoes" element={<ProtectedRoute><PageTransition><Anotacoes /></PageTransition></ProtectedRoute>} />
          <Route path="/configuracoes" element={<ProtectedRoute><PageTransition><Configuracoes /></PageTransition></ProtectedRoute>} />
          <Route path="/ajustes/seguranca" element={<ProtectedRoute><PageTransition><Seguranca /></PageTransition></ProtectedRoute>} />
          <Route path="/ajustes/lembretes" element={<ProtectedRoute><PageTransition><Lembretes /></PageTransition></ProtectedRoute>} />
          <Route path="/meus-lembretes" element={<ProtectedRoute><PageTransition><MeusLembretes /></PageTransition></ProtectedRoute>} />
          <Route path="/lembretes/preferencias" element={<ProtectedRoute><PageTransition><PreferenciasLembretes /></PageTransition></ProtectedRoute>} />
          <Route path="/ajustes/excluir-conta" element={<ProtectedRoute><PageTransition><ExcluirConta /></PageTransition></ProtectedRoute>} />
          <Route path="/radar/deputados" element={<ProtectedRoute><PageTransition><RadarDeputados /></PageTransition></ProtectedRoute>} />
          <Route path="/radar/votacoes" element={<ProtectedRoute><PageTransition><RadarVotacoes /></PageTransition></ProtectedRoute>} />
          <Route path="/radar/rankings" element={<ProtectedRoute><PageTransition><RadarRankings /></PageTransition></ProtectedRoute>} />
          <Route path="/radar/proposicoes" element={<ProtectedRoute><PageTransition><RadarProposicoes /></PageTransition></ProtectedRoute>} />
          <Route path="/radar/deputado/:id" element={<ProtectedRoute><PageTransition><RadarDeputadoDetalhe /></PageTransition></ProtectedRoute>} />
          <Route path="/radar/pl/:id" element={<ProtectedRoute><PageTransition><RadarPLDetalhe /></PageTransition></ProtectedRoute>} />
          <Route path="/legislacao-estadual" element={<ProtectedRoute><PageTransition><LegislacaoEstadual /></PageTransition></ProtectedRoute>} />
          <Route path="/legislacao-estadual/:uf" element={<ProtectedRoute><PageTransition><EstadoDetalhe /></PageTransition></ProtectedRoute>} />
          <Route path="/legislacao-estadual/:uf/lei/:slug" element={<ProtectedRoute><PageTransition><LeiEstadualView /></PageTransition></ProtectedRoute>} />
          <Route path="/explicacao-lei" element={<ProtectedRoute><PageTransition><ExplicacaoLei /></PageTransition></ProtectedRoute>} />
          <Route path="/narracao" element={<ProtectedRoute><PageTransition><NarracaoLei /></PageTransition></ProtectedRoute>} />
          <Route path="/grafo-artigos" element={<ProtectedRoute><PageTransition><GrafoArtigos /></PageTransition></ProtectedRoute>} />
          <Route path="/ferramentas" element={<ProtectedRoute><PageTransition><Ferramentas /></PageTransition></ProtectedRoute>} />
          <Route path="/ferramentas/dicionario" element={<ProtectedRoute><PageTransition><DicionarioJuridicoPage /></PageTransition></ProtectedRoute>} />
          <Route path="/me-explique" element={<ProtectedRoute><PageTransition><MeExplique /></PageTransition></ProtectedRoute>} />
          <Route path="/tematica-juridica" element={<ProtectedRoute><PageTransition><TematicaJuridica /></PageTransition></ProtectedRoute>} />
          <Route path="/radar" element={<ProtectedRoute><PageTransition><RadarLegislativo /></PageTransition></ProtectedRoute>} />
          <Route path="/radar-legislativo" element={<ProtectedRoute><PageTransition><RadarLegislativo /></PageTransition></ProtectedRoute>} />
          <Route path="/radar-360" element={<ProtectedRoute><PageTransition><Radar360 /></PageTransition></ProtectedRoute>} />
          <Route path="/normas/:slug" element={<ProtectedRoute><PageTransition><OutrasNormasLista /></PageTransition></ProtectedRoute>} />
          <Route path="/radares" element={<ProtectedRoute><PageTransition><Radares /></PageTransition></ProtectedRoute>} />
          <Route path="/praticar" element={<ProtectedRoute><PageTransition><Praticar /></PageTransition></ProtectedRoute>} />
          <Route path="/praticar/area/:areaSlug" element={<ProtectedRoute><PageTransition><PraticarArea /></PageTransition></ProtectedRoute>} />
          <Route path="/praticar/:leiSlug" element={<ProtectedRoute><PageTransition><PraticarLei /></PageTransition></ProtectedRoute>} />
          <Route path="/praticar/:leiSlug/sessao" element={<ProtectedRoute><PageTransition><PraticarSessao /></PageTransition></ProtectedRoute>} />
          <Route path="/compartilhado" element={<ProtectedRoute><PageTransition><Compartilhado /></PageTransition></ProtectedRoute>} />
          <Route path="/estudos" element={<ProtectedRoute><PageTransition><EstudosRouter /></PageTransition></ProtectedRoute>} />
          <Route path="/aprender" element={<ProtectedRoute><PageTransition><Aprender /></PageTransition></ProtectedRoute>} />
          <Route path="/aprender/categoria/:categoriaId" element={<ProtectedRoute><PageTransition><CategoriaAprender /></PageTransition></ProtectedRoute>} />
          <Route path="/aprender/area/:slug" element={<ProtectedRoute><PageTransition><AprenderArea /></PageTransition></ProtectedRoute>} />
          <Route path="/aprender/teoria" element={<ProtectedRoute><PageTransition><AprenderTeoria /></PageTransition></ProtectedRoute>} />
          <Route path="/aprender/trilhas" element={<ProtectedRoute><PageTransition><AprenderTrilhas /></PageTransition></ProtectedRoute>} />
          <Route path="/aprender/questoes" element={<ProtectedRoute><PageTransition><AprenderQuestoes /></PageTransition></ProtectedRoute>} />
          <Route path="/aprender/flashcards" element={<ProtectedRoute><PageTransition><AprenderFlashcards /></PageTransition></ProtectedRoute>} />
          <Route path="/aprender/desempenho" element={<ProtectedRoute><PageTransition><AprenderDesempenho /></PageTransition></ProtectedRoute>} />
          <Route path="/aprender/aula/:aulaId" element={<ProtectedRoute><AprenderAula /></ProtectedRoute>} />
          <Route path="/jurisprudencia/:slugLei/:numeroArtigo" element={<ProtectedRoute><PageTransition><JurisprudenciaArtigo /></PageTransition></ProtectedRoute>} />
          <Route path="/jurisprudencia/prontas/:tribunal" element={<ProtectedRoute><PageTransition><PesquisasProntasLista /></PageTransition></ProtectedRoute>} />
          <Route path="/jurisprudencia/prontas/:tribunal/:slug" element={<ProtectedRoute><PageTransition><PesquisasProntasTema /></PageTransition></ProtectedRoute>} />
          <Route path="/admin/pesquisas-prontas" element={<ProtectedRoute><PageTransition><AdminPesquisasProntas /></PageTransition></ProtectedRoute>} />
          <Route path="/jurisprudencia/sumulas-vinculantes" element={<ProtectedRoute><PageTransition><SumulasVinculantes /></PageTransition></ProtectedRoute>} />
          <Route path="/jurisprudencia/sumulas-stf" element={<ProtectedRoute><PageTransition><SumulasSTF /></PageTransition></ProtectedRoute>} />
          <Route path="/jurisprudencia/sumulas-stj" element={<ProtectedRoute><PageTransition><SumulasSTJ /></PageTransition></ProtectedRoute>} />
         <Route path="/jurisprudencia/informativos-stj" element={<ProtectedRoute><PageTransition><InformativosSTJ /></PageTransition></ProtectedRoute>} />
         <Route path="/jurisprudencia/informativos-stf" element={<ProtectedRoute><PageTransition><InformativosSTF /></PageTransition></ProtectedRoute>} />
        <Route path="/jurisprudencia/teses-stj" element={<ProtectedRoute><PageTransition><TesesSTJ /></PageTransition></ProtectedRoute>} />
        <Route path="/jurisprudencia/teses-stf" element={<ProtectedRoute><PageTransition><TesesSTF /></PageTransition></ProtectedRoute>} />
          <Route path="/jurisprudencia" element={<ProtectedRoute><PageTransition><Jurisprudencia /></PageTransition></ProtectedRoute>} />
          <Route path="/aprender/:slug" element={<ProtectedRoute><PageTransition><ArtigoEducacional /></PageTransition></ProtectedRoute>} />
          <Route path="/resumos" element={<Navigate to="/resumos-juridicos" replace />} />
          {/* Rotas quebradas do inventario Admin Rotas: clique antigo cai na tela certa. */}
          <Route path="/admin" element={<Navigate to="/admin-funcoes" replace />} />
          <Route path="/admin-secrets-download" element={<Navigate to="/admin-secrets" replace />} />
          <Route path="/anotacoes-audio" element={<Navigate to="/anotacoes" replace />} />
          <Route path="/anotacoes/audio" element={<Navigate to="/anotacoes" replace />} />
          <Route path="/favoritos" element={<Navigate to="/pessoal/favoritos" replace />} />
          <Route path="/politica-privacidade" element={<Navigate to="/privacidade" replace />} />
          <Route path="/preferencias-lembretes" element={<Navigate to="/lembretes/preferencias" replace />} />
          <Route path="/premium" element={<Navigate to="/assinatura" replace />} />
          <Route path="/resumos-juridicos" element={<ProtectedRoute><PageTransition><ResumosJuridicosAreas /></PageTransition></ProtectedRoute>} />
          <Route path="/resumos-juridicos/:area" element={<ProtectedRoute><PageTransition><ResumosJuridicosTemas /></PageTransition></ProtectedRoute>} />
          <Route path="/resumos-juridicos/:area/:tema" element={<ProtectedRoute><PageTransition><ResumosJuridicosSubtemas /></PageTransition></ProtectedRoute>} />
          <Route path="/admin-monitor" element={<ProtectedRoute><PageTransition><AdminMonitor /></PageTransition></ProtectedRoute>} />
          <Route path="/perfil" element={<ProtectedRoute><PageTransition><Perfil /></PageTransition></ProtectedRoute>} />
          <Route path="/sobre" element={<ProtectedRoute><PageTransition><SobreApp /></PageTransition></ProtectedRoute>} />
          <Route path="/gerador-post" element={<ProtectedRoute><PageTransition><GeradorPost /></PageTransition></ProtectedRoute>} />
          <Route path="/blog" element={<ProtectedRoute><PageTransition><Blog /></PageTransition></ProtectedRoute>} />
          <Route path="/pilulas" element={<ProtectedRoute><PageTransition><Pilulas /></PageTransition></ProtectedRoute>} />
          <Route path="/aulas" element={<ProtectedRoute><AdminOnlyRoute><PageTransition><Aulas /></PageTransition></AdminOnlyRoute></ProtectedRoute>} />
          <Route path="/newsletter" element={<ProtectedRoute><PageTransition><Newsletter /></PageTransition></ProtectedRoute>} />
          <Route path="/biblioteca" element={<ProtectedRoute><PageTransition><Bibliotecas /></PageTransition></ProtectedRoute>} />
          <Route path="/biblioteca/:colecaoId" element={<ProtectedRoute><PageTransition><BibliotecaCategoria /></PageTransition></ProtectedRoute>} />
          <Route path="/biblioteca/:colecaoId/:areaSlug" element={<ProtectedRoute><PageTransition><BibliotecaCategoria /></PageTransition></ProtectedRoute>} />
          <Route path="/bibliotecas" element={<ProtectedRoute><PageTransition><Bibliotecas /></PageTransition></ProtectedRoute>} />
          <Route path="/bibliotecas/:colecaoId" element={<ProtectedRoute><PageTransition><BibliotecaCategoria /></PageTransition></ProtectedRoute>} />
          <Route path="/bibliotecas/:colecaoId/:areaSlug" element={<ProtectedRoute><PageTransition><BibliotecaCategoria /></PageTransition></ProtectedRoute>} />
          <Route path="/biblioteca-offline" element={<ProtectedRoute><PageTransition><BibliotecaOffline /></PageTransition></ProtectedRoute>} />

          
          <Route path="/compressao-imagens" element={<ProtectedRoute><PageTransition><CompressaoImagens /></PageTransition></ProtectedRoute>} />
          <Route path="/admin-funcoes" element={<ProtectedRoute><PageTransition><AdminFuncoes /></PageTransition></ProtectedRoute>} />
          <Route path="/admin-rotas" element={<ProtectedRoute><PageTransition><AdminRotas /></PageTransition></ProtectedRoute>} />
          <Route path="/admin-funcoes-assinantes" element={<ProtectedRoute><PageTransition><AdminFuncoesAssinantes /></PageTransition></ProtectedRoute>} />
          <Route path="/admin-lembretes" element={<ProtectedRoute><PageTransition><AdminLembretes /></PageTransition></ProtectedRoute>} />
          <Route path="/admin-lembretes/biblioteca" element={<ProtectedRoute><PageTransition><AdminLembretesBiblioteca /></PageTransition></ProtectedRoute>} />
          <Route path="/admin-narracao" element={<ProtectedRoute><PageTransition><AdminNarracaoConteudo /></PageTransition></ProtectedRoute>} />
          <Route path="/admin-narracao/biblioteca" element={<ProtectedRoute><PageTransition><AdminNarracaoBiblioteca /></PageTransition></ProtectedRoute>} />
          <Route path="/admin-narracao/blog" element={<ProtectedRoute><PageTransition><AdminNarracaoBlog /></PageTransition></ProtectedRoute>} />
          <Route path="/admin-narracao/apresentacao" element={<ProtectedRoute><PageTransition><AdminNarracaoApresentacao /></PageTransition></ProtectedRoute>} />
          <Route path="/apresentacao/:id" element={<ProtectedRoute><PageTransition><ApresentacaoPlayer /></PageTransition></ProtectedRoute>} />
          <Route path="/admin-assinantes" element={<ProtectedRoute><PageTransition><AdminAssinantes /></PageTransition></ProtectedRoute>} />
          <Route path="/teste-push" element={<ProtectedRoute><PageTransition><TestePush /></PageTransition></ProtectedRoute>} />
          <Route path="/admin-monitor-usuarios" element={<ProtectedRoute><PageTransition><AdminMonitorUsuarios /></PageTransition></ProtectedRoute>} />
          <Route path="/admin-monitoramento" element={<ProtectedRoute><PageTransition><AdminMonitoramento /></PageTransition></ProtectedRoute>} />
          <Route path="/admin-monitor-apis" element={<ProtectedRoute><PageTransition><AdminMonitorApis /></PageTransition></ProtectedRoute>} />
          <Route path="/admin-omniroute" element={<ProtectedRoute><PageTransition><AdminOmniRoute /></PageTransition></ProtectedRoute>} />
          <Route path="/admin-fontes-legislacao" element={<ProtectedRoute><PageTransition><AdminFontesLegislacao /></PageTransition></ProtectedRoute>} />
          <Route path="/admin/fontes-legislacao" element={<Navigate to="/admin-fontes-legislacao" replace />} />
          <Route path="/admin/omniroute" element={<Navigate to="/admin-omniroute" replace />} />
          <Route path="/omniroute" element={<Navigate to="/admin-omniroute" replace />} />
          <Route path="/omni-route" element={<Navigate to="/admin-omniroute" replace />} />
          <Route path="/assinatura" element={<ProtectedRoute><PageTransition><Assinatura /></PageTransition></ProtectedRoute>} />
          <Route path="/planos/ativos" element={<ProtectedRoute><PageTransition><PlanosAtivos /></PageTransition></ProtectedRoute>} />
          <Route path="/planos" element={<Navigate to="/assinatura" replace />} />
          <Route path="/suporte" element={<ProtectedRoute><PageTransition><Suporte /></PageTransition></ProtectedRoute>} />
          <Route path="/admin-aprender" element={<ProtectedRoute><PageTransition><AdminAprender /></PageTransition></ProtectedRoute>} />
          <Route path="/admin-aprender-aulas" element={<ProtectedRoute><PageTransition><AdminAprenderAulas /></PageTransition></ProtectedRoute>} />
          <Route path="/admin-aprender-livros" element={<Navigate to="/admin-aprender" replace />} />
          <Route path="/admin-aprender-leis" element={<ProtectedRoute><PageTransition><AdminAprenderLeis /></PageTransition></ProtectedRoute>} />
          <Route path="/admin-aprender-leis/laboratorio" element={<ProtectedRoute><PageTransition><AdminAprenderLeisLaboratorio /></PageTransition></ProtectedRoute>} />
          <Route path="/admin-aprender-leis/criar" element={<ProtectedRoute><PageTransition><AdminAprenderLeisCriar /></PageTransition></ProtectedRoute>} />
          <Route path="/admin-robo-resumos" element={<ProtectedRoute><PageTransition><AdminRoboResumos /></PageTransition></ProtectedRoute>} />
          <Route path="/admin-popular-conteudo" element={<ProtectedRoute><PageTransition><AdminPopularConteudo /></PageTransition></ProtectedRoute>} />
          <Route path="/admin-aprender/:area" element={<ProtectedRoute><PageTransition><AdminAprenderArea /></PageTransition></ProtectedRoute>} />
          <Route path="/admin-jurisprudencia" element={<ProtectedRoute><PageTransition><AdminJurisprudencia /></PageTransition></ProtectedRoute>} />
          <Route path="/admin-push" element={<ProtectedRoute><PageTransition><AdminPush /></PageTransition></ProtectedRoute>} />
          <Route path="/admin-cadastros" element={<ProtectedRoute><PageTransition><AdminCadastros /></PageTransition></ProtectedRoute>} />

          <Route path="/admin-push/:section" element={<ProtectedRoute><PageTransition><AdminPushSection /></PageTransition></ProtectedRoute>} />
          <Route path="/admin-horus" element={<ProtectedRoute><PageTransition><AdminHorus /></PageTransition></ProtectedRoute>} />
          <Route path="/admin-triagem" element={<ProtectedRoute><PageTransition><AdminTriagem /></PageTransition></ProtectedRoute>} />
          <Route path="/admin-triagem-entrada" element={<ProtectedRoute><PageTransition><AdminTriagemEntrada /></PageTransition></ProtectedRoute>} />
          <Route path="/admin-triagem-hub" element={<ProtectedRoute><PageTransition><AdminTriagemHub /></PageTransition></ProtectedRoute>} />
          <Route path="/admin-laboratorio" element={<ProtectedRoute><PageTransition><AdminLaboratorioTriagem /></PageTransition></ProtectedRoute>} />
          <Route path="/admin-laboratorio/triagem-cadastro" element={<ProtectedRoute><PageTransition><AdminLaboratorioTriagem /></PageTransition></ProtectedRoute>} />
          <Route path="/admin-boletins" element={<ProtectedRoute><PageTransition><AdminBoletins /></PageTransition></ProtectedRoute>} />
          <Route path="/admin-audio-aulas" element={<ProtectedRoute><PageTransition><AdminAudioAulas /></PageTransition></ProtectedRoute>} />
          <Route path="/audio-aulas" element={<ProtectedRoute><PageTransition><AudioAulas /></PageTransition></ProtectedRoute>} />
          <Route path="/audio-aulas/:area" element={<ProtectedRoute><PageTransition><AudioAulas /></PageTransition></ProtectedRoute>} />
          <Route path="/audioaulas" element={<ProtectedRoute><PageTransition><AudioAulas /></PageTransition></ProtectedRoute>} />
          <Route path="/audioaulas/:area" element={<ProtectedRoute><PageTransition><AudioAulas /></PageTransition></ProtectedRoute>} />
          <Route path="/audio-leis" element={<ProtectedRoute><PageTransition><AudioLeisPage /></PageTransition></ProtectedRoute>} />
          <Route path="/audioleis" element={<ProtectedRoute><PageTransition><AudioLeisPage /></PageTransition></ProtectedRoute>} />
          <Route path="/admin-narracao-artigos" element={<ProtectedRoute><PageTransition><AdminNarracaoArtigos /></PageTransition></ProtectedRoute>} />
          <Route path="/admin-feedbacks" element={<ProtectedRoute><PageTransition><AdminFeedbacks /></PageTransition></ProtectedRoute>} />

          <Route path="/boletins" element={<ProtectedRoute><PageTransition><BoletinsJuridicos /></PageTransition></ProtectedRoute>} />
          <Route path="/boletins/:id" element={<ProtectedRoute><PageTransition><BoletinsJuridicos /></PageTransition></ProtectedRoute>} />
          <Route path="/boletins-noticias" element={<ProtectedRoute><PageTransition><BoletinsJuridicos tipo="noticias" /></PageTransition></ProtectedRoute>} />
          <Route path="/boletins-noticias/:id" element={<ProtectedRoute><PageTransition><BoletinsJuridicos tipo="noticias" /></PageTransition></ProtectedRoute>} />
          <Route path="/ajustes/horus" element={<ProtectedRoute><PageTransition><HorusWhatsApp /></PageTransition></ProtectedRoute>} />
          <Route path="/admin-blog-edicao" element={<ProtectedRoute><PageTransition><AdminBlogEdicao /></PageTransition></ProtectedRoute>} />
          <Route path="/admin-design-imagens" element={<ProtectedRoute><PageTransition><AdminDesignImagens /></PageTransition></ProtectedRoute>} />
          <Route path="/admin-hero-home" element={<ProtectedRoute><PageTransition><AdminHeroHome /></PageTransition></ProtectedRoute>} />
          <Route path="/admin-home-curiosidades" element={<ProtectedRoute><PageTransition><AdminHomeCuriosidades /></PageTransition></ProtectedRoute>} />
          <Route path="/admin-overlay-frases" element={<ProtectedRoute><PageTransition><AdminOverlayFrases /></PageTransition></ProtectedRoute>} />
          <Route path="/admin-biblioteca-editar" element={<ProtectedRoute><PageTransition><BibliotecaEditar /></PageTransition></ProtectedRoute>} />
          <Route path="/admin-leitura-nativa" element={<ProtectedRoute><PageTransition><AdminLeituraNativa /></PageTransition></ProtectedRoute>} />
          <Route path="/admin-radares-leis" element={<ProtectedRoute><PageTransition><AdminRadaresLeis /></PageTransition></ProtectedRoute>} />
          <Route path="/admin-biblioteca-leis" element={<ProtectedRoute><PageTransition><AdminBibliotecaLeis /></PageTransition></ProtectedRoute>} />
          <Route path="/admin-biblioteca-leis/estadual" element={<ProtectedRoute><PageTransition><AdminBibliotecaLeisEstaduais /></PageTransition></ProtectedRoute>} />
          <Route path="/admin-biblioteca-leis/estadual/:uf" element={<ProtectedRoute><PageTransition><AdminBibliotecaLeisEstaduais /></PageTransition></ProtectedRoute>} />
          <Route path="/admin-biblioteca-leis/geral" element={<ProtectedRoute><PageTransition><AdminBibliotecaLeisGeral /></PageTransition></ProtectedRoute>} />
          <Route path="/admin-legislacao-editar" element={<ProtectedRoute><PageTransition><AdminLegislacaoEditar /></PageTransition></ProtectedRoute>} />
          <Route path="/admin-buscador-leis" element={<ProtectedRoute><PageTransition><AdminBuscadorLeis /></PageTransition></ProtectedRoute>} />


          <Route path="/desktop" element={<PageTransition><DesktopPromo /></PageTransition>} />
          <Route path="/modo-offline" element={<ProtectedRoute><PageTransition><ModoOffline /></PageTransition></ProtectedRoute>} />
          <Route path="/modo-offline/leis" element={<ProtectedRoute><PageTransition><ModoOfflineLeis /></PageTransition></ProtectedRoute>} />
          <Route path="/modo-offline/livros" element={<ProtectedRoute><PageTransition><ModoOfflineLivros /></PageTransition></ProtectedRoute>} />
          <Route path="/admin-secrets" element={<ProtectedRoute><PageTransition><AdminSecretsDownload /></PageTransition></ProtectedRoute>} />
          <Route path="/admin-apple-csr" element={<ProtectedRoute><PageTransition><AdminAppleCsr /></PageTransition></ProtectedRoute>} />
          <Route path="/assistente" element={<Navigate to="/chat-juridico" replace />} />
          <Route path="/chat-juridico" element={<ProtectedRoute><PageTransition><ChatJuridico /></PageTransition></ProtectedRoute>} />
          <Route path="/assistente-horus" element={<ProtectedRoute><PageTransition><AssistenteHorus /></PageTransition></ProtectedRoute>} />

          <Route path="/pessoal/avisos" element={<ProtectedRoute><PageTransition><PessoalAvisos /></PageTransition></ProtectedRoute>} />
          <Route path="/pessoal/grifos" element={<ProtectedRoute><PageTransition><PessoalGrifos /></PageTransition></ProtectedRoute>} />
          <Route path="/pessoal/artigos" element={<ProtectedRoute><PageTransition><PessoalArtigos /></PageTransition></ProtectedRoute>} />
          <Route path="/pessoal/favoritos" element={<ProtectedRoute><PageTransition><PessoalFavoritos /></PageTransition></ProtectedRoute>} />
          <Route path="/pessoal/leis" element={<ProtectedRoute><PageTransition><PessoalLeis /></PageTransition></ProtectedRoute>} />
          <Route path="/pessoal/anotacoes" element={<ProtectedRoute><PageTransition><PessoalAnotacoes /></PageTransition></ProtectedRoute>} />
          <Route path="/pessoal/livros" element={<ProtectedRoute><PageTransition><PessoalLivros /></PageTransition></ProtectedRoute>} />
          <Route path="/pessoal/filmes" element={<ProtectedRoute><PageTransition><PessoalFilmes /></PageTransition></ProtectedRoute>} />
          <Route path="/pessoal/jurisprudencias" element={<ProtectedRoute><PageTransition><PessoalJurisprudencias /></PageTransition></ProtectedRoute>} />
          <Route path="/pessoal/tematicas" element={<ProtectedRoute><PageTransition><PessoalTematicas /></PageTransition></ProtectedRoute>} />
          <Route path="*" element={<NotFound />} />


        </Routes>
      </Suspense>
      {perfilDesktop && (
        <Suspense fallback={null}>
          <ProtectedRoute><Perfil /></ProtectedRoute>
        </Suspense>
      )}
      </main>
      <GlobalDesktopFooter />
    </div>
  );
}

// Metricas da Vercel so existem servidas pela propria Vercel. Fora dela,
// preview local, GitHub Pages e aplicativo instalado, o script em
// /_vercel/insights/script.js responde 404 em toda tela.
const mostrarMetricasVercel =
  typeof window !== "undefined" &&
  (window.location.hostname === "vacatio.com.br" ||
    window.location.hostname.endsWith(".vacatio.com.br") ||
    window.location.hostname.endsWith(".vercel.app"));

const App = () => (
  <ErrorBoundary>
    <PersistQueryClientProvider
      client={queryClient}
      persistOptions={{
        persister: queryPersister as any,
        maxAge: 24 * 60 * 60 * 1000,
        dehydrateOptions: {
          shouldDehydrateQuery: (q) => {
            const k = q.queryKey?.[0];
            // Persistir só dados baratos e úteis pra abertura instantânea
            if (q.state.status !== 'success') return false;
            return (
              k === 'biblioteca-colecao' ||
              k === 'biblioteca-counts' ||
              k === 'blog-posts' ||
              k === 'noticias' ||
              k === 'dicionario_juridico' ||
              k === 'dicionario_termo_stats' ||
              k === 'pessoal'
            );
          },
        },
      }}
    >
      <MotionConfig reducedMotion="user" transition={{ type: 'tween', duration: 0.28, ease: [0.32, 0.72, 0, 1] }}>
      <Router basename={routerBasename} future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
        <ScrollToTop />
        <Suspense fallback={null}><ListasFlutuantesGlobais /></Suspense>
        <AuthProvider>
          <ThemeProvider>
            <AppBootSplash />
            <TooltipProvider>
              <SkipToContent />
              <Sonner />

              {mostrarMetricasVercel && (
                <>
                  <Analytics />
                  <SpeedInsights />
                </>
              )}
              <OfflineStatusBadge />
              <OfflineWatcher />
              <Suspense fallback={null}>
                <ReminderInAppBanner />
                <HorusTakeoverNoticeDialog />
              </Suspense>
              <AudioaulasPlayerProvider>
                <RecordingProvider>
                  <AnimatedRoutes />
                  <Suspense fallback={null}>
                    <NarracaoMiniPlayer />
                    <GlobalAudioaulasMiniPlayer />
                  </Suspense>
                  <Suspense fallback={null}><GravacaoFlutuante /></Suspense>
                </RecordingProvider>
              </AudioaulasPlayerProvider>



            </TooltipProvider>
          </ThemeProvider>
        </AuthProvider>
      </Router>
      </MotionConfig>
    </PersistQueryClientProvider>
  </ErrorBoundary>
);

export default App;
