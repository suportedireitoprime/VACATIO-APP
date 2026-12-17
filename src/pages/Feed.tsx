import { Suspense, useEffect, useMemo, useRef, useState } from 'react';
import { lazyWithRetry as lazy } from '@/lib/lazyWithRetry';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { ArrowLeft, ArrowUpRight, CalendarDays, ChevronLeft, ChevronRight, Clock, ExternalLink, Newspaper, X } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { fetchNoticiaConteudo } from '@/services/noticiasService';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { haptic } from '@/lib/nativeHaptics';
import HomeAmbientGlow from '@/components/vademecum/home/HomeAmbientGlow';
import { useIsDesktop } from '@/hooks/use-desktop';
import { useReadNoticias } from '@/hooks/useNoticiaTracking';
import { NoticiaLidaTag } from '@/components/vademecum/NoticiaLidaTag';

const NoticiasPage = lazy(() => import('./Noticias'));

interface NoticiaItem {
  id: string;
  titulo: string;
  imagem_url: string | null;
  categoria: string | null;
  fonte?: string | null;
  data_publicacao: string | null;
  resumo?: string | null;
  conteudo_md?: string | null;
  link?: string | null;
}

const WEEKDAYS = ['DOM', 'SEG', 'TER', 'QUA', 'QUI', 'SEX', 'SÁB'];
const MONTHS = ['JAN', 'FEV', 'MAR', 'ABR', 'MAI', 'JUN', 'JUL', 'AGO', 'SET', 'OUT', 'NOV', 'DEZ'];

function toYMD(d: Date) {
  const y = d.getFullYear();
  const m = (d.getMonth() + 1).toString().padStart(2, '0');
  const day = d.getDate().toString().padStart(2, '0');
  return `${y}-${m}-${day}`;
}

function dayBounds(ymd: string) {
  const [y, m, d] = ymd.split('-').map(Number);
  const start = new Date(y, m - 1, d);
  const end = new Date(y, m - 1, d + 1);
  return { start: start.toISOString(), end: end.toISOString() };
}

