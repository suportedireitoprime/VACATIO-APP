import React, { useState, useEffect, useRef, useMemo, useDeferredValue, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, ChevronDown, ChevronRight, Mic, MicOff, Clock, Hash, Type, X } from 'lucide-react';
import { formatCapituloDisplay } from '@/lib/capituloFormat';
import SearchBlackHoleVortex from './SearchBlackHoleVortex';
import SearchNumericKeypad from './SearchNumericKeypad';
import HomeAmbientGlow from './home/HomeAmbientGlow';
import { useVoiceInput } from '@/hooks/useVoiceInput';
import { haptic } from '@/lib/nativeHaptics';

type ArtigoType = any;
type CapGroup = { capitulo: string; artigos: ArtigoType[]; titulo?: string };
type TituloGroup = { titulo: string; capitulos: CapGroup[] };
type InputMode = 'numero' | 'palavra';

interface LocalSearchOverlayProps {
  open: boolean;
  onClose: () => void;
  leiNome: string;
  leiThemeColor: string;
  artigos: ArtigoType[];
  capituloGroups: TituloGroup[];
  onArtigoSelect: (artigo: ArtigoType) => void;
  recentes: ArtigoType[];
  onClearRecentes: () => void;
}

const STRUCTURAL_RE = /^(PARTE|LIVRO|T[ÍI]TULO|CAP[ÍI]TULO|SE[ÇC][ÃA]O|SUBSE[ÇC][ÃA]O)\b/i;

function isRealArtigo(a: ArtigoType): boolean {
  if (!a) return false;
  if (a.tipo === 'artigo') return true;
  const num = String(a.numero || '').trim();
  if (!num) return false;
  return !STRUCTURAL_RE.test(num);
}

function extractBaseNumber(numero: string): string {
  const m = String(numero || '').match(/(\d+(?:\.\d+)*)/);
  return m ? m[1].replace(/\./g, '') : '';
}

