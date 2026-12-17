import { useState, useEffect, useRef, useMemo, useDeferredValue, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Search, Clock, Mic, MicOff, X, Heart,
  Landmark, Swords, Users, Gavel, Coins, ShieldCheck, Briefcase, Car, Vote,
  Shield, TreePine, Anchor, Pickaxe, Radio, Plane, Droplets,
  Baby, UserCheck, Accessibility, HandHeart, Building2, Target, GraduationCap,
  Star, Sprout, Globe2, Tent, Mountain, Palette, Store, Ribbon,
  Lock, HeartHandshake, Pill, AlertTriangle, Phone, UserCog, FileWarning,
  FileText, ScrollText, Handshake, SquareStack, Wifi, BookMarked,
  ChevronDown, ChevronRight, Hash, Type, type LucideIcon,
} from 'lucide-react';
import type { LeiCatalogItem } from '@/data/leisCatalog';

import { useFuzzySearch } from '@/hooks/useFuzzySearch';
import SearchBlackHoleVortex from './SearchBlackHoleVortex';
import SearchNumericKeypad from './SearchNumericKeypad';
import SearchTopLeisOrbit from './SearchTopLeisOrbit';
import { useVoiceInput } from '@/hooks/useVoiceInput';
import { useKeyboardHeight, scrollCampoParaVisivel } from '@/hooks/useKeyboardListeners';
import { track } from '@/lib/analyticsEvents';
import { haptic } from '@/lib/nativeHaptics';

import { LEIS_CATALOG } from '@/data/leisCatalog';
import { getRecentes, getPopularLeiIds, bumpLeiSearch, pushRecente, LEIS_RECENTES_EVENT, type LeiRecente } from '@/lib/leisRecentes';
import { getFavoritos, isFavorito, toggleFavorito, LEIS_FAVORITOS_EVENT, type LeiFavorita } from '@/lib/leisFavoritos';
import ConteudoBusca from './ConteudoBusca';
import { useBuscaArtigosTermo, type ArtigoTermoResultado } from '@/hooks/useBuscaArtigosTermo';
import { fetchTabelasComArtigo } from '@/services/legislacaoService';
import HomeAmbientGlow from './home/HomeAmbientGlow';
import { useOverlayRegistration } from '@/lib/overlayStack';

const LEI_ICON_MAP: Record<string, LucideIcon> = {
  cf88: Landmark,
  cp: Swords, cc: Users, cpc: Gavel, cpp: Shield, ctn: Coins,
  cdc: ShieldCheck, clt: Briefcase, ctb: Car, ce: Vote,
  cpm: Shield, cppm: Shield, cflor: TreePine, ccom: Anchor,
  cba: Plane, cagua: Droplets, cmin: Pickaxe, ctel: Radio,
  eca: Baby, ei: UserCheck, epd: Accessibility, eir: HandHeart,
  ec: Building2, ed: Target, eoab: GraduationCap, et: Star,
  ej: Sprout, em: Shield, eind: Tent, eterra: Mountain,
  emig: Globe2, eref: Globe2, emet: Building2, emus: Palette,
  eme: Store, epc: Ribbon,
  lep: Lock, lmp: HeartHandshake, ld: Pill, loc: AlertTriangle,
  laa: FileWarning, lit: Phone, l8112: UserCog, lia: FileWarning,
  nll: FileText, lms: ScrollText, lacp: Handshake, lje: SquareStack,
  lgpd: ShieldCheck, mci: Wifi,
};

const DEFAULT_LEI_ICON: LucideIcon = BookMarked;

function LeiIcon({ lei }: { lei: LeiCatalogItem }) {
  const Icon = LEI_ICON_MAP[lei.id] || DEFAULT_LEI_ICON;
  const color = lei.iconColor || 'hsl(var(--primary))';
  return (
    <div className="w-11 h-11 flex items-center justify-center shrink-0">
      <Icon className="w-6 h-6" style={{ color }} strokeWidth={1.4} />
    </div>
  );
}

interface SearchOverlayProps {
  open: boolean;
  onClose: () => void;
  onSelectLei: (lei: { tipo: string; leiId: string; nome: string; descricao: string; tabela_nome: string; artigoNumero?: string }) => void;
}

type SearchMode = 'todos' | 'constituicao' | 'codigo' | 'estatuto' | 'lei-especial' | 'previdenciario' | 'conteudo' | 'jurisprudencia' | 'favoritos';
type InputMode = 'numero' | 'lei' | 'palavra';

const DEFAULT_ORDER = ['cf88', 'cp', 'cc', 'cpc', 'cpp', 'ctn', 'cdc', 'clt', 'eca', 'ctb', 'ei', 'epd'];

const getRankedTopLeis = (limit = 8) => {
  const popularIds = getPopularLeiIds();
  const order = [...popularIds, ...DEFAULT_ORDER.filter((id) => !popularIds.includes(id))];
  const byId = new Map(LEIS_CATALOG.map((l) => [l.id, l]));
  const ranked: typeof LEIS_CATALOG = [];
  for (const id of order) {
    const lei = byId.get(id);
    if (lei && !ranked.includes(lei)) ranked.push(lei);
    if (ranked.length >= limit) break;
  }
  return ranked;
};

