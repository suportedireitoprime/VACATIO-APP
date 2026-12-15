import { memo, useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import {
  ChevronRight,
  X,
  Landmark,
  BookOpen,
  ScrollText,
  Gavel,
  Scale,
  Shield,
  Users,
  FileText,
  GraduationCap,
  Coins,
  Briefcase,
  Search,
} from 'lucide-react';
import { CATALOGO_ITEMS, CATALOGO_PAGES, type CatalogoItem } from './homeConstants';
import { leisDaCategoriaCatalogo, type CategoriaCatalogo } from '@/data/leisCatalog';
import { leiPath } from '@/lib/legislacaoSlugs';
import { LeiLidaTag, useLeisLidas } from '../LeiLidaTag';

/** Normaliza para busca: sem acento, minuscula e sem pontuacao, para 11.343 casar com 11343. */
const normalizarBusca = (texto: string) =>
  texto
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();

const leiCasaBusca = (lei: { nome: string; sigla: string; descricao: string; tags?: string[] }, busca: string) => {
  const termos = normalizarBusca(busca).split(' ').filter(Boolean);
  if (termos.length === 0) return true;
  const alvo = normalizarBusca([lei.nome, lei.sigla, lei.descricao, ...(lei.tags ?? [])].join(' '));
  const alvoCompacto = alvo.replace(/ /g, '');
  return termos.every((termo) => alvo.includes(termo) || alvoCompacto.includes(termo));
};

/** Barra de pesquisa so nas categorias com muita lei, para nao ocupar espaco nas pequenas. */
const LIMIAR_BUSCA_CATEGORIA = 8;

const HomeExplorarCatalogo = () => {
  const leisLidas = useLeisLidas();
  const navigate = useNavigate();
  const [catalogoPage, setCatalogoPage] = useState<0 | 1>(0);
  const [sheetOpen, setSheetOpen] = useState(false);
  const [catSheet, setCatSheet] = useState<{ nome: string; tipo: string } | null>(null);
  const [buscaCategoria, setBuscaCategoria] = useState('');
  const buscaRef = useRef<HTMLInputElement>(null);

  const CAT_MAP: Record<string, CategoriaCatalogo> = {
    'Constituições': 'constituicoes',
    'Códigos': 'codigos',
    'Estatutos': 'estatutos',
    'Leis Penais': 'leis-penais',
    'OAB': 'oab',
    'Ordinárias': 'ordinarias',
    'Complementares': 'complementares',
    'Decretos': 'decretos',
    'Decretos-Leis': 'decretos-leis',
    'Leis Especiais': 'leis-especiais',
  };

  const SUMULAS_ITEMS = [
    { nome: 'Súmulas Vinculantes', descricao: 'Supremo Tribunal Federal', to: '/jurisprudencia/sumulas-vinculantes' },
    { nome: 'Súmulas do STF', descricao: 'Supremo Tribunal Federal', to: '/jurisprudencia/sumulas-stf' },
    { nome: 'Súmulas do STJ', descricao: 'Superior Tribunal de Justiça', to: '/jurisprudencia/sumulas-stj' },
    { nome: 'Jurisprudência', descricao: 'Teses, informativos e pesquisas prontas', to: '/jurisprudencia' },
  ];

  const handleCatalogoClick = (c: CatalogoItem) => {
    setSheetOpen(false);
    setCatSheet({ nome: c.nome, tipo: CAT_MAP[c.nome] ?? 'sumulas' });
  };

  useEffect(() => {
    setBuscaCategoria('');
  }, [catSheet]);

  const leisDaCategoria = useMemo(() => {
    if (!catSheet || catSheet.tipo === 'sumulas') return [];
    return leisDaCategoriaCatalogo(catSheet.tipo as CategoriaCatalogo);
  }, [catSheet]);

  const mostrarBusca = !!catSheet && catSheet.tipo !== 'sumulas' && leisDaCategoria.length > LIMIAR_BUSCA_CATEGORIA;
  const leisVisiveis = useMemo(() => {
    if (!mostrarBusca || !buscaCategoria.trim()) return leisDaCategoria;
    const filtradas = leisDaCategoria.filter((lei) => leiCasaBusca(lei, buscaCategoria));
    const termo = normalizarBusca(buscaCategoria);
    // Sigla exata primeiro: LEP mostra a Lei de Execucao Penal no topo.
    return [...filtradas].sort(
      (a, b) => Number(normalizarBusca(b.sigla) === termo) - Number(normalizarBusca(a.sigla) === termo),
    );
  }, [mostrarBusca, leisDaCategoria, buscaCategoria]);
  const buscando = mostrarBusca && buscaCategoria.trim().length > 0;

  // Bloqueia scroll do fundo e permite fechar com Escape enquanto o sheet estiver aberto
  useEffect(() => {
    if (!sheetOpen && !catSheet) return;
    const prevOverflow = document.body.style.overflow;
    const prevTouch = document.body.style.touchAction;
    document.body.style.overflow = 'hidden';
    document.body.style.touchAction = 'none';

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (buscaCategoria) {
          setBuscaCategoria('');
          return;
        }
        setCatSheet(null);
        setSheetOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);

    return () => {
      document.body.style.overflow = prevOverflow;
      document.body.style.touchAction = prevTouch;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [sheetOpen, catSheet, buscaCategoria]);

  return (
    <section aria-labelledby="home-explorar-catalogo-heading" className="space-y-4">
      <div className="flex items-center justify-between px-1">
        <h3
          id="home-explorar-catalogo-heading"
          className="font-display text-foreground text-[18px] font-bold uppercase flex items-center gap-2"
        >
          <span className="w-1 h-5 rounded-full bg-primary shrink-0" />
          <span className="truncate">Explorar Catálogo</span>
        </h3>
        <button
          type="button"
          onClick={() => setSheetOpen(true)}
          className="bg-primary text-primary-foreground rounded-full px-3 py-1 text-[11px] font-semibold shadow-sm hover:brightness-110 active:scale-95 transition-all cursor-pointer lg:hidden"
        >
          Ver todos
        </button>
      </div>

      {/* Mobile / Tablet: Carrossel em 2 páginas com indicadores */}
      <div className="lg:hidden space-y-3">
        <div
          onScroll={(e) => {
            const el = e.currentTarget;
            const page = el.scrollLeft > el.clientWidth * 0.4 ? 1 : 0;
            if (page !== catalogoPage) setCatalogoPage(page);
          }}
          className="flex overflow-x-auto snap-x snap-mandatory no-scrollbar gap-3"
        >
          {CATALOGO_PAGES.map((pagina, pIdx) => (
            <div key={pIdx} className="w-full shrink-0 snap-start grid grid-cols-2 sm:grid-cols-3 gap-2.5">
              {pagina.map((c) => (
                <button
                  key={c.nome}
                  type="button"
                  onClick={() => handleCatalogoClick(c)}
                  className="min-h-[62px] sm:min-h-[66px] px-4 py-4 rounded-2xl bg-[#1C1C1E] border border-white/10 font-card text-[14px] font-medium text-white flex items-center justify-between hover:bg-[#252528] active:scale-[0.98] transition-all cursor-pointer"
                >
                  <span className="truncate">{c.nome}</span>
                  <ChevronRight className="w-3.5 h-3.5 text-white/40 shrink-0" />
                </button>
              ))}
            </div>
          ))}
        </div>

        <div className="flex items-center justify-center gap-1.5 pt-0.5" aria-hidden="true">
          {[0, 1].map((idx) => (
            <span
              key={idx}
              className={`h-1.5 rounded-full transition-all duration-300 ${
                catalogoPage === idx ? 'w-5 bg-primary' : 'w-1.5 bg-white/30'
              }`}
            />
          ))}
        </div>
      </div>

      {/* Desktop: Grid completo visível sem precisar arrastar carrossel */}
      <div className="hidden lg:grid lg:grid-cols-3 xl:grid-cols-6 gap-3">
        {CATALOGO_ITEMS.map((c) => {
          const Icone = c.icon;
          return (
            <button
              key={c.nome}
              type="button"
              onClick={() => handleCatalogoClick(c)}
              className="min-h-[64px] px-4 py-3.5 rounded-2xl bg-[#161618] border border-white/[0.08] hover:border-white/20 hover:bg-[#1D1D21] font-card text-[13.5px] font-medium text-white flex items-center justify-between gap-2.5 active:scale-[0.98] transition-all cursor-pointer group"
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <Icone
                  className="w-[18px] h-[18px] shrink-0 transition-transform duration-200 group-hover:scale-110"
                  strokeWidth={1.6}
                  style={{ color: c.color }}
                />
                <span className="truncate">{c.nome}</span>
              </div>
              <ChevronRight className="w-3.5 h-3.5 text-white/35 group-hover:text-white/65 shrink-0 transition-colors" />
            </button>
          );
        })}
      </div>

      {typeof document !== 'undefined' &&
        createPortal(
          <AnimatePresence>
            {catSheet && (
              <div
                role="dialog"
                aria-modal="true"
                aria-label={catSheet.nome}
                className="fixed inset-0 z-[1200] flex items-end justify-center"
              >
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.18 }}
                  onClick={() => setCatSheet(null)}
                  className="fixed inset-0 bg-black/75 backdrop-blur-sm"
                />
                <motion.div
                  initial={{ y: '100%', opacity: 0.9 }}
                  animate={{ y: 0, opacity: 1 }}
                  exit={{ y: '100%', opacity: 0.9 }}
                  transition={{ type: 'tween', duration: 0.28, ease: [0.32, 0.72, 0, 1] }}
                  className="relative z-10 w-full max-w-lg lg:max-w-xl rounded-t-3xl bg-[#121214] border-t border-white/10 p-5 pb-[calc(1.5rem+var(--sai-bottom,0px))] max-h-[92dvh] flex flex-col shadow-2xl"
                >
                  <div className="w-10 h-1 rounded-full bg-white/20 mx-auto mb-4 shrink-0" />
                  <div className="flex items-center justify-between mb-4 shrink-0">
                    <h3 className="font-display text-base font-bold uppercase tracking-wider text-white flex items-center gap-2">
                      <span className="w-1 h-5 rounded-full bg-primary shrink-0" />
                      <span>{catSheet.nome}</span>
                      <span className="text-[11px] font-semibold normal-case tracking-normal text-white/45">
                        {catSheet.tipo === 'sumulas'
                          ? `${SUMULAS_ITEMS.length} acessos`
                          : buscando
                            ? `${leisVisiveis.length} de ${leisDaCategoria.length} leis`
                            : `${leisDaCategoria.length} ${leisDaCategoria.length === 1 ? 'lei' : 'leis'}`}
                      </span>
                    </h3>
                    <button
                      type="button"
                      onClick={() => setCatSheet(null)}
                      aria-label="Fechar"
                      className="w-9 h-9 rounded-full bg-white/10 hover:bg-white/15 flex items-center justify-center text-white transition-colors cursor-pointer"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>

                  {mostrarBusca && (
                    <div className="relative mb-3 shrink-0">
                      <Search className="w-[18px] h-[18px] absolute left-3.5 top-1/2 -translate-y-1/2 text-white/40 pointer-events-none" strokeWidth={1.8} />
                      <input
                        ref={buscaRef}
                        type="search"
                        inputMode="search"
                        autoComplete="off"
                        autoCorrect="off"
                        spellCheck={false}
                        enterKeyHint="search"
                        value={buscaCategoria}
                        onChange={(e) => setBuscaCategoria(e.target.value)}
                        placeholder={`Pesquisar em ${catSheet.nome}`}
                        aria-label={`Pesquisar lei em ${catSheet.nome}`}
                        className="w-full h-11 rounded-2xl bg-[#1C1C1E] border border-white/10 pl-10 pr-10 text-base text-white placeholder:text-white/40 outline-none focus:border-primary/60 focus:ring-2 focus:ring-primary/25 transition [&::-webkit-search-cancel-button]:hidden"
                      />
                      {buscaCategoria && (
                        <button
                          type="button"
                          aria-label="Limpar pesquisa"
                          onClick={() => {
                            setBuscaCategoria('');
                            buscaRef.current?.focus();
                          }}
                          className="absolute right-2 top-1/2 -translate-y-1/2 w-7 h-7 rounded-full bg-white/10 hover:bg-white/15 flex items-center justify-center text-white/80 transition-colors cursor-pointer"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  )}

                  <div className="overflow-y-auto overscroll-contain min-h-0 rounded-2xl bg-[#161618] border border-white/10 divide-y divide-white/10">
                    {catSheet.tipo === 'sumulas' &&
                      SUMULAS_ITEMS.map((item) => (
                        <button
                          key={item.to}
                          type="button"
                          onClick={() => {
                            setCatSheet(null);
                            navigate(item.to);
                          }}
                          className="w-full px-4 py-3.5 flex items-center gap-3.5 text-left hover:bg-white/[0.04] active:bg-white/[0.07] transition-colors cursor-pointer"
                        >
                          <Scale className="w-5 h-5 shrink-0 text-violet-400" strokeWidth={1.6} />
                          <div className="min-w-0 flex-1">
                            <span className="font-card font-bold text-[14px] text-white truncate block">{item.nome}</span>
                            <p className="font-body text-xs text-white/50 truncate mt-0.5">{item.descricao}</p>
                          </div>
                          <ChevronRight className="w-4 h-4 text-white/35 shrink-0" />
                        </button>
                      ))}
                    {buscando && leisVisiveis.length === 0 && (
                      <div className="px-5 py-8 text-center" role="status">
                        <p className="font-card font-bold text-[14px] text-white">Nenhuma lei encontrada</p>
                        <p className="font-body text-xs text-white/50 mt-1">
                          Nada em {catSheet.nome} casa com a pesquisa. Tente o nome, a sigla ou o numero da lei.
                        </p>
                        <button
                          type="button"
                          onClick={() => {
                            setBuscaCategoria('');
                            buscaRef.current?.focus();
                          }}
                          className="mt-3 px-4 py-2 rounded-full bg-white/10 hover:bg-white/15 text-[13px] font-semibold text-white transition-colors cursor-pointer"
                        >
                          Limpar pesquisa
                        </button>
                      </div>
                    )}
                    {leisVisiveis.map((lei, idx) => {
                      const iconPool = [Landmark, Scale, Shield, BookOpen, Gavel, ScrollText, Users, FileText, GraduationCap, Coins, Briefcase];
                      const colorPool = ['#10B981', '#F43F5E', '#3B82F6', '#F59E0B', '#8B5CF6', '#EC4899', '#06B6D4', '#84CC16'];
                      const IconComp =
                        lei.id === 'cf88'
                          ? Landmark
                          : lei.id === 'cp' || lei.id === 'cpp'
                          ? Shield
                          : lei.id === 'cc' || lei.id === 'cpc'
                          ? Users
                          : lei.id === 'ctn'
                          ? Coins
                          : lei.id === 'clt'
                          ? Briefcase
                          : lei.id === 'cdc'
                          ? Scale
                          : iconPool[idx % iconPool.length];
                      const iconColor = (lei as { cor?: string; iconColor?: string }).cor || lei.iconColor || colorPool[idx % colorPool.length];
                      const isVigente = catSheet.tipo === 'constituicoes' && lei.id === 'cf88';
                      return (
                        <button
                          key={lei.id}
                          type="button"
                          onClick={() => {
                            setCatSheet(null);
                            navigate(leiPath(lei));
                          }}
                          className={`w-full px-4 py-3.5 flex items-center gap-3.5 text-left hover:bg-white/[0.04] active:bg-white/[0.07] transition-colors cursor-pointer ${
                            isVigente ? 'bg-emerald-500/[0.06]' : ''
                          }`}
                        >
                          <IconComp className="w-5 h-5 shrink-0" style={{ color: iconColor }} strokeWidth={1.6} />
                          <div className="min-w-0 flex-1">
                            <div className="flex items-center gap-2 min-w-0">
                              <span className="font-card font-bold text-[14px] text-white truncate">
                                {lei.nome}
                              </span>
                              <LeiLidaTag leiId={lei.id} lidas={leisLidas} compact />
                              {isVigente && (
                                <span className="px-2 py-0.5 rounded-full bg-emerald-500/15 border border-emerald-500/35 text-[10px] font-bold uppercase tracking-wider text-emerald-400 shrink-0">
                                  Vigente
                                </span>
                              )}
                            </div>
                            <p className="font-body text-xs text-white/50 truncate mt-0.5">
                              {lei.descricao}
                            </p>
                          </div>
                          <ChevronRight className="w-4 h-4 text-white/35 shrink-0" />
                        </button>
                      );
                    })}
                  </div>
                </motion.div>
              </div>
            )}
          </AnimatePresence>,
          document.body
        )}

      {typeof document !== 'undefined' &&
        createPortal(
          <AnimatePresence>
            {sheetOpen && (
              <div
                role="dialog"
                aria-modal="true"
                aria-label="Explorar Catálogo"
                className="fixed inset-0 z-[999] flex items-end justify-center"
              >
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.2 }}
                  onClick={() => setSheetOpen(false)}
                  className="fixed inset-0 bg-black/75 backdrop-blur-sm"
                />
                <motion.div
                  initial={{ y: '100%' }}
                  animate={{ y: 0 }}
                  exit={{ y: '100%' }}
                  transition={{ type: 'tween', duration: 0.28, ease: [0.32, 0.72, 0, 1] }}
                  className="relative z-10 w-full max-w-lg lg:max-w-xl rounded-t-3xl bg-[#121214] border-t border-white/10 p-5 pb-[calc(2rem+var(--sai-bottom,0px))] max-h-[92dvh] flex flex-col shadow-2xl"
                >
                  <div className="w-10 h-1 rounded-full bg-white/20 mx-auto mb-4 shrink-0" />
                  <div className="flex items-center justify-between mb-4 shrink-0">
                    <h3 className="font-display text-base font-bold uppercase tracking-wider text-white flex items-center gap-2">
                      <span className="w-1 h-5 rounded-full bg-primary shrink-0" />
                      <span>Explorar Catálogo</span>
                    </h3>
                    <button
                      type="button"
                      aria-label="Fechar catálogo"
                      onClick={() => setSheetOpen(false)}
                      className="w-10 h-10 rounded-full bg-white/10 flex items-center justify-center text-white/85 hover:bg-white/15 active:scale-95 transition-all cursor-pointer"
                    >
                      <X className="w-5 h-5" strokeWidth={1.75} />
                    </button>
                  </div>

                  <div className="overflow-y-auto pr-1">
                    <div className="rounded-2xl bg-[#1C1C1E] border border-white/10 divide-y divide-white/10 overflow-hidden">
                      {CATALOGO_ITEMS.map((c) => {
                        const Icone = c.icon;
                        return (
                          <button
                            key={c.nome}
                            type="button"
                            onClick={() => handleCatalogoClick(c)}
                            className="w-full min-h-[60px] px-5 py-3.5 font-card text-[15px] font-medium text-white flex items-center justify-between hover:bg-white/[0.04] active:bg-white/[0.08] transition-colors cursor-pointer"
                          >
                            <div className="flex items-center gap-4 min-w-0">
                              <Icone
                                className="w-5 h-5 shrink-0"
                                strokeWidth={1.4}
                                style={{ color: c.color }}
                              />
                              <span className="truncate">{c.nome}</span>
                            </div>
                            <ChevronRight className="w-4 h-4 text-white/45 shrink-0" />
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </motion.div>
              </div>
            )}
          </AnimatePresence>,
          document.body,
        )}
    </section>
  );
};

export default memo(HomeExplorarCatalogo);