const Feed = () => {
  const isDesktop = useIsDesktop();
  const navigate = useNavigate();
  const [activeNewsDot, setActiveNewsDot] = useState(0);
  const [selectedNoticia, setSelectedNoticia] = useState<NoticiaItem | null>(null);
  const { isRead, markRead } = useReadNoticias();
  const newsTrackRef = useRef<HTMLDivElement>(null);
  const datesTrackRef = useRef<HTMLDivElement>(null);
  // null = automático (hoje, ou o dia mais recente com notícia), '' = todas.
  const [diaSelecionado, setDiaSelecionado] = useState<string | null>(null);

  useEffect(() => {
    if (!selectedNoticia) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setSelectedNoticia(null);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [selectedNoticia]);

  // A query fica antes do retorno condicional para não violar a ordem dos
  // hooks ao cruzar o breakpoint, e só roda no desktop.
  // Colunas leves, sem conteudo_md: o texto completo é buscado ao abrir.
  // A tabela não tem coluna conteudo, pedir essa coluna fazia o PostgREST
  // recusar a consulta inteira e o grid desktop ficava vazio em silêncio.
  // Datas reais com notícia, só a coluna de data: leve, sem baixar o
  // conteúdo de todos os dias para montar o carrossel.
  const { data: datasBrutas = [] } = useQuery({
    queryKey: ['feed-noticias-datas'],
    staleTime: 5 * 60 * 1000,
    enabled: isDesktop,
    queryFn: async () => {
      const { data, error } = await (supabase as any)
        .from('noticias_juridicas')
        .select('data_publicacao')
        .not('data_publicacao', 'is', null)
        .order('data_publicacao', { ascending: false })
        .limit(800);
      if (error) throw error;
      return (Array.isArray(data) ? data : []) as { data_publicacao: string }[];
    },
  });

  const diasDisponiveis = useMemo(() => {
    const counts = new Map<string, number>();
    for (const row of datasBrutas) {
      const ymd = toYMD(new Date(row.data_publicacao));
      counts.set(ymd, (counts.get(ymd) ?? 0) + 1);
    }
    return Array.from(counts.entries())
      .map(([ymd, count]) => ({ ymd, count }))
      .sort((a, b) => b.ymd.localeCompare(a.ymd));
  }, [datasBrutas]);

  const hojeYMD = toYMD(new Date());
  const diaEfetivo =
    diaSelecionado !== null
      ? diaSelecionado
      : diasDisponiveis.some((d) => d.ymd === hojeYMD)
        ? hojeYMD
        : (diasDisponiveis[0]?.ymd ?? '');

  const {
    data: noticias = [],
    isLoading: noticiasLoading,
    isError: noticiasError,
    refetch: refetchNoticias,
  } = useQuery({
    queryKey: ['feed-noticias-dia', diaEfetivo],
    staleTime: 5 * 60 * 1000,
    enabled: isDesktop && diasDisponiveis.length > 0,
    queryFn: async () => {
      let query = (supabase as any)
        .from('noticias_juridicas')
        .select('id, titulo, imagem_url, categoria, data_publicacao, resumo, fonte, link')
        .order('data_publicacao', { ascending: false });
      if (diaEfetivo) {
        const { start, end } = dayBounds(diaEfetivo);
        query = query.gte('data_publicacao', start).lt('data_publicacao', end).limit(24);
      } else {
        query = query.limit(12);
      }
      const { data, error } = await query;
      if (error) throw error;
      return (Array.isArray(data) ? data : []) as NoticiaItem[];
    },
  });

  // Texto completo da notícia aberta, buscado sob demanda.
  const [conteudoMd, setConteudoMd] = useState<string | null>(null);
  const [conteudoLoading, setConteudoLoading] = useState(false);
  useEffect(() => {
    if (!selectedNoticia) { setConteudoMd(null); return; }
    let cancelled = false;
    setConteudoMd(null);
    setConteudoLoading(true);
    fetchNoticiaConteudo(selectedNoticia.id)
      .then((md) => { if (!cancelled) setConteudoMd(md); })
      .catch(() => { if (!cancelled) setConteudoMd(null); })
      .finally(() => { if (!cancelled) setConteudoLoading(false); });
    return () => { cancelled = true; };
  }, [selectedNoticia]);

  useEffect(() => {
    const track = datesTrackRef.current;
    if (!track || !diaEfetivo) return;
    const el = track.querySelector<HTMLElement>(`[data-dia="${diaEfetivo}"]`);
    if (!el) return;
    track.scrollTo({
      left: el.offsetLeft - track.clientWidth / 2 + el.clientWidth / 2,
      behavior: 'smooth',
    });
  }, [diaEfetivo, diasDisponiveis.length]);

  if (!isDesktop) {
    return (
      <Suspense fallback={<div className="min-h-dvh bg-[#09090B]" />}>
        <NoticiasPage />
      </Suspense>
    );
  }

  const handleNewsScroll = () => {
    const el = newsTrackRef.current;
    if (!el) return;
    const cardW = 280 + 12;
    const idx = Math.round(el.scrollLeft / cardW);
    if (idx !== activeNewsDot && idx >= 0 && idx < noticias.length) {
      setActiveNewsDot(idx);
    }
  };

  return (
    <main className="min-h-dvh overflow-x-clip bg-[#09090B] pb-nav-safe">
      {/* Painel Hero Azul Cobalto — mesma altura e transição do início no desktop e mobile */}
      <header className="relative overflow-hidden rounded-b-[2rem] shadow-2xl shadow-black/60 pt-[var(--sai-top,0px)] flex flex-col z-20 min-h-[calc(230px+var(--sai-top,0px))] sm:min-h-[calc(245px+var(--sai-top,0px))] lg:min-h-[215px] lg:max-h-[235px] bg-[#0B192C]">
        <div className="absolute inset-0 pointer-events-none z-0">
          <img
            src={`${import.meta.env.BASE_URL}images/feed-hero-noticias.webp`}
            alt=""
            aria-hidden="true"
            width={1440}
            height={240}
            loading="eager"
            decoding="async"
            className="w-full h-full object-cover object-[right_center] select-none opacity-95"
          />
          <div
            className="absolute inset-0"
            style={{
              background:
                'linear-gradient(135deg, rgba(11,25,44,0.94) 0%, rgba(29,78,216,0.55) 55%, rgba(8,18,36,0.88) 100%)',
            }}
          />
        </div>

        {/* Mesma animação de ícones e luzes subindo debaixo do painel em azul cobalto */}
        <HomeAmbientGlow accentColor="#3B82F6" active={true} className="z-[5]" />

        {/* Botão voltar no mobile */}
        <div className="lg:hidden relative z-20 px-4 pt-3 flex items-center">
          <button
            type="button"
            onClick={() => {
              haptic.selection();
              navigate('/');
            }}
            aria-label="Voltar"
            className="grid w-11 h-11 shrink-0 place-items-center rounded-full bg-black/40 border border-white/15 text-white backdrop-blur-md transition-colors hover:bg-black/60 active:scale-95 cursor-pointer"
          >
            <ArrowLeft className="w-5 h-5" strokeWidth={2.4} />
          </button>
        </div>

        <div className="relative z-10 w-full max-w-[1360px] mx-auto px-6 lg:px-8 py-5 flex-1 flex items-center justify-between gap-6">
          <div className="max-w-xl">
            <Newspaper className="h-9 w-9 text-amber-200 [filter:drop-shadow(0_0_7px_rgba(251,191,36,0.65))]" strokeWidth={1.4} aria-hidden="true" />
            <span className="mt-2 inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-blue-500/20 border border-blue-400/35 text-[10px] font-bold tracking-[0.22em] uppercase text-blue-300 mb-2">
              Em Tempo Real
            </span>
            <h1 className="font-serif italic text-white text-[26px] sm:text-[28px] lg:text-[32px] leading-none font-semibold tracking-tight drop-shadow-[0_2px_8px_rgba(0,0,0,0.6)]">
              Feed Jurídico
            </h1>
            <div className="mt-2.5 flex items-center gap-2.5">
              <span className="w-[2px] h-5 bg-blue-400/60 rounded-full shrink-0" />
              <p className="font-serif italic text-white/85 text-[13px] lg:text-[14px] leading-snug drop-shadow-[0_2px_4px_rgba(0,0,0,0.75)]">
                Principais decisões, julgamentos e atualizações do Direito brasileiro.
              </p>
            </div>
          </div>
        </div>
      </header>

      {/* Conteúdo: Apenas Notícias Jurídicas */}
      <div className="max-w-[1360px] mx-auto w-full px-4 sm:px-6 lg:px-8 pt-5 space-y-5">
        {/* Carrossel compacto de datas, igual ao mobile: só dias com notícia */}
        {diasDisponiveis.length > 0 && (
          <div className="flex items-center gap-2" aria-label="Filtrar notícias por dia">
            <CalendarDays className="w-4 h-4 text-blue-400 shrink-0" aria-hidden="true" />
            <button
              type="button"
              aria-label="Dias anteriores"
              onClick={() => datesTrackRef.current?.scrollBy({ left: -320, behavior: 'smooth' })}
              className="hidden lg:grid w-7 h-7 shrink-0 place-items-center rounded-full bg-white/[0.05] border border-white/10 text-white/70 hover:bg-white/10 hover:text-white transition-colors cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <div
              ref={datesTrackRef}
              className="flex gap-1.5 overflow-x-auto no-scrollbar scroll-smooth snap-x py-0.5 flex-1"
            >
              <button
                type="button"
                onClick={() => { haptic.selection(); setDiaSelecionado(''); }}
                aria-pressed={diaEfetivo === ''}
                className={`shrink-0 snap-start rounded-xl px-3 py-1.5 text-[11px] font-bold uppercase tracking-wide border transition-[transform,opacity] cursor-pointer ${
                  diaEfetivo === ''
                    ? 'bg-blue-600 border-blue-500 text-white shadow-lg shadow-blue-600/25'
                    : 'bg-[#161618] border-white/[0.08] text-white/65 hover:border-blue-500/40 hover:text-white'
                }`}
              >
                Todas
              </button>
              {diasDisponiveis.map(({ ymd, count }) => {
                const d = new Date(`${ymd}T00:00:00`);
                const isSelected = diaEfetivo === ymd;
                const isToday = ymd === hojeYMD;
                return (
                  <button
                    key={ymd}
                    type="button"
                    data-dia={ymd}
                    onClick={() => { haptic.selection(); setDiaSelecionado(ymd); }}
                    aria-pressed={isSelected}
                    aria-label={`Notícias de ${d.toLocaleDateString('pt-BR', { day: 'numeric', month: 'long' })}`}
                    className={`relative shrink-0 snap-start rounded-xl px-2.5 py-1.5 border text-center transition-[transform,opacity] cursor-pointer min-w-[52px] ${
                      isSelected
                        ? 'bg-blue-600 border-blue-500 text-white shadow-lg shadow-blue-600/25'
                        : 'bg-[#161618] border-white/[0.08] text-white/65 hover:border-blue-500/40 hover:text-white'
                    }`}
                  >
                    <span className={`block text-[9px] font-bold uppercase tracking-wider leading-none ${isSelected ? 'text-white/85' : 'text-white/45'}`}>
                      {isToday ? 'Hoje' : WEEKDAYS[d.getDay()]}
                    </span>
                    <span className={`block text-[15px] font-display font-bold leading-tight ${isSelected ? 'text-white' : 'text-blue-400'}`}>
                      {d.getDate()}
                      <span className={`text-[9px] font-bold uppercase ml-1 ${isSelected ? 'text-white/85' : 'text-white/45'}`}>
                        {MONTHS[d.getMonth()]}
                      </span>
                    </span>
                    <span className={`block text-[9px] leading-none ${isSelected ? 'text-white/80' : 'text-white/40'}`}>
                      {count} {count === 1 ? 'notícia' : 'notícias'}
                    </span>
                    {isToday && !isSelected && (
                      <span className="absolute top-1 right-1 w-1.5 h-1.5 rounded-full bg-blue-500" aria-hidden="true" />
                    )}
                  </button>
                );
              })}
            </div>
            <button
              type="button"
              aria-label="Dias seguintes"
              onClick={() => datesTrackRef.current?.scrollBy({ left: 320, behavior: 'smooth' })}
              className="hidden lg:grid w-7 h-7 shrink-0 place-items-center rounded-full bg-white/[0.05] border border-white/10 text-white/70 hover:bg-white/10 hover:text-white transition-colors cursor-pointer"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        )}

        <div className="flex items-center justify-between gap-2">
          <div>
            <div className="flex items-center gap-2.5">
              <span className="w-[3px] h-5 rounded-full bg-blue-500 shrink-0" aria-hidden="true" />
              <h2 className="font-display text-lg sm:text-xl font-black uppercase tracking-wide text-white leading-none">
                Notícias Jurídicas
              </h2>
            </div>
            <p className="font-body text-xs text-white/55 mt-1 pl-3.5">
              {diaEfetivo
                ? `Notícias de ${new Date(`${diaEfetivo}T00:00:00`).toLocaleDateString('pt-BR', { weekday: 'long', day: 'numeric', month: 'long' })}`
                : 'Notícias do mundo jurídico em tempo real'}
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              haptic.selection();
              navigate('/noticias');
            }}
            className="inline-flex items-center gap-1 rounded-full bg-blue-600/20 border border-blue-500/35 px-3 py-1.5 text-[11.5px] font-semibold text-blue-300 hover:bg-blue-600/30 active:scale-95 transition-[transform,opacity] cursor-pointer shrink-0"
          >
            <span>Ver todas</span>
            <ChevronRight className="w-3.5 h-3.5" />
          </button>
        </div>

        {noticiasLoading && (
          <div className="grid lg:grid-cols-3 xl:grid-cols-4 gap-4" aria-label="Carregando notícias">
            {Array.from({ length: 8 }).map((_, i) => (
              <div key={i} className="rounded-2xl bg-[#161618] border border-white/[0.08] overflow-hidden animate-pulse">
                <div className="h-40 bg-white/[0.06]" />
                <div className="p-4 space-y-2">
                  <div className="h-3.5 rounded bg-white/[0.08]" />
                  <div className="h-3.5 w-2/3 rounded bg-white/[0.08]" />
                </div>
              </div>
            ))}
          </div>
        )}

        {!noticiasLoading && (noticiasError || noticias.length === 0) && (
          <div className="rounded-2xl bg-[#161618] border border-white/[0.08] px-6 py-10 text-center space-y-3">
            <Newspaper className="w-8 h-8 text-blue-400/60 mx-auto" />
            <p className="text-sm text-white/70">
              {noticiasError
                ? 'Não foi possível carregar as notícias agora.'
                : diaEfetivo ? 'Nenhuma notícia neste dia.' : 'Nenhuma notícia publicada no momento.'}
            </p>
            <button
              type="button"
              onClick={() => refetchNoticias()}
              className="inline-flex items-center gap-1.5 rounded-full bg-blue-600/20 border border-blue-500/35 px-4 py-2 text-xs font-semibold text-blue-300 hover:bg-blue-600/30 active:scale-95 transition-[transform,opacity] cursor-pointer"
            >
              Tentar de novo
            </button>
          </div>
        )}

        {/* Mobile: Carrossel horizontal */}
        <div className="lg:hidden">
          <div
            ref={newsTrackRef}
            onScroll={handleNewsScroll}
            className="flex gap-3 overflow-x-auto no-scrollbar snap-x snap-mandatory pb-2"
          >
            {noticias.map((n) => (
              <button
                key={n.id}
                type="button"
                onClick={() => {
                  haptic.selection();
                  markRead(n.id);
                  navigate(`/noticias?id=${encodeURIComponent(n.id)}`);
                }}
                className="w-[280px] shrink-0 snap-start rounded-2xl bg-[#161618] border border-white/10 overflow-hidden text-left hover:border-blue-500/40 active:scale-[0.98] transition-[transform,opacity] cursor-pointer flex flex-col"
              >
                <div className="relative h-36 w-full bg-[#1C1C1E] overflow-hidden">
                  {n.imagem_url ? (
                    <img
                      src={n.imagem_url}
                      alt={n.titulo}
                      loading="lazy"
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-blue-600/20 to-[#161618]">
                      <Newspaper className="w-8 h-8 text-blue-400/60" />
                    </div>
                  )}
                  {n.categoria && (
                    <span className="absolute top-2.5 left-2.5 px-2 py-0.5 rounded-full bg-black/70 border border-white/15 text-[10px] font-bold uppercase tracking-wider text-blue-300">
                      {n.categoria}
                    </span>
                  )}
                  <NoticiaLidaTag lida={isRead(n.id)} compact className="absolute top-2.5 right-2.5" />
                </div>
                <div className="p-3.5 flex-1 flex flex-col justify-between gap-2">
                  <p className="font-card text-[14px] font-bold text-white leading-snug line-clamp-3">
                    {n.titulo}
                  </p>
                  <div className="flex items-center justify-between text-[11px] text-white/45 pt-1">
                    <span className="inline-flex items-center gap-1">
                      <Clock className="w-3 h-3" />
                      {n.data_publicacao
                        ? new Date(n.data_publicacao).toLocaleDateString('pt-BR', {
                            day: '2-digit',
                            month: 'short',
                          })
                        : 'Hoje'}
                    </span>
                    <ArrowUpRight className="w-3.5 h-3.5 text-blue-400" />
                  </div>
                </div>
              </button>
            ))}
          </div>

          {noticias.length > 1 && (
            <div className="flex items-center justify-center gap-1.5 pt-2" aria-hidden="true">
              {noticias.map((n, idx) => (
                <span
                  key={n.id}
                  className={`h-1.5 rounded-full transition-[transform,opacity] duration-300 ${
                    activeNewsDot === idx ? 'w-5 bg-blue-500' : 'w-1.5 bg-white/25'
                  }`}
                />
              ))}
            </div>
          )}
        </div>

        {/* Desktop: Grid responsivo de notícias */}
        <div className="hidden lg:grid lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {noticias.map((n) => (
            <button
              key={n.id}
              type="button"
              onClick={() => {
                haptic.selection();
                markRead(n.id);
                setSelectedNoticia(n);
              }}
              className="rounded-2xl bg-[#161618] border border-white/[0.08] hover:border-blue-500/40 overflow-hidden text-left active:scale-[0.99] transition-[transform,opacity] cursor-pointer flex flex-col group"
            >
              <div className="relative h-40 w-full bg-[#1C1C1E] overflow-hidden">
                {n.imagem_url ? (
                  <img
                    src={n.imagem_url}
                    alt={n.titulo}
                    loading="lazy"
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-blue-600/20 to-[#161618]">
                    <Newspaper className="w-8 h-8 text-blue-400/60" />
                  </div>
                )}
                {n.categoria && (
                  <span className="absolute top-2.5 left-2.5 px-2.5 py-0.5 rounded-full bg-black/75 border border-white/15 text-[10px] font-bold uppercase tracking-wider text-blue-300">
                    {n.categoria}
                  </span>
                )}
                <NoticiaLidaTag lida={isRead(n.id)} className="absolute top-2.5 right-2.5" />
              </div>
              <div className="p-4 flex-1 flex flex-col justify-between gap-2.5">
                <p className="font-card text-[14.5px] font-semibold text-white leading-snug line-clamp-3">
                  {n.titulo}
                </p>
                <div className="flex items-center justify-between text-[11.5px] text-white/45 pt-1">
                  <span className="inline-flex items-center gap-1">
                    <Clock className="w-3.5 h-3.5" />
                    {n.data_publicacao
                      ? new Date(n.data_publicacao).toLocaleDateString('pt-BR', {
                          day: '2-digit',
                          month: 'short',
                        })
                      : 'Hoje'}
                  </span>
                  <ArrowUpRight className="w-4 h-4 text-blue-400 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
                </div>
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* Modal de leitura da notícia deslizando de baixo para cima no Desktop */}
      {typeof document !== 'undefined' &&
        createPortal(
          <AnimatePresence>
            {selectedNoticia && (
              <div
                role="dialog"
                aria-modal="true"
                aria-label={selectedNoticia.titulo}
                className="fixed inset-0 z-[1200] flex items-end justify-center"
              >
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.2 }}
                  onClick={() => setSelectedNoticia(null)}
                  className="fixed inset-0 bg-black/80 backdrop-blur-md"
                />

                <motion.div
                  initial={{ y: '100%', opacity: 0.9 }}
                  animate={{ y: 0, opacity: 1 }}
                  exit={{ y: '100%', opacity: 0.9 }}
                  transition={{ type: 'tween', duration: 0.28, ease: [0.32, 0.72, 0, 1] }}
                  className="relative z-10 w-full max-w-2xl rounded-t-3xl bg-[#121215] border border-b-0 border-white/15 shadow-2xl max-h-[92dvh] flex flex-col overflow-hidden"
                >
                  {selectedNoticia.imagem_url && (
                    <div className="relative h-56 w-full bg-[#1C1C1E] shrink-0 overflow-hidden">
                      <img
                        src={selectedNoticia.imagem_url}
                        alt={selectedNoticia.titulo}
                        className="w-full h-full object-cover"
                       loading="lazy" decoding="async" />
                      <div className="absolute inset-0 bg-gradient-to-t from-[#121215] via-transparent to-black/40" />
                    </div>
                  )}

                  <button
                    type="button"
                    onClick={() => setSelectedNoticia(null)}
                    aria-label="Fechar notícia"
                    className="absolute top-4 right-4 z-20 w-10 h-10 rounded-full bg-black/60 hover:bg-black/80 border border-white/20 flex items-center justify-center text-white transition-colors cursor-pointer"
                  >
                    <X className="w-5 h-5" />
                  </button>

                  <div className="p-6 overflow-y-auto space-y-4">
                    <div className="flex flex-wrap items-center gap-2">
                      {selectedNoticia.categoria && (
                        <span className="px-2.5 py-0.5 rounded-full bg-blue-500/20 border border-blue-400/35 text-[11px] font-bold uppercase tracking-wider text-blue-300">
                          {selectedNoticia.categoria}
                        </span>
                      )}
                      <NoticiaLidaTag lida={isRead(selectedNoticia.id)} />
                      {selectedNoticia.data_publicacao && (
                        <span className="inline-flex items-center gap-1 text-xs text-white/55">
                          <Clock className="w-3.5 h-3.5" />
                          {new Date(selectedNoticia.data_publicacao).toLocaleDateString('pt-BR', {
                            day: '2-digit',
                            month: 'long',
                            year: 'numeric',
                          })}
                        </span>
                      )}
                    </div>

                    <h2 className="font-display font-bold text-xl lg:text-2xl text-white leading-snug">
                      {selectedNoticia.titulo}
                    </h2>

                    <div className="text-sm lg:text-[15px] text-white/80 leading-relaxed [&_p]:mb-3 [&_strong]:text-white">
                      {conteudoMd ? (
                        <ReactMarkdown remarkPlugins={[remarkGfm]}>{conteudoMd}</ReactMarkdown>
                      ) : conteudoLoading ? (
                        <p className="text-white/50">Carregando a notícia completa...</p>
                      ) : (
                        <p className="whitespace-pre-line">
                          {selectedNoticia.resumo ||
                            'Confira a íntegra desta notícia jurídica clicando no link abaixo.'}
                        </p>
                      )}
                    </div>

                    {selectedNoticia.link && (
                      <div className="pt-2">
                        <a
                          href={selectedNoticia.link}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold transition-colors"
                        >
                          <span>Ler matéria original</span>
                          <ExternalLink className="w-3.5 h-3.5" />
                        </a>
                      </div>
                    )}
                  </div>
                </motion.div>
              </div>
            )}
          </AnimatePresence>,
          document.body,
        )}
    </main>
  );
};

export default Feed;
