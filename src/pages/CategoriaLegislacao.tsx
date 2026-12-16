import { useMemo, useState, useEffect, useCallback, useRef, useLayoutEffect, startTransition } from 'react';
import RouteSkeleton from '@/components/ui/RouteSkeleton';
import { createPortal } from 'react-dom';
import HeroAnimatedWave from '@/components/vademecum/HeroAnimatedWave';
import HomeAmbientGlow from '@/components/vademecum/home/HomeAmbientGlow';
import LawToolsGrid from '@/components/vademecum/LawToolsGrid';
import { useParams, useNavigate, useLocation } from 'react-router-dom';
import { useWindowVirtualizer } from '@tanstack/react-virtual';
import { Search, BookOpen, ChevronRight, ChevronDown, Scale, ArrowLeft, Landmark, Shield, FileText, ScrollText, Loader2, Star, Heart, Gavel, Building2, Briefcase, ShieldCheck, DollarSign, Car, Vote, Droplets, Plane, Bus, ListMusic, Sparkles, StickyNote, Calendar, ExternalLink, ArrowUp, BadgeCheck, Ban, Play, Pause, CheckCircle2, Radar, GitBranch, Info, BookMarked, HeartPulse, History, Mic, MicOff, Volume2, Camera, LayoutGrid, Maximize2, Minimize2, GraduationCap, Layers, Target, Pencil, X as XIcon, Brain, Headphones, Home } from 'lucide-react';
import { useVoiceInput } from '@/hooks/useVoiceInput';
import { supabase } from '@/integrations/supabase/client';
import { LEIS_SUPABASE_URL, leisAuthHeaders } from '@/lib/legislacaoBackend';
import { useSubscription } from '@/hooks/useSubscription';
import { useLeituraStore } from '@/stores/useLeituraStore';
import PremiumGate from '@/components/PremiumGate';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { motion, AnimatePresence } from 'framer-motion';
import { getLeisPorTipo, fetchArtigosPaginado, fetchArtigosInstant, getCachedArtigos, setCachedArtigos, prefetchAllArtigos, loadPersistedArtigos, ANOS_LEIS_ORDINARIAS, ANOS_DECRETOS, fetchLeisOrdinariasPorAno, fetchDecretosPorAno, type LeiOrdinaria } from '@/services/legislacaoService';
import { fetchSumulas, type Sumula, SUMULA_TRIBUNAIS } from '@/services/sumulasService';
import SumulaVinculanteSheet from '@/components/vademecum/SumulaVinculanteSheet';
import ArtigoCard from '@/components/vademecum/ArtigoCard';
import { cascadeContainer } from '@/components/vademecum/staggerVariants';
import ArtigoBottomSheet, { EDITORIAL_NOTE_REGEX, EDITORIAL_NOTE_TEST_REGEX } from '@/components/vademecum/ArtigoBottomSheet';
import { matchArtigoKeyFromFilename } from '@/services/narracaoArtigosSyncService';
import { getR2PublicUrl, convertSupabaseUrlToR2 } from '@/lib/r2Url';
import GrafoOverlay from '@/components/vademecum/GrafoOverlay';
import LeiOrdinariaDetail from '@/components/vademecum/LeiOrdinariaDetail';
import OcrScanner from '@/components/vademecum/OcrScanner';
import { AulasOverlay } from '@/components/vademecum/AulasOverlay';
import { AudioaulasOverlay } from '@/components/vademecum/AudioaulasOverlay';
import { LicoesOverlay } from '@/components/vademecum/LicoesOverlay';
import { FlashcardsOverlay } from '@/components/vademecum/FlashcardsOverlay';
import { QuestoesOverlay } from '@/components/vademecum/QuestoesOverlay';
import { MapasOverlay } from '@/components/vademecum/MapasOverlay';
import ResumosOverlay from '@/components/resumos-juridicos/ResumosOverlay';
import LocalSearchOverlay from '@/components/vademecum/LocalSearchOverlay';
import HistoricoAtualizacaoCarousel from '@/components/vademecum/HistoricoAtualizacaoCarousel';
import SearchOverlay from '@/components/vademecum/SearchOverlay';
import NovidadeDetalheSheet from '@/components/vademecum/NovidadeDetalheSheet';
import type { ArtigoLei } from '@/data/mockData';
import brasaoImgAsset from '@/assets/brasao-republica.webp';
const brasaoImg = brasaoImgAsset;
import { useIsDesktop } from '@/hooks/use-desktop';
import RadarLegislacaoContent, { prefetchRadarData } from '@/components/vademecum/RadarLegislacaoContent';
import { getLeiColor, getLeiCover, getLeiCoverSrcSet, getLeiDesktopImage, getLeiDesktopImageSrcSet, isLeiDesktopPilot, shade } from '@/lib/leiTheme';
import { pushRecente, getRecentes, registrarArtigoRecente, getArtigosRecentesDaLei } from '@/lib/leisRecentes';
import { warmCoverCache } from '@/lib/coverLoader';

function findArtigoInList(artigos: ArtigoLei[], identifier: string): ArtigoLei | undefined {
  if (!identifier || !artigos || artigos.length === 0) return undefined;
  const strId = String(identifier).trim();
  
  // 1. Match exato por id
  const byId = artigos.find(a => String(a.id) === strId);
  if (byId) return byId;

  // 2. Match exato por numero
  const byNumero = artigos.find(a => a.numero.trim() === strId);
  if (byNumero) return byNumero;

  // 3. Match normalizado (remove "Art.", "º", "°", pontuação e espaços)
  const norm = (s: string) => s.toLowerCase().replace(/^art\.?\s*/i, '').replace(/[º°\s]/g, '').trim();
  const targetNorm = norm(strId);
  if (targetNorm) {
    const byNorm = artigos.find(a => norm(a.numero) === targetNorm);
    if (byNorm) return byNorm;
  }

  return undefined;
}

// Faixa real de artigos de um capitulo, por exemplo Art. 1o a 10, a partir
// do primeiro e do ultimo artigo numerado do agrupamento.
function faixaArtigosLabel(artigos: ArtigoLei[]): string {
  const numerados = artigos.filter(a => /^\s*(?:Art\.?\s*)?\d/i.test(a.numero || ''));
  if (numerados.length === 0) return '';
  const fmt = (n: string) => {
    const raw = (n || '').trim().replace(/^Art\.?\s*/i, '');
    return /^[1-9]$/.test(raw) ? `${raw}\u00ba` : raw;
  };
  const primeiro = fmt(numerados[0].numero);
  const ultimo = fmt(numerados[numerados.length - 1].numero);
  return primeiro === ultimo ? `Art. ${primeiro}` : `Art. ${primeiro} a ${ultimo}`;
}

import { slugToTipo, tipoToSlug, leiToSlug, leiPath, findLeiBySlug, CATEGORIAS_FIXAS } from '@/lib/legislacaoSlugs';
import { LEIS_CATALOG } from '@/data/leisCatalog';
import { isLeiRemovida } from '@/lib/leisRemovidas';
import { parseStructuralHeading, formatCapituloDisplay } from '@/lib/capituloFormat';
import { Navigate } from 'react-router-dom';
import { track } from '@/lib/analyticsEvents';
import { toggleArtigoFavorito, listNumerosFavoritosByTabela, ARTIGOS_FAV_EVENT } from '@/lib/artigosFavoritos';
import { ARTIGOS_GRIFOS_EVENT } from '@/lib/artigosGrifos';
import { isFavorito as isLeiFavorita, toggleFavorito as toggleLeiFavorito, LEIS_FAVORITOS_EVENT } from '@/lib/leisFavoritos';

const TIPO_CONFIG: Record<string, { label: string; icon: React.ElementType; bg: string }> = {
  constituicao: { label: 'Constituição', icon: Landmark, bg: 'from-amber-500/90 to-amber-700/80' },
  codigo: { label: 'Códigos', icon: Scale, bg: 'from-sky-500/90 to-sky-700/80' },
  estatuto: { label: 'Estatutos', icon: Shield, bg: 'from-emerald-500/90 to-emerald-700/80' },
  'lei-ordinaria': { label: 'Leis Ordinárias', icon: FileText, bg: 'from-violet-500/90 to-violet-700/80' },
  decreto: { label: 'Decretos', icon: ScrollText, bg: 'from-orange-500/90 to-orange-700/80' },
  sumula: { label: 'Jurisprudência', icon: Gavel, bg: 'from-pink-500/90 to-pink-700/80' },
  'lei-especial': { label: 'Leis Especiais', icon: BookMarked, bg: 'from-indigo-500/90 to-indigo-700/80' },
  previdenciario: { label: 'Previdenciário', icon: HeartPulse, bg: 'from-teal-500/90 to-teal-700/80' },
};

const MOBILE_ARTIGOS_VIRTUAL_THRESHOLD = 120;

// Subcategorias para Leis Especiais
const LEI_ESPECIAL_SUBCATEGORIAS: { id: string; label: string; ids: Set<string> }[] = [
  { id: 'todas', label: 'Todas', ids: new Set() },
  { id: 'penal', label: 'Penal', ids: new Set(['lep','lmp','ld','loc','laa','lit','lat','lch','ltort','lca','lrac','llav','lcp','lcsf','lpt','lci']) },
  { id: 'admin', label: 'Administrativo', ids: new Set(['l8112','lia','nll','lpaf','lrf','lai','lap','lace','lotcu','ces','lomp','loman']) },
  { id: 'civil', label: 'Civil / Família', ids: new Set(['lindb','li','lrp','la','lalp','lalim','lpsu','lda']) },
  { id: 'processual', label: 'Processual', ids: new Set(['lms','lacp','lje','lhd','lmi']) },
  { id: 'empresarial', label: 'Empresarial', ids: new Set(['lf','lgpd','mci','lsa','lpi','lcon','lppp','lcade','lle','lmls','lrt']) },
  { id: 'eleitoral', label: 'Eleitoral', ids: new Set(['lpp','lele','lfl','line']) },
  { id: 'social', label: 'Social / Saúde', ids: new Set(['ldb','lsus','lbio']) },
];

const LEI_ICON_MAP: Record<string, React.ElementType> = {
  CP: Gavel,
  CC: Building2,
  CPC: FileText,
  CPP: ShieldCheck,
  CLT: Briefcase,
  CDC: ShieldCheck,
  CTN: DollarSign,
  CTB: Car,
  CE: Vote,
  CA: Droplets,
  CBA: Plane,
  CBT: Bus,
};