const sortByRelevance = <T extends { id: string }>(list: T[]) => {
  const popular = getPopularLeiIds();
  const order = [...popular, ...DEFAULT_ORDER.filter((id) => !popular.includes(id))];
  return [...list].sort((a, b) => {
    const ai = order.indexOf(a.id);
    const bi = order.indexOf(b.id);
    if (ai === -1 && bi === -1) return 0;
    if (ai === -1) return 1;
    if (bi === -1) return -1;
    return ai - bi;
  });
};

const ORDINAIS: Record<string, string> = {
  primeiro: '1', segundo: '2', terceiro: '3', quarto: '4', quinto: '5', sexto: '6',
  setimo: '7', sétimo: '7', oitavo: '8', nono: '9', decimo: '10', décimo: '10',
};
const expandOrdinalArtigo = (text: string) =>
  text.replace(
    /\b(art(?:igo)?\.?\s+)(primeiro|segundo|terceiro|quarto|quinto|sexto|s[eé]timo|oitavo|nono|d[eé]cimo)\b/gi,
    (_m, pre: string, w: string) => `${pre}${ORDINAIS[w.toLowerCase()] ?? w}`,
  );

const SearchOverlay = ({ open, onClose, onSelectLei }: SearchOverlayProps) => {
  const [inputMode, setInputMode] = useState<InputMode>('numero');
  const [query, setQuery] = useState('');
  const [numericSubmitted, setNumericSubmitted] = useState(false);
  const deferredQuery = useDeferredValue(query);
  const [mode, setMode] = useState<SearchMode>('todos');
  const [vortexReady, setVortexReady] = useState(false);

  const inputRef = useRef<HTMLInputElement>(null);
  const keyboardHeight = useKeyboardHeight(open);
  const baseQueryRef = useRef('');

  const voice = useVoiceInput((text) => {
    const base = baseQueryRef.current;
    setInputMode('palavra');
    setQuery((base ? base + ' ' : '') + text);
  });

  useEffect(() => {
    if (voice.listening) {
      const base = baseQueryRef.current;
      setQuery((base ? base + ' ' : '') + (voice.partial || ''));
    }
  }, [voice.partial, voice.listening]);

  const toggleVoice = () => {
    if (!voice.listening) baseQueryRef.current = query;
    voice.toggle();
  };

  const [favVersion, setFavVersion] = useState(0);
  useEffect(() => {
    const h = () => setFavVersion((v) => v + 1);
    window.addEventListener(LEIS_FAVORITOS_EVENT, h);
    return () => window.removeEventListener(LEIS_FAVORITOS_EVENT, h);
  }, []);

  // Ativa animações do buraco negro após o primeiro frame para abertura 60/120 FPS sem engasgo
  useEffect(() => {
    if (!open) {
      setVortexReady(false);
      return;
    }
    setQuery('');
    setMode('todos');
    setInputMode('numero');
    setNumericSubmitted(false);
    const raf = requestAnimationFrame(() => setVortexReady(true));
    return () => cancelAnimationFrame(raf);
  }, [open]);

  // Pilha central: Escape e voltar Android fecham so este topo.
  useOverlayRegistration(open, onClose, { lockScroll: false, manageFocus: false });

  const [recentLeis, setRecentLeis] = useState<LeiCatalogItem[]>([]);
  // Últimas pesquisas com lei e artigo, para o painel lateral do desktop.
  const [recentes, setRecentes] = useState<LeiRecente[]>([]);
  useEffect(() => {
    if (!open) return;
    const load = () => {
      const todos = getRecentes();
      setRecentes(todos);
      const seen = new Set<string>();
      const list: LeiCatalogItem[] = [];
      for (const r of todos) {
        if (seen.has(r.leiId)) continue;
        const lei = LEIS_CATALOG.find((l) => l.id === r.leiId);
        if (!lei) continue;
        seen.add(r.leiId);
        list.push(lei);
        if (list.length >= 8) break;
      }
      setRecentLeis(list);
    };
    load();
    window.addEventListener(LEIS_RECENTES_EVENT, load);
    return () => window.removeEventListener(LEIS_RECENTES_EVENT, load);
  }, [open]);

  useEffect(() => {
    const handler = (e: Event) => {
      const s = (e as CustomEvent<string>).detail;
      if (typeof s === 'string') {
        setInputMode('palavra');
        setQuery(s);
      }
    };
    window.addEventListener('search:sugestao', handler);
    return () => window.removeEventListener('search:sugestao', handler);
  }, []);

  const switchInputMode = (next: InputMode) => {
    if (next === inputMode) return;
    haptic.selection();
    setInputMode(next);
    setQuery('');
    setNumericSubmitted(false);
    setMode('todos');
    if (next !== 'numero') {
      // Foco seguro após renderização do campo de texto (evita resize jank)
      setTimeout(() => inputRef.current?.focus(), 160);
    }
  };

  const isLeisMode = !['conteudo', 'jurisprudencia', 'favoritos'].includes(mode);

  const leisParaFiltrar = useMemo(
    () => (isLeisMode ? (mode === 'todos' ? LEIS_CATALOG : LEIS_CATALOG.filter((l) => l.tipo === mode)) : []),
    [isLeisMode, mode],
  );

  const topOrbitLeis = useMemo(() => (open ? getRankedTopLeis(8) : []), [open]);

  const filteredByNumero = useFuzzySearch(
    leisParaFiltrar,
    inputMode !== 'numero' && isLeisMode ? deferredQuery : '',
    {
      keys: ['descricao', 'sigla', 'nome', 'tags'],
      threshold: 0.35,
      limit: 40,
    },
  );

  const leiNumericResults = useMemo(() => {
    if (!isLeisMode) return [] as typeof LEIS_CATALOG;
    const raw = deferredQuery.trim();
    if (!raw) return [];
    const digits = raw.replace(/[^\d]/g, '');
    if (digits.length < 3) return [];
    return leisParaFiltrar.filter((l) => {
      const desc = (l.descricao || '').replace(/[^\d]/g, '');
      return desc.includes(digits);
    });
  }, [isLeisMode, deferredQuery, leisParaFiltrar]);

  const leiResults = useMemo(() => {
    if (inputMode === 'numero' || !isLeisMode || !deferredQuery.trim()) return [] as typeof LEIS_CATALOG;
    const seen = new Set<string>();
    const merged: typeof LEIS_CATALOG = [];
    for (const l of [...leiNumericResults, ...filteredByNumero]) {
      if (!seen.has(l.id)) {
        seen.add(l.id);
        merged.push(l);
      }
    }
    return merged.slice(0, 40);
  }, [inputMode, isLeisMode, deferredQuery, leiNumericResults, filteredByNumero]);

  const artQuery = useMemo(() => expandOrdinalArtigo(deferredQuery), [deferredQuery]);
  const artigoQueryDigits = useMemo(
    () => (artQuery.match(/\d+[-a-zA-Z]*/)?.[0] || '').replace(/^[a-zA-Z]+/, ''),
    [artQuery],
  );

  const leiSearchTerm = useMemo(
    () =>
      artQuery
        .toLowerCase()
        .replace(/\d+[-a-zA-Z]*/g, '')
        .replace(/art(?:igo)?\.?/gi, '')
        .replace(/\b(do|da|de|no|na|paragrafo|parágrafo)\b/gi, '')
        .trim(),
    [artQuery],
  );

  // Existencia real do artigo na base. Sem isso a lista vinha so do
  // catalogo e lei sem o numero aparecia, ex. Maria da Penha no 232.
  const [tabelasComArtigo, setTabelasComArtigo] = useState<Set<string> | null>(null);
  const [conferindoArtigo, setConferindoArtigo] = useState(false);
  useEffect(() => {
    if (!artigoQueryDigits) { setTabelasComArtigo(null); setConferindoArtigo(false); return; }
    let vivo = true;
    setConferindoArtigo(true);
    fetchTabelasComArtigo(artigoQueryDigits).then((tabelas) => {
      if (!vivo) return;
      setTabelasComArtigo(tabelas);
      setConferindoArtigo(false);
    });
    return () => { vivo = false; };
  }, [artigoQueryDigits]);

  const baseArtigoLeis = useMemo(
    () =>
      sortByRelevance(
        LEIS_CATALOG.filter((l) => {
          if (mode !== 'todos' && l.tipo !== mode) return false;
          return tabelasComArtigo?.has(l.tabela_nome) ?? false;
        }),
      ),
    [mode, tabelasComArtigo],
  );

  const artigoLeis = useMemo(() => {
    if (!isLeisMode || !artigoQueryDigits) return [];
    if (!leiSearchTerm) return baseArtigoLeis;
    const matched = baseArtigoLeis.filter(
      (l) =>
        l.nome.toLowerCase().includes(leiSearchTerm) ||
        l.descricao.toLowerCase().includes(leiSearchTerm) ||
        leiSearchTerm.includes(l.sigla.toLowerCase()) ||
        l.sigla.toLowerCase() === leiSearchTerm,
    );
    return matched.length > 0 ? matched : baseArtigoLeis;
  }, [isLeisMode, artigoQueryDigits, leiSearchTerm, baseArtigoLeis]);

  const hasQuery = query.trim().length > 0;

  // Busca por termo nos artigos, slugs e pesos por artigo. Digitar furto
  // traz os artigos que tratam de furto ordenados por peso, nao so a lei.
  const buscaTermo = useBuscaArtigosTermo(
    deferredQuery,
    inputMode === 'palavra' && isLeisMode && !/^\d+$/.test(deferredQuery.trim()),
  );

  useEffect(() => {
    if (!query.trim() && mode !== 'todos') setMode('todos');
  }, [query, mode]);

  const showTopOrbit = inputMode !== 'numero' && isLeisMode && query.trim() === '' && mode === 'todos';
  const favoritos: LeiFavorita[] = useMemo(
    () => (mode === 'favoritos' ? (favVersion >= 0 ? getFavoritos() : []) : []),
    [mode, favVersion],
  );

  const placeholder = voice.listening
    ? 'Ouvindo…'
    : inputMode === 'lei'
      ? 'Digite o nome, a sigla ou o número da lei…'
      : isLeisMode
        ? 'Digite um termo, por exemplo furto ou briga…'
      : mode === 'conteudo'
        ? 'Pesquise qualquer termo (ex.: princípios, dolo, boa-fé)…'
        : mode === 'jurisprudencia'
          ? 'Pesquisar na jurisprudência...'
          : 'Buscar em favoritos…';

  const emitSelect = useCallback(
    (lei: typeof LEIS_CATALOG[number], artigoNumero?: string) => {
      pushRecente({
        tipo: lei.tipo,
        leiId: lei.id,
        nome: lei.nome,
        descricao: lei.descricao,
        tabela_nome: lei.tabela_nome,
        artigoNumero,
      });
      bumpLeiSearch(lei.id);
      track('search_lei_selecionada', {
        lei_id: lei.id,
        lei_nome: lei.nome,
        modo: inputMode === 'numero' ? 'numero' : mode,
        artigo_numero: artigoNumero,
        query: query.trim().slice(0, 80),
      });
      onSelectLei({
        tipo: lei.tipo,
        leiId: lei.id,
        nome: lei.nome,
        descricao: lei.descricao,
        tabela_nome: lei.tabela_nome,
        artigoNumero,
      });
      onClose();
    },
    [inputMode, mode, query, onSelectLei, onClose],
  );

  const openArtigoInLei = useCallback(
    (lei: typeof LEIS_CATALOG[number]) => emitSelect(lei, artigoQueryDigits || query.trim()),
    [emitSelect, artigoQueryDigits, query],
  );

  const abrirArtigoTermo = useCallback(
    (r: ArtigoTermoResultado) => {
      const cat = LEIS_CATALOG.find((l) => l.id === r.catalogoId);
      if (cat) {
        emitSelect(cat, r.numero);
        return;
      }
      onSelectLei({
        tipo: r.tipo,
        leiId: r.leiSlug,
        nome: r.leiNome,
        descricao: r.descricao,
        tabela_nome: r.tabelaNome,
        artigoNumero: r.numero,
      });
      onClose();
    },
    [emitSelect, onSelectLei, onClose],
  );

  const handleNumericSubmit = useCallback(() => {
    if (query.trim().length > 0) {
      haptic.selection();
      setNumericSubmitted(true);
    }
  }, [query]);

  const formattedNumber = (() => {
    const d = query.trim();
    if (!d) return '';
    const n = Number(d);
    return !Number.isNaN(n) && n >= 1 && n <= 9 ? `${d}º` : d;
  })();

  return (
    <AnimatePresence>
      {open && (
        <>
          {/* Fundo bem desfocado e escuro para nao ler a tela de tras.
              Blur forte no desktop, leve no mobile para nao custar FPS na
              subida. So a opacidade anima, o raio do blur fica fixo.
              z acima da barra lateral desktop, que e z-50. */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2, ease: 'easeOut' }}
            onClick={onClose}
            style={{ willChange: 'opacity' }}
            className="fixed inset-0 z-[60] bg-black/80 backdrop-blur-md lg:bg-black/70 lg:backdrop-blur-2xl lg:backdrop-saturate-150"
          />

          <motion.div
            initial={{ y: '100%' }}
            animate={{ y: 0 }}
            exit={{ y: '100%' }}
            transition={{ duration: 0.26, ease: [0.32, 0.72, 0, 1] }}
            style={{
              willChange: 'transform',
              backfaceVisibility: 'hidden',
              contain: 'layout style',
              // Teclado aberto: levanta o rodapé de digitação para cima dele.
              paddingBottom: keyboardHeight > 0 ? keyboardHeight : undefined,
            }}
            className="fixed z-[61] inset-0 bg-[#050507] flex flex-col lg:flex-row lg:inset-x-0 lg:top-[3%] lg:bottom-0 lg:h-auto lg:max-w-[1040px] lg:mx-auto lg:rounded-t-3xl lg:rounded-b-none lg:overflow-hidden lg:shadow-2xl"
          >
            <div className="flex-1 flex flex-col min-w-0 min-h-0">
            {/* Header com instrução + alternância Número | Palavra-chave à direita */}
            <div className="relative overflow-hidden bg-gradient-to-b from-[#1f0207] via-[#4a0512] to-[#7a071c] px-4 pb-3.5 pt-[calc(var(--sai-top,env(safe-area-inset-top,0px))+0.65rem)] shrink-0 shadow-xl">
              <HomeAmbientGlow variant="crimson" compact active={vortexReady} className="z-0" />
              <div className="relative z-10 flex items-center justify-center pt-0.5 pb-2.5">
                <div className="w-10 h-1.5 rounded-full bg-white/30" />
              </div>

              <div className="relative z-10 max-w-xl mx-auto w-full flex items-center justify-between gap-2.5">
                <div className="flex items-center gap-2.5 min-w-0">
                  <button
                    type="button"
                    onClick={onClose}
                    aria-label="Fechar busca"
                    className="w-11 h-11 rounded-full bg-black/25 border border-white/20 flex items-center justify-center active:scale-95 transition-transform shrink-0 cursor-pointer touch-manipulation"
                  >
                    <ChevronDown className="w-6 h-6 text-white" />
                  </button>
                  <div className="min-w-0">
                    <p className="font-body font-medium text-[14px] sm:text-[15px] text-white leading-tight truncate">
                      {inputMode === 'numero' ? 'Digite um número' : inputMode === 'lei' ? 'Pesquisar lei' : 'Palavra-chave'}
                    </p>
                    <p className="font-body text-[11px] text-white/65 truncate">
                      {inputMode === 'numero' ? 'Artigo em qualquer lei' : inputMode === 'lei' ? 'A lei em si, por nome, sigla ou número' : 'Artigos sobre o termo, por peso'}
                    </p>
                  </div>
                </div>

                {/* Menu de alternância: Número | Palavra-chave */}
                <div
                  role="tablist"
                  aria-label="Modo de pesquisa"
                  className="shrink-0 flex items-center p-1 rounded-full bg-black/35 border border-white/15"
                >
                  <button
                    type="button"
                    role="tab"
                    aria-selected={inputMode === 'numero'}
                    onClick={() => switchInputMode('numero')}
                    className={`flex items-center gap-1 px-3 py-1.5 rounded-full text-[11px] font-bold tracking-wide transition-colors cursor-pointer touch-manipulation ${
                      inputMode === 'numero'
                        ? 'bg-white text-black shadow-sm'
                        : 'text-white/75 hover:text-white'
                    }`}
                  >
                    <Hash className="w-3.5 h-3.5" />
                    <span>Número</span>
                  </button>
                  <button
                    type="button"
                    role="tab"
                    aria-selected={inputMode === 'lei'}
                    onClick={() => switchInputMode('lei')}
                    className={`flex items-center gap-1 px-3 py-1.5 rounded-full text-[11px] font-bold tracking-wide transition-colors cursor-pointer touch-manipulation ${
                      inputMode === 'lei'
                        ? 'bg-white text-black shadow-sm'
                        : 'text-white/75 hover:text-white'
                    }`}
                  >
                    <BookMarked className="w-3.5 h-3.5" />
                    <span>Lei</span>
                  </button>
                  <button
                    type="button"
                    role="tab"
                    aria-selected={inputMode === 'palavra'}
                    onClick={() => switchInputMode('palavra')}
                    className={`flex items-center gap-1 px-3 py-1.5 rounded-full text-[11px] font-bold tracking-wide transition-colors cursor-pointer touch-manipulation ${
                      inputMode === 'palavra'
                        ? 'bg-white text-black shadow-sm'
                        : 'text-white/75 hover:text-white'
                    }`}
                  >
                    <Type className="w-3.5 h-3.5" />
                    <span>Palavra-chave</span>
                  </button>
                </div>
              </div>

              {/* Abas de categoria no modo Palavra-chave quando houver texto digitado */}
              {inputMode !== 'numero' && hasQuery && (
                <div className="relative z-10 max-w-xl mx-auto w-full mt-2.5 flex items-center gap-1 p-1 rounded-full bg-black/25 border border-white/15 overflow-x-auto hide-scrollbar">
                  {[
                    { id: 'todos', label: 'Todos' },
                    { id: 'constituicao', label: 'Constituição' },
                    { id: 'codigo', label: 'Códigos' },
                    { id: 'estatuto', label: 'Estatutos' },
                    { id: 'lei-especial', label: 'Leis Especiais' },
                    { id: 'previdenciario', label: 'Previdenciário' },
                    { id: 'conteudo', label: 'Conteúdo' },
                    { id: 'jurisprudencia', label: 'Jurisprudência' },
                    { id: 'favoritos', label: 'Favoritos' },
                  ].map((tab) => (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => {
                        track('search_modo_trocado', { modo: tab.id });
                        setMode(tab.id as SearchMode);
                      }}
                      className={`shrink-0 px-3 py-1.5 rounded-full text-[11px] uppercase tracking-wide font-bold transition-colors cursor-pointer ${
                        mode === tab.id
                          ? 'bg-white text-black shadow-sm'
                          : 'text-white/80 hover:bg-white/10 hover:text-white'
                      }`}
                    >
                      {tab.label}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Palco Central: Buraco Negro Interestelar + Resultados */}
            <div className="relative flex-1 min-h-0 bg-[#050507] overflow-hidden">
              {!(inputMode === 'numero' && numericSubmitted) && !(inputMode !== 'numero' && hasQuery) && (
                <SearchBlackHoleVortex
                  active={vortexReady}
                  displayValue={inputMode === 'numero' ? formattedNumber : ''}
                  showDisplay={inputMode === 'numero'}
                  compact={inputMode === 'numero' && hasQuery}
                />
              )}

              {showTopOrbit && <SearchTopLeisOrbit leis={topOrbitLeis} onSelect={emitSelect} />}

              {/* Lista completa no modo Número após clicar em "Pesquisar" */}
              {inputMode === 'numero' && hasQuery && numericSubmitted && (
                <div className="absolute inset-0 overflow-y-auto px-3 pb-4 pt-3 z-10 bg-[#050507]">
                  <div className="max-w-xl mx-auto w-full space-y-2.5">
                    <div className="flex items-center justify-between gap-2 px-1">
                      <p className="text-xs uppercase tracking-wider text-white/60 font-semibold">
                        <span className="text-white font-black">Art. {formattedNumber}</span> — {artigoLeis.length} leis
                      </p>
                      <button
                        type="button"
                        onClick={() => {
                          haptic.light();
                          setQuery('');
                          setNumericSubmitted(false);
                        }}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/10 hover:bg-white/15 border border-white/15 text-xs font-bold text-white active:scale-95 transition-transform cursor-pointer"
                      >
                        <Hash className="w-3.5 h-3.5 text-primary" />
                        <span>Outro número</span>
                      </button>
                    </div>

                    {/* Menu de alternância por categoria */}
                    <div className="flex items-center gap-1.5 p-1 rounded-full bg-[#121215] border border-white/10 overflow-x-auto hide-scrollbar">
                      {[
                        { id: 'todos', label: 'Todos' },
                        { id: 'constituicao', label: 'Constituição' },
                        { id: 'codigo', label: 'Códigos' },
                        { id: 'estatuto', label: 'Estatutos' },
                        { id: 'lei-especial', label: 'Leis Especiais' },
                        { id: 'previdenciario', label: 'Previdenciário' },
                      ].map((tab) => (
                        <button
                          key={tab.id}
                          type="button"
                          onClick={() => {
                            haptic.selection();
                            setMode(tab.id as SearchMode);
                          }}
                          className={`shrink-0 px-3.5 py-1.5 rounded-full text-[11px] uppercase tracking-wide font-bold transition-colors cursor-pointer ${
                            mode === tab.id
                              ? 'bg-primary text-primary-foreground shadow-sm'
                              : 'text-white/70 hover:text-white hover:bg-white/5'
                          }`}
                        >
                          {tab.label}
                        </button>
                      ))}
                    </div>

                    {artigoLeis.length === 0 ? (
                      <p className="text-center text-sm text-white/55 py-10">
                        {conferindoArtigo ? 'Conferindo quais leis têm esse artigo…' : tabelasComArtigo === null ? 'Não deu para conferir agora, tente de novo' : 'Nenhuma lei nesta categoria tem esse artigo'}
                      </p>
                    ) : (
                      <div className="space-y-2 pt-0.5">
                        {artigoLeis.map((lei) => (
                          <button
                            key={lei.id}
                            type="button"
                            onClick={() => openArtigoInLei(lei)}
                            className="w-full flex items-center gap-3.5 p-3.5 rounded-2xl bg-[#141417] border border-white/10 hover:border-primary/45 text-left active:scale-[0.99] transition-transform cursor-pointer shadow-sm"
                          >
                            <LeiIcon lei={lei} />
                            <div className="min-w-0 flex-1">
                              <div className="flex items-center gap-2 min-w-0">
                                <span className="px-2 py-0.5 rounded-md bg-primary/15 border border-primary/30 font-display font-black text-[12px] text-primary shrink-0">
                                  Art. {formattedNumber}
                                </span>
                                <span className="font-card font-bold text-[14.5px] text-white truncate">
                                  {lei.nome}
                                </span>
                              </div>
                              <p className="text-xs text-white/55 truncate mt-1">{lei.descricao}</p>
                            </div>
                            <ChevronRight className="w-4 h-4 text-white/40 shrink-0" />
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* Resultados completos no modo Palavra-chave */}
              {inputMode !== 'numero' && (
                <div className={`absolute inset-0 overflow-y-auto px-2.5 pb-4 pt-2 z-10 ${hasQuery ? 'bg-[#050507]' : ''}`}>
                  {isLeisMode &&
                    (() => {
                      const temTextoSemNumero = (inputMode === 'lei' || !artigoQueryDigits) && deferredQuery.trim().length >= 1;
                      const leisParaMostrar = temTextoSemNumero
                        ? leiResults
                        : deferredQuery.trim() === '' && mode !== 'todos'
                          ? leisParaFiltrar
                          : [];
                      const hasArtigoLeis = inputMode === 'palavra' && artigoLeis.length > 0;
                      return (
                        <div className="space-y-2 max-w-xl mx-auto w-full">
                          {(temTextoSemNumero || (deferredQuery.trim() === '' && mode !== 'todos')) && (
                            <>
                              {inputMode === 'palavra' && temTextoSemNumero && (
                                <>
                                  <p className="text-xs uppercase tracking-wider text-muted-foreground py-2 px-2 font-semibold mt-1">
                                    Artigos sobre o termo
                                  </p>
                                  {buscaTermo.loading && buscaTermo.resultados.length === 0 && (
                                    <p className="text-center text-muted-foreground text-sm py-6">Procurando artigos…</p>
                                  )}
                                  {!buscaTermo.loading && buscaTermo.resultados.length === 0 && (
                                    <p className="text-center text-muted-foreground text-sm py-6">
                                      Nenhum artigo sobre esse termo
                                    </p>
                                  )}
                                  {buscaTermo.resultados.map((r) => (
                                    <button
                                      key={r.leiSlug + ':' + r.numero}
                                      type="button"
                                      onClick={() => abrirArtigoTermo(r)}
                                      className="w-full flex items-center gap-3.5 p-3.5 rounded-2xl bg-[#121215]/92 border border-white/10 hover:border-primary/40 text-left active:scale-[0.99] transition-transform cursor-pointer"
                                    >
                                      <div className="min-w-0 flex-1">
                                        <div className="flex items-center gap-2 min-w-0">
                                          <span className="px-2 py-0.5 rounded-md bg-primary/15 border border-primary/30 font-display font-black text-[12px] text-primary shrink-0">
                                            Art. {r.numero}
                                          </span>
                                          <span className="text-[15px] font-semibold text-foreground truncate">{r.tema}</span>
                                        </div>
                                        <p className="text-xs text-muted-foreground truncate mt-1">{r.leiNome}</p>
                                      </div>
                                      <ChevronRight className="w-4 h-4 text-white/40 shrink-0" />
                                    </button>
                                  ))}
                                </>
                              )}
                              <p className="text-xs uppercase tracking-wider text-muted-foreground py-2 px-2 font-semibold mt-1">
                                {temTextoSemNumero ? 'Leis encontradas' : 'Leis da categoria'}
                              </p>
                              {leisParaMostrar.length === 0 && (
                                <p className="text-center text-muted-foreground text-sm py-8">
                                  Nenhuma lei encontrada
                                </p>
                              )}
                              {leisParaMostrar.map((lei) => {
                                const fav = isFavorito(lei.id);
                                return (
                                  <div
                                    key={lei.id + ':' + favVersion}
                                    className="w-full flex items-center gap-3 p-3.5 rounded-2xl bg-[#121215]/92 border border-white/10 hover:border-primary/40 transition-colors"
                                  >
                                    <button
                                      type="button"
                                      onClick={() => emitSelect(lei)}
                                      className="flex items-center gap-3.5 flex-1 min-w-0 text-left cursor-pointer"
                                    >
                                      <LeiIcon lei={lei} />
                                      <div className="min-w-0 flex-1">
                                        <p className="text-[15px] font-semibold text-foreground truncate">{lei.nome}</p>
                                        <p className="text-xs text-muted-foreground truncate">{lei.descricao}</p>
                                      </div>
                                    </button>
                                    <button
                                      type="button"
                                      onClick={(e) => {
                                        e.stopPropagation();
                                        toggleFavorito({
                                          tipo: lei.tipo,
                                          leiId: lei.id,
                                          nome: lei.nome,
                                          descricao: lei.descricao,
                                          tabela_nome: lei.tabela_nome,
                                        });
                                      }}
                                      aria-label={fav ? 'Remover dos favoritos' : 'Favoritar lei'}
                                      className={`w-11 h-11 rounded-full flex items-center justify-center shrink-0 active:scale-90 transition-transform cursor-pointer ${
                                        fav ? 'text-primary' : 'text-muted-foreground'
                                      }`}
                                    >
                                      <Heart className={`w-5 h-5 ${fav ? 'fill-current' : ''}`} />
                                    </button>
                                  </div>
                                );
                              })}
                            </>
                          )}

                          {hasArtigoLeis && (
                            <>
                              <p className="text-xs uppercase tracking-wider text-muted-foreground py-2 px-2 font-semibold mt-1">
                                Art. {artigoQueryDigits} — Escolha a lei
                              </p>
                              {artigoLeis.slice(0, 30).map((lei) => (
                                <button
                                  key={lei.id}
                                  type="button"
                                  onClick={() => openArtigoInLei(lei)}
                                  className="w-full flex items-center gap-3.5 p-3.5 rounded-2xl bg-[#121215]/92 border border-white/10 hover:border-primary/40 text-left active:scale-[0.99] transition-transform cursor-pointer"
                                >
                                  <LeiIcon lei={lei} />
                                  <div className="min-w-0 flex-1">
                                    <p className="text-[15px] font-semibold text-foreground truncate">
                                      Art. {artigoQueryDigits} — {lei.nome}
                                    </p>
                                    <p className="text-xs text-muted-foreground truncate">{lei.descricao}</p>
                                  </div>
                                  <ChevronRight className="w-4 h-4 text-white/40 shrink-0" />
                                </button>
                              ))}
                            </>
                          )}
                        </div>
                      );
                    })()}

                  {(mode === 'conteudo' || mode === 'jurisprudencia') && (
                    <div className="max-w-xl mx-auto w-full">
                      <ConteudoBusca
                        query={deferredQuery}
                        tipo={mode === 'jurisprudencia' ? 'jurisprudencia' : 'todos'}
                        onNavigate={onClose}
                      />
                    </div>
                  )}

                  {mode === 'favoritos' && (
                    <div className="space-y-2 max-w-xl mx-auto w-full">
                      <p className="text-xs uppercase tracking-wider text-muted-foreground py-2 px-2 font-semibold mt-1">
                        Suas leis favoritas
                      </p>
                      {favoritos.length === 0 && (
                        <p className="text-center text-muted-foreground text-sm py-8">
                          Nenhuma lei favoritada ainda
                        </p>
                      )}
                      {favoritos.map((lei) => {
                        const cat = LEIS_CATALOG.find((l) => l.id === lei.leiId);
                        if (!cat) return null;
                        return (
                          <div
                            key={lei.leiId}
                            className="w-full flex items-center gap-3 p-3.5 rounded-2xl bg-[#121215]/92 border border-white/10"
                          >
                            <button
                              type="button"
                              onClick={() => emitSelect(cat)}
                              className="flex items-center gap-3.5 flex-1 min-w-0 text-left cursor-pointer"
                            >
                              <LeiIcon lei={cat} />
                              <div className="min-w-0 flex-1">
                                <p className="text-[15px] font-semibold text-foreground truncate">{lei.nome}</p>
                                <p className="text-xs text-muted-foreground truncate">{lei.descricao}</p>
                              </div>
                            </button>
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                toggleFavorito({
                                  tipo: cat.tipo,
                                  leiId: cat.id,
                                  nome: cat.nome,
                                  descricao: cat.descricao,
                                  tabela_nome: cat.tabela_nome,
                                });
                              }}
                              aria-label="Remover dos favoritos"
                              className="w-11 h-11 rounded-full flex items-center justify-center text-primary shrink-0 active:scale-90 transition-transform cursor-pointer"
                            >
                              <Heart className="w-5 h-5 fill-current" />
                            </button>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Rodapé dinâmico: Teclado Numérico 1–9/0 OU Barra de digitação Palavra-chave */}
            {!(inputMode === 'numero' && hasQuery && numericSubmitted) && (
            <div className="relative z-20 shrink-0 border-t border-white/10 bg-[#0D0D0F] px-3 pt-3 pb-[calc(0.75rem+var(--sai-bottom,0px))]">
              {!hasQuery && inputMode === 'numero' && (
                <div className="max-w-md mx-auto w-full mb-3 text-center px-2">
                  <p className="font-display font-bold text-[14px] text-white leading-tight">
                    Qual artigo você procura?
                  </p>
                  <p className="font-body text-[11.5px] text-white/55 mt-0.5">
                    Digite o número abaixo (ex.: 5, 121, 927) para buscar em todas as leis
                  </p>
                </div>
              )}
              {inputMode === 'numero' && hasQuery && (
                <div className="max-w-md mx-auto w-full mb-2.5">
                  <button
                    type="button"
                    onClick={handleNumericSubmit}
                    className="w-full h-12 rounded-full bg-primary hover:bg-primary/90 text-primary-foreground font-display font-bold text-sm uppercase tracking-wider flex items-center justify-center gap-2 shadow-lg shadow-primary/30 active:scale-[0.98] transition-transform cursor-pointer touch-manipulation"
                  >
                    <Search className="w-4 h-4" strokeWidth={2.5} />
                    <span>Pesquisar Art. {formattedNumber}</span>
                  </button>
                </div>
              )}
              {inputMode === 'numero' ? (
                <SearchNumericKeypad
                  value={query}
                  onChange={(v) => {
                    setNumericSubmitted(false);
                    setQuery(v);
                  }}
                  onSubmit={handleNumericSubmit}
                />
              ) : (
                <div className="max-w-xl mx-auto w-full flex items-center gap-2.5">
                    <div className="relative flex-1 min-w-0">
                      <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-white/60" />
                      <input
                        ref={inputRef}
                        value={query}
                        onChange={(e) => setQuery(e.target.value)}
                        placeholder={placeholder}
                        onFocus={scrollCampoParaVisivel}
                        enterKeyHint="search"
                        className="w-full h-12 pl-11 pr-10 rounded-full bg-[#1C1C1E] border border-white/15 text-white placeholder:text-white/45 outline-none focus:border-primary/60 transition-colors"
                      />
                      {query && (
                        <button
                          type="button"
                          onClick={() => setQuery('')}
                          aria-label="Limpar texto"
                          className="absolute right-3 top-1/2 -translate-y-1/2 w-7 h-7 rounded-full flex items-center justify-center text-white/60 hover:text-white active:scale-90 transition-transform cursor-pointer"
                        >
                          <X className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                    <button
                      type="button"
                      onClick={toggleVoice}
                      aria-label={voice.listening ? 'Parar gravação' : 'Pesquisar por voz'}
                      className={`shrink-0 w-12 h-12 rounded-full flex items-center justify-center shadow-lg active:scale-95 transition-transform cursor-pointer ${
                        voice.listening
                          ? 'bg-red-500 text-white shadow-red-500/40'
                          : 'bg-primary text-primary-foreground shadow-primary/30'
                      }`}
                    >
                      {voice.listening ? <MicOff className="w-5 h-5" strokeWidth={2.4} /> : <Mic className="w-5 h-5" strokeWidth={2.4} />}
                    </button>
                  </div>
              )}
            </div>
            )}
            </div>

            {/* Painel lateral direito no Desktop: Últimas Pesquisas */}
            <aside className="hidden lg:flex lg:w-[275px] shrink-0 flex-col border-l border-white/10 bg-[#0A0A0D] p-4 overflow-y-auto">
              <div className="flex items-center gap-2 mb-3 pb-2.5 border-b border-white/10">
                <Clock className="w-4 h-4 text-primary shrink-0" />
                <h3 className="font-display font-bold text-xs uppercase tracking-wider text-white">
                  Últimas Pesquisas
                </h3>
              </div>
              {recentes.length === 0 ? (
                <p className="text-xs text-white/45 py-6 text-center leading-relaxed">
                  Suas leis e artigos pesquisados recentemente aparecerão aqui.
                </p>
              ) : (
                <div className="space-y-1.5">
                  {recentes.slice(0, 10).map((rec) => (
                    <button
                      key={`${rec.leiId}-${rec.artigoNumero || ''}`}
                      type="button"
                      onClick={() => {
                        haptic.selection();
                        onSelectLei({
                          tipo: rec.tipo,
                          leiId: rec.leiId,
                          nome: rec.nome,
                          descricao: rec.descricao,
                          tabela_nome: rec.tabela_nome,
                          artigoNumero: rec.artigoNumero || undefined,
                        });
                        onClose();
                      }}
                      className="w-full px-3 py-2.5 rounded-xl bg-[#141417] hover:bg-[#1C1C21] border border-white/[0.06] hover:border-white/15 text-left transition-[transform,opacity] cursor-pointer group"
                    >
                      <p className="font-card font-semibold text-[12.5px] text-white truncate group-hover:text-primary transition-colors">
                        {rec.nome}
                      </p>
                      <p className="text-[11px] text-white/50 truncate mt-0.5">
                        {rec.artigoNumero ? `Art. ${rec.artigoNumero}` : rec.descricao || 'Abrir legislação'}
                      </p>
                    </button>
                  ))}
                </div>
              )}
            </aside>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
};

export default SearchOverlay;
