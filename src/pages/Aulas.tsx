import { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ArrowLeft, BookOpen, ChevronRight, Clock3, GraduationCap, Play, Scale, Search, Sparkles, X,
} from 'lucide-react';
import { Capacitor } from '@capacitor/core';
import HeroAnimatedWave from '@/components/vademecum/HeroAnimatedWave';
import HomeAmbientGlow from '@/components/vademecum/home/HomeAmbientGlow';
import { PILULAS_AREAS } from '@/data/pilulas';
import { AULAS_RECENTES, aulasDaArea, type AulaArtigo } from '@/data/aulas';
import { haptic } from '@/lib/nativeHaptics';
import useEmblaCarousel from 'embla-carousel-react';
import { motion } from 'motion/react';
import { TransformComponent, TransformWrapper } from 'react-zoom-pan-pinch';

const fmt = (s: number) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;

const normalizar = (t: string) =>
  t.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();

/**
 * Motor, dados e mídias das aulas vivem em public/aulas-artigo/ e são
 * servidos online; no app nativo eles não vão dentro do APK (a build
 * remove dist/aulas-artigo), então o player abre do domínio publicado.
 */
const baseAulas = (): string => {
  try {
    if (Capacitor.isNativePlatform()) return 'https://vacatio.com.br/aulas-artigo/';
  } catch { /* web */ }
  return `${import.meta.env.BASE_URL}aulas-artigo/`;
};