const CategoriaLegislacao = () => {
  const isDesktop = useIsDesktop();
  // Brilho e icones surgindo so depois da entrada da pagina assentar:
  // largar as 18 animacoes do painel junto com o render de capitulos e
  // artigos fazia o movimento da direita para a esquerda travar.
  const [glowReady, setGlowReady] = useState(false);
  useEffect(() => {
    setGlowReady(false);
    const t = setTimeout(() => setGlowReady(true), 420);
    return () => clearTimeout(t);
  }, []);
  const params = useParams<{ tipo: string; leiSlug?: string; artigoNumero?: string }>();
  const rawTipo = params.tipo;
  const leiSlugParam = params.leiSlug;
  const artigoNumeroParam = params.artigoNumero;
  // Aceita slugs plurais (codigos, estatutos, leis-ordinarias...) e converte para o tipo interno.
  const tipo = rawTipo ? slugToTipo(rawTipo) : rawTipo;
  const navigate = useNavigate();
  const location = useLocation();
  // Lei revogada retirada: link antigo nao abre texto morto.
  // Pregao cai na Nova Lei de Licitacoes, as outras voltam para a lista.
  useEffect(() => {
    if (!leiSlugParam || !isLeiRemovida(leiSlugParam)) return;
    if (leiSlugParam.toLowerCase() === 'lei-pregao') {
      navigate('/legislacao/leis-especiais/nova-lei-de-licitacoes', { replace: true });
    } else {
      navigate('/legislacao/estatutos', { replace: true });
    }
  }, [leiSlugParam, navigate]);
  // Mobile/tablet não têm telas de lista intermediárias por categoria — as
  // categorias abrem por bottom-sheet a partir da home. Então o botão voltar
  // de qualquer lei (Constituição, Códigos, Estatutos, Leis Ordinárias, Lei
  // Penal Especial, Jurisprudência, etc.) sempre retorna direto para "/".
  const goBack = useCallback(() => {
    // Prefer the browser back stack when the previous entry belongs to this
    // app — it restores the home instantly (with scroll position) instead of
    // pushing a fresh "/" entry that has to remount + re-hydrate.
    try {
      const ref = document.referrer;
      const sameOrigin = ref && new URL(ref).origin === window.location.origin;
      if (sameOrigin && window.history.length > 1) {
        navigate(-1);
        return;
      }
    } catch { /* fall through */ }
    navigate('/');
  }, [navigate]);
  // Prefetch the home route chunks on mount so tapping "Voltar" from a heavy
  // law page paints the home instantly instead of waiting on a lazy import.
  // AdminPassoAPassoLojas → AdminFuncoes feels instant because both are small
  // chunks already in cache; law pages weren't warming Index.
  useEffect(() => {
    const id = (window as any).requestIdleCallback?.(() => {
      void import('./Index').catch(() => {});
      void import('./IndexMobile').catch(() => {});
    }, { timeout: 1500 }) ?? setTimeout(() => {
      void import('./Index').catch(() => {});
      void import('./IndexMobile').catch(() => {});
    }, 400);
    return () => {
      (window as any).cancelIdleCallback?.(id);
      clearTimeout(id as any);
    };
  }, []);
  // Safety: ensure body scroll/touch locks left over from bottom sheets or
  // overlays are always cleared when the page unmounts. Without this a stale
  // `overflow:hidden` + `touchAction:none` on <body> can make the home screen
  // appear "frozen" after tapping Voltar.
  useEffect(() => {
    return () => {
      document.body.style.overflow = '';
      document.body.style.touchAction = '';
      document.documentElement.style.overflow = '';
    };
  }, []);
  const { isPremium } = useSubscription();
  const [showPremiumGate, setShowPremiumGate] = useState(false);
  const [premiumGateDesc, setPremiumGateDesc] = useState('');
  const [premiumGateFeature, setPremiumGateFeature] = useState<'radar' | 'favorito'>('radar');
  const [searchQuery, setSearchQuery] = useState('');

  // Determina a lei inicial sincronamente no primeiro render (elimina atraso de montagem e layout shift)
  const initialLei = useMemo(() => {
    const state = location.state as {
      autoSelectLei?: { leiId: string; nome: string; descricao: string; tabela_nome: string };
    } | null;
    if (state?.autoSelectLei) {
      return {
        id: state.autoSelectLei.leiId,
        nome: state.autoSelectLei.nome,
        descricao: state.autoSelectLei.descricao,
        tabela_nome: state.autoSelectLei.tabela_nome,
      };
    }
    if (tipo === 'constituicao') {
      if (leiSlugParam && !/^(?:art-?)?\d+[a-z]?$/i.test(leiSlugParam)) {
        const found = findLeiBySlug('constituicao', leiSlugParam);
        if (found) return found;
      }
      const cf = LEIS_CATALOG.find((l) => l.id === 'cf88') || LEIS_CATALOG.find((l) => l.tipo === 'constituicao');
      if (cf) return cf;
    }
    if (tipo && leiSlugParam) {
      const found = findLeiBySlug(tipo, leiSlugParam);
      if (found) return found;
    }
    return null;
  }, [tipo, leiSlugParam, location.state]);

  const [selectedLeiId, setSelectedLeiId] = useState<string | null>(() => initialLei?.id || null);
  const [selectedLeiNome, setSelectedLeiNome] = useState<string>(() => initialLei?.nome || '');
  const [selectedLeiDescricao, setSelectedLeiDescricao] = useState<string>(() => initialLei?.descricao || '');
  const [selectedTabelaNome, setSelectedTabelaNome] = useState<string | null>(() => initialLei?.tabela_nome || null);
  const [selectedNovidade, setSelectedNovidade] = useState<any | null>(null);
  const [selectedLeiEmenta, setSelectedLeiEmenta] = useState<string>('');
  const [showEmentaDialog, setShowEmentaDialog] = useState(false);
  const [artigos, setArtigos] = useState<ArtigoLei[]>(() => {
    if (initialLei?.tabela_nome) {
      const cached = getCachedArtigos(initialLei.tabela_nome);
      if (cached && cached.length > 0) return cached;
    }
    return [];
  });
  const [loadingArtigos, setLoadingArtigos] = useState(() =>
    Boolean(initialLei?.tabela_nome && !(getCachedArtigos(initialLei.tabela_nome)?.length)),
  );
  const [loadedKey, setLoadedKey] = useState<string | null>(() => {
    if (initialLei?.tabela_nome) {
      const cached = getCachedArtigos(initialLei.tabela_nome);
      if (cached && cached.length > 0) return initialLei.tabela_nome;
    }
    return null;
  });
  const [openArtigo, setOpenArtigo] = useState<ArtigoLei | null>(null);
  const [openFromNovidades, setOpenFromNovidades] = useState(false);
  const [activeNovidadesYear, setActiveNovidadesYear] = useState<number | null>(null);
  const [subcat, setSubcat] = useState('todas');
  const [openModInfo, setOpenModInfo] = useState<import('@/components/vademecum/ArtigoBottomSheet').ModificationInfo | null>(null);
  const [activeTab, setActiveTab] = useState<'art' | 'cap' | 'lot'>('art');
  const [recentIds, setRecentIds] = useState<string[]>([]);
  const [overlayPanel, setOverlayPanel] = useState<'fav' | 'playlist' | 'novidades' | 'anotacoes' | 'radar' | null>(null);
  const [showScrollTop, setShowScrollTop] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const [stickySearch, setStickySearch] = useState(false);
  const [isGlobalSearchOpen, setIsGlobalSearchOpen] = useState(false);
  const [isAulasOpen, setIsAulasOpen] = useState(false);
  const [isAudioaulasOpen, setIsAudioaulasOpen] = useState(false);
  const [isLicoesOpen, setIsLicoesOpen] = useState(false);
  const [openArtigoPraticarMode, setOpenArtigoPraticarMode] = useState<any | null>(null);
  const [isFlashcardsOpen, setIsFlashcardsOpen] = useState(false);
  const [isQuestoesOpen, setIsQuestoesOpen] = useState(false);
  const [isMapasOpen, setIsMapasOpen] = useState(false);
  const [isResumosOpen, setIsResumosOpen] = useState(false);
  const [isLocalSearchOpen, setIsLocalSearchOpen] = useState(false);
  const [ocrOpen, setOcrOpen] = useState(false);
  const [showSearchRecents, setShowSearchRecents] = useState(false);
  
  const { focusMode, setFocusMode, fontSizeScale, setFontSizeScale } = useLeituraStore();

  // Modo compactado preso a lei aberta: trocar de lei, sair para lista ou
  // desmontar a tela desliga na hora, sem vazar para inicio nem outra lei.
  const focusLeiRef = useRef<string | null>(selectedLeiId);
  useEffect(() => {
    if (focusLeiRef.current !== selectedLeiId) {
      focusLeiRef.current = selectedLeiId;
      setFocusMode(false);
    }
  }, [selectedLeiId, setFocusMode]);
  useEffect(() => {
    const leiAberta = /^\/legislacao\/[^/]+\/[^/]+/.test(location.pathname)
      || location.pathname === '/legislacao/constituicao';
    if (!leiAberta) setFocusMode(false);
  }, [location.pathname, setFocusMode]);
  useEffect(() => () => setFocusMode(false), [setFocusMode]);

  // Reflexo dos controles de leitura pausa fora da tela ou com a aba oculta.
  const controlesLeituraRef = useRef<HTMLDivElement | null>(null);
  const [controlesVisiveis, setControlesVisiveis] = useState(true);
  useEffect(() => {
    const el = controlesLeituraRef.current;
    if (!el) return;
    let intersectando = true;
    const atualizar = () => setControlesVisiveis(intersectando && !document.hidden);
    const observer = new IntersectionObserver(([entry]) => {
      intersectando = entry.isIntersecting;
      atualizar();
    });
    observer.observe(el);
    document.addEventListener('visibilitychange', atualizar);
    atualizar();
    return () => {
      observer.disconnect();
      document.removeEventListener('visibilitychange', atualizar);
    };
  }, [isDesktop, selectedLeiId]);

  // Garante que o scroll do body/html esteja sempre liberado quando nenhum modal ou sheet estiver aberto
  useEffect(() => {
    const isAnyModalActive = Boolean(
      openArtigo ||
      overlayPanel ||
      isLicoesOpen ||
      isFlashcardsOpen ||
      isQuestoesOpen ||
      isAudioaulasOpen ||
      isMapasOpen ||
      isResumosOpen ||
      isLocalSearchOpen ||
      showEmentaDialog ||
      ocrOpen
    );
    if (!isAnyModalActive) {
      document.body.style.overflow = '';
      document.body.style.touchAction = '';
      document.documentElement.style.overflow = '';
    }
  }, [
    openArtigo,
    overlayPanel,
    isLicoesOpen,
    isFlashcardsOpen,
    isQuestoesOpen,
    isAudioaulasOpen,
    isMapasOpen,
    isResumosOpen,
    isLocalSearchOpen,
    showEmentaDialog,
    ocrOpen,
  ]);
  
  // Coreografia de entrada: search+abas → lista → rodapé
  const [showFooter, setShowFooter] = useState(false);
  useEffect(() => {
    if (!selectedLeiId) { setShowFooter(false); return; }
    const t = setTimeout(() => setShowFooter(true), 380);
    return () => clearTimeout(t);
  }, [selectedLeiId]);

  // Busca a ementa oficial (texto vermelho estilo Planalto) da lei selecionada.
  useEffect(() => {
    if (!selectedLeiId) { setSelectedLeiEmenta(''); return; }
    let cancelled = false;
    (async () => {
      const { data } = await (supabase as any)
        .from('vade_mecum_leis')
        .select('ementa')
        .eq('slug', selectedLeiId)
        .maybeSingle();
      if (!cancelled) {
        if (data?.ementa) {
          setSelectedLeiEmenta((data.ementa as string) || '');
        } else if (selectedLeiNome) {
          const { data: dataAlt } = await (supabase as any)
            .from('vade_mecum_leis')
            .select('ementa')
            .ilike('nome', `%${selectedLeiNome}%`)
            .maybeSingle();
          if (!cancelled && dataAlt?.ementa) {
            setSelectedLeiEmenta((dataAlt.ementa as string) || '');
          }
        }
      }
    })();
    return () => { cancelled = true; };
  }, [selectedLeiId, selectedLeiNome]);

  // Analytics e registro imediato de lei aberta para o "Continuar Leitura"
  useEffect(() => {
    if (selectedLeiId && selectedTabelaNome) {
      track('legislacao_lei_opened', { lei_id: selectedLeiId, lei_nome: selectedLeiNome, tipo });
      const existentes = getRecentes();
      const prev = existentes.find(l => l.leiId === selectedLeiId);
      pushRecente({
        tipo: tipo || 'lei',
        leiId: selectedLeiId,
        nome: selectedLeiNome || selectedLeiId.toUpperCase(),
        descricao: selectedLeiDescricao || '',
        tabela_nome: selectedTabelaNome,
        artigoNumero: prev?.artigoNumero,
      });
    }
  }, [selectedLeiId, selectedLeiNome, selectedLeiDescricao, selectedTabelaNome, tipo, track]);

  const searchBarRef = useRef<HTMLDivElement | null>(null);
  const artigosListRef = useRef<HTMLDivElement | null>(null);
  const [artigosListOffset, setArtigosListOffset] = useState(0);
  const voiceSearch = useVoiceInput((text) => {
    if (!text) return;
    setSearchQuery(text);
     
    setTimeout(() => handleSearch(text), 0);
  });
  const [expandedTitulo, setExpandedTitulo] = useState<string | null>(null);
  const [capituloFilter, setCapituloFilter] = useState('');
  // Playlist state
  const [playlistNarracoes, setPlaylistNarracoes] = useState<Record<string, string>>({});
  const [loadingPlaylist, setLoadingPlaylist] = useState(false);
  const [playingUrl, setPlayingUrl] = useState<string | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [favoritos, setFavoritos] = useState<Set<string>>(() => {
    try {
      const saved = localStorage.getItem('vademecum-favoritos');
      return saved ? new Set(JSON.parse(saved)) : new Set();
    } catch { return new Set(); }
  });
  // Leis Ordinárias state
  const [selectedAno, setSelectedAno] = useState<number | null>(null);
  const [leisOrdinarias, setLeisOrdinarias] = useState<LeiOrdinaria[]>([]);
  const [loadingLeisOrd, setLoadingLeisOrd] = useState(false);
  const [searchLeisOrd, setSearchLeisOrd] = useState('');
  const [openLeiOrd, setOpenLeiOrd] = useState<LeiOrdinaria | null>(null);
  // Decretos state
  const [selectedAnoDecreto, setSelectedAnoDecreto] = useState<number | null>(null);
  const [decretos, setDecretos] = useState<LeiOrdinaria[]>([]);
  const [loadingDecretos, setLoadingDecretos] = useState(false);
  const [searchDecretos, setSearchDecretos] = useState('');
  const [openDecreto, setOpenDecreto] = useState<LeiOrdinaria | null>(null);
  // Súmulas state
  const [selectedTribunal, setSelectedTribunal] = useState<string | null>(null);
  const [sumulas, setSumulas] = useState<Sumula[]>([]);
  const [loadingSumulas, setLoadingSumulas] = useState(false);
  const [searchSumulas, setSearchSumulas] = useState('');
  const [openSumula, setOpenSumula] = useState<Sumula | null>(null);
  const [showGrafo, setShowGrafo] = useState(false);
  const [dbAlteracoes, setDbAlteracoes] = useState<{ artigo_numero: string; tipo_alteracao: string; texto_anterior: string | null; texto_atual: string | null; detectado_em: string }[]>([]);
  const [loadingDbAlteracoes, setLoadingDbAlteracoes] = useState(false);
  const [grifadoNumeros, setGrifadoNumeros] = useState<Set<string>>(new Set());
  const [anotadoNumeros, setAnotadoNumeros] = useState<Map<string, string>>(new Map());
  const [favArtigoNumeros, setFavArtigoNumeros] = useState<Set<string>>(new Set());
  const [leiFavToggle, setLeiFavToggle] = useState(0);

  // Load user's grifos & anotacoes for the selected lei (for tag indicators)
  useEffect(() => {
    if (!selectedTabelaNome) { setGrifadoNumeros(new Set()); setAnotadoNumeros(new Map()); return; }
    let cancelled = false;
    const load = async () => {
      try {
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) { setGrifadoNumeros(new Set()); setAnotadoNumeros(new Map()); return; }
        const [{ data: grifos }, { data: notas }] = await Promise.all([
          supabase.from('artigos_grifos').select('numero_artigo').eq('tabela_codigo', selectedTabelaNome).eq('user_id', user.id),
          supabase.from('artigos_anotacoes').select('artigo_id, anotacao').eq('user_id', user.id).like('artigo_id', `${selectedTabelaNome}::%`),
        ]);
        if (cancelled) return;
        setGrifadoNumeros(new Set((grifos || []).map((g: any) => String(g.numero_artigo))));
        
        const mapNotas = new Map<string, string>();
        (notas || []).forEach((n: any) => {
          const num = String(n.artigo_id).split('::')[1];
          if (num) mapNotas.set(num, n.anotacao || '');
        });
        setAnotadoNumeros(mapNotas);
      } catch { /* silent */ }
    };
    load();
    const handleGrifos = () => load();
    const handleAnotacoes = () => load();
    window.addEventListener(ARTIGOS_GRIFOS_EVENT, handleGrifos);
    window.addEventListener('artigos:anotacoes:changed', handleAnotacoes);
    return () => {
      cancelled = true;
      window.removeEventListener(ARTIGOS_GRIFOS_EVENT, handleGrifos);
      window.removeEventListener('artigos:anotacoes:changed', handleAnotacoes);
    };
  }, [selectedTabelaNome]);

  // Hidrata os favoritos (Meus Artigos) do usuário para a lei selecionada.
  useEffect(() => {
    if (!selectedTabelaNome) { setFavArtigoNumeros(new Set()); return; }
    let cancelled = false;
    const load = () => {
      listNumerosFavoritosByTabela(selectedTabelaNome).then((nums) => {
        if (!cancelled) setFavArtigoNumeros(new Set(nums));
      }).catch(() => {});
    };
    load();
    const onChange = () => load();
    window.addEventListener(ARTIGOS_FAV_EVENT, onChange);
    return () => { cancelled = true; window.removeEventListener(ARTIGOS_FAV_EVENT, onChange); };
  }, [selectedTabelaNome]);

  // Re-render quando o favorito da própria lei mudar.
  useEffect(() => {
    const bump = () => setLeiFavToggle((n) => n + 1);
    window.addEventListener(LEIS_FAVORITOS_EVENT, bump);
    window.addEventListener('storage', bump);
    return () => {
      window.removeEventListener(LEIS_FAVORITOS_EVENT, bump);
      window.removeEventListener('storage', bump);
    };
  }, []);


  // Fetch DB alteracoes when novidades panel opens
  useEffect(() => {
    if (overlayPanel !== 'novidades' || !selectedTabelaNome) return;
    // legislacao_alteracoes table not available in this deployment
    setDbAlteracoes([]);
    setLoadingDbAlteracoes(false);
  }, [overlayPanel, selectedTabelaNome]);
  // 53. Botão 'Esc' Global
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && overlayPanel) {
        setOverlayPanel(null);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [overlayPanel]);

  // Fetch narrations when playlist tab is active
  useEffect(() => {
    if (overlayPanel !== 'playlist' || !selectedTabelaNome) return;
    let cancelled = false;
    setLoadingPlaylist(true);

    const slug = (selectedLeiId || selectedTabelaNome.split('_')[0]).toLowerCase();

    Promise.all([
      fetch(
        `${LEIS_SUPABASE_URL}/rest/v1/narracoes_artigos?tabela_nome=eq.${encodeURIComponent(selectedTabelaNome)}&select=artigo_numero,audio_url`,
        { headers: leisAuthHeaders() }
      ).then(async (r) => (r.ok ? r.json() : [])).catch(() => []),
      supabase.storage.from('narracoes').list(`vademecum/${slug}`).then((r) => r.data || []).catch(() => []),
    ])
      .then(([rows, storageFiles]) => {
        if (cancelled) return;
        const map: Record<string, string> = {};
        (Array.isArray(rows) ? rows : []).forEach((row: any) => {
          if (row?.artigo_numero && row?.audio_url) {
            map[row.artigo_numero] = convertSupabaseUrlToR2(row.audio_url);
          }
        });

        if (Array.isArray(storageFiles)) {
          for (const f of storageFiles) {
            if (!f.name) continue;
            const k = matchArtigoKeyFromFilename(f.name);
            if (k) {
              // Servir diretamente via CDN ultrarrápida da Cloudflare R2 (custo zero de banda)
              const urlR2 = getR2PublicUrl(`narracoes/vademecum/${slug}/${f.name}`);
              map[k] = urlR2;
              map[`Art. ${k}`] = urlR2;
              map[`Art. ${k}º`] = urlR2;
            }
          }
        }

        setPlaylistNarracoes(map);
      })
      .catch((e) => {
        if (!cancelled) console.error('Erro ao carregar playlist:', e);
      })
      .finally(() => {
        if (!cancelled) setLoadingPlaylist(false);
      });
    return () => { cancelled = true; };
  }, [overlayPanel, selectedTabelaNome, selectedLeiId]);

  // Reset playlist when law changes
  useEffect(() => {
    setPlaylistNarracoes({});
  }, [selectedTabelaNome]);

  // Load recent articles per tabela / lei
  useEffect(() => {
    if (!selectedTabelaNome && !selectedLeiId) { setRecentIds([]); return; }
    
    // 1) Leitura instantânea síncrona do cache local
    const initialKey = selectedTabelaNome || selectedLeiId;
    try {
      const raw = localStorage.getItem(`recentes_artigos_${initialKey}`) ||
                  (selectedLeiId ? localStorage.getItem(`recentes_artigos_${selectedLeiId}`) : null);
      if (raw) setRecentIds(JSON.parse(raw));
      else setRecentIds([]);
    } catch { setRecentIds([]); }

    // 2) Sincroniza do Supabase para manter os artigos recentes atualizados na conta do usuário
    let cancelled = false;
    getArtigosRecentesDaLei(selectedTabelaNome, selectedLeiId).then((numeros) => {
      if (!cancelled && numeros && numeros.length > 0) {
        setRecentIds(prev => {
          const merged = [...numeros, ...prev.filter(p => !numeros.includes(p))].slice(0, 30);
          return merged;
        });
      }
    }).catch(() => {});

    return () => { cancelled = true; };
  }, [selectedTabelaNome, selectedLeiId]);

  const openArtigoWithRecent = useCallback((artigo: ArtigoLei) => {
    track('legislacao_artigo_opened', { lei_id: selectedLeiId, lei_nome: selectedLeiNome, tabela: selectedTabelaNome, artigo_id: artigo.id, artigo_numero: artigo.numero });
    setOpenArtigo(artigo);

    // Save article in recent laws so it shows on Home as "Continuar Leitura"
    if (selectedLeiId) {
      const leiCat = LEIS_CATALOG.find(l => l.id === selectedLeiId);
      pushRecente({
        tipo: (leiCat?.tipo || tipo || 'lei'),
        leiId: (leiCat?.id || selectedLeiId),
        nome: (leiCat?.nome || selectedLeiNome || selectedLeiId.toUpperCase()),
        descricao: (leiCat?.descricao || selectedLeiDescricao || ''),
        tabela_nome: (leiCat?.tabela_nome || selectedTabelaNome || selectedLeiId),
        artigoNumero: artigo.numero,
      });
    }

    const key = selectedTabelaNome || selectedLeiId;
    if (key) {
      try {
        if (selectedTabelaNome) localStorage.setItem(`ultimo_artigo_numero_${selectedTabelaNome}`, artigo.numero);
        if (selectedLeiId) localStorage.setItem(`ultimo_artigo_numero_${selectedLeiId}`, artigo.numero);
      } catch {}

      // Atualiza o estado da tela de forma imediata
      setRecentIds(prev => {
        const next = [artigo.numero, ...prev.filter(id => id !== artigo.numero && id !== String(artigo.id))].slice(0, 30);
        return next;
      });

      // Persiste no Supabase e no cache local
      registrarArtigoRecente({
        tabelaCodigo: selectedTabelaNome || selectedLeiId || '',
        leiId: selectedLeiId,
        numeroArtigo: artigo.numero,
      }).catch(() => {});
    }
  }, [selectedTabelaNome, selectedLeiId, selectedLeiNome, selectedLeiDescricao, tipo]);

  // Player flutuante de narração: quando a pessoa clica pra voltar ao artigo
  useEffect(() => {
    const handler = (ev: Event) => {
      const detail = (ev as CustomEvent).detail as { artigo?: ArtigoLei } | undefined;
      if (detail?.artigo) openArtigoWithRecent(detail.artigo);
    };
    window.addEventListener('narracao-flutuante:reopen', handler);
    return () => window.removeEventListener('narracao-flutuante:reopen', handler);
  }, [openArtigoWithRecent]);

  const togglePlayAudio = useCallback((url: string) => {
    if (playingUrl === url && audioRef.current) {
      audioRef.current.pause();
      setPlayingUrl(null);
      return;
    }
    if (audioRef.current) audioRef.current.pause();
    const audio = new Audio(url);
    audio.play();
    audio.onended = () => { setPlayingUrl(null); audioRef.current = null; };
    audioRef.current = audio;
    setPlayingUrl(url);
  }, [playingUrl]);

  // Voltar ao topo e busca flutuante guiados so pela posicao de rolagem,
  // iguais em toda lei. O efeito rearma a cada troca de lei ou rota, sem
  // recarregar a pagina: o componente continua montado entre leis, entao
  // sem rearmar o estado ficava preso no valor da lei anterior e a busca
  // aparecia numa lei e sumia na seguinte.
  useEffect(() => {
    let raf = 0;
    const update = () => {
      raf = 0;
      const y = Math.max(
        window.scrollY || 0,
        document.documentElement?.scrollTop || 0,
        document.body?.scrollTop || 0,
      );
      setIsScrolled(y > 36);
      setShowScrollTop(y > 240);
      setStickySearch(y > 260);
    };
    const handleScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    document.addEventListener('scroll', handleScroll, { passive: true, capture: true });
    // Troca de lei: zera e remede ja, no proximo quadro e apos o reset de
    // rolagem da navegacao, para nunca herdar o estado da lei anterior.
    setIsScrolled(false);
    setShowScrollTop(false);
    setStickySearch(false);
    update();
    const rafId = requestAnimationFrame(update);
    const t = setTimeout(update, 80);
    return () => {
      if (raf) cancelAnimationFrame(raf);
      cancelAnimationFrame(rafId);
      clearTimeout(t);
      window.removeEventListener('scroll', handleScroll);
      document.removeEventListener('scroll', handleScroll, { capture: true });
    };
  }, [selectedLeiId, tipo, location.pathname]);

  const toggleFavorito = (id: string) => {
    if (!isPremium) {
      setPremiumGateFeature('favorito');
      setPremiumGateDesc('Favoritar artigos e montar sua pasta pessoal é exclusivo para assinantes.');
      setShowPremiumGate(true);
      return;
    }
    setFavoritos(prev => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id); else next.add(id);
      localStorage.setItem('vademecum-favoritos', JSON.stringify([...next]));
      return next;
    });
    // Persistência real em Supabase (para aparecer em Meu Espaço → Meus Artigos)
    const artigo = artigos.find((a) => a.id === id);
    if (artigo && selectedTabelaNome) {
      const numero = String(artigo.numero || '').replace(/^Art\.\s*/i, '').trim() || String(artigo.numero || '');
      const preview = String((artigo as any).caput || (artigo as any).texto || '')
        .replace(/\s+/g, ' ')
        .trim()
        .slice(0, 240);
      // Optimistic set update
      setFavArtigoNumeros((prev) => {
        const next = new Set(prev);
        if (next.has(numero)) next.delete(numero); else next.add(numero);
        return next;
      });
      toggleArtigoFavorito({
        tabela_codigo: selectedTabelaNome,
        numero_artigo: numero,
        conteudo_preview: preview || null,
      }).catch((err) => {
        if (err?.name !== 'FavoritoLimitError') return;
        // Reverte o otimismo e oferece o plano
        setFavArtigoNumeros((prev) => {
          const next = new Set(prev);
          next.delete(numero);
          return next;
        });
        setFavoritos((prev) => {
          const next = new Set(prev);
          next.delete(id);
          localStorage.setItem('vademecum-favoritos', JSON.stringify([...next]));
          return next;
        });
        setPremiumGateFeature('favorito');
        setPremiumGateDesc(`Contas gratuitas podem manter até ${err.limite} artigos favoritos. Conheça o plano completo para favoritar sem limite.`);
        setShowPremiumGate(true);
      });
    }
  };

  const isArtigoFav = (a: { id: string; numero: string | number }) => {
    const num = String(a.numero || '').replace(/^Art\.\s*/i, '').trim();
    return favoritos.has(a.id) || favArtigoNumeros.has(num) || favArtigoNumeros.has(String(a.numero));
  };


  const UF_ESTADUAL = tipo && /^estadual_([a-z]{2})$/i.exec(tipo)?.[1]?.toUpperCase();
  const config = tipo
    ? (TIPO_CONFIG[tipo] || (UF_ESTADUAL
        ? { label: `Legislação ${UF_ESTADUAL}`, icon: Landmark, bg: 'from-emerald-500/90 to-emerald-700/80' }
        : null))
    : null;
  const Icon = config?.icon || Scale;


  const [leis, setLeis] = useState<{ id: string; nome: string; sigla: string; descricao: string; tipo: string; tabela_nome: string }[]>([]);
  const [loadingLeis, setLoadingLeis] = useState(true);

  useEffect(() => {
    if (!tipo) return;
    setLoadingLeis(true);
    getLeisPorTipo(tipo).then((data) => {
      setLeis(data);
      setLoadingLeis(false);
      // If only one lei in category, auto-select it
      if (data.length === 1 && !selectedLeiId) {
        const lei = data[0];
        setSelectedLeiId(lei.id);
        setSelectedLeiNome(lei.nome);
        setSelectedLeiDescricao(lei.descricao);
        setSelectedTabelaNome(lei.tabela_nome);
      }
    });
  }, [tipo]);

  // Prefetch artigos em background para carregamento instantâneo (paralelo)
  useEffect(() => {
    if (leis.length === 0) return;
    // Use the centralized parallel prefetch
    prefetchAllArtigos(2, true);
    // Aquece o cache das capas (CDN → memória do browser) para abrir instantâneo
    warmCoverCache();
  }, [leis]);

  // Jump to top when selecting a lei (instant — the PageTransition zoom-in
  // already provides the sense of movement; smooth scroll adds 250-300ms of
  // dead time before the list becomes visible).
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, [selectedLeiId, tipo]);

  // Auto-select lei / tribunal from navigation state
  const [pendingArtigoNumero, setPendingArtigoNumero] = useState<string | null>(null);
  useEffect(() => {
    const state = location.state as {
      autoSelectLei?: { leiId: string; nome: string; descricao: string; tabela_nome: string };
      autoSelectTribunal?: string;
      artigoNumero?: string;
    } | null;
    if (state?.autoSelectLei) {
      const lei = state.autoSelectLei;
      setSelectedLeiId(lei.leiId);
      setSelectedLeiNome(lei.nome);
      setSelectedLeiDescricao(lei.descricao);
      setSelectedTabelaNome(lei.tabela_nome);
      if (state.artigoNumero) setPendingArtigoNumero(state.artigoNumero);
      window.history.replaceState({}, '');
    } else if (state?.autoSelectTribunal) {
      setSelectedTribunal(state.autoSelectTribunal);
      window.history.replaceState({}, '');
    }
  }, [location.state]);

  // Auto-select lei baseado no slug da URL (padrão novo /legislacao/<tipo>/<leiSlug>).
  useEffect(() => {
    if (!tipo) return;
    const searchArtigo = new URLSearchParams(location.search).get('artigo');
    const targetArtigo = artigoNumeroParam || searchArtigo;

    // Constituição é única no seu tipo: URL canônica é /legislacao/constituicao.
    // Se vier com slug redundante (ex.: /legislacao/constituicao/constituicao-federal),
    // redireciona para a rota curta, preservando o artigo se houver.
    if (tipo === 'constituicao') {
      if (leiSlugParam && !/^(?:art-?)?\d+[a-z]?$/i.test(leiSlugParam)) {
        const found = findLeiBySlug('constituicao', leiSlugParam);
        if (found) {
          setSelectedLeiId(found.id);
          setSelectedLeiNome(found.nome);
          setSelectedLeiDescricao(found.descricao);
          setSelectedTabelaNome(found.tabela_nome);
          if (targetArtigo) setPendingArtigoNumero(targetArtigo);
          return;
        }
      }
      const cf = LEIS_CATALOG.find((l) => l.id === 'cf88') || LEIS_CATALOG.find((l) => l.tipo === 'constituicao');
      if (cf) {
        const isArtigoSlug = leiSlugParam && /^(?:art-?)?\d+[a-z]?$/i.test(leiSlugParam);
        const artFromSlug = isArtigoSlug ? leiSlugParam.replace(/^art-?/i, '') : null;
        const effectiveArtigo = artFromSlug || targetArtigo;

        if (leiSlugParam && !isArtigoSlug && !findLeiBySlug('constituicao', leiSlugParam)) {
          navigate(`/legislacao/${tipoToSlug('constituicao')}${effectiveArtigo ? `?artigo=${effectiveArtigo}` : ''}`, { replace: true });
          return;
        }
        setSelectedLeiId(cf.id);
        setSelectedLeiNome(cf.nome);
        setSelectedLeiDescricao(cf.descricao);
        setSelectedTabelaNome(cf.tabela_nome);
        if (effectiveArtigo) setPendingArtigoNumero(effectiveArtigo);
        return;
      }
    }
    if (!leiSlugParam) return;
    const lei = findLeiBySlug(tipo, leiSlugParam);
    if (lei) {
      setSelectedLeiId(lei.id);
      setSelectedLeiNome(lei.nome);
      setSelectedLeiDescricao(lei.descricao);
      setSelectedTabelaNome(lei.tabela_nome);
      if (targetArtigo) setPendingArtigoNumero(targetArtigo);
      return;
    }
    // Fallback: tipos dinâmicos (estaduais) — casa contra a lista carregada do banco
    const s = leiSlugParam.toLowerCase();
    const dyn = leis.find(l => l.tabela_nome.toLowerCase() === s);
    if (dyn) {
      setSelectedLeiId(dyn.id);
      setSelectedLeiNome(dyn.nome);
      setSelectedLeiDescricao(dyn.descricao);
      setSelectedTabelaNome(dyn.tabela_nome);
      if (targetArtigo) setPendingArtigoNumero(targetArtigo);
    }
  }, [leiSlugParam, tipo, artigoNumeroParam, leis, navigate, location.search]);


  // Fetch leis ordinárias when year selected
  useEffect(() => {
    if (!selectedAno) return;
    setLoadingLeisOrd(true);
    fetchLeisOrdinariasPorAno(selectedAno).then((data) => {
      setLeisOrdinarias(data);
      setLoadingLeisOrd(false);
    });
  }, [selectedAno]);

  // Fetch decretos when year selected
  useEffect(() => {
    if (!selectedAnoDecreto) return;
    setLoadingDecretos(true);
    fetchDecretosPorAno(selectedAnoDecreto).then((data) => {
      setDecretos(data);
      setLoadingDecretos(false);
    });
  }, [selectedAnoDecreto]);

  // Fetch sumulas when tribunal selected
  useEffect(() => {
    if (!selectedTribunal) return;
    setLoadingSumulas(true);
    fetchSumulas(selectedTribunal).then((data) => {
      setSumulas(data);
      setLoadingSumulas(false);
    });
  }, [selectedTribunal]);

  const filteredSumulas = useMemo(() => {
    if (!searchSumulas) return sumulas;
    const q = searchSumulas.toLowerCase();
    return sumulas.filter(s =>
      s.enunciado.toLowerCase().includes(q) ||
      String(s.numero).includes(q)
    );
  }, [sumulas, searchSumulas]);

  const filteredLeisOrdinarias = useMemo(() => {
    if (!searchLeisOrd) return leisOrdinarias;
    const q = searchLeisOrd.toLowerCase();
    return leisOrdinarias.filter(l =>
      l.numero_lei.toLowerCase().includes(q) ||
      l.ementa.toLowerCase().includes(q)
    );
  }, [leisOrdinarias, searchLeisOrd]);

  const filteredDecretos = useMemo(() => {
    if (!searchDecretos) return decretos;
    const q = searchDecretos.toLowerCase();
    return decretos.filter(d =>
      d.numero_lei.toLowerCase().includes(q) ||
      d.ementa.toLowerCase().includes(q)
    );
  }, [decretos, searchDecretos]);

  const filteredLeis = useMemo(() => {
    let result = leis;
    // Apply subcategory filter for lei-especial
    if (tipo === 'lei-especial' && subcat !== 'todas') {
      const subcatObj = LEI_ESPECIAL_SUBCATEGORIAS.find(s => s.id === subcat);
      if (subcatObj) result = result.filter(lei => subcatObj.ids.has(lei.id));
    }
    if (!searchQuery) return result;
    const q = searchQuery.toLowerCase();
    return result.filter(lei =>
      lei.nome.toLowerCase().includes(q) ||
      lei.sigla.toLowerCase().includes(q) ||
      lei.descricao.toLowerCase().includes(q)
    );
  }, [leis, searchQuery, tipo, subcat]);

  useEffect(() => {
    if (!selectedLeiId || !selectedTabelaNome) return;
    let cancelled = false;
    const tabelaAtual = selectedTabelaNome;

    // 1) Cache em memória — instant, sem spinner (bundle prime já rodou no boot).
    const cached = getCachedArtigos(tabelaAtual);
    if (cached && cached.length > 0) {
      setArtigos(cached);
      setLoadedKey(tabelaAtual);
      setLoadingArtigos(false);
      // Revalida em background (sem bloquear UI).
      fetchArtigosPaginado(tabelaAtual, 0, 10000).then((fresh) => {
        // Só troca a lista se mudou de verdade. Trocar igual rerenderiza
        // mil artigos e faz a abertura engasgar sem ganho nenhum.
        const igual = fresh.length === cached.length
          && String(fresh[0]?.id) === String(cached[0]?.id)
          && String(fresh[fresh.length - 1]?.id) === String(cached[cached.length - 1]?.id)
          && fresh[fresh.length - 1]?.caput === cached[cached.length - 1]?.caput;
        if (!cancelled && fresh.length > 0 && !igual) {
          startTransition(() => setArtigos(fresh));
        }
      }).catch(() => {});
      return () => { cancelled = true; };
    }

    // 2) Corrida: bundle JSON local vs Dexie persistido — quem vier primeiro renderiza.
    //    Ambos são "instantâneos" no Android (bundle vem do APK, Dexie da IDB local).
    let settled = false;
    const settle = (arts: ArtigoLei[]) => {
      if (cancelled || settled || !arts || arts.length === 0) return;
      settled = true;
      setArtigos(arts);
      setLoadedKey(tabelaAtual);
      setLoadingArtigos(false);
      // Revalida silenciosamente
      fetchArtigosPaginado(tabelaAtual, 0, 10000).then((fresh) => {
        if (!cancelled && fresh.length > 0) startTransition(() => setArtigos(fresh));
      }).catch(() => {});
    };

    // Bundle nativo (rápido em Android — arquivo do APK).
    import('@/services/lawsBundle').then(async ({ loadManifest, loadBundledLei, getBundleSlugForTabela }) => {
      const manifest = await loadManifest();
      if (!manifest || cancelled || settled) return;
      const slug = getBundleSlugForTabela(tabelaAtual);
      if (!slug) return;
      const bundled = await loadBundledLei(slug);
      if (bundled && bundled.length > 0) {
        setCachedArtigos(tabelaAtual, bundled);
        settle(bundled);
      }
    }).catch(() => {});

    // Dexie (subsequent visits).
    loadPersistedArtigos(tabelaAtual).then((persisted) => {
      if (persisted && persisted.length > 0) settle(persisted);
    }).catch(() => {});

    // 3) Skeleton imediato e primeira leva sem espera artificial: a tela
    // antiga parada era o travamento percebido ao clicar numa lei.
    setLoadingArtigos(true);
    const skeletonTimer = setTimeout(() => {
      if (cancelled || settled) return;
      setLoadingArtigos(true);
      fetchArtigosInstant(tabelaAtual, 10)
        .then((first) => {
          if (cancelled) return;
          if (first.length > 0) {
            settle(first);
          } else {
            setArtigos([]);
            setLoadedKey(tabelaAtual);
            setLoadingArtigos(false);
          }
        })
        .catch(() => {
          if (cancelled) return;
          setArtigos([]);
          setLoadedKey(tabelaAtual);
          setLoadingArtigos(false);
        });
    }, 0);

    return () => { cancelled = true; clearTimeout(skeletonTimer); };
  }, [selectedLeiId, selectedTabelaNome]);


  // Prefetch Radar data in background as soon as a law is selected
  useEffect(() => {
    if (!selectedLeiId || !selectedLeiNome) return;
    prefetchRadarData(selectedLeiNome, selectedTabelaNome);
  }, [selectedLeiId, selectedLeiNome, selectedTabelaNome]);

  const filteredArtigos = useMemo(() => {
    const raw = searchQuery.trim();
    if (!raw) return artigos;
    // Extract digits + optional letter suffix (e.g., "55", "2-A")
    const q = raw.replace(/[^\d\-a-zA-Z]/g, '').replace(/^[a-zA-Z]+/, '').toLowerCase();
    if (!q) {
      const lower = raw.toLowerCase();
      return artigos.filter(a =>
        (a.caput || '').toLowerCase().includes(lower) ||
        (a.numero || '').toLowerCase().includes(lower)
      );
    }
    // Exact match by article number — "10" only matches Art. 10, not 100/101.
    return artigos.filter(a => {
      const artNum = (a.numero || '').replace(/^art\.?\s*/i, '').replace(/[º°]/g, '').trim().toLowerCase();
      return artNum === q;
    });
  }, [artigos, searchQuery]);

  const highlightText = (text: string) => text;

  const [highlightedArtigoId, setHighlightedArtigoId] = useState<string | null>(null);

  const handleSearchSelectLei = (lei: { tipo: string; leiId: string; nome: string; descricao: string; tabela_nome: string; artigoNumero?: string }) => {
    track('lei_search_selected', { tipo: lei.tipo, lei_id: lei.leiId, lei_nome: lei.nome, has_artigo: Boolean(lei.artigoNumero) });
    pushRecente({ tipo: lei.tipo, leiId: lei.leiId, nome: lei.nome, descricao: lei.descricao, tabela_nome: lei.tabela_nome });
    const slug = leiToSlug({ id: lei.leiId, nome: lei.nome });
    const base = `/legislacao/${tipoToSlug(lei.tipo)}/${slug}`;
    navigate(lei.artigoNumero ? `${base}/${encodeURIComponent(lei.artigoNumero)}` : base);
    setIsGlobalSearchOpen(false);
  };

  const handleSearch = (override?: string) => {
    const raw = (override ?? searchQuery).trim();
    if (!raw) return;
    // Extract just digits (and optional suffix like -A) from user input
    const digits = raw.replace(/[^\d\-a-zA-Z]/g, '').replace(/^[a-zA-Z]+/, '');
    if (!digits) return;

    // Find exact article by comparing extracted number
    const found = artigos.find(a => {
      const artNum = a.numero.replace(/^art\.?\s*/i, '').replace(/[º°]/g, '').trim();
      return artNum === digits;
    }) || artigos.find(a => {
      const artNum = a.numero.replace(/^art\.?\s*/i, '').replace(/[º°]/g, '').trim();
      return artNum.startsWith(digits);
    });

    if (found) {
      // Close keyboard to prevent layout shift
      (document.activeElement as HTMLElement)?.blur();
      setHighlightedArtigoId(found.id);

      // Smooth animated scroll to the article, then open it
      const tryScrollAndOpen = (attempts = 0) => {
        const el = document.getElementById(`artigo-${found.id}`);
        if (el) {
          el.scrollIntoView({ behavior: 'smooth', block: 'center' });
          // After the fluid scroll finishes, open the article sheet
          setTimeout(() => {
            openArtigoWithRecent(found);
            setTimeout(() => setHighlightedArtigoId(null), 2500);
          }, 900);
        } else if (attempts < 20) {
          // list may still be rendering (deferred), retry shortly
          setTimeout(() => tryScrollAndOpen(attempts + 1), 100);
        } else {
          openArtigoWithRecent(found);
          setTimeout(() => setHighlightedArtigoId(null), 2500);
        }
      };
      // Give the page a beat to settle before scrolling
      setTimeout(() => tryScrollAndOpen(), 200);
    }

  };


  // Auto-abre artigo específico vindo da busca (Nº do Artigo) — sem animação de rolagem.
  useEffect(() => {
    if (!pendingArtigoNumero) return;
    if (artigos.length === 0) return;
    const digits = pendingArtigoNumero.replace(/[^\d\-a-zA-Z]/g, '').replace(/^[a-zA-Z]+/, '');
    if (!digits) { setPendingArtigoNumero(null); return; }
    const found =
      artigos.find((a) => {
        const artNum = a.numero.replace(/^(?:artigo|art\.?)\s*/i, '').replace(/[º°]/g, '').trim();
        return artNum === digits;
      }) ||
      artigos.find((a) => {
        const artNum = a.numero.replace(/^(?:artigo|art\.?)\s*/i, '').replace(/[º°]/g, '').trim();
        return artNum.startsWith(digits);
      });
    if (found) {
      setHighlightedArtigoId(found.id);
      openArtigoWithRecent(found);
      setTimeout(() => setHighlightedArtigoId(null), 2500);
    }
    setPendingArtigoNumero(null);
     
  }, [artigos, pendingArtigoNumero, openArtigoWithRecent]);



  // Agrupar por titulo, que na base unificada vem da epigrafe do artigo, so
  // faz sentido quando a epigrafe cobre a lei, como no Codigo Penal, com
  // epigrafe em mais de 80 por cento dos artigos. Poucas epigrafes soltas,
  // como as 5 do CPC em 1073 artigos, nao podem capturar o agrupamento:
  // nesse caso quem manda e a estrutura da lei, linhas PARTE, LIVRO, TITULO
  // e CAPITULO, derivada no ramo estrutural abaixo. Sem linhas de capitulo
  // estrutural, mantem o comportamento antigo de agrupar pelo titulo.
  const showTitulos = useMemo(() => {
    if (artigos.length === 0) return false;
    const numerados = artigos.filter(a => /^\d/.test((a.numero || '').trim()));
    const comTitulo = numerados.filter(a => a.titulo && a.titulo.trim() !== '').length;
    if (numerados.length === 0 || comTitulo === 0) return false;
    const capitulosEstruturais = artigos.filter(a => /^\s*CAP[ÍI]TULO\b/i.test(a.numero || '')).length;
    return comTitulo / numerados.length >= 0.5 || capitulosEstruturais === 0;
  }, [artigos]);

  // Build hierarchical groups: Título → Capítulo → Artigos
  const capituloGroups = useMemo(() => {
    if (!artigos || artigos.length === 0) return [];

    type CapGroup = { capitulo: string; titulo?: string; artigos: typeof artigos };
    type TituloGroup = { titulo: string; capitulos: CapGroup[] };

    if (showTitulos) {
      const titulosMap = new Map<string, { titulo: string; items: Array<{ art: typeof artigos[0]; capitulo: string | null }> }>();
      for (const art of artigos) {
        const rawTitulo = (art.titulo || '').trim() || 'Disposições Preliminares';
        const rawCap = (art.capitulo || '').trim();
        const cap = rawCap && !/__(sem_capitulo|no_titulo|sem_titulo)__/i.test(rawCap) ? rawCap : null;

        if (!titulosMap.has(rawTitulo)) {
          titulosMap.set(rawTitulo, { titulo: rawTitulo, items: [] });
        }
        titulosMap.get(rawTitulo)!.items.push({ art, capitulo: cap });
      }

      const groups: TituloGroup[] = [];
      for (const [tName, tData] of titulosMap) {
        const hasAnyRealCap = tData.items.some(x => x.capitulo !== null);
        const capMap = new Map<string, CapGroup>();

        for (const item of tData.items) {
          let capKey = item.capitulo;
          if (!capKey) {
            capKey = hasAnyRealCap ? 'Disposições Gerais' : tName;
          }
          if (!capMap.has(capKey)) {
            capMap.set(capKey, { capitulo: capKey, titulo: tName, artigos: [] });
          }
          capMap.get(capKey)!.artigos.push(item.art);
        }
        groups.push({
          titulo: tName,
          capitulos: Array.from(capMap.values()),
        });
      }
      return groups;
    }

    // Derive from inline structural rows (PARTE, LIVRO, TÍTULO, CAPÍTULO)
    const isParteOrLivroRow = (n: string) => /^\s*(PARTE|LIVRO)\b/i.test(n || '');
    const isTituloRow = (n: string) => /^\s*T[ÍI]TULO\b/i.test(n || '');
    const isCapituloRow = (n: string) => /^\s*CAP[ÍI]TULO\b/i.test(n || '');
    const isStructuralRow = (n: string) =>
      /^\s*(PARTE|LIVRO|T[ÍI]TULO|CAP[ÍI]TULO|SE[ÇC][ÃA]O|SUBSE[ÇC][ÃA]O)\b/i.test(n || '');

    let currentParte: string | null = null;
    let currentTitulo: string | null = null;
    let currentCapitulo: string | null = null;
    let sawStructural = false;

    const rawItems: Array<{
      art: typeof artigos[0];
      parte: string | null;
      titulo: string;
      capitulo: string | null;
    }> = [];

    for (const art of artigos) {
      const num = (art.numero || '').trim();
      const txt = (art as any).texto || art.caput || '';

      if (isParteOrLivroRow(num)) {
        sawStructural = true;
        currentParte = parseStructuralHeading(num, txt);
        currentTitulo = null;
        currentCapitulo = null;
        continue;
      }
      if (isTituloRow(num)) {
        sawStructural = true;
        currentTitulo = parseStructuralHeading(num, txt);
        currentCapitulo = null;
        continue;
      }
      if (isCapituloRow(num)) {
        sawStructural = true;
        currentCapitulo = parseStructuralHeading(num, txt);
        continue;
      }
      if (isStructuralRow(num)) {
        sawStructural = true;
        continue;
      }

      // Artigo regular
      const tName = currentTitulo || currentParte || 'Disposições Preliminares';
      rawItems.push({
        art,
        parte: currentParte,
        titulo: tName,
        capitulo: currentCapitulo,
      });
    }

    if (!sawStructural || rawItems.length === 0) {
      const defaultName = selectedLeiNome || 'Legislação';
      return [{
        titulo: defaultName,
        capitulos: [{
          capitulo: `Capítulo Único - ${defaultName}`,
          titulo: defaultName,
          artigos: artigos.filter(a => !isStructuralRow((a.numero || '').trim())),
        }]
      }];
    }

    // Pass 2: Agrupa por título e resolve capítulos
    const titulosMap = new Map<string, { titulo: string; items: typeof rawItems }>();
    for (const item of rawItems) {
      if (!titulosMap.has(item.titulo)) {
        titulosMap.set(item.titulo, { titulo: item.titulo, items: [] });
      }
      titulosMap.get(item.titulo)!.items.push(item);
    }

    const groups: TituloGroup[] = [];
    for (const [tName, tData] of titulosMap) {
      const hasAnyRealCap = tData.items.some(x => x.capitulo !== null);
      const capMap = new Map<string, CapGroup>();

      for (const item of tData.items) {
        let capKey = item.capitulo;
        if (!capKey) {
          capKey = hasAnyRealCap ? 'Disposições Gerais' : tName;
        }

        if (!capMap.has(capKey)) {
          capMap.set(capKey, { capitulo: capKey, titulo: tName, artigos: [] });
        }
        capMap.get(capKey)!.artigos.push(item.art);
      }

      groups.push({
        titulo: tName,
        capitulos: Array.from(capMap.values()),
      });
    }

    return groups;
  }, [artigos, showTitulos, selectedLeiNome]);

  const totalCapitulos = useMemo(() => {
    return capituloGroups.reduce((sum, g) => sum + g.capitulos.length, 0);
  }, [capituloGroups]);

  // Trocar de lei limpa o filtro da lateral de capítulos.
  useEffect(() => {
    setCapituloFilter('');
  }, [selectedLeiId]);

  useEffect(() => {
    if (!isDesktop || capituloGroups.length === 0) return;

    let ticking = false;
    const handleScroll = () => {
      if (!ticking) {
        window.requestAnimationFrame(() => {
          let activeCapKey: string | null = null;

          for (const tGroup of capituloGroups) {
            for (const capGroup of tGroup.capitulos) {
              if (capGroup.artigos.length > 0) {
                const el = document.getElementById(`artigo-${capGroup.artigos[0].id}`);
                if (el) {
                  const rect = el.getBoundingClientRect();
                  // Se o topo do primeiro artigo do capítulo passou da linha de 300px, 
                  // consideramos ele como o "ativo" mais recente.
                  if (rect.top <= 350) {
                    activeCapKey = `${tGroup.titulo}__${capGroup.capitulo}`;
                  }
                }
              }
            }
          }
          
          // Se estivermos no topo absoluto e nenhum bateu, pega o primeiro
          if (!activeCapKey && capituloGroups[0]?.capitulos[0]) {
             activeCapKey = `${capituloGroups[0].titulo}__${capituloGroups[0].capitulos[0].capitulo}`;
          }

          if (activeCapKey) {
            setExpandedTitulo(prev => prev !== activeCapKey ? activeCapKey : prev);
          }
          ticking = false;
        });
        ticking = true;
      }
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, [isDesktop, capituloGroups]);

  const visibleArtigos = useMemo(() => {
    if (isDesktop || !expandedTitulo) return filteredArtigos;

    const ids = new Set<string>();
    for (const tg of capituloGroups) {
      for (const cg of tg.capitulos) {
        const ck = `${tg.titulo}__${cg.capitulo}`;
        if (ck === expandedTitulo) {
          cg.artigos.forEach((a) => ids.add(String(a.id)));
          return filteredArtigos.filter((a) => ids.has(String(a.id)));
        }
      }
    }
    return [];
  }, [capituloGroups, expandedTitulo, filteredArtigos, isDesktop]);

  const shouldVirtualizeArtigos = !isDesktop && visibleArtigos.length > MOBILE_ARTIGOS_VIRTUAL_THRESHOLD;

  useLayoutEffect(() => {
    if (!shouldVirtualizeArtigos) return;

    const measureOffset = () => {
      const next = artigosListRef.current
        ? artigosListRef.current.getBoundingClientRect().top + window.scrollY
        : 0;
      setArtigosListOffset(next);
    };

    measureOffset();
    const element = artigosListRef.current;
    const resizeObserver = element && typeof ResizeObserver !== 'undefined'
      ? new ResizeObserver(measureOffset)
      : null;

    if (element && resizeObserver) resizeObserver.observe(element);
    window.addEventListener('resize', measureOffset);

    return () => {
      resizeObserver?.disconnect();
      window.removeEventListener('resize', measureOffset);
    };
  }, [activeTab, selectedLeiId, shouldVirtualizeArtigos, visibleArtigos.length]);

  const artigosVirtualizer = useWindowVirtualizer({
    count: shouldVirtualizeArtigos ? visibleArtigos.length : 0,
    estimateSize: () => 116,
    overscan: 20,
  });

  const virtualItems = artigosVirtualizer.getVirtualItems();
  const firstVisibleIndex = virtualItems.length > 0 ? virtualItems[0].index : 0;

  // Mini-sumário flutuante (PARTE GERAL, etc.) foi removido a pedido do usuário.

  // Handle cross references internally
  const handleCrossReferenceClick = (artigoNum: string) => {
    // ... logic for finding and scrolling to article
  };


  // View: Leis Ordinárias — year selection + list
  if (tipo === 'lei-ordinaria' && !selectedLeiId) {
    // If viewing a specific lei ordinária detail
    if (openLeiOrd) {
      return (
        <LeiOrdinariaDetail
          lei={openLeiOrd}
          onBack={() => setOpenLeiOrd(null)}
        />
      );
    }

    // If a year is selected, show the list of laws
    if (selectedAno) {
      return (
        <div className="min-h-dvh bg-background pb-[calc(5.5rem+var(--sai-bottom,0px)+var(--active-mini-player-offset,0px))] lg:pb-8">
          <div className={`bg-gradient-to-br ${config?.bg || 'from-primary to-primary/80'} px-4 pt-[calc(var(--sai-top,0px)+1.5rem)] pb-6 sm:px-6 md:px-8`}>
            <div className="max-w-5xl mx-auto">
              <div className="flex items-center gap-4 mb-4">
                <button
                  onClick={() => { setSelectedAno(null); setSearchLeisOrd(''); }}
                  aria-label="Voltar"
                  className="w-12 h-12 rounded-full flex items-center justify-center bg-black/40  border border-white/25 shadow-[0_8px_24px_rgba(0,0,0,0.35)] active:scale-95 transition touch-manipulation select-none shrink-0"
                >
                  <ArrowLeft className="w-6 h-6 text-white drop-shadow" />
                </button>
              </div>
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-xl bg-white/15  flex items-center justify-center">
                  <FileText className="w-6 h-6 text-white" />
                </div>
                <div>
                  <h1 className="font-display text-2xl text-white font-bold">Leis Ordinárias — {selectedAno}</h1>
                  <p className="text-white/70 text-sm">{leisOrdinarias.length} leis</p>
                </div>
              </div>
            </div>
          </div>

          <div className="max-w-5xl mx-auto px-4 sm:px-6 md:px-8 py-4 space-y-4">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input
                placeholder="Buscar por número ou ementa..."
                value={searchLeisOrd}
                onChange={(e) => setSearchLeisOrd(e.target.value)}
                className="pl-10 bg-secondary border-border"
              />
            </div>

            {loadingLeisOrd ? (
              <div className="flex flex-col items-center justify-center py-16 gap-3">
                <Loader2 className="w-8 h-8 text-primary animate-spin" />
                <p className="text-muted-foreground text-sm">Carregando leis ordinárias...</p>
              </div>
            ) : (
              <div className="space-y-2">
                {filteredLeisOrdinarias.map((lei, i) => (
                  <motion.button
                    key={lei.id}
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: i * 0.015 }}
                    onClick={() => setOpenLeiOrd(lei)}
                    className="w-full text-left rounded-2xl bg-card hover:bg-secondary/60 transition-[transform,opacity] group flex overflow-hidden min-h-[82px]"
                  >
                    <div className="w-1.5 bg-primary rounded-l-2xl shrink-0" />
                    <div className="flex items-center gap-3 p-4 flex-1 min-w-0">
                      <div className="w-9 h-9 rounded-lg bg-primary/15 flex items-center justify-center shrink-0">
                        <Scale className="w-4 h-4 text-primary-light" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-0.5">
                          <h4 className="font-display text-[15px] font-bold text-primary-light">
                            {lei.numero_lei}
                          </h4>
                          {lei.data_publicacao && (
                            <span className="text-muted-foreground text-[10px] bg-secondary px-2 py-0.5 rounded-full">
                              {lei.data_publicacao}
                            </span>
                          )}
                        </div>
                        <p className="text-[13px] leading-relaxed line-clamp-2 text-foreground/80">
                          {lei.ementa}
                        </p>
                      </div>
                      <ChevronRight className="w-4 h-4 text-muted-foreground group-hover:text-primary shrink-0 mt-3 transition-colors" />
                    </div>
                  </motion.button>
                ))}
                {filteredLeisOrdinarias.length === 0 && (
                  <p className="text-center text-muted-foreground py-8">Nenhuma lei encontrada.</p>
                )}
              </div>
            )}
          </div>
        </div>
      );
    }

    // Year selection view
    return (
      <div className="min-h-dvh bg-background pb-[calc(5.5rem+var(--sai-bottom,0px)+var(--active-mini-player-offset,0px))] lg:pb-8">
        <div className={`bg-gradient-to-br ${config?.bg || 'from-primary to-primary/80'} px-4 pt-[calc(var(--sai-top,0px)+1.5rem)] pb-6 sm:px-6 md:px-8`}>
          <div className="max-w-5xl mx-auto">
            <div className="flex items-center gap-4 mb-4">
              <button
                onClick={goBack}
                aria-label="Voltar"
                className="w-12 h-12 rounded-full flex items-center justify-center bg-black/40  border border-white/25 shadow-[0_8px_24px_rgba(0,0,0,0.35)] active:scale-95 transition touch-manipulation select-none shrink-0"
              >
                <ArrowLeft className="w-6 h-6 text-white drop-shadow" />
              </button>
            </div>
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-xl bg-white/15  flex items-center justify-center">
                <FileText className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="font-display text-2xl text-white font-bold">Leis Ordinárias</h1>
                <p className="text-white/70 text-sm">Selecione o ano</p>
              </div>
            </div>
          </div>
        </div>

        <div className="max-w-5xl mx-auto px-4 sm:px-6 md:px-8 py-6">
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {ANOS_LEIS_ORDINARIAS.map((ano, i) => (
              <motion.button
                key={ano}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.05 }}
                onClick={() => setSelectedAno(ano)}
                className="w-full text-left rounded-xl p-5 bg-card hover:bg-secondary/50 transition-[transform,opacity] group flex items-center gap-4"
                style={{ borderLeft: '3px solid hsl(var(--primary))' }}
              >
                <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center">
                  <Calendar className="w-6 h-6 text-primary" />
                </div>
                <div>
                  <h3 className="font-display text-2xl text-foreground group-hover:text-primary transition-colors font-bold">
                    {ano}
                  </h3>
                  <p className="text-muted-foreground text-sm">Leis Ordinárias</p>
                </div>
                <ChevronRight className="w-5 h-5 text-muted-foreground group-hover:text-primary transition-colors ml-auto" />
              </motion.button>
            ))}
          </div>
        </div>
      </div>
    );
  }

  // View: Decretos — year selection + list (same pattern as lei-ordinaria)
  if (tipo === 'decreto' && !selectedLeiId) {
    if (openDecreto) {
      return (
        <LeiOrdinariaDetail
          lei={openDecreto}
          onBack={() => setOpenDecreto(null)}
        />
      );
    }

    if (selectedAnoDecreto) {
      return (
        <div className="min-h-dvh bg-background pb-[calc(5.5rem+var(--sai-bottom,0px)+var(--active-mini-player-offset,0px))] lg:pb-8">
          <div className={`bg-gradient-to-br ${config?.bg || 'from-primary to-primary/80'} px-4 pt-[calc(var(--sai-top,0px)+1.5rem)] pb-6 sm:px-6 md:px-8`}>
            <div className="max-w-5xl mx-auto">
              <div className="flex items-center gap-4 mb-4">
                <button
                  onClick={() => { setSelectedAnoDecreto(null); setSearchDecretos(''); }}
                  aria-label="Voltar"
                  className="w-12 h-12 rounded-full flex items-center justify-center bg-black/40  border border-white/25 shadow-[0_8px_24px_rgba(0,0,0,0.35)] active:scale-95 transition touch-manipulation select-none shrink-0"
                >
                  <ArrowLeft className="w-6 h-6 text-white drop-shadow" />
                </button>
              </div>
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-xl bg-white/15  flex items-center justify-center">
                  <ScrollText className="w-6 h-6 text-white" />
                </div>
                <div>
                  <h1 className="font-display text-2xl text-white font-bold">Decretos — {selectedAnoDecreto}</h1>
                  <p className="text-white/70 text-sm">{decretos.length} decretos</p>
                </div>
              </div>
            </div>
          </div>

          <div className="max-w-5xl mx-auto px-4 sm:px-6 md:px-8 py-4 space-y-4">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input
                placeholder="Buscar por número ou ementa..."
                value={searchDecretos}
                onChange={(e) => setSearchDecretos(e.target.value)}
                className="pl-10 bg-secondary border-border"
              />
            </div>

            {loadingDecretos ? (
              <div className="flex flex-col items-center justify-center py-16 gap-3">
                <Loader2 className="w-8 h-8 text-primary animate-spin" />
                <p className="text-muted-foreground text-sm">Carregando decretos...</p>
              </div>
            ) : (
              <div className="space-y-2">
                {filteredDecretos.map((dec, i) => (
                  <motion.button
                    key={dec.id}
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: i * 0.015 }}
                    onClick={() => setOpenDecreto(dec)}
                    className="w-full text-left rounded-2xl bg-card hover:bg-secondary/60 transition-[transform,opacity] group flex overflow-hidden min-h-[82px]"
                  >
                    <div className="w-1.5 bg-primary rounded-l-2xl shrink-0" />
                    <div className="flex items-center gap-3 p-4 flex-1 min-w-0">
                      <div className="w-9 h-9 rounded-lg bg-primary/15 flex items-center justify-center shrink-0">
                        <ScrollText className="w-4 h-4 text-primary-light" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-0.5">
                          <h4 className="font-display text-[15px] font-bold text-primary-light">
                            {dec.numero_lei}
                          </h4>
                          {dec.data_publicacao && (
                            <span className="text-muted-foreground text-[10px] bg-secondary px-2 py-0.5 rounded-full">
                              {dec.data_publicacao}
                            </span>
                          )}
                        </div>
                        <p className="text-[13px] leading-relaxed line-clamp-2 text-foreground/80">
                          {dec.ementa}
                        </p>
                      </div>
                      <ChevronRight className="w-4 h-4 text-muted-foreground group-hover:text-primary shrink-0 mt-3 transition-colors" />
                    </div>
                  </motion.button>
                ))}
                {filteredDecretos.length === 0 && (
                  <p className="text-center text-muted-foreground py-8">Nenhum decreto encontrado.</p>
                )}
              </div>
            )}
          </div>
        </div>
      );
    }

    // Year selection view for decretos
    return (
      <div className="min-h-dvh bg-background pb-[calc(5.5rem+var(--sai-bottom,0px)+var(--active-mini-player-offset,0px))] lg:pb-8">
        <div className={`bg-gradient-to-br ${config?.bg || 'from-primary to-primary/80'} px-4 pt-[calc(var(--sai-top,0px)+1.5rem)] pb-6 sm:px-6 md:px-8`}>
          <div className="max-w-5xl mx-auto">
            <div className="flex items-center gap-4 mb-4">
              <button
                onClick={goBack}
                aria-label="Voltar"
                className="w-12 h-12 rounded-full flex items-center justify-center bg-black/40  border border-white/25 shadow-[0_8px_24px_rgba(0,0,0,0.35)] active:scale-95 transition touch-manipulation select-none shrink-0"
              >
                <ArrowLeft className="w-6 h-6 text-white drop-shadow" />
              </button>
            </div>
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-xl bg-white/15  flex items-center justify-center">
                <ScrollText className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="font-display text-2xl text-white font-bold">Decretos</h1>
                <p className="text-white/70 text-sm">Selecione o ano</p>
              </div>
            </div>
          </div>
        </div>

        <div className="max-w-5xl mx-auto px-4 sm:px-6 md:px-8 py-6">
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {ANOS_DECRETOS.map((ano, i) => (
              <motion.button
                key={ano}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.05 }}
                onClick={() => setSelectedAnoDecreto(ano)}
                className="w-full text-left rounded-xl p-5 bg-card hover:bg-secondary/50 transition-[transform,opacity] group flex items-center gap-4"
                style={{ borderLeft: '3px solid hsl(var(--primary))' }}
              >
                <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center">
                  <Calendar className="w-6 h-6 text-primary" />
                </div>
                <div>
                  <h3 className="font-display text-2xl text-foreground group-hover:text-primary transition-colors font-bold">
                    {ano}
                  </h3>
                  <p className="text-muted-foreground text-sm">Decretos</p>
                </div>
                <ChevronRight className="w-5 h-5 text-muted-foreground group-hover:text-primary transition-colors ml-auto" />
              </motion.button>
            ))}
          </div>
        </div>
      </div>
    );
  }

  // View: Súmulas — tribunal selection + list
  if (tipo === 'sumula' && !selectedLeiId) {
    // If a tribunal is selected, show the list of sumulas
    if (selectedTribunal) {
      const tribunalInfo = SUMULA_TRIBUNAIS.find(t => t.id === selectedTribunal);
      return (
        <div className="min-h-dvh bg-background pb-[calc(5.5rem+var(--sai-bottom,0px)+var(--active-mini-player-offset,0px))] lg:pb-8">
          <div className={`bg-gradient-to-br ${config?.bg || 'from-primary to-primary/80'} px-4 pt-[calc(var(--sai-top,0px)+1.5rem)] pb-6 sm:px-6 md:px-8`}>
            <div className="max-w-5xl mx-auto">
              <div className="flex items-center gap-4 mb-4">
                <button
                  onClick={() => { setSelectedTribunal(null); setSearchSumulas(''); }}
                  aria-label="Voltar"
                  className="w-12 h-12 rounded-full flex items-center justify-center bg-black/40  border border-white/25 shadow-[0_8px_24px_rgba(0,0,0,0.35)] active:scale-95 transition touch-manipulation select-none shrink-0"
                >
                  <ArrowLeft className="w-6 h-6 text-white drop-shadow" />
                </button>
              </div>
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-xl bg-white/15  flex items-center justify-center">
                  <Gavel className="w-6 h-6 text-white" />
                </div>
                <div>
                  <h1 className="font-display text-2xl text-white font-bold">{tribunalInfo?.nome || selectedTribunal}</h1>
                  <p className="text-white/70 text-sm">{sumulas.length} súmulas</p>
                </div>
              </div>
            </div>
          </div>

          <div className="max-w-5xl mx-auto px-4 sm:px-6 md:px-8 py-4 space-y-4">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input
                placeholder="Buscar por número ou enunciado..."
                value={searchSumulas}
                onChange={(e) => setSearchSumulas(e.target.value)}
                className="pl-10 bg-secondary border-border"
              />
            </div>

            {loadingSumulas ? (
              <div className="flex flex-col items-center justify-center py-16 gap-3">
                <Loader2 className="w-8 h-8 text-primary animate-spin" />
                <p className="text-muted-foreground text-sm">Carregando jurisprudência...</p>
              </div>
            ) : (
              <div className="space-y-2">
                {filteredSumulas.map((sumula, i) => (
                  <motion.button
                    key={sumula.id}
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: Math.min(i * 0.01, 0.5) }}
                    onClick={() => setOpenSumula(sumula)}
                    className="w-full text-left rounded-2xl bg-card hover:bg-secondary/60 transition-[transform,opacity] group flex overflow-hidden min-h-[82px]"
                  >
                    <div
                      className="w-1.5 rounded-l-2xl shrink-0"
                      style={{ backgroundColor: sumula.situacao === 'cancelada' ? '#ef4444' : (tribunalInfo?.iconColor || 'hsl(var(--primary))') }}
                    />
                    <div className="flex items-center gap-3 p-4 flex-1 min-w-0">
                      <div className="w-9 h-9 rounded-lg bg-primary/15 flex items-center justify-center shrink-0">
                        <Scale className="w-4 h-4 text-primary-light" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-0.5">
                          <h4 className="font-display text-[15px] font-bold text-primary-light">
                            Súmula {selectedTribunal === 'STF_VINCULANTE' ? 'Vinculante ' : ''}{sumula.numero}
                          </h4>
                          {sumula.situacao === 'cancelada' && (
                            <span className="text-[10px] bg-destructive/15 text-destructive px-2 py-0.5 rounded-full font-semibold flex items-center gap-1">
                              <Ban className="w-3 h-3" /> Cancelada
                            </span>
                          )}
                          {sumula.situacao === 'vigente' && (
                            <span className="text-[10px] bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 px-2 py-0.5 rounded-full font-semibold flex items-center gap-1">
                              <BadgeCheck className="w-3 h-3" /> Vigente
                            </span>
                          )}
                        </div>
                        <p className="text-[13px] leading-relaxed line-clamp-2 text-foreground/80">
                          {searchSumulas ? highlightText(sumula.enunciado) : sumula.enunciado}
                        </p>
                      </div>
                      <ChevronRight className="w-4 h-4 text-muted-foreground group-hover:text-primary shrink-0 mt-3 transition-colors" />
                    </div>
                  </motion.button>
                ))}
                {filteredSumulas.length === 0 && !loadingSumulas && (
                  <p className="text-center text-muted-foreground py-8">Nenhuma jurisprudência encontrada.</p>
                )}
              </div>
            )}
          </div>

          {/* Bottom sheet for súmula detail */}
          {openSumula && selectedTribunal === 'STF_VINCULANTE' && (
            <SumulaVinculanteSheet sumula={openSumula} onClose={() => setOpenSumula(null)} />
          )}
          {openSumula && selectedTribunal !== 'STF_VINCULANTE' && (
            <ArtigoBottomSheet
              artigo={{
                id: openSumula.id,
                numero: `Súmula ${selectedTribunal === 'STF_VINCULANTE' ? 'Vinculante ' : ''}${openSumula.numero}`,
                caput: openSumula.enunciado,
              }}
              onClose={() => setOpenSumula(null)}
              onNext={filteredSumulas ? () => {
                const idx = filteredSumulas.findIndex((s) => s.id === openSumula.id);
                if (idx >= 0 && idx < filteredSumulas.length - 1) setOpenSumula(filteredSumulas[idx + 1]);
              } : undefined}
              onPrev={filteredSumulas ? () => {
                const idx = filteredSumulas.findIndex((s) => s.id === openSumula.id);
                if (idx > 0) setOpenSumula(filteredSumulas[idx - 1]);
              } : undefined}
            />
          )}
        </div>
      );
    }

    // Tribunal selection view
    return (
      <div className="min-h-dvh bg-background pb-[calc(5.5rem+var(--sai-bottom,0px)+var(--active-mini-player-offset,0px))] lg:pb-8">
        <div className={`bg-gradient-to-br ${config?.bg || 'from-primary to-primary/80'} px-4 pt-[calc(var(--sai-top,0px)+1.5rem)] pb-6 sm:px-6 md:px-8`}>
          <div className="max-w-5xl mx-auto">
            <div className="flex items-center gap-4 mb-4">
              <button
                onClick={goBack}
                aria-label="Voltar"
                className="w-12 h-12 rounded-full flex items-center justify-center bg-black/40  border border-white/25 shadow-[0_8px_24px_rgba(0,0,0,0.35)] active:scale-95 transition touch-manipulation select-none shrink-0"
              >
                <ArrowLeft className="w-6 h-6 text-white drop-shadow" />
              </button>
            </div>
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-xl bg-white/15  flex items-center justify-center">
                <Gavel className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="font-display text-2xl text-white font-bold">Jurisprudência</h1>
                <p className="text-white/70 text-sm">Selecione o tribunal</p>
              </div>
            </div>
          </div>
        </div>

        <div className="max-w-5xl mx-auto px-4 sm:px-6 md:px-8 py-6">
          <div className="grid gap-3 sm:grid-cols-2">
            {SUMULA_TRIBUNAIS.map((trib, i) => (
              <motion.button
                key={trib.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.05 }}
                onClick={() => setSelectedTribunal(trib.id)}
                className="w-full text-left rounded-xl p-5 bg-card hover:bg-secondary/50 transition-[transform,opacity] group flex items-center gap-4"
                style={{ borderLeft: `3px solid ${trib.iconColor}` }}
              >
                <div
                  className="w-12 h-12 rounded-xl flex items-center justify-center"
                  style={{ backgroundColor: `${trib.iconColor}20` }}
                >
                  <Gavel className="w-6 h-6" style={{ color: trib.iconColor }} />
                </div>
                <div className="flex-1">
                  <h3 className="font-display text-base text-foreground group-hover:text-primary transition-colors font-bold">
                    {trib.nome}
                  </h3>
                  <p className="text-muted-foreground text-xs">{trib.descricao}</p>
                </div>
                <ChevronRight className="w-5 h-5 text-muted-foreground group-hover:text-primary transition-colors" />
              </motion.button>
            ))}
          </div>
        </div>
      </div>
    );
  }

  // View: artigos de uma lei selecionada
  if (selectedLeiId) {
    const stripRedacaoFn = (s: string) => s.replace(EDITORIAL_NOTE_REGEX, '').trim();
    const leiAccent = getLeiColor(selectedLeiId, tipo);

    // Desktop: chapters sidebar + articles
    // Filtro rápido da lateral: casa sem acento com título, capítulo e faixa
    // de artigos. O capítulo ativo continua visível mesmo fora do filtro,
    // para a pessoa nunca perder onde está na lei.
    const normalizeCapFilter = (value: string) =>
      value.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
    const capituloFilterTerms = normalizeCapFilter(capituloFilter).split(/\s+/).filter(Boolean);
    let capitulosFiltradosCount = 0;
    const filteredCapituloGroups = capituloGroups
      .map((tGroup) => ({
        ...tGroup,
        capitulos: tGroup.capitulos.filter((capGroup) => {
          if (capituloFilterTerms.length === 0) return true;
          const f = formatCapituloDisplay(capGroup.capitulo, tGroup.titulo);
          const haystack = normalizeCapFilter(
            `${tGroup.titulo} ${capGroup.capitulo} ${f.tag} ${f.title} ${faixaArtigosLabel(capGroup.artigos)}`,
          );
          const matches = capituloFilterTerms.every((term) => haystack.includes(term));
          if (matches) capitulosFiltradosCount += 1;
          return matches || expandedTitulo === `${tGroup.titulo}__${capGroup.capitulo}`;
        }),
      }))
      .filter((tGroup) => tGroup.capitulos.length > 0);

    const chaptersPanel = (
      <div className="flex h-full min-h-0 flex-col">
        <div className="shrink-0 space-y-3 border-b border-white/[0.07] px-4 pb-3 pt-4">
          <div className="flex items-baseline justify-between gap-3">
            <p className="text-[11px] font-body font-bold text-muted-foreground uppercase tracking-[0.16em]">
              Capítulos ({totalCapitulos})
            </p>
            {capituloFilterTerms.length > 0 && (
              <p aria-live="polite" className="shrink-0 text-[11px] font-body text-muted-foreground">
                {capitulosFiltradosCount} de {totalCapitulos}
              </p>
            )}
          </div>
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
            <input
              type="text"
              value={capituloFilter}
              onChange={(e) => setCapituloFilter(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Escape') setCapituloFilter('');
              }}
              placeholder="Filtrar título ou capítulo..."
              aria-label="Filtrar capítulos da lei"
              className="h-10 w-full rounded-xl border border-white/10 bg-white/[0.04] pl-9 pr-9 font-body text-[13px] text-foreground outline-none transition placeholder:text-muted-foreground/70 focus:border-primary/60 focus:bg-white/[0.06] focus:ring-2 focus:ring-primary/25"
            />
            {capituloFilter && (
              <button
                type="button"
                onClick={() => setCapituloFilter('')}
                aria-label="Limpar filtro de capítulos"
                className="absolute right-1.5 top-1/2 flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-full text-muted-foreground transition hover:bg-white/10 hover:text-white cursor-pointer"
              >
                <XIcon className="h-4 w-4" aria-hidden="true" />
              </button>
            )}
          </div>
        </div>
        {loadingArtigos && (
          <p className="px-4 py-3 text-xs text-muted-foreground">Carregando capítulos...</p>
        )}
        <div className="min-h-0 flex-1 overflow-y-auto scroll-smooth px-3 pb-3 pt-1 [scrollbar-width:thin]">
        {capituloFilterTerms.length > 0 && capitulosFiltradosCount === 0 && !loadingArtigos && (
          <div className="px-3 py-4 text-center">
            <p className="font-body text-[13px] leading-snug text-muted-foreground">
              Nenhum capítulo com esse filtro.
              {filteredCapituloGroups.length > 0 && ' O capítulo atual continua visível abaixo.'}
            </p>
            <button
              type="button"
              onClick={() => setCapituloFilter('')}
              className="mt-3 rounded-full bg-primary px-4 py-1.5 font-body text-xs font-semibold text-primary-foreground transition hover:brightness-110 cursor-pointer"
            >
              Limpar filtro
            </button>
          </div>
        )}
        {filteredCapituloGroups.map((tGroup, ti) => (
          <div key={ti}>
            {showTitulos && (
              <div className="mb-1.5 mt-4 px-3 first:mt-2">
                <span className="line-clamp-2 font-body text-[11px] font-extrabold uppercase leading-snug tracking-[0.12em] text-primary-light">{stripRedacaoFn(tGroup.titulo)}</span>
              </div>
            )}
            {tGroup.capitulos.map((capGroup, ci) => {
              const capKey = `${tGroup.titulo}__${capGroup.capitulo}`;
              const isExpanded = expandedTitulo === capKey;
              const f = formatCapituloDisplay(capGroup.capitulo, tGroup.titulo);
              const faixa = faixaArtigosLabel(capGroup.artigos);
              const tagParts = (f.tag || '').split(' \u2192 ').filter(Boolean);
              return (
                <button
                  key={ci}
                  onClick={() => {
                    setExpandedTitulo(isExpanded ? null : capKey);
                    if (isDesktop && !isExpanded && capGroup.artigos.length > 0) {
                      const el = document.getElementById(`artigo-${capGroup.artigos[0].id}`);
                      if (el) {
                        const y = el.getBoundingClientRect().top + window.scrollY - (isDesktop ? 132 : 96);
                        window.scrollTo({ top: y, behavior: 'smooth' });
                      }
                    }
                  }}
                  aria-current={isExpanded ? 'true' : undefined}
                  style={isExpanded ? { boxShadow: `inset 3px 0 0 ${leiAccent}` } : undefined}
                  className={`flex h-[96px] w-full flex-col text-left px-3.5 py-3 rounded-lg font-body transition-colors border-b border-white/10 ${
                    isExpanded ? 'bg-primary/15' : 'hover:bg-secondary'
                  }`}
                >
                  {tagParts.length > 0 && (
                    <span className="block truncate text-[10px] font-extrabold uppercase leading-tight tracking-[0.14em] text-foreground">
                      {tagParts.map((part, pi) => (
                        <span key={pi}>
                          {pi > 0 && <span className="mx-1 font-extrabold text-red-400" aria-hidden="true">{'\u2192'}</span>}
                          {part}
                        </span>
                      ))}
                    </span>
                  )}
                  <span className={`mt-1 line-clamp-2 text-[13px] leading-snug ${isExpanded ? 'font-semibold text-white' : 'text-foreground/75'}`}>
                    {f.title}
                  </span>
                  <span className="mt-auto flex items-center justify-between gap-2 pt-1.5">
                    {faixa ? (
                      <span className="text-[11px] font-bold tracking-wide text-red-400">{faixa}</span>
                    ) : (
                      <span />
                    )}
                    <ChevronRight
                      className={`h-4 w-4 shrink-0 transition-transform ${isExpanded ? 'rotate-90 text-primary' : 'text-muted-foreground/60'}`}
                      strokeWidth={2.6}
                      aria-hidden="true"
                    />
                  </span>
                </button>
              );
            })}
          </div>
        ))}
        </div>
      </div>
    );

    // Articles content — skeleton matches real ArtigoCard height to avoid layout jump
    const articlesContent = loadingArtigos ? (
      <div className="space-y-2 pb-8" aria-busy="true">
        {Array.from({ length: 8 }).map((_, i) => (
          <div
            key={i}
            className="rounded-2xl bg-card/60 border border-border/40 overflow-hidden flex min-h-[96px] animate-pulse"
          >
            <div className="w-14 shrink-0 bg-secondary/40" />
            <div className="flex-1 p-4 space-y-2">
              <div className="h-3 w-2/3 bg-secondary/50 rounded" />
              <div className="h-3 w-11/12 bg-secondary/40 rounded" />
              <div className="h-3 w-9/12 bg-secondary/30 rounded" />
            </div>
          </div>
        ))}
      </div>
    ) : activeTab === 'art' ? (
      <div ref={artigosListRef} className={shouldVirtualizeArtigos ? 'pb-8' : 'space-y-2 pb-8'}>
        {shouldVirtualizeArtigos ? (
          <div
            style={{
              height: `${artigosVirtualizer.getTotalSize()}px`,
              position: 'relative',
              width: '100%',
            }}
          >
            {artigosVirtualizer.getVirtualItems().map((virtualItem) => {
              const artigo = visibleArtigos[virtualItem.index];
              if (!artigo) return null;
              return (
                <div
                  key={virtualItem.key}
                  data-index={virtualItem.index}
                  ref={artigosVirtualizer.measureElement}
                  style={{
                    position: 'absolute',
                    top: 0,
                    left: 0,
                    width: '100%',
                    transform: `translateY(${virtualItem.start - artigosVirtualizer.options.scrollMargin}px)`,
                    paddingBottom: '0.5rem',
                  }}
                >
                  <ArtigoCard
                    artigo={artigo}
                    index={virtualItem.index}
                    onClick={() => openArtigoWithRecent(artigo)}
                    highlightText={undefined}
                    isHighlighted={highlightedArtigoId === artigo.id}
                    accentColor={leiAccent}
                    withShine={virtualItem.index < 6}
                    tags={{ favorito: isArtigoFav(artigo), grifado: grifadoNumeros.has(artigo.numero), anotado: anotadoNumeros.has(artigo.numero) }}
                    anotacaoTexto={anotadoNumeros.get(artigo.numero)}
                  />
                </div>
              );
            })}
          </div>
        ) : visibleArtigos.map((artigo, i) => (
          <ArtigoCard
            key={artigo.id}
            artigo={artigo}
            index={i}
            onClick={() => openArtigoWithRecent(artigo)}
            highlightText={searchQuery ? highlightText : undefined}
            isHighlighted={highlightedArtigoId === artigo.id}
            accentColor={leiAccent}
            withShine={i < 6}
            tags={{ favorito: isArtigoFav(artigo), grifado: grifadoNumeros.has(artigo.numero), anotado: anotadoNumeros.has(artigo.numero) }}
            anotacaoTexto={anotadoNumeros.get(artigo.numero)}
          />
        ))}
        {visibleArtigos.length === 0 && loadedKey === selectedTabelaNome && !loadingArtigos && (
          <p className="text-center text-muted-foreground py-8">Nenhum artigo encontrado.</p>
        )}
      </div>
    ) : activeTab === 'cap' ? (
      <div className="space-y-3 pb-8">
        {(() => {
          const splitRe = /^((?:PARTE|LIVRO|T[ÍI]TULO|CAP[ÍI]TULO|SE[ÇC][ÃA]O|SUBSE[ÇC][ÃA]O)\s+[IVXLCDM0-9º°]+(?:-[A-Z])?)\s*[–—\-:]?\s*(.+)$/i;
          const _lowerWords = new Set(['a','à','às','ao','aos','o','os','as','e','ou','de','do','da','dos','das','em','no','na','nos','nas','por','para','com','sem','sob','sobre','entre','após','ante','até','contra','desde','perante','trás','um','uma','uns','umas']);
          const toTitleCase = (s: string) => s.toLowerCase().split(/(\s+)/).map((w, i) => {
            if (/^\s+$/.test(w) || !w) return w;
            if (i !== 0 && _lowerWords.has(w)) return w;
            return w.charAt(0).toUpperCase() + w.slice(1);
          }).join('');
          // Se o único "título" é o sintético TÍTULO ÚNICO (lei que só tem capítulos),
          // renderiza os capítulos como cards de topo — sem o wrapper redundante.
          const flatCapitulos = capituloGroups.length === 1 && capituloGroups[0].titulo === 'TÍTULO ÚNICO';
          if (flatCapitulos) {
            const tGroup = capituloGroups[0];
            return tGroup.capitulos.map((capGroup, ci) => {
              const capKey = `flat__${capGroup.capitulo}`;
              const isCapExpanded = expandedTitulo === capKey;
              const f = formatCapituloDisplay(capGroup.capitulo, tGroup.titulo);
              return (
                <div key={ci}>
                  <motion.button
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: ci * 0.02 }}
                    onClick={() => setExpandedTitulo(isCapExpanded ? null : capKey)}
                    className="w-full text-left rounded-2xl bg-card hover:bg-secondary/60 transition-[transform,opacity] flex overflow-hidden h-[112px] md:h-[120px]"
                  >
                    <div className="w-2 rounded-l-2xl shrink-0" style={{ background: leiAccent }} />
                    <div className="p-4 md:p-5 flex-1 min-w-0 flex flex-col justify-center">
                      {f.tag ? (
                        <p className="text-[10px] md:text-[11px] font-bold uppercase tracking-[0.22em] text-amber-300/90 font-body">{f.tag}</p>
                      ) : null}
                      <p className="font-body text-base md:text-xl font-bold text-foreground leading-snug mt-0.5 tracking-normal">{f.title}</p>
                      <p className="text-red-400 text-xs md:text-sm mt-1 font-body font-bold tracking-wide">
                        {faixaArtigosLabel(capGroup.artigos) || 'Artigos'}
                      </p>
                    </div>
                    <div className="flex items-center pr-4">
                      <ChevronRight className={`w-5 h-5 text-muted-foreground transition-transform ${isCapExpanded ? 'rotate-90' : ''}`} />
                    </div>
                  </motion.button>
                  {isCapExpanded && (
                    <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} className="pl-3 mt-2 space-y-2">
                      {capGroup.artigos.map((artigo, i) => (
                        <ArtigoCard key={artigo.id} artigo={artigo} index={i} onClick={() => openArtigoWithRecent(artigo)} accentColor={leiAccent} tags={{ favorito: isArtigoFav(artigo), grifado: grifadoNumeros.has(artigo.numero), anotado: anotadoNumeros.has(artigo.numero) }} anotacaoTexto={anotadoNumeros.get(artigo.numero)} />
                      ))}
                    </motion.div>
                  )}
                </div>
              );
            });
          }
          return capituloGroups.map((tGroup, ti) => {
            const rawTitulo = stripRedacaoFn(tGroup.titulo);
            const tMatch = rawTitulo.match(splitRe);
            const titHead = tMatch ? tMatch[1].trim() : rawTitulo;
            let titSub = tMatch ? tMatch[2].trim() : '';
            // Remove duplicated head prefix (e.g. "TÍTULO I DISPOSIÇÕES PRELIMINARES" -> "DISPOSIÇÕES PRELIMINARES")
            if (titSub && titHead) {
              const dupRe = new RegExp(`^${titHead.replace(/[.*+?^${}()|[\\]\\\\]/g, '\\\\$&')}\\s*[-–—:]?\\s*`, 'i');
              titSub = titSub.replace(dupRe, '').trim();
            }
            const allArts = tGroup.capitulos.flatMap(c => c.artigos);
            const hasRealCapitulos = tGroup.capitulos.some(c => c.capitulo !== tGroup.titulo && !/__(sem_capitulo|no_titulo)__/i.test(c.capitulo));
            const titKey = `titulo__${tGroup.titulo}`;
            const isTitExpanded = expandedTitulo === titKey || (expandedTitulo?.startsWith(`${tGroup.titulo}__`) ?? false);
            return (
              <div key={ti}>
                <motion.button
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: ti * 0.02 }}
                  onClick={() => setExpandedTitulo(isTitExpanded ? null : titKey)}
                  className="w-full text-left rounded-2xl bg-card hover:bg-secondary/60 transition-[transform,opacity] flex overflow-hidden h-[124px] md:h-[132px]"
                >
                  <div className="w-2 rounded-l-2xl shrink-0" style={{ background: leiAccent }} />
                  <div className="p-4 md:p-5 flex-1 min-w-0 flex flex-col justify-center">
                    <p className="text-[10px] md:text-[11px] font-bold uppercase tracking-[0.22em] text-amber-300/90 font-body">{titHead}</p>
                    {titSub ? (
                      <p className="font-body text-base md:text-xl font-bold text-foreground leading-snug mt-1 line-clamp-2 tracking-normal">
                        {toTitleCase(titSub)}
                      </p>
                    ) : (
                      <p className="font-body text-base md:text-lg font-semibold text-foreground leading-snug mt-1 opacity-0 select-none" aria-hidden>
                        &nbsp;
                      </p>
                    )}
                    <p className="text-red-400 text-xs md:text-sm mt-1.5 font-body font-bold tracking-wide">
                      {faixaArtigosLabel(allArts) || 'Artigos'}
                    </p>
                  </div>
                  <div className="flex items-center pr-4">
                    <ChevronRight
                      className={`w-6 h-6 md:w-7 md:h-7 transition-transform ${isTitExpanded ? 'rotate-90' : ''}`}
                      style={{ color: leiAccent }}
                      strokeWidth={2.5}
                    />
                  </div>
                </motion.button>
                {isTitExpanded && (
                  <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} className="pl-4 mt-2 space-y-2">
                    {hasRealCapitulos ? (
                      tGroup.capitulos.map((capGroup, ci) => {
                        const capKey = `${tGroup.titulo}__${capGroup.capitulo}`;
                        const isCapExpanded = expandedTitulo === capKey;
                        const f = formatCapituloDisplay(capGroup.capitulo, tGroup.titulo);
                        return (
                          <div key={ci}>
                            <button
                              onClick={() => setExpandedTitulo(isCapExpanded ? titKey : capKey)}
                              className="w-full text-left rounded-xl bg-card/70 hover:bg-secondary/60 transition-[transform,opacity] flex overflow-hidden border border-border/40 h-[104px] md:h-[112px]"
                            >
                              <div className="p-3 md:p-4 flex-1 min-w-0">
                                {f.tag ? (
                                  <>
                                    <p className="text-[9px] md:text-[10px] font-bold uppercase tracking-[0.2em] text-amber-300/80 font-body">{f.tag}</p>
                                    <p className="font-body text-sm md:text-lg font-bold text-foreground leading-snug mt-0.5 line-clamp-2 tracking-normal">
                                      {f.title}
                                    </p>
                                  </>
                                ) : (
                                  <p className="font-body text-sm md:text-lg font-bold text-foreground leading-snug tracking-normal">{f.title}</p>
                                )}
                                <p className="text-red-400 text-[11px] md:text-xs mt-1 font-body font-bold tracking-wide">{faixaArtigosLabel(capGroup.artigos) || 'Artigos'}</p>
                              </div>
                              <div className="flex items-center pr-3">
                                <ChevronRight
                                  className={`w-5 h-5 md:w-6 md:h-6 transition-transform ${isCapExpanded ? 'rotate-90' : ''}`}
                                  style={{ color: leiAccent }}
                                  strokeWidth={2.5}
                                />
                              </div>
                            </button>
                            {isCapExpanded && (
                              <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} className="pl-3 mt-2 space-y-2">
                                {capGroup.artigos.map((artigo, i) => (
                                  <ArtigoCard key={artigo.id} artigo={artigo} index={i} onClick={() => openArtigoWithRecent(artigo)} accentColor={leiAccent} tags={{ favorito: isArtigoFav(artigo), grifado: grifadoNumeros.has(artigo.numero), anotado: anotadoNumeros.has(artigo.numero) }} anotacaoTexto={anotadoNumeros.get(artigo.numero)} />
                                ))}
                              </motion.div>
                            )}
                          </div>
                        );
                      })
                    ) : (
                      allArts.map((artigo, i) => (
                        <ArtigoCard key={artigo.id} artigo={artigo} index={i} onClick={() => openArtigoWithRecent(artigo)} accentColor={leiAccent} tags={{ favorito: isArtigoFav(artigo), grifado: grifadoNumeros.has(artigo.numero), anotado: anotadoNumeros.has(artigo.numero) }} anotacaoTexto={anotadoNumeros.get(artigo.numero)} />
                      ))
                    )}
                  </motion.div>
                )}
              </div>
            );
          });
        })()}
      </div>
    ) : activeTab === 'lot' ? (
      <div className="space-y-5 pb-8">
        {(() => {
          const stripRe = (s: string) => s.replace(EDITORIAL_NOTE_REGEX, '').trim();
          const formatNumero = (n: string) => {
            const raw = (n || '').trim();
            // "5-A" / "5 A" / "5º-A" → "5A"; "5º" → "5"; keep letters
            const m = raw.match(/^(\d+)\s*[ºo°]?\s*[-–\s]?\s*([A-Za-z]?)$/);
            if (m) return `${m[1]}${(m[2] || '').toUpperCase()}`;
            return raw.replace(/[ºo°]/g, '');
          };
          if (capituloGroups.length === 0) {
            // Fallback flat grid when no chapters
            return (
              <div>
                <div className="grid grid-cols-5 sm:grid-cols-6 md:grid-cols-8 gap-2">
                  {filteredArtigos.filter(a => /\d/.test(a.numero)).map(a => (
                    <button
                      key={a.id}
                      onClick={() => openArtigoWithRecent(a)}
                      className="aspect-square rounded-xl bg-secondary/70 hover:bg-primary hover:text-primary-foreground active:scale-95 transition-[transform,opacity] text-foreground font-bold text-sm md:text-base flex items-center justify-center border border-border/40"
                      title={`Art. ${a.numero}`}
                    >
                      {formatNumero(a.numero)}
                    </button>
                  ))}
                </div>
              </div>
            );
          }
          return capituloGroups.map((tGroup, ti) => (
            <div key={ti} className="space-y-3">
              {stripRe(tGroup.titulo) && !/^T[ÍI]TULO\s+[ÚU]NICO$/i.test(stripRe(tGroup.titulo)) && (
                <p className="text-primary text-[11px] font-bold uppercase tracking-wider">
                  {stripRe(tGroup.titulo)}
                </p>
              )}
              {tGroup.capitulos.map((cap, ci) => {
                const f = formatCapituloDisplay(cap.capitulo, tGroup.titulo);
                const displayCap = f.tag ? `${f.tag} - ${f.title}` : f.title;
                return (
                  <div key={ci} className="space-y-2">
                    {displayCap && (
                      <p className="text-foreground/80 text-xs font-semibold px-0.5 line-clamp-2">
                        {displayCap}
                      </p>
                    )}
                    <div className="grid grid-cols-5 sm:grid-cols-6 md:grid-cols-8 gap-2">
                      {cap.artigos.filter(a => /\d/.test(a.numero)).map(a => (
                        <button
                          key={a.id}
                          onClick={() => openArtigoWithRecent(a)}
                          className="aspect-square rounded-xl bg-secondary/70 hover:bg-primary hover:text-primary-foreground active:scale-95 transition-[transform,opacity] text-foreground font-bold text-sm md:text-base flex items-center justify-center border border-border/40"
                          title={`Art. ${a.numero}`}
                        >
                          {formatNumero(a.numero)}
                        </button>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          ));
        })()}
      </div>
    ) : null;

    // ---- Overlay panel content builders ----
    const favContent = (
      <div className={`pb-8 ${isDesktop ? 'grid grid-cols-2 gap-4 items-start' : 'space-y-2'}`}>
        {artigos.filter(a => isArtigoFav(a)).length > 0 ? (
          artigos.filter(a => isArtigoFav(a)).map((artigo, i) => (
            <ArtigoCard key={artigo.id} artigo={artigo} index={i} onClick={() => { setOverlayPanel(null); openArtigoWithRecent(artigo); }} accentColor={leiAccent} tags={{ favorito: true, grifado: grifadoNumeros.has(artigo.numero), anotado: anotadoNumeros.has(artigo.numero) }} anotacaoTexto={anotadoNumeros.get(artigo.numero)} />
          ))
        ) : (
          <div className={`flex flex-col items-center py-16 gap-3 ${isDesktop ? 'col-span-2' : ''}`}>
            <Heart className="w-10 h-10 text-muted-foreground/40" />
            <p className="text-foreground text-sm font-medium">Você não tem nenhum artigo favoritado</p>
            <p className="text-muted-foreground/70 text-xs text-center max-w-[240px]">Toque no coração ao abrir um artigo para favoritá-lo.</p>
          </div>
        )}
      </div>
    );

    const playlistContent = loadingPlaylist ? (
      <div className="flex flex-col items-center justify-center py-16 gap-3">
        <Loader2 className="w-8 h-8 text-primary animate-spin" />
        <p className="text-muted-foreground text-sm">Carregando playlist...</p>
      </div>
    ) : (() => {
      const narradosEntries = Object.entries(playlistNarracoes);
      if (narradosEntries.length === 0) {
        return (
          <div className="flex flex-col items-center py-12 gap-2">
            <ListMusic className="w-8 h-8 text-muted-foreground/40" />
            <p className="text-muted-foreground text-sm">Nenhuma narração disponível.</p>
            <p className="text-muted-foreground/60 text-xs">Gere narrações na tela de Narração de Artigos.</p>
          </div>
        );
      }
      const seenNumeros = new Set<string>();
      const narradosArtigos = artigos.filter(a => {
        if (!playlistNarracoes[a.numero]) return false;
        if (seenNumeros.has(a.numero)) return false;
        seenNumeros.add(a.numero);
        return true;
      });
      return (
        <div className="space-y-2 pb-8">
          <p className="text-muted-foreground text-xs font-semibold uppercase tracking-wider mb-3">
            🎧 {narradosArtigos.length} artigo{narradosArtigos.length !== 1 ? 's' : ''} narrado{narradosArtigos.length !== 1 ? 's' : ''}
          </p>
          {narradosArtigos.map((artigo, i) => {
            const audioUrl = playlistNarracoes[artigo.numero];
            const isPlaying = playingUrl === audioUrl;
            return (
              <motion.div
                key={artigo.id}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.02 }}
                className="rounded-2xl bg-card hover:bg-secondary/60 transition-[transform,opacity] flex overflow-hidden"
              >
                <div className="w-1.5 bg-primary rounded-l-2xl shrink-0" />
                <div className="flex items-center gap-3 p-3.5 flex-1 min-w-0">
                  <button
                    onClick={() => togglePlayAudio(audioUrl)}
                    className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 transition-[transform,opacity] ${
                      isPlaying
                        ? 'bg-primary text-primary-foreground'
                        : 'bg-primary/15 text-primary hover:bg-primary/25'
                    }`}
                  >
                    {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4 ml-0.5" />}
                  </button>
                  <div
                    className="flex-1 min-w-0 cursor-pointer"
                    onClick={() => { setOverlayPanel(null); openArtigoWithRecent(artigo); }}
                  >
                    <h4 className="font-display text-[15px] font-bold text-primary-light">{artigo.numero}</h4>
                    <p className="text-[13px] leading-relaxed line-clamp-2 text-foreground/80 font-body">
                      {artigo.caput.substring(0, 120)}{artigo.caput.length > 120 ? '...' : ''}
                    </p>
                  </div>
                  <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                </div>
              </motion.div>
            );
          })}
        </div>
      );
    })();

    const anotacoesContent = (
      <div className="space-y-2 pb-8">
        <div className="flex flex-col items-center py-12 gap-2">
          <StickyNote className="w-8 h-8 text-muted-foreground/40" />
          <p className="text-muted-foreground text-sm">Nenhuma anotação ainda.</p>
          <p className="text-muted-foreground/60 text-xs">Grife um trecho e adicione um comentário para criar anotações.</p>
        </div>
      </div>
    );

    const novidadesContent = (() => {
      const modRegex = /\((?:Redação\s+dada|Incluíd[oa]|Acrescid[oa]|Revogad[oa]|Alterad[oa]|Vetad[oa]|Regulamento|Vide|Promulgação|Renumerado|Transformado|Suprimido|Restabelecido|Ressalvado|Produção de efeito)[^)\n]*(?:\)|$)/gi;
      const yearRegex = /\b(1\d{3}|20\d{2})\b/;
      const typeRegex = /^\((Redação\s+dada|Incluíd[oa]|Acrescid[oa]|Revogad[oa]|Alterad[oa]|Vetad[oa]|Regulamento|Vide|Promulgação|Renumerado|Transformado|Suprimido|Restabelecido|Ressalvado|Produção de efeito)/i;

      type ModItem = { artigo: ArtigoLei; tipo: string; referencia: string; ano: number; parteModificada: string; leiNome: string; linhasModificadas: number[]; fromMonitor?: boolean };
      const items: ModItem[] = [];

      for (const artigo of artigos) {
        const lines = artigo.caput.split('\n').filter(l => l.trim());
        const refGroups = new Map<string, { indices: number[]; tipo: string; ref: string; ano: number }>();
        for (let li = 0; li < lines.length; li++) {
          const lineMatches = lines[li].match(modRegex);
          if (!lineMatches) continue;
          const ref = lineMatches[lineMatches.length - 1];
          const refKey = ref.replace(/^\(/, '').replace(/\)$/, '');
          const tm = ref.match(typeRegex);
          const ym = ref.match(yearRegex);
          let tipo = tm ? tm[1].replace(/\s+dada/i, '') : 'Alteração';
          if (/^redaç/i.test(tipo)) tipo = 'Alterada';
          const ano = ym ? parseInt(ym[1]) : 0;
          if (!refGroups.has(refKey)) {
            refGroups.set(refKey, { indices: [], tipo, ref: refKey, ano });
          }
          refGroups.get(refKey)!.indices.push(li);
        }
        if (refGroups.size === 0) continue;
        for (const [refKey, group] of refGroups) {
          let parteModificada = 'Caput';
          const firstModLine = lines[group.indices[0]];

          if (/^§\s*\d+[º°]?/i.test(firstModLine)) {
            const pMatch = firstModLine.match(/^(§\s*\d+[º°]?)/i);
            parteModificada = pMatch ? pMatch[1].replace(/°/g, 'º') : '§';
          } else if (/^[IVXLC]+\s*[-–.]/i.test(firstModLine)) {
            const iMatch = firstModLine.match(/^([IVXLC]+)/i);
            parteModificada = iMatch ? `Inciso ${iMatch[1]}` : 'Inciso';
          } else if (/^[a-z]\)\s/i.test(firstModLine)) {
            const aMatch = firstModLine.match(/^([a-z]\))/i);
            parteModificada = aMatch ? `Alínea ${aMatch[1]}` : 'Alínea';
          } else if (/^Parágrafo\s+único/i.test(firstModLine)) {
            parteModificada = 'Parágrafo único';
          } else if (group.indices.length === lines.length && lines.length === 1) {
            parteModificada = 'Artigo inteiro';
          } else if (group.indices.includes(0)) {
            parteModificada = 'Caput';
          } else if (/caput/i.test(refKey)) {
            parteModificada = 'Caput';
          } else {
            parteModificada = 'Trecho';
          }

          if (group.indices.length > 1) {
            parteModificada += ` (+${group.indices.length - 1})`;
          }
          const leiMatch = refKey.match(/(?:Lei(?:\s+Complementar)?|Decreto(?:-Lei)?|Emenda\s+Constitucional|Medida\s+Provisória)\s+n[º°]?\s*[\d.]+(?:,\s*de\s*\d{4})?/i);
          const leiNome = leiMatch ? leiMatch[0] : refKey;
          items.push({ artigo, tipo: group.tipo, referencia: refKey, ano: group.ano, parteModificada, leiNome, linhasModificadas: group.indices });
        }
      }
      items.sort((a, b) => b.ano - a.ano);

      // Merge DB alteracoes (from monitoramento)
      const parsedKeys = new Set(items.map(i => `${i.artigo.numero}::${i.ano}`));
      for (const dbItem of dbAlteracoes) {
        const ano = dbItem.detectado_em ? new Date(dbItem.detectado_em).getFullYear() : 0;
        const key = `${dbItem.artigo_numero}::${ano}`;
        if (parsedKeys.has(key)) continue; // skip duplicates
        const matchingArtigo = artigos.find(a => a.numero === dbItem.artigo_numero);
        const tipoLabel = dbItem.tipo_alteracao === 'artigo_revogado' ? 'Revogado'
          : dbItem.tipo_alteracao === 'artigo_novo' ? 'Incluído'
          : dbItem.tipo_alteracao === 'texto_alterado' ? 'Alterada'
          : 'Alteração';
        items.push({
          artigo: matchingArtigo || { id: dbItem.artigo_numero, numero: dbItem.artigo_numero, caput: dbItem.texto_atual || dbItem.texto_anterior || '' },
          tipo: tipoLabel,
          referencia: `Detectado pelo monitoramento em ${new Date(dbItem.detectado_em).toLocaleDateString('pt-BR')}`,
          ano,
          parteModificada: 'Artigo inteiro',
          leiNome: 'Monitoramento automático',
          linhasModificadas: [],
          fromMonitor: true,
        });
      }
      items.sort((a, b) => b.ano - a.ano);

      const badgeColor = (tipo: string) => {
        const t = tipo.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
        if (t.startsWith('revogad')) return 'bg-red-500/20 text-red-500';
        if (t.startsWith('vetad')) return 'bg-red-500/20 text-red-500';
        if (t.startsWith('suprimid')) return 'bg-red-500/20 text-red-500';
        if (t.startsWith('incluid')) return 'bg-emerald-500/20 text-emerald-500';
        if (t.startsWith('acrescid')) return 'bg-emerald-500/20 text-emerald-500';
        if (t.startsWith('redacao') || t.startsWith('alterad')) return 'bg-[#3b82f6]/20 text-[#60a5fa]';
        if (t.startsWith('renumerad')) return 'bg-sky-500/20 text-sky-400';
        if (t.startsWith('vigencia') || t.startsWith('producao')) return 'bg-violet-500/20 text-violet-400';
        return 'bg-muted text-muted-foreground';
      };

      if (items.length === 0) {
        return loadingDbAlteracoes ? (
          <div className="flex flex-col items-center py-12 gap-2">
            <Loader2 className="w-8 h-8 text-primary animate-spin" />
            <p className="text-muted-foreground text-sm">Carregando alterações do monitoramento...</p>
          </div>
        ) : (
          <div className="flex flex-col items-center py-12 gap-2">
            <Sparkles className="w-8 h-8 text-muted-foreground/40" />
            <p className="text-muted-foreground text-sm">Nenhuma alteração legislativa encontrada.</p>
          </div>
        );
      }

      const grouped = new Map<number, ModItem[]>();
      for (const item of items) {
        const key = item.ano || 0;
        if (!grouped.has(key)) grouped.set(key, []);
        grouped.get(key)!.push(item);
      }

      const availableYears = [...grouped.keys()].sort((a, b) => b - a);
      const displayedGroups = activeNovidadesYear !== null && grouped.has(activeNovidadesYear)
        ? [[activeNovidadesYear, grouped.get(activeNovidadesYear)!]] as const
        : [...grouped.entries()];

      return (
        <div className="space-y-6 pb-8">
          {availableYears.length > 1 && (
            <div className="flex gap-2 overflow-x-auto pb-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
              <button
                onClick={() => setActiveNovidadesYear(null)}
                className={`filter-chip shrink-0 rounded-full px-4 py-1.5 text-sm font-bold transition-colors ${activeNovidadesYear === null ? 'bg-primary text-primary-foreground' : 'bg-secondary/70 text-muted-foreground hover:bg-secondary hover:text-foreground'}`}
              >
                Todos
              </button>
              {availableYears.map(year => (
                <button
                  key={year}
                  onClick={() => setActiveNovidadesYear(year)}
                  className={`filter-chip shrink-0 rounded-full px-4 py-1.5 text-sm font-bold transition-colors ${activeNovidadesYear === year ? 'bg-primary text-primary-foreground' : 'bg-secondary/70 text-muted-foreground hover:bg-secondary hover:text-foreground'}`}
                >
                  {year > 0 ? year : 'Sem data'}
                </button>
              ))}
            </div>
          )}

          {displayedGroups.map(([ano, group]) => (
            <div key={ano}>
              <div className="flex items-center gap-2 mb-3">
                <Calendar className="w-4 h-4 text-primary" />
                <h3 className="text-sm font-bold text-foreground">{ano > 0 ? ano : 'Sem data'}</h3>
                <span className="text-xs text-muted-foreground">({group.length} {group.length === 1 ? 'alteração' : 'alterações'})</span>
              </div>
              <div className="space-y-2">
                {group.map((item, i) => {
                  const displayNumero = `Art. ${item.artigo.numero}`;
                  const totalAlt = (item.artigo.caput.match(new RegExp(EDITORIAL_NOTE_REGEX.source, 'gi')) || []).length;
                  const previewText = item.artigo.caput
                    .replace(EDITORIAL_NOTE_REGEX, '')
                    .split('\n').filter(l => l.trim())[0] || '';
                  return (
                    <motion.button
                      key={`${item.artigo.id}-${i}`}
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: i * 0.02 }}
                      onClick={() => {
                        setSelectedNovidade({
                          artigo: item.artigo,
                          tipo: item.tipo,
                          referencia: item.referencia,
                          leiNome: item.leiNome || selectedLeiNome,
                          parteModificada: item.parteModificada,
                          textoAnterior: (item as any).textoAnterior
                        });
                      }}
                      className="w-full text-left rounded-2xl bg-card hover:bg-secondary/60 transition-[transform,opacity] group flex overflow-hidden h-[120px]"
                    >
                      <div className="w-1.5 bg-primary rounded-l-2xl shrink-0" />
                      <div className="flex flex-col flex-1 min-w-0 p-4 justify-center">
                        <div className="flex items-center gap-2 flex-wrap mb-1">
                          <span className="font-display text-[15px] font-bold text-primary-light">{displayNumero}</span>
                          <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full ${badgeColor(item.tipo)}`}>
                            {item.tipo}
                          </span>
                          <span className="text-[10px] font-medium px-2 py-0.5 rounded-full bg-violet-500/15 text-violet-400">
                            {item.parteModificada}
                          </span>
                          {item.fromMonitor && (
                            <span className="text-[10px] font-medium px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-400 flex items-center gap-1">
                              <span className="relative flex h-1.5 w-1.5"><span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" /><span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-emerald-400" /></span>
                              Monitoramento
                            </span>
                          )}
                        </div>
                        <div className="flex items-center gap-2 mb-1">
                          <p className="text-[11px] text-muted-foreground italic line-clamp-1">{item.referencia}</p>
                          {totalAlt > 0 && (
                            <span className="text-[10px] font-medium px-2 py-0.5 rounded-full bg-secondary text-muted-foreground shrink-0">
                              {totalAlt} {totalAlt === 1 ? 'alteração total' : 'alterações totais'}
                            </span>
                          )}
                        </div>
                        {previewText && (
                          <p className="text-[13px] leading-relaxed line-clamp-2 text-foreground/80">{previewText}</p>
                        )}
                      </div>
                      <ChevronRight className="w-4 h-4 text-muted-foreground group-hover:text-primary shrink-0 self-center mr-3 transition-colors" />
                    </motion.button>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      );
    })();

    const radarContent = (
      <RadarLegislacaoContent leiNome={selectedLeiNome} tabelaNome={selectedTabelaNome} navigate={navigate} />
    );


    const resumosContent = (
      <div className="flex-1 overflow-y-auto p-4 sm:p-6 hide-scrollbar flex flex-col items-center justify-center text-center mt-12">
        <FileText className="w-16 h-16 text-primary/30 mb-4" />
        <h3 className="font-display text-xl font-bold text-foreground mb-2">Resumos</h3>
        <p className="text-sm text-muted-foreground max-w-[250px]">
          Selecione uma área para gerar resumos usando inteligência artificial.
        </p>
      </div>
    );

    const overlayLabels: Record<string, { label: string; icon: typeof Star; desc: string }> = {
      fav: { label: 'Favoritos', icon: Heart, desc: 'Aqui ficam os artigos que você marcou com o coração. Favoritar facilita o acesso rápido aos dispositivos que você mais consulta.' },
      playlist: { label: 'Playlist', icon: ListMusic, desc: 'Ouça as narrações dos artigos desta lei. Ideal para estudar enquanto faz outras atividades — basta gerar as narrações na tela de Narração.' },
      anotacoes: { label: 'Anotações', icon: StickyNote, desc: 'Veja todas as suas anotações e grifos desta lei em um só lugar. Para criar, abra um artigo e grife um trecho.' },
      novidades: { label: 'Novidades', icon: History, desc: 'Histórico de alterações legislativas — veja quais artigos foram incluídos, revogados ou modificados, organizados por ano.' },
      radar: { label: 'Radar', icon: Radar, desc: 'Proposições em tramitação no Congresso que podem alterar esta legislação. Acompanhe os projetos de lei em tempo real.' },
      resumos: { label: 'Resumos', icon: FileText, desc: 'Resumos concisos dos tópicos selecionados da legislação.' },
    };
    const overlayContents: Record<string, React.ReactNode> = {
      fav: favContent,
      playlist: playlistContent,
      anotacoes: anotacoesContent,
      novidades: novidadesContent,
      radar: radarContent,
      resumos: resumosContent,
    };

    // Menu de alternância no rodapé
    // Menu de rodapé removido: Pesquisar, Favoritos, Anotações, Mapas e Resumos agora ficam no topo
    const footerBottomNav = null;

    const footerOverlayPanels = (
      <>
        <AnimatePresence>
        {overlayPanel && (
          <>
            <motion.div
              key={`${overlayPanel}-backdrop`}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              onClick={() => setOverlayPanel(null)}
              className="fixed inset-0 z-[59] bg-background/60 "
            />
            <motion.div
              key={overlayPanel}
              initial={isDesktop ? { opacity: 0, scale: 0.95, y: '-50%', x: '-50%' } : { y: '100%', opacity: 1 }}
              animate={isDesktop ? { opacity: 1, scale: 1, y: '-50%', x: '-50%' } : { y: 0, opacity: 1 }}
              exit={isDesktop ? { opacity: 0, scale: 0.95, y: '-50%', x: '-50%' } : { y: '100%', opacity: 1 }}
              transition={{ type: 'spring', damping: 30, stiffness: 320 }}
              className={`fixed z-[60] bg-background border border-white/10 flex flex-col shadow-2xl ${
                isDesktop 
                  ? 'top-1/2 left-1/2 w-full max-w-3xl max-h-[85vh] rounded-2xl' 
                  : 'inset-x-0 bottom-0 h-[100dvh] rounded-t-2xl'
              }`}
              style={{ willChange: 'transform' }}
            >
              {/* Drag handle (somente mobile) */}
              {!isDesktop && (
                <div className="flex justify-center pt-3 pb-1 shrink-0">
                  <div className="w-10 h-1 rounded-full bg-white/20" />
                </div>
              )}
              <div className="flex-1 overflow-y-auto pb-[calc(1rem+var(--sai-bottom,0px))] overscroll-contain">
                {/* Header */}
                <div className="flex items-center justify-between gap-3 px-4 md:px-6 py-3 border-b border-white/5 shrink-0 bg-background/95  sticky top-0 z-10 rounded-t-2xl">
                  <div className="flex items-center gap-3 flex-1 min-w-0">
                    {!isDesktop && (
                      <button onClick={() => setOverlayPanel(null)} className="w-9 h-9 shrink-0 rounded-full bg-white/[0.06] border border-white/10 flex items-center justify-center">
                        <ArrowLeft className="w-5 h-5 text-white" />
                      </button>
                    )}
                    <div className="flex-1 min-w-0">
                      <h1 className="font-display text-base md:text-lg font-bold text-foreground truncate">{overlayLabels[overlayPanel]?.label}</h1>
                      <p className="text-xs text-muted-foreground truncate">{selectedLeiNome}</p>
                    </div>
                  </div>
                  {isDesktop && (
                    <button onClick={() => setOverlayPanel(null)} className="w-9 h-9 shrink-0 rounded-full hover:bg-white/10 text-white/70 hover:text-white flex items-center justify-center transition-colors">
                      <XIcon className="w-5 h-5" />
                    </button>
                  )}
                </div>
                {/* Explanatory banner (hidden for Favoritos) */}
                {overlayPanel !== 'fav' && (
                  <div className="mx-4 mt-3 p-3 rounded-xl bg-primary/10 border border-primary/20 flex gap-3 items-start shrink-0">
                    <Info className="w-5 h-5 text-primary shrink-0 mt-0.5" />
                    <p className="text-xs text-foreground/80 leading-relaxed">
                      {overlayLabels[overlayPanel]?.desc}
                    </p>
                  </div>
                )}
                {/* Live monitoring pulse for Novidades & Radar */}
                {(overlayPanel === 'novidades' || overlayPanel === 'radar') && (
                  <div className="mx-4 mt-2 flex items-center gap-2.5 px-3 py-2 rounded-lg bg-emerald-500/10 border border-emerald-500/20 shrink-0">
                    <span className="relative flex h-2.5 w-2.5 shrink-0">
                      <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                      <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-500" />
                    </span>
                    <p className="text-[11px] text-emerald-400 font-medium">
                      Monitoramento em tempo real
                    </p>
                    <div className="flex-1 h-[1px] relative overflow-hidden rounded-full bg-emerald-500/20">
                      <div className="absolute inset-y-0 w-8 bg-emerald-400/60 rounded-full animate-[liveSlide_2s_ease-in-out_infinite]" />
                    </div>
                  </div>
                )}
                {/* Content */}
                <div className="px-4 pt-4">
                  {overlayContents[overlayPanel]}
                </div>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
      <AnimatePresence>
        {isMapasOpen && (
          <motion.div
            initial={isDesktop ? { opacity: 0, y: 20 } : { y: '100%', opacity: 1 }}
            animate={isDesktop ? { opacity: 1, y: 0 } : { y: 0, opacity: 1 }}
            exit={isDesktop ? { opacity: 0, y: 20 } : { y: '100%', opacity: 1 }}
            transition={{ type: 'spring', damping: 25, stiffness: 200 }}
            className="fixed inset-0 z-[100] bg-background lg:w-[480px] lg:h-[80vh] lg:m-auto lg:rounded-3xl lg:shadow-2xl lg:border lg:border-white/10 overflow-hidden"
          >
            <MapasOverlay 
              capituloGroups={capituloGroups} 
              leiNome={selectedLeiNome} 
              onClose={() => setIsMapasOpen(false)} 
            />
          </motion.div>
        )}
      </AnimatePresence>
      <AnimatePresence>
        {isResumosOpen && (
          <motion.div
            initial={isDesktop ? { opacity: 0, y: 20 } : { y: '100%', opacity: 1 }}
            animate={isDesktop ? { opacity: 1, y: 0 } : { y: 0, opacity: 1 }}
            exit={isDesktop ? { opacity: 0, y: 20 } : { y: '100%', opacity: 1 }}
            transition={{ type: 'spring', damping: 25, stiffness: 200 }}
            className="fixed inset-0 z-[100] bg-background lg:w-[480px] lg:h-[80vh] lg:m-auto lg:rounded-3xl lg:shadow-2xl lg:border lg:border-white/10 overflow-hidden"
          >
            <ResumosOverlay 
              capituloGroups={capituloGroups} 
              leiNome={selectedLeiNome} 
              onClose={() => setIsResumosOpen(false)} 
            />
          </motion.div>
        )}
      </AnimatePresence>
      <AnimatePresence>
        {isAudioaulasOpen && (
          <motion.div
            initial={isDesktop ? { opacity: 0, y: 20 } : { y: '100%', opacity: 1 }}
            animate={isDesktop ? { opacity: 1, y: 0 } : { y: 0, opacity: 1 }}
            exit={isDesktop ? { opacity: 0, y: 20 } : { y: '100%', opacity: 1 }}
            transition={{ type: 'spring', damping: 25, stiffness: 200 }}
            className="fixed inset-0 z-[1401] bg-background lg:w-[480px] lg:h-[80vh] lg:m-auto lg:rounded-3xl lg:shadow-2xl lg:border lg:border-white/10 overflow-hidden"
          >
            <AudioaulasOverlay
              capituloGroups={capituloGroups}
              leiNome={selectedLeiNome}
              leiSigla={selectedLeiId || undefined}
              onClose={() => setIsAudioaulasOpen(false)}
              onArtigoSelect={(artigo) => {
                setIsAudioaulasOpen(false);
                openArtigoWithRecent(artigo);
              }}
            />
          </motion.div>
        )}
      </AnimatePresence>
      <AnimatePresence>
        {isAulasOpen && (
          <motion.div
            initial={isDesktop ? { opacity: 0, y: 20 } : { y: '100%', opacity: 1 }}
            animate={isDesktop ? { opacity: 1, y: 0 } : { y: 0, opacity: 1 }}
            exit={isDesktop ? { opacity: 0, y: 20 } : { y: '100%', opacity: 1 }}
            transition={{ type: 'spring', damping: 25, stiffness: 200 }}
            className="fixed inset-0 z-[100] bg-background lg:w-[480px] lg:h-[80vh] lg:m-auto lg:rounded-3xl lg:shadow-2xl lg:border lg:border-white/10 overflow-hidden"
          >
            <AulasOverlay
              capituloGroups={capituloGroups}
              leiNome={selectedLeiNome}
              onClose={() => setIsAulasOpen(false)}
              onArtigoSelect={(artigo) => {
                setIsAulasOpen(false);
                openArtigoWithRecent(artigo);
              }}
            />
          </motion.div>
        )}
        {isLicoesOpen && (
          <motion.div
            initial={isDesktop ? { opacity: 0, y: 20 } : { y: '100%', opacity: 1 }}
            animate={isDesktop ? { opacity: 1, y: 0 } : { y: 0, opacity: 1 }}
            exit={isDesktop ? { opacity: 0, y: 20 } : { y: '100%', opacity: 1 }}
            transition={{ type: 'spring', damping: 25, stiffness: 200 }}
            className="fixed inset-0 z-[100] bg-background lg:w-[480px] lg:h-[80vh] lg:m-auto lg:rounded-3xl lg:shadow-2xl lg:border lg:border-white/10 overflow-hidden"
          >
            <LicoesOverlay
              capituloGroups={capituloGroups}
              leiNome={selectedLeiNome}
              onClose={() => setIsLicoesOpen(false)}
              onArtigoSelect={(artigo) => {
                setIsLicoesOpen(false);
                setOpenArtigoPraticarMode('licoes');
                openArtigoWithRecent(artigo);
              }}
            />
          </motion.div>
        )}
        {isFlashcardsOpen && (
          <motion.div
            initial={isDesktop ? { opacity: 0, y: 20 } : { y: '100%', opacity: 1 }}
            animate={isDesktop ? { opacity: 1, y: 0 } : { y: 0, opacity: 1 }}
            exit={isDesktop ? { opacity: 0, y: 20 } : { y: '100%', opacity: 1 }}
            transition={{ type: 'spring', damping: 25, stiffness: 200 }}
            className="fixed inset-0 z-[100] bg-background lg:w-[480px] lg:h-[80vh] lg:m-auto lg:rounded-3xl lg:shadow-2xl lg:border lg:border-white/10 overflow-hidden"
          >
            <FlashcardsOverlay
              capituloGroups={capituloGroups}
              leiNome={selectedLeiNome}
              onClose={() => setIsFlashcardsOpen(false)}
              onArtigoSelect={(artigo) => {
                setIsFlashcardsOpen(false);
                setOpenArtigoPraticarMode('flashcards');
                openArtigoWithRecent(artigo);
              }}
            />
          </motion.div>
        )}
        {isQuestoesOpen && (
          <motion.div
            initial={isDesktop ? { opacity: 0, y: 20 } : { y: '100%', opacity: 1 }}
            animate={isDesktop ? { opacity: 1, y: 0 } : { y: 0, opacity: 1 }}
            exit={isDesktop ? { opacity: 0, y: 20 } : { y: '100%', opacity: 1 }}
            transition={{ type: 'spring', damping: 25, stiffness: 200 }}
            className="fixed inset-0 z-[100] bg-background lg:w-[480px] lg:h-[80vh] lg:m-auto lg:rounded-3xl lg:shadow-2xl lg:border lg:border-white/10 overflow-hidden"
          >
            <QuestoesOverlay
              capituloGroups={capituloGroups}
              leiNome={selectedLeiNome}
              onClose={() => setIsQuestoesOpen(false)}
              onArtigoSelect={(artigo) => {
                setIsQuestoesOpen(false);
                setOpenArtigoPraticarMode('questoes');
                openArtigoWithRecent(artigo);
              }}
            />
          </motion.div>
        )}
      </AnimatePresence>
      <LocalSearchOverlay
        open={isLocalSearchOpen}
        onClose={() => setIsLocalSearchOpen(false)}
        leiNome={selectedLeiNome}
        leiThemeColor={leiAccent || '#c2274a'}
        artigos={artigos}
        capituloGroups={capituloGroups}
        recentes={recentIds.map(id => findArtigoInList(artigos, id)).filter(Boolean) as typeof artigos}
        onClearRecentes={() => {
          setRecentIds([]);
          try {
            if (selectedTabelaNome) localStorage.removeItem(`recentes_artigos_${selectedTabelaNome}`);
            if (selectedLeiId) localStorage.removeItem(`recentes_artigos_${selectedLeiId}`);
          } catch {}
        }}
        onArtigoSelect={(artigo) => {
          setIsLocalSearchOpen(false);
          openArtigoWithRecent(artigo);
        }}
      />
    </>
  );

  return (
      <div className={`min-h-dvh bg-background lg:pb-0 ${focusMode ? 'pb-8' : 'pb-8 lg:pl-[340px] xl:pl-[360px]'}`}>
        {/* Desktop dentro da lei: capitulos ocupando a esquerda inteira
            ate a base, sem faixa de icones e sem o menu padrao */}
        {!focusMode && createPortal(
          <aside aria-label="Capítulos da lei" className="fixed inset-y-0 left-0 z-40 hidden w-[340px] xl:w-[360px] border-r border-border bg-card lg:block">
            {chaptersPanel}
          </aside>,
          document.body,
        )}
        {/* Botão flutuante — Voltar (desce junto ao scrollar, com visual ofuscado e reflexo periódico a cada 5s) */}
        <button
          type="button"
          onClick={goBack}
          aria-label="Voltar"
          className={`fixed left-[calc(1rem+var(--sai-left,0px))] top-[calc(var(--sai-top,0px)+12px)] z-50 w-12 h-12 rounded-full flex lg:hidden items-center justify-center active:scale-95 transition-[transform,opacity] duration-300 touch-manipulation select-none overflow-hidden ${
            isScrolled
              ? 'bg-black/85 backdrop-blur-2xl border border-white/35 shadow-[0_12px_36px_rgba(0,0,0,0.75)] ring-1 ring-white/20 scale-[1.02]'
              : 'bg-black/40  border border-white/25 shadow-[0_8px_24px_rgba(0,0,0,0.35)]'
          }`}
        >
          <ArrowLeft className="w-6 h-6 text-white drop-shadow relative z-10" />
          {isScrolled && (
            <span className="pointer-events-none absolute inset-0 overflow-hidden rounded-full" aria-hidden="true">
              <span className="back-button-sheen" />
            </span>
          )}
        </button>

        {/* Cabecalho fino fixo do desktop acima do painel da lei: trilha
            de onde a pessoa esta e voltar para o inicio sempre visiveis
            ao rolar. Fica dentro da coluna principal, sem cobrir os
            capitulos da esquerda, e a busca flutuante desce para baixo
            dele no desktop. */}
        <header className="sticky top-0 z-40 hidden h-[52px] items-center gap-3 border-b border-white/[0.07] bg-background px-6 lg:flex">
          <nav aria-label="Trilha de navegação" className="flex min-w-0 flex-1 items-center gap-1.5 text-[13px] font-body">
            <button type="button" onClick={() => navigate('/')} className="shrink-0 rounded-md px-1.5 py-1 font-medium text-muted-foreground transition hover:bg-white/[0.06] hover:text-white cursor-pointer">Início</button>
            <ChevronRight className="h-3.5 w-3.5 shrink-0 text-muted-foreground/60" aria-hidden="true" />
            <button type="button" onClick={() => navigate(tipo === 'codigo' ? '/legislacao/codigos' : tipo === 'estatuto' ? '/legislacao/estatutos' : `/legislacao/${rawTipo || tipo || ''}`)} className="shrink-0 rounded-md px-1.5 py-1 font-medium text-muted-foreground transition hover:bg-white/[0.06] hover:text-white cursor-pointer">Leis</button>
            <ChevronRight className="h-3.5 w-3.5 shrink-0 text-muted-foreground/60" aria-hidden="true" />
            <span aria-current="page" className="truncate px-1.5 py-1 font-semibold text-white">{selectedLeiNome}</span>
          </nav>
          <button
            type="button"
            onClick={() => navigate('/')}
            className="btn-shine-loop flex shrink-0 items-center gap-2 rounded-full bg-primary px-4 py-2 text-[13px] font-semibold text-primary-foreground shadow-lg transition hover:brightness-110 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/70 active:scale-[0.98] cursor-pointer"
          >
            <Home className="relative z-10 h-4 w-4" strokeWidth={2.4} />
            <span className="relative z-10">Voltar para o início</span>
          </button>
        </header>

        {/* Painel hero estilo Home — corte diagonal amarelo + imagem da lei */}
        {!focusMode && (() => {
          const cover = getLeiCover(selectedLeiId, tipo);
          const selectedLei = leis.find(l => l.id === selectedLeiId);
          const planaltoUrl = (selectedLei as any)?.url_planalto;
          const baseColor = getLeiColor(selectedLeiId, tipo);
          const pillAcaoDesktop = 'flex h-11 shrink items-center gap-1.5 whitespace-nowrap rounded-full border border-white/25 bg-black/65 px-3 text-xs font-semibold text-white shadow-lg transition hover:bg-black/80 active:scale-95 cursor-pointer xl:gap-2 xl:px-4 xl:text-[13px]';
          return (
            <div
              className="relative overflow-hidden rounded-b-[2rem] shadow-2xl shadow-black/60 flex flex-col z-20 pt-[var(--sai-top,0px)] min-h-[calc(250px+var(--sai-top,0px))] sm:min-h-[calc(265px+var(--sai-top,0px))] lg:min-h-[225px] lg:max-h-[235px]"
              style={{
                transform: 'translateZ(0)',
                backgroundColor: '#050505',
              }}
            >
              {/* Imagem de capa da lei (lado direito) — animação de entrada igual à da Biblioteca Jurídica */}
              <div className="absolute inset-0 overflow-hidden pointer-events-none z-0 lg:hidden">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={`lei-cover-${selectedLeiId || tipo}`}
                    initial={{ opacity: 0, scale: 1.03 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 1.2, ease: 'easeOut' }}
                    className="absolute inset-0"
                  >
                    <picture>
                      <img
                        src={cover}
                        srcSet={getLeiCoverSrcSet(selectedLeiId, tipo)}
                        sizes="100vw"
                        alt={`Capa — ${selectedLeiNome}`}
                        loading="eager"
                        decoding="async"
                        fetchPriority="high"
                        className="absolute inset-0 w-full h-full object-cover object-top lg:object-center select-none"
                      />
                    </picture>
                  </motion.div>
                </AnimatePresence>
              </div>

              {/* Desktop: mesma linguagem do painel do inicio, imagem da lei ofuscada e integrada ao fundo na cor da lei */}
              <div className="absolute inset-0 overflow-hidden pointer-events-none z-0 hidden lg:block" aria-hidden="true">
                <div className="absolute inset-0" style={{ background: `linear-gradient(100deg, ${shade(baseColor, -0.82)} 0%, ${shade(baseColor, -0.66)} 46%, ${shade(baseColor, -0.5)} 100%)` }} />
                <img src={getLeiDesktopImage(selectedLeiId, tipo)} srcSet={getLeiDesktopImageSrcSet(selectedLeiId, tipo)} sizes="(min-width: 1600px) 1600px, 100vw" alt="" loading="eager" decoding="async" fetchPriority="high" style={isLeiDesktopPilot(selectedLeiId) ? { objectPosition: '72% 42%' } : undefined} className={`absolute inset-0 h-full w-full object-cover object-center select-none ${isLeiDesktopPilot(selectedLeiId) ? 'opacity-[0.92]' : 'opacity-[0.68]'}`} />
                <div className="absolute inset-0" style={{ background: `linear-gradient(90deg, ${shade(baseColor, -0.82)}D9 0%, ${shade(baseColor, -0.72)}A6 38%, ${shade(baseColor, -0.58)}40 72%, ${shade(baseColor, -0.75)}59 100%)` }} />
              </div>

              {/* Desktop: brilho subindo de baixo para cima com icones de direito surgindo, mesma animacao do inicio na cor da lei */}
              <HomeAmbientGlow accentColor={baseColor} active={glowReady} className="z-[5] hidden lg:block" />

              {/* Onda 3D Fluida e Animada na base (substitui o painel diagonal rígido) */}
              <div className="lg:hidden"><HeroAnimatedWave themeColor={baseColor} /></div>

              {/* Botão flutuante — Planalto no topo direito do painel */}
              {planaltoUrl && (
                <a
                  href={planaltoUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  title="Texto Oficial no Planalto"
                  aria-label="Abrir texto oficial no Planalto"
                  className="absolute right-[calc(1rem+var(--sai-right,0px))] top-[calc(var(--sai-top,0px)+12px)] z-20 w-12 h-12 rounded-full flex lg:hidden items-center justify-center bg-black/65 hover:bg-black/80 border border-white/25 text-white shadow-[0_8px_24px_rgba(0,0,0,0.35)] active:scale-95 transition-transform touch-manipulation select-none"
                >
                  <ExternalLink className="w-5 h-5 drop-shadow" strokeWidth={2.2} />
                </a>
              )}

              {/* Conteúdo: Título da lei no lado esquerdo */}
              <div className="relative z-10 pt-16 sm:pt-20 flex-1 flex flex-col justify-end px-5 sm:px-6 pb-6 max-w-[60%] lg:hidden">

                {selectedLei && (selectedLei as any).sigla ? (
                  <>
                    <h1 className="font-display text-white text-3xl sm:text-4xl md:text-5xl font-black uppercase tracking-widest leading-none drop-shadow-sm mb-1.5">
                      {(selectedLei as any).sigla}
                    </h1>
                    <p className="text-white/90 text-sm sm:text-base font-medium leading-snug uppercase tracking-wide">
                      {selectedLeiNome}
                    </p>
                  </>
                ) : (
                  <h1 className="font-display text-white text-xl sm:text-2xl md:text-3xl font-bold uppercase tracking-wide leading-tight drop-shadow-sm">
                    {selectedLeiNome}
                  </h1>
                )}
                {selectedLeiDescricao && (
                  <p className="text-white/75 text-[11px] sm:text-xs mt-1.5 leading-snug line-clamp-2">
                    {selectedLeiDescricao}
                  </p>
                )}

              </div>

              {/* Desktop: so a identificacao da lei, sem logo do aplicativo */}
              {(() => {
                const sigla = ((selectedLei as any)?.sigla || '') as string;
                const SIGLAS_CURTAS = ['CF/88','CPC','CPP','CP','CC','CLT','CDC','CTN','CTB','CPM','CPPM','CE','CBA','CCom','CMin','CAgua','ECA','EOAB','LGPD','LINDB','LRF','LDB','LOAS','LAI','LIA','MCI','ADPF'];
                const mostrarSigla = SIGLAS_CURTAS.includes(sigla) || ((tipo === 'codigo' || tipo === 'constituicao') && /^[A-Z]{2,5}$/.test(sigla));
                return (
                  <div className="relative z-10 hidden lg:flex flex-1 items-center w-full max-w-[1360px] mx-auto pl-10 pr-10 pt-5 pb-16">
                    <div className="min-w-0 max-w-[640px]">
                      {mostrarSigla ? (
                        <>
                          <h1 className="font-display text-white text-[40px] xl:text-[44px] font-black uppercase tracking-widest leading-none drop-shadow-sm">{sigla}</h1>
                          <p className="text-white/90 text-[13px] xl:text-sm font-semibold uppercase tracking-wide leading-snug mt-1.5 line-clamp-2">{selectedLeiNome}</p>
                        </>
                      ) : (
                        <h1 className="font-display text-white text-[26px] xl:text-[30px] font-bold leading-tight drop-shadow-sm line-clamp-2">{selectedLeiNome}</h1>
                      )}
                      {selectedLeiDescricao && (
                        <p className="text-white/75 text-xs mt-1.5 leading-snug line-clamp-1">{selectedLeiDescricao}</p>
                      )}
                    </div>
                  </div>
                );
              })()}

              {/* Ações rápidas na base direita do painel (igual aos 3 botões da Home): Favoritos, Anotações e Novidades */}
              <div className="absolute bottom-5 right-4 z-20 flex items-center gap-2.5 lg:hidden">
                <button
                  type="button"
                  onClick={() => setOverlayPanel('fav')}
                  title="Artigos Favoritos"
                  aria-label="Artigos Favoritos"
                  className="grid w-12 h-12 shrink-0 place-items-center rounded-full bg-black/65 border border-white/25 text-white shadow-lg transition-transform hover:bg-black/80 active:scale-95 cursor-pointer"
                >
                  <Heart className="w-6 h-6" strokeWidth={2.2} />
                </button>
                <button
                  type="button"
                  onClick={() => setOverlayPanel('anotacoes')}
                  title="Anotações"
                  aria-label="Anotações"
                  className="grid w-12 h-12 shrink-0 place-items-center rounded-full bg-black/65 border border-white/25 text-white shadow-lg transition-transform hover:bg-black/80 active:scale-95 cursor-pointer"
                >
                  <StickyNote className="w-6 h-6" strokeWidth={2.2} />
                </button>
                <button
                  type="button"
                  onClick={() => setOverlayPanel('novidades')}
                  title="Novidades e Alterações"
                  aria-label="Novidades e Alterações"
                  className="grid w-12 h-12 shrink-0 place-items-center rounded-full bg-black/65 border border-white/25 text-white shadow-lg transition-transform hover:bg-black/80 active:scale-95 cursor-pointer"
                >
                  <History className="w-6 h-6" strokeWidth={2.2} />
                </button>
              </div>

              {/* Desktop: as quatro acoes expandidas com texto, na mesma linha */}
              <div className="absolute bottom-5 right-6 z-20 hidden max-w-[calc(100%-3rem)] flex-nowrap items-center justify-end gap-2 lg:flex">
                <button type="button" onClick={() => setOverlayPanel('fav')} title="Artigos Favoritos" aria-label="Artigos Favoritos" className={pillAcaoDesktop}>
                  <Heart className="h-[18px] w-[18px] shrink-0" strokeWidth={2.2} />
                  <span>Favoritar</span>
                </button>
                <button type="button" onClick={() => setOverlayPanel('anotacoes')} title="Anotações" aria-label="Anotações" className={pillAcaoDesktop}>
                  <StickyNote className="h-[18px] w-[18px] shrink-0" strokeWidth={2.2} />
                  <span>Anotações</span>
                </button>
                <button type="button" onClick={() => setOverlayPanel('novidades')} title="Novidades e Alterações" aria-label="Novidades e Alterações" className={pillAcaoDesktop}>
                  <History className="h-[18px] w-[18px] shrink-0" strokeWidth={2.2} />
                  <span>Atualizações</span>
                </button>
                {planaltoUrl && (
                  <a href={planaltoUrl} target="_blank" rel="noopener noreferrer" title="Texto Oficial no Planalto" aria-label="Abrir texto oficial no Planalto" className={pillAcaoDesktop}>
                    <ExternalLink className="h-[18px] w-[18px] shrink-0" strokeWidth={2.2} />
                    <span>Ver no Planalto</span>
                  </a>
                )}
              </div>
            </div>
          );
        })()}

        <Dialog open={showEmentaDialog} onOpenChange={setShowEmentaDialog}>
          <DialogContent className="max-w-lg border-red-400/30 bg-gradient-to-b from-red-950/60 to-background/95  shadow-2xl">
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2 text-red-200 font-bold tracking-wide">
                <ScrollText className="w-4 h-4 text-red-400" />
                Ementa Oficial
              </DialogTitle>
            </DialogHeader>
            <div className="py-2">
              <p className="text-sm md:text-base italic leading-relaxed text-red-100/95 whitespace-pre-line border-l-2 border-red-500/40 pl-3.5">
                {selectedLeiEmenta || selectedLeiDescricao || `${selectedLeiNome} — Legislação federal consolidada.`}
              </p>
            </div>
          </DialogContent>
        </Dialog>


        {/* Status bar blur shield durante a rolagem dos artigos */}
        <div className="fixed top-0 left-0 right-0 h-[var(--sai-top,0px)] bg-background/95  z-30 pointer-events-none" aria-hidden="true" />

        <div id="lei-conteudo" className={`mx-auto px-2 sm:px-4 md:px-6 pt-4 pb-[calc(2.5rem+var(--sai-bottom,0px)+var(--active-mini-player-offset,0px))] space-y-5 scroll-mt-2 ${isDesktop ? 'max-w-[1080px]' : 'max-w-5xl'}`} style={{ fontSize: `${fontSizeScale || 1}rem` }}>

          {/* Bloco de busca compacto + Recentes + Strip de Ferramentas + Barra de Leitura */}
          {!focusMode && (
          <div className="space-y-4">
            {/* Bloco Cinza de Busca encaixado atrás do painel (com Recentes integrados) */}
            <div ref={searchBarRef} className="relative overflow-hidden -mx-2 sm:-mx-4 md:-mx-6 -mt-12 px-4 sm:px-6 pt-14 pb-4 bg-[#141416] rounded-b-[2rem]">
              <HomeAmbientGlow variant="silver" active={glowReady} className="z-0" />
              <div className="relative z-10 flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
                <div className="min-w-0">
                  <h2 className="font-body text-[16px] font-medium tracking-wide text-white/95">Tudo do Direito, em segundos</h2>
                  <p className="mt-0.5 font-body text-[12.5px] text-white/50">Busque rapidamente por número do artigo, sigla do código ou palavra-chave</p>
                </div>
                <button
                  type="button"
                  onClick={() => setIsLocalSearchOpen(true)}
                  aria-label="Pesquisar nesta legislação"
                  className="flex w-full items-center justify-between gap-3 overflow-hidden rounded-full border border-white/15 bg-[#09090B] px-4 py-3 text-left shadow-lg transition-transform hover:border-white/30 active:scale-[0.98] cursor-pointer md:max-w-[520px]"
                >
                  <span className="flex min-w-0 items-center gap-3">
                    <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-primary shadow-sm">
                      <Search className="h-4 w-4 text-primary-foreground" strokeWidth={2.4} />
                    </span>
                    <span className="truncate font-body text-[13.5px] text-white/60">Digite lei, artigo ou tema...</span>
                  </span>
                  <span className="hidden shrink-0 rounded-full border border-white/10 bg-white/[0.06] px-2.5 py-1 font-mono text-[11px] text-white/45 sm:block">Ctrl + K</span>
                </button>
              </div>

              {/* Recentes integrados dentro do bloco de busca */}
              {recentIds.length > 0 && (
                <div className="relative z-10 mt-3 -ml-4 -mr-4 sm:-ml-6 sm:-mr-6">
                  <div className="flex items-center gap-2 overflow-x-auto pl-4 pr-0 sm:pl-6 sm:pr-0 no-scrollbar snap-x snap-mandatory">
                    <span className="shrink-0 text-[10px] font-bold uppercase tracking-wider text-white/45 mr-0.5">
                      Recentes:
                    </span>
                    {recentIds.slice(0, 15).map(id => {
                      const artigo = findArtigoInList(artigos, id);
                      if (!artigo) return null;
                      const numText = artigo.numero.toLowerCase().includes('art') ? artigo.numero : `Art. ${artigo.numero}`;
                      const lightColor = shade(leiAccent || '#EF4444', 0.65);
                      return (
                        <button
                          key={id}
                          onClick={() => openArtigoWithRecent(artigo)}
                          className="snap-start shrink-0 flex items-center justify-center active:scale-95 transition-transform rounded-full px-3 py-1 border text-[11.5px] font-display font-bold whitespace-nowrap"
                          style={{
                            backgroundColor: `${leiAccent}22`,
                            borderColor: `${leiAccent}45`,
                            color: lightColor,
                          }}
                        >
                          {numText}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>

            {/* Strip horizontal das 6 Ferramentas da Lei — oculto temporariamente */}
            {false && (
              <LawToolsGrid
                accentColor={leiAccent}
                onSelect={(tool) => {
                  if (tool === 'audioleis') setIsAudioaulasOpen(true);
                  else if (tool === 'licoes') setIsLicoesOpen(true);
                  else if (tool === 'flashcards') setIsFlashcardsOpen(true);
                  else if (tool === 'questoes') setIsQuestoesOpen(true);
                  else if (tool === 'favoritos') setOverlayPanel('fav');
                  else if (tool === 'anotacoes') setOverlayPanel('anotacoes');
                  else if (tool === 'mapas') setIsMapasOpen(true);
                  else if (tool === 'resumos') setIsResumosOpen(true);
                }}
              />
            )}

            <div className="h-px bg-white/10 mx-1" aria-hidden="true" />

            {/* Menu de alternância simétrico (mesmo tamanho): Artigos | Capítulos | Ementa */}
            {!focusMode && !isDesktop && (
              <div className="px-2 sm:px-0">
                <div className="grid grid-cols-3 p-1 rounded-full bg-[#1C1C1E] border border-white/10 gap-1 w-full">
                  <button
                    type="button"
                    onClick={() => setActiveTab('art')}
                    className={`min-h-[40px] px-2 rounded-full flex items-center justify-center gap-1.5 text-[12px] font-card font-semibold whitespace-nowrap transition-[transform,opacity] cursor-pointer ${
                      activeTab !== 'cap'
                        ? 'bg-primary text-primary-foreground shadow-sm'
                        : 'text-white/70 hover:text-white'
                    }`}
                  >
                    <ScrollText className="w-3.5 h-3.5 shrink-0" />
                    <span className="truncate">Artigos</span>
                    {artigos.length > 0 && (
                      <span className="opacity-75 text-[10px]">({artigos.length})</span>
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveTab('cap')}
                    className={`min-h-[40px] px-2 rounded-full flex items-center justify-center gap-1.5 text-[12px] font-card font-semibold whitespace-nowrap transition-[transform,opacity] cursor-pointer ${
                      activeTab === 'cap'
                        ? 'bg-primary text-primary-foreground shadow-sm'
                        : 'text-white/70 hover:text-white'
                    }`}
                  >
                    <BookOpen className="w-3.5 h-3.5 shrink-0" />
                    <span className="truncate">Capítulos</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowEmentaDialog(true)}
                    className="min-h-[40px] px-2 rounded-full flex items-center justify-center gap-1.5 text-[12px] font-card font-semibold text-white/75 hover:text-white hover:bg-white/[0.06] whitespace-nowrap active:scale-95 transition-[transform,opacity] cursor-pointer"
                  >
                    <ScrollText className="w-3.5 h-3.5 shrink-0" />
                    <span className="truncate">Ementa</span>
                  </button>
                </div>
              </div>
            )}

          </div>
          )}

          {/* Busca flutuante ao rolar, desktop e mobile, abre a pesquisa da lei.
              Sempre montada, animada so por transform e opacidade, sem
              AnimatePresence: montar e desmontar a cada troca de lei podia
              travar na saida e nao voltar na lei seguinte. Portal para o
              body para o fixed nao ficar preso ao contenedor animado da
              pagina, que vira referencia do posicionamento fixo. */}
          {createPortal(
            <div
              aria-hidden={!stickySearch}
              className={`fixed inset-x-0 top-[calc(var(--sai-top,0px)+10px)] lg:top-[62px] z-[80] px-4 pointer-events-none ${focusMode ? 'lg:left-6' : 'lg:left-[364px] xl:left-[384px]'} lg:right-6 lg:px-0 transition-[opacity,transform] duration-150 ease-out will-change-transform ${stickySearch ? 'translate-y-0 opacity-100' : '-translate-y-2.5 opacity-0'}`}
            >
              <button
                type="button"
                onClick={() => setIsLocalSearchOpen(true)}
                aria-label="Pesquisar artigo, inciso ou tema"
                tabIndex={stickySearch ? 0 : -1}
                className={`${stickySearch ? 'pointer-events-auto' : 'pointer-events-none'} mx-auto flex w-full max-w-xl items-center gap-3 rounded-full border border-white/30 bg-black px-4 py-3 text-left shadow-[0_18px_44px_rgba(0,0,0,0.85)] ring-1 ring-white/10 transition-transform duration-150 hover:scale-[1.01] active:scale-[0.98] cursor-pointer will-change-transform`}
              >
                <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-primary shadow-sm">
                  <Search className="h-4 w-4 text-primary-foreground" strokeWidth={2.4} />
                </span>
                <span className="truncate font-body text-sm font-medium text-white/90">Pesquisar artigo, inciso ou tema...</span>
                <span className="ml-auto hidden shrink-0 rounded-md border border-white/30 px-1.5 py-0.5 text-[10px] font-semibold text-white/70 lg:block">Ctrl+K</span>
              </button>
            </div>,
            document.body,
          )}

          {/* Lista entra junto com fade curto e sem atraso artificial */}
          <motion.div
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.2, ease: [0.22, 0.61, 0.36, 1] }}
          >
            {articlesContent}
          </motion.div>
        </div>

        {/* Voltar ao topo, sempre montado, portal para o body pelo mesmo
            motivo da busca flutuante */}
        {createPortal(
        <button
          type="button"
          onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
          aria-label="Voltar ao topo"
          title="Voltar ao topo"
          aria-hidden={!showScrollTop}
          tabIndex={showScrollTop ? 0 : -1}
          className={`fixed bottom-[calc(6rem+var(--sai-bottom,0px)+var(--active-mini-player-offset,0px))] lg:bottom-20 right-[calc(1rem+var(--sai-right,0px))] lg:right-6 z-[90] grid h-12 w-12 place-items-center rounded-full border border-white/25 bg-primary text-primary-foreground shadow-[0_12px_32px_rgba(0,0,0,0.55)] transition-[opacity,transform] duration-300 ease-out will-change-transform hover:scale-105 active:scale-95 ${showScrollTop ? 'translate-y-0 opacity-100 pointer-events-auto' : 'translate-y-3 opacity-0 pointer-events-none'}`}
        >
          <ArrowUp className="h-5 w-5" strokeWidth={2.4} />
        </button>,
        document.body,
        )}

        {isDesktop && (
          <div ref={controlesLeituraRef} className={`fixed bottom-5 right-6 z-40 flex items-center gap-2 transition-[transform,opacity] ${controlesVisiveis ? '' : 'lei-controles-pausados'}`}>
            <div className="flex bg-[#161618]/90  border border-white/15 shadow-xl rounded-full overflow-hidden">
              <button
                onClick={() => setFontSizeScale(Math.max(0.8, (fontSizeScale || 1) - 0.1))}
                className="lei-controle-shine w-10 h-10 flex items-center justify-center text-white hover:bg-white/15 transition-[transform,opacity] font-display font-bold text-xs cursor-pointer"
                title="Diminuir Fonte"
              >
                A-
              </button>
              <div className="w-px bg-white/10" />
              <button
                onClick={() => setFontSizeScale(Math.min(1.5, (fontSizeScale || 1) + 0.1))}
                className="lei-controle-shine lei-controle-shine-atraso-1 w-10 h-10 flex items-center justify-center text-white hover:bg-white/15 transition-[transform,opacity] font-display font-bold text-sm cursor-pointer"
                title="Aumentar Fonte"
              >
                A+
              </button>
            </div>
            <button
              onClick={() => setFocusMode(!focusMode)}
              title={focusMode ? "Sair do Modo Compacto" : "Modo Compacto"}
              className="lei-controle-shine lei-controle-shine-atraso-2 w-10 h-10 rounded-full flex items-center justify-center bg-[#161618]/90  border border-white/15 shadow-xl text-white hover:bg-white/15 transition-[transform,opacity] cursor-pointer"
            >
              {focusMode ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
            </button>
          </div>
        )}

        <ArtigoBottomSheet
          artigo={openArtigo}
          initialTab={openFromNovidades ? 'historico' : 'artigo'}
          initialPraticarMode={openArtigoPraticarMode}
          onClose={() => { setOpenArtigo(null); setOpenFromNovidades(false); setOpenModInfo(null); setSearchQuery(''); setOpenArtigoPraticarMode(null); }}
          forceShowRedacao={openFromNovidades}
          isFromNovidades={openFromNovidades}
          modificationInfo={openModInfo}
          isFavorito={openArtigo ? isArtigoFav(openArtigo) : false}
          onToggleFavorito={() => openArtigo && toggleFavorito(openArtigo.id)}
          showNomenJuris={selectedLeiId === 'cp' || selectedLeiId === 'cpm'}
          tabelaNome={selectedTabelaNome || undefined}
          leiSlug={selectedLeiId || undefined}
          onNext={filteredArtigos ? () => {
            const idx = filteredArtigos.findIndex((a) => a.id === openArtigo?.id);
            if (idx >= 0 && idx < filteredArtigos.length - 1) {
              openArtigoWithRecent(filteredArtigos[idx + 1]);
            }
          } : undefined}
          onPrev={filteredArtigos ? () => {
            const idx = filteredArtigos.findIndex((a) => a.id === openArtigo?.id);
            if (idx > 0) {
              openArtigoWithRecent(filteredArtigos[idx - 1]);
            }
          } : undefined}
          breadcrumb={(() => {
            try {
              if (!openArtigo) return null;
              const idx = artigos.findIndex(a => a.id === openArtigo.id);
              if (idx < 0) return null;
              const LEVELS = ['LIVRO', 'PARTE', 'TITULO', 'CAPITULO', 'SECAO', 'SUBSECAO'] as const;
              type Level = typeof LEVELS[number];
              const normalize = (s: string) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toUpperCase();
              const detectLevel = (num: string): Level | null => {
                const n = normalize(num || '');
                for (const l of LEVELS) {
                  if (new RegExp('^' + l + '\\b').test(n)) return l;
                }
                return null;
              };
              const found: { [K in Level]?: { head: string; desc?: string } } = {};
              for (let i = idx - 1; i >= 0; i--) {
                const a = artigos[i] as any;
                const num: string = a?.numero || '';
                const level = detectLevel(num);
                if (!level || found[level]) continue;
                const rawText: string = (a?.caput || a?.texto || num || '').toString();
                const lines = rawText.split('\n').map((s: string) => s.trim()).filter(Boolean);
                const head = (lines[0] || num).toUpperCase();
                const desc = lines.slice(1).join(' — ');
                found[level] = { head, desc: desc || undefined };
              }
              const ordered = LEVELS.filter(l => found[l]);
              if (ordered.length === 0) return null;
              const child = ordered[ordered.length - 1];
              const parent = ordered.length > 1 ? ordered[ordered.length - 2] : undefined;
              const childEntry = found[child];
              const parentEntry = parent ? found[parent] : undefined;
              return {
                parte: parentEntry ? parentEntry.head : undefined,
                titulo: childEntry ? childEntry.head : undefined,
                tituloDesc: childEntry ? childEntry.desc : undefined,
              };
            } catch (e) {
              console.warn('breadcrumb build failed', e);
              return null;
            }
          })()}
        />
        {selectedTabelaNome && (
          <GrafoOverlay
            open={showGrafo}
            onClose={() => setShowGrafo(false)}
            tabelaNome={selectedTabelaNome}
            leiNome={selectedLeiNome || undefined}
          />
        )}

        {/* Footer bottom nav — portal evita ficar preso na transição da página */}
        {typeof document !== 'undefined' && createPortal(footerBottomNav, document.body)}
        {typeof document !== 'undefined' && createPortal(footerOverlayPanels, document.body)}

        <PremiumGate open={showPremiumGate} onClose={() => setShowPremiumGate(false)} feature={premiumGateFeature} description={premiumGateDesc} />

        <OcrScanner
          open={ocrOpen}
          onClose={() => setOcrOpen(false)}
          leiNome={selectedLeiNome}
          leiSlug={selectedTabelaNome}
          onArtigoSelect={(numero) => {
            const clean = String(numero).replace(/[^\d]/g, '');
            const found = artigos.find(a => String(a.numero).replace(/[^\d]/g, '') === clean);
            if (found) {
              openArtigoWithRecent(found);
            } else {
              setSearchQuery(clean);
              handleSearch(clean);
            }
          }}
        />

        <NovidadeDetalheSheet
          open={!!selectedNovidade}
          onClose={() => setSelectedNovidade(null)}
          artigo={selectedNovidade?.artigo}
          tipo={selectedNovidade?.tipo || ''}
          referencia={selectedNovidade?.referencia || ''}
          leiNome={selectedNovidade?.leiNome || ''}
          parteModificada={selectedNovidade?.parteModificada || ''}
          textoAnterior={selectedNovidade?.textoAnterior}
          onGoToArtigo={() => {
            if (selectedNovidade) {
              setOverlayPanel(null);
              setOpenFromNovidades(true);
              // Find full item from db/artigos logic to get lines modified if needed,
              // but we can pass basic info to openModInfo
              setOpenModInfo({
                tipo: selectedNovidade.tipo,
                referencia: selectedNovidade.referencia,
                leiNome: selectedNovidade.leiNome,
                parteModificada: selectedNovidade.parteModificada,
                linhasModificadas: [] // optional
              });
              setOpenArtigo(selectedNovidade.artigo);
              openArtigoWithRecent(selectedNovidade.artigo);
              setSelectedNovidade(null);
            }
          }}
        />

        <NovidadeDetalheSheet
          open={!!selectedNovidade}
          onClose={() => setSelectedNovidade(null)}
          artigo={selectedNovidade?.artigo}
          tipo={selectedNovidade?.tipo || ''}
          referencia={selectedNovidade?.referencia || ''}
          leiNome={selectedNovidade?.leiNome || ''}
          parteModificada={selectedNovidade?.parteModificada || ''}
          textoAnterior={selectedNovidade?.textoAnterior}
          onGoToArtigo={() => {
            if (selectedNovidade) {
              setOverlayPanel(null);
              setOpenFromNovidades(true);
              setOpenModInfo({
                tipo: selectedNovidade.tipo,
                referencia: selectedNovidade.referencia,
                leiNome: selectedNovidade.leiNome,
                parteModificada: selectedNovidade.parteModificada,
                linhasModificadas: []
              });
              openArtigoWithRecent(selectedNovidade.artigo);
              setSelectedNovidade(null);
            }
          }}
        />

        {isGlobalSearchOpen && (
          <SearchOverlay 
            open={isGlobalSearchOpen} 
            onClose={() => setIsGlobalSearchOpen(false)} 
            onSelectLei={handleSearchSelectLei} 
          />
        )}
      </div>
    );
  }

  // Nenhuma tela de lista intermediária: qualquer categoria sem lei selecionada
  // (e sem slug pendente de resolução) volta para a home.
  if ((leiSlugParam || tipo === 'constituicao') && !selectedLeiId) {
    // Aguardando o efeito resolver o slug em uma lei do catálogo.
    return (
      <div className="min-h-dvh bg-background">
        <RouteSkeleton pathname={location.pathname} desktop={isDesktop} />
        <PremiumGate open={showPremiumGate} onClose={() => setShowPremiumGate(false)} feature={premiumGateFeature} description={premiumGateDesc} />
      </div>
    );
  }

  if (!leiSlugParam && (tipo === 'codigo' || rawTipo === 'codigos')) {
    return <Navigate to="/legislacao/codigos" replace />;
  }
  if (!leiSlugParam && (tipo === 'estatuto' || rawTipo === 'estatutos')) {
    return <Navigate to="/legislacao/estatutos" replace />;
  }

  return <Navigate to="/" replace />;
  };

export default CategoriaLegislacao;
