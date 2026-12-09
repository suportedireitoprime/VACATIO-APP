import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ArrowLeft, Search, Scale, BookOpen, Clock, Mic, MicOff, X, Loader2, Heart,
  Landmark, Swords, Users, Gavel, Coins, ShieldCheck, Briefcase, Car, Vote,
  Shield, TreePine, Anchor, Pickaxe, Radio, Plane, Droplets,
  Baby, UserCheck, Accessibility, HandHeart, Building2, Target, GraduationCap,
  Star, Sprout, Globe2, Tent, Mountain, Palette, Store, Ribbon,
  Lock, HeartHandshake, Pill, AlertTriangle, Phone, UserCog, FileWarning,
  FileText, ScrollText, Handshake, SquareStack, CircleDot, Wifi, BookMarked,
  ChevronDown, type LucideIcon,
} from 'lucide-react';
import type { LeiCatalogItem } from '@/data/leisCatalog';
import { useNavigate } from 'react-router-dom';
import { Input } from '@/components/ui/input';

import { useFuzzySearch } from '@/hooks/useFuzzySearch';
import SearchBrainVortex from './SearchBrainVortex';
import SearchTopLeisOrbit from './SearchTopLeisOrbit';
import { useVoiceInput } from '@/hooks/useVoiceInput';
import { track } from '@/lib/analyticsEvents';

import { LEIS_CATALOG } from '@/data/leisCatalog';
import { getRecentes, getPopularLeiIds, bumpLeiSearch, pushRecente, LEIS_RECENTES_EVENT } from '@/lib/leisRecentes';
import { getFavoritos, isFavorito, toggleFavorito, LEIS_FAVORITOS_EVENT, type LeiFavorita } from '@/lib/leisFavoritos';
import { useBuscaConteudo, type ConteudoTipo } from '@/hooks/useBuscaConteudo';
import CategoriaFiltroBar, { type CategoriaKey } from './CategoriaFiltroBar';
import ResultadoConteudoCard from './ResultadoConteudoCard';
import ConteudoBusca from './ConteudoBusca';
import HomeAmbientGlow from './home/HomeAmbientGlow';

// Mapa de ícones temáticos por lei.id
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
    <div className="w-12 h-12 flex items-center justify-center shrink-0">
      <Icon className="w-7 h-7" style={{ color, filter: 'saturate(1.75) brightness(1.1)' }} strokeWidth={1.2} />
    </div>
  );
}

interface SearchOverlayProps {
  open: boolean;
  onClose: () => void;
  onSelectLei: (lei: { tipo: string; leiId: string; nome: string; descricao: string; tabela_nome: string; artigoNumero?: string }) => void;
}

type SearchMode = 'todos' | 'constituicao' | 'codigo' | 'estatuto' | 'lei-especial' | 'previdenciario' | 'conteudo' | 'jurisprudencia' | 'favoritos';

// Prioridade padrão de relevância (fallback quando não há histórico de buscas)
const DEFAULT_ORDER = ['cf88', 'cp', 'cc', 'cpc', 'cpp', 'ctn', 'cdc', 'clt', 'eca', 'ctb', 'ei', 'epd'];