const Aulas = () => {
  const navigate = useNavigate();
  const [areaId, setAreaId] = useState<string | null>(null);
  const [busca, setBusca] = useState('');
  const [aulaAberta, setAulaAberta] = useState<AulaArtigo | null>(null);
  const [capaAmpliada, setCapaAmpliada] = useState<AulaArtigo | null>(null);
  const [iniciada, setIniciada] = useState(false);
  const [pronta, setPronta] = useState(false);
  const progressoAula = (id: string) => {
    try {
      return {
        feita: localStorage.getItem(`aula-feita-${id}`) === '1',
        pos: parseFloat(localStorage.getItem(`aula-pos-${id}`) ?? '0') || 0,
      };
    } catch { return { feita: false, pos: 0 }; }
  };
  const playerRef = useRef<HTMLIFrameElement>(null);
  const [emblaRef] = useEmblaCarousel({ align: 'start', dragFree: true, containScroll: 'trimSnaps' });

  const area = useMemo(() => PILULAS_AREAS.find((a) => a.id === areaId) ?? null, [areaId]);
  const prontasDaArea = useMemo(() => (area ? aulasDaArea(area.id) : []), [area]);
  const corPainel = area?.cor ?? '#E11D48';

  const areasVisiveis = useMemo(() => {
    const termo = normalizar(busca);
    if (!termo) return PILULAS_AREAS;
    return PILULAS_AREAS.filter((a) =>
      normalizar(`${a.nome} ${a.lei}`).includes(termo) ||
      aulasDaArea(a.id).some((aula) => normalizar(`${aula.codigo} ${aula.nome}`).includes(termo)),
    );
  }, [busca]);

  const recentesVisiveis = useMemo(() => {
    const termo = normalizar(busca);
    if (!termo) return AULAS_RECENTES;
    return AULAS_RECENTES.filter((a) => normalizar(`${a.codigo} ${a.nome} ${a.exemplo}`).includes(termo));
  }, [busca]);

  useEffect(() => {
    if (!aulaAberta) return;
    const anterior = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const aoMensagem = (e: MessageEvent) => {
      const tipo = (e.data as { type?: string } | null)?.type;
      if (tipo === 'vacatio-aulas-voltar') fecharAula();
      if (tipo === 'vacatio-aulas-pronta') setPronta(true);
    };
    const aoTeclar = (e: KeyboardEvent) => { if (e.key === 'Escape') fecharAula(); };
    window.addEventListener('message', aoMensagem);
    window.addEventListener('keydown', aoTeclar);
    return () => {
      document.body.style.overflow = anterior;
      window.removeEventListener('message', aoMensagem);
      window.removeEventListener('keydown', aoTeclar);
    };
  }, [aulaAberta]);

  const abrirAula = (aula: AulaArtigo) => {
    haptic.light();
    setIniciada(false);
    setPronta(false);
    setAulaAberta(aula);
  };

  const iniciarAula = () => {
    haptic.light();
    setIniciada(true);
    playerRef.current?.contentWindow?.postMessage({ type: 'vacatio-aulas-iniciar' }, '*');
  };

  const fecharAula = () => {
    setAulaAberta(null);
    setIniciada(false);
    setPronta(false);
  };

  const abrirArea = (id: string) => {
    haptic.light();
    setAreaId(id);
    setBusca('');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const voltar = () => {
    haptic.light();
    if (area) {
      setAreaId(null);
      setBusca('');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else {
      navigate(-1);
    }
  };

  const emBreveDaArea = (area?.artigos ?? []).filter(
    (art) => !prontasDaArea.some((aula) => aula.artigo.replace(/\D/g, '') === art.artigo.replace(/\D/g, '')),
  );

  return (
    <div className="min-h-dvh overflow-x-clip bg-[#0B0B0D] pb-nav-safe text-foreground">
      {/* Painel grudado no topo, sem cabeçalho nem busca antes dele. Voltar dentro do painel. */}
      <section className="relative z-20 flex min-h-[calc(250px+var(--sai-top,0px))] flex-col overflow-hidden rounded-b-[2rem] bg-[#2b0a12] pt-[var(--sai-top,0px)] shadow-2xl shadow-black/60 sm:min-h-[calc(265px+var(--sai-top,0px))] lg:min-h-[215px] lg:max-h-[235px]">
        <div
          className="absolute inset-0"
          style={{ background: `linear-gradient(120deg, ${corPainel} 0%, #17142A 86%)` }}
        />
        <div className="absolute -right-16 -top-16 h-64 w-64 rounded-full border-[34px] border-white/10" aria-hidden="true" />
        <HeroAnimatedWave themeColor={corPainel} />
        <GraduationCap className="absolute right-8 top-7 hidden h-20 w-20 text-white/[0.07] sm:block" aria-hidden="true" />
        <div className="relative z-10 flex flex-1 flex-col px-6 pb-10 pt-4 sm:px-8 lg:px-14">
          <button
            type="button"
            onClick={voltar}
            aria-label={area ? 'Voltar para todas as áreas' : 'Voltar'}
            className="inline-flex min-h-[44px] w-fit items-center gap-2 rounded-full border border-white/30 bg-black/25 px-4 text-[13px] font-bold text-white backdrop-blur-md transition active:scale-95"
          >
            <ArrowLeft className="h-4 w-4" /> {area ? 'Todas as áreas' : 'Voltar'}
          </button>
          <div className="mt-auto pt-5">
            <GraduationCap className="h-9 w-9 text-amber-200" strokeWidth={1.4} aria-hidden="true" />
            <h1 className="mt-2.5 font-serif text-[32px] font-bold italic leading-[1.05] text-white sm:text-[40px]">
              {area ? area.nome : 'Aulas'}
            </h1>
            <div className="mt-3 flex max-w-xl items-stretch gap-2.5">
              <span className="w-[2px] shrink-0 rounded-full bg-white/70" aria-hidden="true" />
              <p className="font-serif text-[14px] italic leading-relaxed text-white/85 sm:text-[15px]">
                {area
                  ? `${area.lei} · Um exemplo prático, o artigo lido inteiro e cada parte destrinchada.`
                  : 'Um exemplo prático, o artigo lido inteiro e cada parte destrinchada em linguagem simples.'}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Faixa clara de busca igual à do início, abaixo do painel. */}
      <div className="relative z-10 -mt-8 overflow-hidden rounded-b-[2rem] bg-[#141416] px-6 pb-5 pt-11 shadow-lg sm:px-8 lg:px-14">
        <HomeAmbientGlow variant="silver" className="z-0" />
        <div className="relative z-10 mx-auto flex w-full max-w-[1360px] flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div className="min-w-0">
            <h2 className="font-body text-[16px] font-medium tracking-wide text-white/95">
              {area ? `Aulas de ${area.lei}` : 'Encontre a aula do artigo'}
            </h2>
            <p className="mt-0.5 font-body text-[12.5px] text-white/50">
              Busque por área, lei, artigo ou tema
            </p>
          </div>
          <div className="relative w-full md:max-w-[520px]">
            <span className="pointer-events-none absolute left-4 top-1/2 grid h-8 w-8 -translate-y-1/2 place-items-center rounded-full bg-primary shadow-sm">
              <Search className="h-4 w-4 text-primary-foreground" strokeWidth={2.4} />
            </span>
            <input
              type="text"
              value={busca}
              onChange={(e) => setBusca(e.target.value)}
              placeholder="Digite área, lei ou artigo…"
              aria-label="Buscar aula"
              className="h-[54px] w-full rounded-full border border-white/15 bg-[#09090B] pl-[60px] pr-11 font-body text-sm text-white shadow-lg placeholder:text-white/65 focus:border-white/35 focus:outline-none"
            />
            {busca && (
              <button type="button" onClick={() => setBusca('')} aria-label="Limpar pesquisa" className="absolute right-4 top-1/2 -translate-y-1/2 p-1 text-white/70 hover:text-white">
                <X className="h-4 w-4" />
              </button>
            )}
          </div>
        </div>
      </div>

      <main className="mx-auto w-full max-w-[1360px] px-6 py-6 sm:px-8 lg:px-14 lg:py-8">
        {!area ? (
          <>
            {recentesVisiveis.length > 0 && (
              <section aria-labelledby="aulas-recentes">
                <div className="flex items-center gap-2 px-1">
                  <Sparkles className="h-5 w-5 text-amber-400" />
                  <h2 id="aulas-recentes" className="font-display text-xl font-bold text-white">Recentes</h2>
                </div>
                {/* Carrossel sangrando até a borda direita, sem margem no fim. */}
                <div ref={emblaRef} className="-mr-6 mt-3 overflow-hidden pb-2 sm:-mr-8 lg:-mr-14">
                <div className="flex gap-3.5 pr-6 sm:pr-8 lg:pr-14">
                  {recentesVisiveis.map((aula) => (
                    <button
                      key={aula.id}
                      type="button"
                      onClick={() => abrirAula(aula)}
                      className="group relative w-[248px] shrink-0 snap-start overflow-hidden rounded-[22px] border border-white/10 bg-[#141416] text-left shadow-lg shadow-black/40 transition active:scale-[0.98] sm:w-[276px]"
                    >
                      <span className="relative block aspect-[16/9] overflow-hidden">
                        <img
                          src={`${baseAulas()}${aula.capa}`}
                          alt={aula.capaAlt}
                          loading="lazy"
                          className="h-full w-full object-cover transition duration-300 group-hover:scale-[1.03]"
                        />
                        <span className="absolute inset-0 bg-gradient-to-t from-black/55 via-transparent to-transparent" aria-hidden="true" />
                        <span
                          className="absolute left-3 top-3 rounded-full px-2.5 py-1 text-[11px] font-black tracking-wide text-white"
                          style={{ backgroundColor: aula.cor }}
                        >
                          {aula.codigo}
                        </span>
                        <span className="absolute bottom-3 right-3 grid h-10 w-10 place-items-center rounded-full bg-white text-neutral-900 transition group-hover:scale-105">
                          <Play className="ml-0.5 h-5 w-5 fill-current" />
                        </span>
                        <span
                          role="button"
                          aria-label={`Ampliar capa de ${aula.nome}`}
                          tabIndex={0}
                          onClick={(e) => { e.stopPropagation(); setCapaAmpliada(aula); }}
                          onKeyDown={(e) => { if (e.key === 'Enter') { e.stopPropagation(); setCapaAmpliada(aula); } }}
                          className="absolute bottom-3 left-3 grid h-9 w-9 place-items-center rounded-full bg-black/55 text-white backdrop-blur transition hover:bg-black/75"
                        >
                          <Search className="h-4 w-4" />
                        </span>
                      </span>
                      <span className="block p-4">
                        <span className="block truncate font-display text-[16px] font-black leading-tight text-white">{aula.nome}</span>
                        <span className="mt-1 line-clamp-2 block text-[12.5px] font-medium leading-snug text-white/60">{aula.exemplo}</span>
                        <span className="mt-2.5 flex items-center gap-1.5 text-[12px] font-bold text-white/75">
                          <Clock3 className="h-3.5 w-3.5" /> Aula guiada · {fmt(aula.duracaoSeg)}
                          {progressoAula(aula.id).feita
                            ? <span className="ml-1 rounded-full bg-emerald-500/20 px-2 py-0.5 text-[11px] font-black text-emerald-300">Concluída</span>
                            : progressoAula(aula.id).pos > 10
                              ? <span className="ml-1 rounded-full bg-amber-400/20 px-2 py-0.5 text-[11px] font-black text-amber-300">Continuar de {fmt(progressoAula(aula.id).pos)}</span>
                              : null}
                        </span>
                      </span>
                    </button>
                  ))}
                </div>
                </div>
              </section>
            )}

            <section className="mt-9" aria-labelledby="aulas-areas">
              <div className="flex items-center gap-2 px-1">
                <BookOpen className="h-5 w-5 text-rose-300" />
                <h2 id="aulas-areas" className="font-display text-xl font-bold text-white">Áreas</h2>
              </div>
              {areasVisiveis.length === 0 ? (
                <p className="mt-4 rounded-2xl border border-white/10 bg-white/[0.035] p-5 text-sm text-white/60">
                  Nenhuma área encontrada. Tente o nome da lei ou do artigo.
                </p>
              ) : (
                <div className="mt-4 grid grid-cols-2 gap-3.5 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6">
                  {areasVisiveis.map((item) => {
                    const prontas = aulasDaArea(item.id).length;
                    return (
                      <motion.button
                        key={item.id}
                        type="button"
                        initial={{ opacity: 0, y: 16 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true, margin: '-40px' }}
                        transition={{ duration: 0.35, delay: Math.min(0.3, 0.04 * areasVisiveis.indexOf(item)) }}
                        onClick={() => abrirArea(item.id)}
                        className="group relative flex aspect-square flex-col overflow-hidden rounded-[24px] border border-white/10 p-4 text-left transition hover:border-white/30 active:scale-[0.98]"
                        style={{ background: `linear-gradient(145deg, ${item.cor} 0%, #17142A 82%)` }}
                      >
                        <Scale className="relative z-10 h-9 w-9 text-amber-200" strokeWidth={1.3} aria-hidden="true" />
                        {prontas > 0 && (
                          <span className="absolute right-3.5 top-3.5 z-10 grid h-8 w-8 place-items-center rounded-full bg-white text-neutral-900">
                            <Play className="ml-0.5 h-4 w-4 fill-current" />
                          </span>
                        )}
                        <span className="relative z-10 mt-auto block pt-3">
                          <span className="block font-display text-[15px] font-black leading-tight text-white">{item.nome}</span>
                          <span className="mt-1 block text-[12px] font-semibold leading-snug text-white/70">{item.lei}</span>
                          <span className="mt-1.5 block text-[11px] font-bold uppercase tracking-wide text-white/60">
                            {prontas > 0 ? `${prontas} ${prontas === 1 ? 'aula pronta' : 'aulas prontas'}` : 'Em breve'}
                          </span>
                        </span>
                      </motion.button>
                    );
                  })}
                </div>
              )}
            </section>
          </>
        ) : (
          <section aria-labelledby="aulas-area-lista">
            <h2 id="aulas-area-lista" className="px-1 font-display text-xl font-bold text-white">
              {area.lei}
            </h2>
            {prontasDaArea.length === 0 ? (
              <div className="mt-4 grid place-items-center rounded-[28px] border border-white/10 bg-[#141416] px-6 py-12 text-center">
                <GraduationCap className="mx-auto h-11 w-11 text-amber-200" strokeWidth={1.3} aria-hidden="true" />
                <h3 className="mt-4 font-display text-2xl font-black text-white">Aulas em breve</h3>
                <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-white/60">
                  As aulas de {area.nome} estão em produção, um artigo por vez.
                  Enquanto isso, assista a uma das aulas recentes.
                </p>
                <button
                  type="button"
                  onClick={() => abrirAula(AULAS_RECENTES[0])}
                  className="mt-6 inline-flex min-h-[48px] items-center gap-2 rounded-full bg-[#E11D48] px-5 text-sm font-bold text-white transition active:scale-95"
                >
                  <Play className="h-4 w-4 fill-white" /> {AULAS_RECENTES[0].codigo} · {AULAS_RECENTES[0].nome}
                </button>
              </div>
            ) : (
              <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {prontasDaArea.map((aula) => (
                  <button
                    key={aula.id}
                    type="button"
                    onClick={() => abrirAula(aula)}
                    className="group relative overflow-hidden rounded-[22px] border border-white/10 bg-[#141416] text-left shadow-lg shadow-black/40 transition active:scale-[0.99]"
                  >
                    <span className="relative block aspect-[16/9] overflow-hidden">
                      <img src={`${baseAulas()}${aula.capa}`} alt={aula.capaAlt} loading="lazy" className="h-full w-full object-cover transition duration-300 group-hover:scale-[1.03]" />
                      <span className="absolute inset-0 bg-gradient-to-t from-black/55 via-transparent to-transparent" aria-hidden="true" />
                      <span className="absolute left-3 top-3 rounded-full px-2.5 py-1 text-[11px] font-black tracking-wide text-white" style={{ backgroundColor: aula.cor }}>
                        {aula.codigo}
                      </span>
                      <span className="absolute bottom-3 right-3 grid h-10 w-10 place-items-center rounded-full bg-white text-neutral-900">
                        <Play className="ml-0.5 h-5 w-5 fill-current" />
                      </span>
                    </span>
                    <span className="block p-4">
                      <span className="block font-display text-[16px] font-black leading-tight text-white">{aula.artigo} · {aula.nome}</span>
                      <span className="mt-1 line-clamp-2 block text-[12.5px] font-medium leading-snug text-white/60">{aula.exemplo}</span>
                      <span className="mt-2.5 flex items-center gap-1.5 text-[12px] font-bold text-white/75">
                        <Clock3 className="h-3.5 w-3.5" /> Aula guiada · {fmt(aula.duracaoSeg)}
                      </span>
                    </span>
                  </button>
                ))}
              </div>
            )}

            {emBreveDaArea.length > 0 && (
              <>
                <h3 className="mt-8 px-1 font-display text-[16px] font-bold text-white">Em breve nesta área</h3>
                <div className="mt-3 grid gap-2 lg:grid-cols-2">
                  {emBreveDaArea.map((art) => (
                    <div
                      key={art.id}
                      className="flex min-h-[56px] items-center gap-3 rounded-xl border border-white/[0.07] bg-white/[0.03] px-3.5 py-2.5"
                    >
                      <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-[#26262B]">
                        <Clock3 className="h-4 w-4 text-white/55" />
                      </span>
                      <span className="min-w-0 flex-1 truncate font-display text-[14.5px] font-bold text-white/80">
                        {art.artigo}
                      </span>
                      <span className="shrink-0 text-[11px] font-bold uppercase tracking-wide text-white/45">Em breve</span>
                      <ChevronRight className="h-4 w-4 shrink-0 text-white/25" aria-hidden="true" />
                    </div>
                  ))}
                </div>
              </>
            )}
          </section>
        )}
      </main>

      {capaAmpliada && (
        <div className="fixed inset-0 z-[110] grid place-items-center bg-black/92 p-4" role="dialog" aria-modal="true" aria-label={`Capa ampliada de ${capaAmpliada.nome}`}>
          <button type="button" onClick={() => setCapaAmpliada(null)} aria-label="Fechar capa ampliada" className="absolute right-4 top-4 z-10 grid h-11 w-11 place-items-center rounded-full bg-white/10 text-white">
            <X className="h-5 w-5" />
          </button>
          <TransformWrapper minScale={1} maxScale={4} doubleClick={{ mode: 'toggle' }} wheel={{ step: 0.12 }}>
            <TransformComponent wrapperClass="!max-h-[86dvh] !w-full" contentClass="!w-full">
              <img src={`${baseAulas()}${capaAmpliada.capa}`} alt={capaAmpliada.capaAlt} className="mx-auto max-h-[86dvh] w-full max-w-5xl rounded-3xl object-contain" />
            </TransformComponent>
          </TransformWrapper>
          <p className="absolute bottom-5 left-0 right-0 text-center text-sm font-bold text-white/80">{capaAmpliada.codigo} · {capaAmpliada.nome} · pinçe ou role para ampliar</p>
        </div>
      )}

      {aulaAberta && (
        <div className={`fixed inset-0 z-[100] ${iniciada ? 'bg-black' : 'bg-black/30 backdrop-blur-[3px]'}`} role="dialog" aria-modal="true" aria-label={`Aula ${aulaAberta.codigo} ${aulaAberta.nome}`}>
          <iframe
            key={aulaAberta.id}
            ref={playerRef}
            src={`${baseAulas()}player.html?aula=${aulaAberta.id}&preload=1`}
            title={`Aula ${aulaAberta.codigo} · ${aulaAberta.nome}`}
            className={`absolute inset-0 h-full w-full border-0 transition-opacity duration-300 ${iniciada ? 'opacity-100' : 'pointer-events-none opacity-0'}`}
            allow="autoplay; fullscreen"
          />
          {!iniciada && (
            <motion.div
              initial={{ y: '100%' }}
              animate={{ y: 0 }}
              transition={{ type: 'spring', damping: 32, stiffness: 320, mass: 0.9 }} style={{ willChange: 'transform, opacity' }}
              className="absolute inset-x-0 bottom-0 mx-auto flex max-h-[94dvh] w-full flex-col overflow-hidden rounded-t-[28px] bg-[#101013]/95 shadow-2xl shadow-black backdrop-blur-xl sm:bottom-[3dvh] sm:w-[min(680px,94vw)] sm:rounded-[28px]"
            >
              <div className="relative h-[30dvh] min-h-[180px] w-full shrink-0 overflow-hidden sm:h-[34dvh]">
                <img src={`${baseAulas()}${aulaAberta.capa}`} alt={aulaAberta.capaAlt} className="h-full w-full object-cover" />
                <span className="absolute inset-0 bg-gradient-to-t from-[#101013] via-transparent to-black/25" aria-hidden="true" />
                <button type="button" onClick={fecharAula} aria-label="Fechar aula" className="absolute right-4 top-4 grid h-11 w-11 place-items-center rounded-full bg-black/55 text-white backdrop-blur transition hover:bg-black/75">
                  <X className="h-5 w-5" />
                </button>
                <span className="absolute bottom-4 left-5 rounded-full px-3 py-1 text-[12px] font-black tracking-wide text-white" style={{ backgroundColor: aulaAberta.cor }}>
                  {aulaAberta.codigo}
                </span>
              </div>
              <div className="px-6 pb-6 pt-4 sm:px-8">
                <h2 className="font-display text-[23px] font-black leading-tight text-white">{aulaAberta.nome}</h2>
                <p className="mt-2 flex items-center gap-1.5 text-[13px] font-bold text-white/70">
                  <Clock3 className="h-4 w-4" /> Aula guiada · {fmt(aulaAberta.duracaoSeg)} · artigo na íntegra, parte por parte
                </p>
                <p className="mt-4 rounded-2xl border border-white/10 bg-white/[0.04] px-4 py-3.5 text-[15px] leading-relaxed text-white/85">
                  {aulaAberta.caputResumo}
                </p>
                <button
                  type="button"
                  onClick={iniciarAula}
                  className="mt-5 flex min-h-[54px] w-full items-center justify-center gap-2.5 rounded-full bg-[#E11D48] text-[16px] font-black text-white shadow-lg shadow-rose-950/50 transition active:scale-[0.98]"
                >
                  <Play className="h-5 w-5 fill-white" /> Iniciar aula
                </button>
                <p className="mt-3 text-center text-[12px] font-semibold text-white/45" aria-live="polite">
                  {pronta ? 'Aula carregada, começa na hora.' : 'Carregando a aula por baixo...'}
                </p>
              </div>
            </motion.div>
          )}
        </div>
      )}
    </div>
  );
};

export default Aulas;