export const LocalSearchOverlay: React.FC<LocalSearchOverlayProps> = ({
  open,
  onClose,
  leiNome,
  leiThemeColor,
  artigos,
  capituloGroups,
  onArtigoSelect,
  recentes,
  onClearRecentes,
}) => {
  const [inputMode, setInputMode] = useState<InputMode>('numero');
  const [query, setQuery] = useState('');
  const deferredQuery = useDeferredValue(query);
  const [activeTab, setActiveTab] = useState<string>('todos');
  const [vortexReady, setVortexReady] = useState(false);

  const inputRef = useRef<HTMLInputElement>(null);
  const accent = leiThemeColor || '#e61942';

  const voice = useVoiceInput((text) => {
    setInputMode('palavra');
    setQuery((prev) => (prev ? `${prev} ${text}` : text));
  });

  useEffect(() => {
    if (!open) {
      setVortexReady(false);
      return;
    }
    setQuery('');
    setActiveTab('todos');
    setInputMode('numero');
    const raf = requestAnimationFrame(() => setVortexReady(true));
    return () => cancelAnimationFrame(raf);
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  const switchInputMode = (next: InputMode) => {
    if (next === inputMode) return;
    haptic.selection();
    setInputMode(next);
    setQuery('');
    setActiveTab('todos');
    if (next === 'palavra') {
      setTimeout(() => inputRef.current?.focus(), 160);
    }
  };

  const allCapitulos = useMemo(
    () =>
      capituloGroups
        .flatMap((t) => t.capitulos.map((c) => ({ ...c, titulo: t.titulo })))
        .filter((c) => c.artigos.length > 0),
    [capituloGroups],
  );

  const realArtigos = useMemo(() => artigos.filter(isRealArtigo), [artigos]);

  // Busca ultra-rápida no modo Número: match exato primeiro (ex.: "3" -> Art. 3º, Art. 3º-A, Art. 3º-B...), depois prefixo
  const numericMatches = useMemo(() => {
    const digits = query.replace(/[^\d]/g, '');
    if (!digits) return [] as ArtigoType[];
    const exact: ArtigoType[] = [];
    const prefix: ArtigoType[] = [];
    for (const a of realArtigos) {
      const base = extractBaseNumber(a.numero);
      if (base === digits) exact.push(a);
      else if (base.startsWith(digits)) prefix.push(a);
      if (exact.length + prefix.length >= 24) break;
    }
    return [...exact, ...prefix].slice(0, 20);
  }, [query, realArtigos]);

  // Busca no modo Palavra-chave com useDeferredValue e limite de 50 resultados para 60 FPS
  const keywordResult = useMemo(() => {
    if (inputMode !== 'palavra') return { items: [] as ArtigoType[], total: 0 };
    let source = realArtigos;
    if (activeTab === 'recentes') {
      source = recentes;
    } else if (activeTab !== 'todos') {
      const cap = allCapitulos.find((c) => c.capitulo === activeTab);
      if (cap) source = cap.artigos.filter(isRealArtigo);
    }

    const raw = deferredQuery.trim().toLowerCase();
    if (activeTab === 'todos' && !raw) return { items: [] as ArtigoType[], total: 0 };

    const filtered = raw
      ? source.filter(
          (a) =>
            (a.caput || '').toLowerCase().includes(raw) ||
            (a.numero || '').toLowerCase().includes(raw),
        )
      : source;

    return { items: filtered.slice(0, 50), total: filtered.length };
  }, [inputMode, realArtigos, allCapitulos, activeTab, deferredQuery, recentes]);

  const handleSelectArtigo = useCallback(
    (art: ArtigoType) => {
      haptic.light();
      onArtigoSelect(art);
      onClose();
    },
    [onArtigoSelect, onClose],
  );

  const handleNumericSubmit = useCallback(() => {
    if (numericMatches.length > 0) {
      handleSelectArtigo(numericMatches[0]);
    }
  }, [numericMatches, handleSelectArtigo]);

  const formattedNumber = (() => {
    const d = query.trim();
    if (!d) return '';
    const n = Number(d);
    return !Number.isNaN(n) && n >= 1 && n <= 9 ? `${d}º` : d;
  })();

  const hasQuery = query.trim().length > 0;

  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2, ease: 'easeOut' }}
            onClick={onClose}
            style={{ willChange: 'opacity' }}
            className="fixed inset-0 z-[99] bg-black/80 backdrop-blur-md lg:bg-black/70 lg:backdrop-blur-2xl lg:backdrop-saturate-150"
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
            }}
            className="fixed inset-0 z-[100] flex flex-col bg-[#050507] lg:top-[8%] lg:bottom-auto lg:h-[84vh] lg:max-w-[1120px] lg:w-[calc(100vw-3rem)] lg:mx-auto lg:rounded-3xl lg:overflow-hidden lg:shadow-2xl"
          >
            {/* Header com cor temática da lei + instrução + alternância Número | Palavra-chave */}
            <div
              className="relative overflow-hidden px-4 pb-3.5 pt-[calc(var(--sai-top,env(safe-area-inset-top,0px))+0.65rem)] shrink-0 shadow-xl"
              style={{
                background: `linear-gradient(180deg, #111114 0%, ${accent}48 100%)`,
              }}
            >
              <HomeAmbientGlow accentColor={accent} compact active={vortexReady} className="z-0" />

              <div className="relative z-10 flex items-center justify-center pt-0.5 pb-2.5">
                <div className="w-10 h-1.5 rounded-full bg-white/30" />
              </div>

              <div className="relative z-10 max-w-xl mx-auto w-full flex items-center justify-between gap-2.5">
                <div className="flex items-center gap-2.5 min-w-0">
                  <button
                    type="button"
                    onClick={onClose}
                    aria-label="Fechar busca"
                    className="w-11 h-11 rounded-full bg-black/30 border border-white/20 flex items-center justify-center text-white shrink-0 active:scale-95 transition-transform cursor-pointer touch-manipulation"
                  >
                    <ChevronDown className="w-6 h-6" />
                  </button>
                  <div className="min-w-0">
                    <p className="font-body font-medium text-[14px] sm:text-[15px] text-white leading-tight truncate">
                      {inputMode === 'numero' ? 'Digite um número' : 'Palavra-chave'}
                    </p>
                    <p className="font-body text-[11px] text-white/70 truncate">{leiNome}</p>
                  </div>
                </div>

                {/* Alternância Número | Palavra-chave */}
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

              {/* Tabs rápidas (Recentes, Todos, Capítulos) no modo Palavra-chave */}
              {inputMode === 'palavra' && (
                <div className="relative z-10 max-w-xl mx-auto w-full mt-2.5 flex items-center overflow-x-auto no-scrollbar gap-1.5">
                  <button
                    type="button"
                    onClick={() => setActiveTab('todos')}
                    className={`shrink-0 h-8 px-3.5 rounded-full flex items-center justify-center font-bold text-[11px] uppercase tracking-wider transition-colors border cursor-pointer ${
                      activeTab === 'todos'
                        ? 'bg-white text-black border-white'
                        : 'bg-black/25 text-white/80 border-white/20 hover:bg-white/10'
                    }`}
                  >
                    Todos
                  </button>
                  {recentes.length > 0 && (
                    <button
                      type="button"
                      onClick={() => setActiveTab('recentes')}
                      className={`shrink-0 h-8 px-3 rounded-full flex items-center justify-center gap-1 font-bold text-[11px] uppercase tracking-wider transition-colors border cursor-pointer ${
                        activeTab === 'recentes'
                          ? 'bg-white text-black border-white'
                          : 'bg-black/25 text-white/80 border-white/20 hover:bg-white/10'
                      }`}
                    >
                      <Clock className="w-3 h-3" />
                      Recentes
                    </button>
                  )}
                  {allCapitulos.slice(0, 20).map((cap) => {
                    const { tag, title } = formatCapituloDisplay(cap.capitulo, cap.titulo);
                    return (
                      <button
                        key={cap.capitulo}
                        type="button"
                        onClick={() => setActiveTab(cap.capitulo)}
                        className={`shrink-0 h-8 px-3 rounded-full flex items-center justify-center font-bold text-[11px] uppercase tracking-wider transition-colors border cursor-pointer ${
                          activeTab === cap.capitulo
                            ? 'bg-white text-black border-white'
                            : 'bg-black/25 text-white/80 border-white/20 hover:bg-white/10'
                        }`}
                      >
                        <span className="max-w-[130px] truncate">{tag || title}</span>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Palco Central: Buraco Negro na cor da lei + Resultados */}
            <div className="relative flex-1 min-h-0 bg-[#050507] overflow-hidden">
              <SearchBlackHoleVortex
                active={vortexReady}
                accentColor={accent}
                displayValue={inputMode === 'numero' ? formattedNumber : ''}
                showDisplay={inputMode === 'numero'}
                compact={
                  (inputMode === 'numero' && hasQuery) ||
                  (inputMode === 'palavra' && (hasQuery || activeTab !== 'todos'))
                }
                className={inputMode === 'numero' && hasQuery ? 'lg:-translate-x-[215px]' : ''}
              />

              {/* Prévia instantânea dos artigos encontrados no modo Número */}
              {inputMode === 'numero' && hasQuery && (
                <div className="absolute inset-x-0 bottom-0 z-10 px-3 pb-2.5 pt-6 bg-gradient-to-t from-[#050507] via-[#050507]/92 to-transparent lg:inset-x-auto lg:right-4 lg:top-4 lg:bottom-4 lg:w-[384px] lg:p-4 lg:rounded-3xl lg:border lg:border-white/12 lg:bg-[#0D0D0F]/96 lg:bg-none lg:shadow-2xl lg:flex lg:flex-col">
                  <div className="max-w-xl mx-auto w-full lg:max-w-none lg:mx-0 lg:flex lg:flex-col lg:min-h-0 lg:flex-1">
                    <p className="hidden lg:block text-[11px] font-bold uppercase tracking-wider text-white/50 mb-2.5 px-1">
                      Artigos encontrados{numericMatches.length > 0 ? ` (${numericMatches.length})` : ''}
                    </p>
                    {numericMatches.length === 0 ? (
                      <p className="text-center text-xs text-white/55 py-2">
                        Artigo {formattedNumber} não encontrado em {leiNome}
                      </p>
                    ) : (
                      <div className="space-y-1.5 max-h-[144px] overflow-y-auto no-scrollbar lg:max-h-none lg:flex-1 lg:min-h-0 lg:pr-1">
                        {numericMatches.slice(0, 12).map((art, i) => {
                          const label = String(art.numero || '').toLowerCase().includes('art')
                            ? art.numero
                            : `Art. ${art.numero}`;
                          return (
                            <button
                              key={art.id || i}
                              type="button"
                              onClick={() => handleSelectArtigo(art)}
                              className="w-full flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-2xl bg-[#141417]/95 border border-white/15 hover:border-white/30 text-left active:scale-[0.99] transition-transform cursor-pointer touch-manipulation"
                            >
                              <div className="min-w-0 flex-1">
                                <span
                                  className="text-xs font-bold mr-2 lg:block lg:mr-0 lg:mb-1 lg:text-[13px]"
                                  style={{ color: accent }}
                                >
                                  {label}
                                </span>
                                <span className="text-xs text-white/75 line-clamp-1 lg:text-[13px] lg:leading-relaxed lg:line-clamp-2">
                                  {art.caput}
                                </span>
                              </div>
                              <ChevronRight className="w-4 h-4 text-white/45 shrink-0" />
                            </button>
                          );
                        })}
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* Lista de resultados no modo Palavra-chave */}
              {inputMode === 'palavra' && (
                <div className="absolute inset-0 overflow-y-auto px-3 py-3 z-10">
                  <div className="max-w-xl mx-auto w-full space-y-2">
                    {activeTab === 'recentes' && recentes.length > 0 && (
                      <div className="flex justify-between items-center mb-1 px-1">
                        <span className="text-[11px] font-bold uppercase tracking-wider text-white/50">
                          Vistos recentemente
                        </span>
                        <button
                          type="button"
                          onClick={onClearRecentes}
                          className="text-xs font-semibold text-primary hover:underline cursor-pointer"
                        >
                          Limpar
                        </button>
                      </div>
                    )}

                    {keywordResult.items.length === 0 && (hasQuery || activeTab !== 'todos') && (
                      <p className="text-center text-sm text-white/55 py-10">
                        Nenhum artigo encontrado
                      </p>
                    )}

                    {keywordResult.items.map((art, i) => {
                      const label = String(art.numero || '').toLowerCase().includes('art')
                        ? art.numero
                        : `Art. ${art.numero}`;
                      return (
                        <button
                          key={art.id || i}
                          type="button"
                          onClick={() => handleSelectArtigo(art)}
                          className="w-full p-3.5 rounded-2xl bg-[#121215]/92 border border-white/10 hover:border-white/25 text-left active:scale-[0.99] transition-transform cursor-pointer"
                        >
                          <span
                            className="text-[12px] font-bold tracking-wide block mb-1"
                            style={{ color: accent }}
                          >
                            {label}
                          </span>
                          <p className="text-[13px] text-white/80 line-clamp-2 leading-relaxed">
                            {art.caput}
                          </p>
                        </button>
                      );
                    })}

                    {keywordResult.total > keywordResult.items.length && (
                      <p className="text-center text-[11px] text-white/45 py-2">
                        Mostrando {keywordResult.items.length} de {keywordResult.total} resultados — refine a busca para ver mais.
                      </p>
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* Rodapé dinâmico: Teclado Numérico 1–9/0 OU Input Palavra-chave */}
            <div className={`relative z-20 shrink-0 border-t border-white/10 bg-[#0D0D0F] px-3 pt-3 pb-[calc(0.75rem+var(--sai-bottom,0px))] ${inputMode === 'numero' && hasQuery ? 'lg:pr-[420px]' : ''}`}>
              {inputMode === 'numero' ? (
                <SearchNumericKeypad
                  value={query}
                  onChange={setQuery}
                  onSubmit={handleNumericSubmit}
                  accentColor={accent}
                />
              ) : (
                <div className="max-w-xl mx-auto w-full flex items-center gap-2.5">
                  <div className="relative flex-1 min-w-0">
                    <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-white/60" />
                    <input
                      ref={inputRef}
                      value={query}
                      onChange={(e) => setQuery(e.target.value)}
                      placeholder={`Buscar palavra-chave em ${leiNome}…`}
                      enterKeyHint="search"
                      className="w-full h-12 pl-11 pr-10 rounded-full bg-[#1C1C1E] border border-white/15 text-white placeholder:text-white/45 outline-none focus:border-white/40 transition-colors"
                    />
                    {query && (
                      <button
                        type="button"
                        onClick={() => setQuery('')}
                        aria-label="Limpar busca"
                        className="absolute right-3 top-1/2 -translate-y-1/2 w-7 h-7 rounded-full flex items-center justify-center text-white/60 hover:text-white active:scale-90 transition-transform cursor-pointer"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={() => voice.toggle()}
                    aria-label={voice.listening ? 'Parar gravação' : 'Pesquisar por voz'}
                    className="shrink-0 w-12 h-12 rounded-full flex items-center justify-center text-white shadow-lg active:scale-95 transition-transform cursor-pointer"
                    style={{ backgroundColor: voice.listening ? '#ef4444' : accent }}
                  >
                    {voice.listening ? <MicOff className="w-5 h-5" strokeWidth={2.4} /> : <Mic className="w-5 h-5" strokeWidth={2.4} />}
                  </button>
                </div>
              )}
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
};

export default LocalSearchOverlay;