const getRankedTopLeis = (limit = 12) => {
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


const identificarLeiPorTexto = (text: string) => {
  const artMatch = text.match(/art(?:igo)?\.?\s*(\d+[-a-zA-Z]*)/i);
  const artigoNumero = artMatch ? artMatch[1] : undefined;
  const upper = text.toUpperCase();

  // Ordena por sigla mais longa primeiro para evitar match parcial (ex: CPC antes de CP)
  const catalog = [...LEIS_CATALOG].sort((a, b) => b.sigla.length - a.sigla.length);
  for (const lei of catalog) {
    const sigla = lei.sigla.toUpperCase();
    if (!sigla) continue;
    const escaped = sigla.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const regex = new RegExp(`\\b${escaped}\\b`);
    if (regex.test(upper)) {
      return { lei, artigoNumero };
    }
  }
  return null;
};

/** Converte "artigo quinto" → "artigo 5" para que a busca por artigo funcione com ordinais por extenso. */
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
  const [query, setQuery] = useState('');
  const [mode, setMode] = useState<SearchMode>('todos');

  const inputRef = useRef<HTMLInputElement>(null);
  const baseQueryRef = useRef('');
  const voice = useVoiceInput((text) => {
    const base = baseQueryRef.current;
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

  // Leis pesquisadas por último (persistidas em localStorage via pushRecente)
  const [recentLeis, setRecentLeis] = useState<LeiCatalogItem[]>([]);
  useEffect(() => {
    if (!open) return;
    const load = () => {
      const seen = new Set<string>();
      const list: LeiCatalogItem[] = [];
      for (const r of getRecentes()) {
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
    if (open) {
      setQuery('');
      // Sem autofocus: evita abrir teclado do celular ao subir o sheet
    }
  }, [open]);

  useEffect(() => {
    const handler = (e: Event) => {
      const s = (e as CustomEvent<string>).detail;
      if (typeof s === 'string') setQuery(s);
    };
    window.addEventListener('search:sugestao', handler);
    return () => window.removeEventListener('search:sugestao', handler);
  }, []);
  const isLeisMode = !['conteudo', 'jurisprudencia', 'favoritos'].includes(mode);
  const leisParaFiltrar = isLeisMode
    ? (mode === 'todos' ? LEIS_CATALOG : LEIS_CATALOG.filter(l => l.tipo === mode))
    : [];

  // Fuzzy search por nome/sigla/descrição/tags — usado tanto em "Nº da Lei"
  // quanto em "Nº do Artigo" (quando o usuário digita texto ao invés de número).
  const filteredByNumero = useFuzzySearch(leisParaFiltrar, isLeisMode ? query : '', {
    keys: ['descricao', 'sigla', 'nome', 'tags'],
    threshold: 0.35,
    limit: 40,
  });

  // Também casa por número puro/normalizado (ex.: "8078", "8.078", "8078/1990", "L8078")
  const leiNumericResults = (() => {
    if (!isLeisMode) return [] as typeof LEIS_CATALOG;
    const raw = query.trim();
    if (!raw) return [];
    const digits = raw.replace(/[^\d]/g, '');
    if (digits.length < 3) return [];
    return leisParaFiltrar.filter((l) => {
      const desc = (l.descricao || '').replace(/[^\d]/g, '');
      return desc.includes(digits);
    });
  })();

  const leiResults = (() => {
    if (!isLeisMode || !query.trim()) return [] as typeof LEIS_CATALOG;
    const seen = new Set<string>();
    const merged: typeof LEIS_CATALOG = [];
    for (const l of [...leiNumericResults, ...filteredByNumero]) {
      if (!seen.has(l.id)) { seen.add(l.id); merged.push(l); }
    }
    return merged.slice(0, 40);
  })();


  // Modo artigo: extrai apenas o número, e o restante do texto para detectar o nome da lei
  const artQuery = expandOrdinalArtigo(query);
  const artigoQueryDigits = (artQuery.match(/\d+[-a-zA-Z]*/)?.[0] || '').replace(/^[a-zA-Z]+/, '');
  const leiSearchTerm = artQuery
    .toLowerCase()
    .replace(/\d+[-a-zA-Z]*/g, '')
    .replace(/art(?:igo)?\.?/gi, '')
    .replace(/\b(do|da|de|no|na|paragrafo|parágrafo)\b/gi, '')
    .trim();
  const baseArtigoLeis = sortByRelevance(
    LEIS_CATALOG.filter((l) => {
      if (mode !== 'todos') return l.tipo === mode;
      return l.tipo === 'constituicao' || l.tipo === 'codigo' || l.tipo === 'estatuto';
    })
  );
  const artigoLeis = isLeisMode && artigoQueryDigits
    ? (() => {
        if (!leiSearchTerm) return baseArtigoLeis;
        const matched = baseArtigoLeis.filter((l) =>
          l.nome.toLowerCase().includes(leiSearchTerm) ||
          l.descricao.toLowerCase().includes(leiSearchTerm) ||
          leiSearchTerm.includes(l.sigla.toLowerCase()) ||
          l.sigla.toLowerCase() === leiSearchTerm
        );
        return matched.length > 0 ? matched : baseArtigoLeis;
      })()
    : [];

  const hasQuery = query.trim().length > 0;

  // Sem texto digitado não há abas: volta para "Todos"
  useEffect(() => {
    if (!query.trim() && mode !== 'todos') setMode('todos');
  }, [query, mode]);

  const showTopOrbit = isLeisMode && query.trim() === '' && mode === 'todos';
  const favoritos: LeiFavorita[] = mode === 'favoritos' ? (favVersion >= 0 ? getFavoritos() : []) : [];

  const placeholder =
    voice.listening
      ? 'Ouvindo…'
      : isLeisMode
      ? 'Digite o nome ou nº da lei…'
      : mode === 'conteudo'
      ? 'Pesquise qualquer termo (ex.: princípios, dolo, boa-fé)…'
      : mode === 'jurisprudencia'
      ? 'Pesquisar na jurisprudência...'
      : 'Buscar em favoritos…';

  const emitSelect = (lei: typeof LEIS_CATALOG[number], artigoNumero?: string) => {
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
      modo: mode,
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
  };

  const openArtigoInLei = (lei: typeof LEIS_CATALOG[number]) => emitSelect(lei, artigoQueryDigits);


  return (
    <AnimatePresence>
      {open && (
        <>
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 z-[49] bg-black/50 backdrop-blur-sm"
        />
        <motion.div
          initial={{ y: '100%' }}
          animate={{ y: 0 }}
          exit={{ y: '100%' }}
          transition={{ type: 'spring', damping: 30, stiffness: 300 }}
          className="fixed z-50 inset-0 bg-background flex flex-col lg:top-[10%] lg:bottom-auto lg:h-[80vh] lg:max-w-[800px] lg:mx-auto lg:rounded-2xl lg:shadow-2xl"
        >
          {/* Header estilizado com mesma paleta carmesim e animação do painel principal */}
          <div className="relative overflow-hidden bg-gradient-to-b from-[#1f0207] via-[#4a0512] to-[#7a071c] px-4 pb-4 pt-[calc(var(--sai-top,env(safe-area-inset-top,0px))+0.75rem)] shrink-0 shadow-xl">
            <HomeAmbientGlow variant="crimson" compact className="z-0" />
            <div className="relative z-10 flex items-center justify-center pt-1 pb-3">
              <div className="w-10 h-1.5 rounded-full bg-white/30" />
            </div>
            <div className="relative z-10 max-w-xl mx-auto w-full flex items-center gap-2.5">
              <button
                onClick={onClose}
                aria-label="Fechar busca"
                className="w-11 h-11 rounded-full bg-black/20 border border-white/20 flex items-center justify-center active:scale-95 transition shrink-0"
              >
                <ChevronDown className="w-6 h-6 text-white" />
              </button>

              {/* Menu de alternância de abas */}
              {hasQuery ? (
              <div className="flex-1 min-w-0 flex items-center gap-1 p-1 rounded-full bg-black/20 border border-white/15 overflow-x-auto hide-scrollbar scroll-smooth animate-in fade-in slide-in-from-right-2 duration-300">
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
                  onClick={() => { track('search_modo_trocado', { modo: tab.id }); setMode(tab.id as SearchMode); }}
                  className={`shrink-0 px-3.5 py-2 rounded-full text-[11px] uppercase tracking-wide font-bold transition-all ${
                    mode === tab.id
                      ? "bg-white text-black shadow-sm"
                      : "text-white/80 hover:bg-white/10 hover:text-white"
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
              ) : (
                <p className="font-body font-light text-[15px] tracking-wide text-white/80 truncate">
                  Buscar leis, artigos e temas
                </p>
              )}
            </div>
          </div>

          {/* Resultados com o cérebro-vórtice ao fundo */}
          <div className="relative flex-1 min-h-0 bg-[#09090B]">
            <SearchBrainVortex active={open} />
            {showTopOrbit && <SearchTopLeisOrbit leis={getRankedTopLeis(8)} onSelect={emitSelect} />}
            <div className="absolute inset-0 overflow-y-auto px-2 pb-4 pt-2 z-10">
            {isLeisMode && (() => {
              const temTextoSemNumero = !artigoQueryDigits && query.trim().length >= 1;
              const leisParaMostrar = temTextoSemNumero ? leiResults : (query.trim() === '' && mode !== 'todos' ? leisParaFiltrar : []);
              const hasLeis = leisParaMostrar.length > 0;
              const hasArtigoLeis = artigoLeis.length > 0;
              return (
              <div className="space-y-2">
                {(temTextoSemNumero || (query.trim() === '' && mode !== 'todos')) && (
                  <>
                    <p className="text-xs uppercase tracking-wider text-muted-foreground py-2 px-3 font-semibold mt-2">
                      {temTextoSemNumero ? 'Leis encontradas' : 'Leis da categoria'}
                    </p>
                    {leisParaMostrar.length === 0 && (
                      <p className="text-center text-muted-foreground text-base py-8">Nenhuma lei encontrada</p>
                    )}
                    {leisParaMostrar.map((lei) => {
                      const fav = isFavorito(lei.id);
                      return (
                      <div
                        key={lei.id + ':' + favVersion}
                        className="w-full flex items-center gap-3 p-4 rounded-xl bg-card/75 backdrop-blur-sm border border-border hover:border-primary/40 transition-all"
                      >
                        <button
                          onClick={() => emitSelect(lei)}
                          className="flex items-center gap-4 flex-1 min-w-0 text-left"
                        >
                          <LeiIcon lei={lei} />
                          <div className="min-w-0 flex-1">
                            <p className="text-base font-semibold text-foreground truncate">{lei.nome}</p>
                            <p className="text-sm text-muted-foreground truncate">{lei.descricao}</p>
                          </div>
                        </button>
                        <button
                          onClick={(e) => { e.stopPropagation(); toggleFavorito({ tipo: lei.tipo, leiId: lei.id, nome: lei.nome, descricao: lei.descricao, tabela_nome: lei.tabela_nome }); }}
                          aria-label={fav ? 'Remover dos favoritos' : 'Favoritar lei'}
                          className={`w-11 h-11 rounded-full flex items-center justify-center shrink-0 active:scale-90 transition-transform ${fav ? 'text-primary' : 'text-muted-foreground'}`}
                        >
                          <Heart className={`w-6 h-6 ${fav ? 'fill-current' : ''}`} />
                        </button>
                      </div>
                      );
                    })}
                  </>
                )}
                {artigoQueryDigits && (
                  <>
                    <p className="text-sm uppercase tracking-wider text-muted-foreground py-2 px-3">
                      Artigo {artigoQueryDigits} em… (por relevância)
                    </p>
                    <AnimatePresence initial={false}>
                    {artigoLeis.map((lei, i) => (
                      <motion.button
                        key={lei.id}
                        layout
                        initial={{ opacity: 0, x: 40 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: i * 0.02, type: 'spring', stiffness: 260, damping: 22 }}
                        onClick={() => openArtigoInLei(lei)}
                        className="w-full flex items-center gap-4 p-4 rounded-xl bg-card/75 backdrop-blur-sm border border-border hover:border-primary/40 transition-all text-left"
                      >
                        <LeiIcon lei={lei} />
                        <div className="min-w-0 flex-1">
                          <p className="text-base font-semibold text-foreground truncate">{lei.nome}</p>
                          <p className="text-sm text-muted-foreground truncate">{lei.descricao}</p>
                        </div>
                        <div className="shrink-0 px-3 py-1.5 rounded-md bg-primary/10 text-primary text-sm font-bold">
                          Art. {artigoQueryDigits}
                        </div>
                      </motion.button>
                    ))}
                    </AnimatePresence>
                  </>
                )}
              </div>
              );
            })()}


            {mode === 'conteudo' && (
              <ConteudoBusca query={query} onNavigate={onClose} />
            )}

            {mode === 'favoritos' && (
              <div className="space-y-2">
                {favoritos.length === 0 && (
                  <div className="text-center text-muted-foreground text-base py-10 space-y-2">
                    <Heart className="w-12 h-12 mx-auto opacity-40" />
                    <p>Nenhuma lei favorita ainda.</p>
                    <p className="text-xs">Toque no coração ao lado da lei para favoritar.</p>
                  </div>
                )}
                {favoritos
                  .filter((r) => !query || r.nome.toLowerCase().includes(query.toLowerCase()))
                  .map((lei) => {
                    const cat = LEIS_CATALOG.find((l) => l.id === lei.leiId) || {
                      id: lei.leiId, tipo: lei.tipo, nome: lei.nome, descricao: lei.descricao,
                      sigla: '', tabela_nome: lei.tabela_nome,
                    } as typeof LEIS_CATALOG[number];
                    return (
                      <div
                        key={lei.leiId + lei.favoritedAt}
                        className="w-full flex items-center gap-3 p-4 rounded-xl bg-card/75 backdrop-blur-sm border border-border hover:border-primary/40 transition-all text-left"
                      >
                        <button
                          onClick={() => emitSelect(cat)}
                          className="flex items-center gap-4 flex-1 min-w-0 text-left"
                        >
                          <LeiIcon lei={cat} />
                          <div className="min-w-0 flex-1">
                            <p className="text-base font-semibold text-foreground truncate">{lei.nome}</p>
                            <p className="text-sm text-muted-foreground truncate">{lei.descricao}</p>
                          </div>
                        </button>
                        <button
                          onClick={(e) => { e.stopPropagation(); toggleFavorito({ tipo: cat.tipo, leiId: cat.id, nome: cat.nome, descricao: cat.descricao, tabela_nome: cat.tabela_nome }); }}
                          aria-label="Remover dos favoritos"
                          className="w-11 h-11 rounded-full flex items-center justify-center text-primary shrink-0 active:scale-90 transition-transform"
                        >
                          <Heart className="w-6 h-6 fill-current" />
                        </button>
                      </div>
                    );
                  })}
              </div>
            )}

            </div>
          </div>

          {/* Barra de digitação fixa embaixo (como um chat) com microfone no lugar da câmera */}
          <div className="relative z-20 shrink-0 border-t border-white/10 bg-[#0D0D0F]/95 backdrop-blur-md px-3 pt-3 pb-[calc(0.75rem+var(--sai-bottom,0px))]">
            {recentLeis.length > 0 && (
              <div className="max-w-xl mx-auto w-full mb-2.5">
                <p className="px-1 mb-1.5 text-[10px] font-bold uppercase tracking-wider text-white/45">
                  Pesquisadas por último
                </p>
                <div className="flex items-center gap-2 overflow-x-auto hide-scrollbar scroll-smooth">
                  {recentLeis.map((lei) => (
                    <button
                      key={lei.id}
                      type="button"
                      onClick={() => emitSelect(lei)}
                      className="shrink-0 inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-[#1C1C1E] border border-white/15 text-[12px] font-semibold text-white/90 hover:bg-[#252528] active:scale-95 transition cursor-pointer"
                    >
                      <Clock className="w-3.5 h-3.5 text-primary" />
                      <span>{lei.sigla || lei.nome}</span>
                    </button>
                  ))}
                </div>
              </div>
            )}
            <div className="max-w-xl mx-auto w-full flex items-center gap-2.5">
              <div className="relative flex-1 min-w-0">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-white/60" />
                <input
                  ref={inputRef}
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder={placeholder}
                  enterKeyHint="search"
                  className="w-full h-12 pl-11 pr-10 rounded-full bg-[#1C1C1E] border border-white/15 text-white placeholder:text-white/45 outline-none focus:border-primary/60 transition-colors"
                />
                {query && (
                  <button
                    type="button"
                    onClick={() => setQuery('')}
                    aria-label="Limpar texto"
                    className="absolute right-3 top-1/2 -translate-y-1/2 w-7 h-7 rounded-full flex items-center justify-center text-white/60 hover:text-white active:scale-90 transition"
                  >
                    <X className="w-4 h-4" />
                  </button>
                )}
              </div>
              <button
                type="button"
                onClick={toggleVoice}
                aria-label={voice.listening ? 'Parar gravação' : 'Pesquisar por voz'}
                className={`shrink-0 w-12 h-12 rounded-full flex items-center justify-center shadow-lg active:scale-95 transition ${
                  voice.listening
                    ? 'bg-red-500 text-white animate-pulse shadow-red-500/40'
                    : 'bg-primary text-primary-foreground shadow-primary/30'
                }`}
              >
                {voice.listening ? <MicOff className="w-5 h-5" strokeWidth={2.4} /> : <Mic className="w-5 h-5" strokeWidth={2.4} />}
              </button>
            </div>
          </div>

        </motion.div>
        </>
      )}
    </AnimatePresence>
  );
};

export default SearchOverlay;
