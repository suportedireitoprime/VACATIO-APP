import { useEffect, useMemo, useRef, useState } from 'react';
import { BookOpen, Briefcase, Building2, ArrowLeft, ChevronRight, Clock3, FileText, Flame, Gavel, Headphones, Landmark, Leaf, Pause, Play, RotateCcw, RotateCw, Scale, Shield, ShoppingBag, Wallet, X } from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';
import HeroAnimatedWave from '@/components/vademecum/HeroAnimatedWave';
import { PILULAS_AREAS, PILULA_CP5_CAPITULOS, PILULA_CP5_CORNELL } from '@/data/pilulas';
import { haptic } from '@/lib/nativeHaptics';

const fmt = (s: number) => {
  if (!Number.isFinite(s) || s < 0) s = 0;
  return `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
};

const AREA_ICONES: Record<string, typeof Scale> = {
  penal: Gavel,
  civil: Scale,
  constitucional: Landmark,
  administrativo: Building2,
  'processo-civil': FileText,
  'processo-penal': Shield,
  trabalho: Briefcase,
  tributario: Wallet,
  consumidor: ShoppingBag,
  empresarial: Building2,
  previdenciario: Shield,
  ambiental: Leaf,
};

const Pilulas = () => {
  const [areaId, setAreaId] = useState('penal');
  const [aberta, setAberta] = useState(false);
  const [telaArea, setTelaArea] = useState(false);
  const [tituloId, setTituloId] = useState('pg-i');
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [tocando, setTocando] = useState(false);
  const [tempo, setTempo] = useState(0);
  const [duracao, setDuracao] = useState(135.821);
  const [velocidade, setVelocidade] = useState(1);

  const area = useMemo(() => PILULAS_AREAS.find((a) => a.id === areaId) ?? PILULAS_AREAS[0], [areaId]);
  const disponivel = area.artigos.find((a) => a.disponivel);
  const tituloAtual = area.titulos.find((t) => t.id === tituloId) ?? area.titulos[0];
  const artigosTitulo = area.artigos.filter((a) => a.tituloId === tituloAtual.id);

  useEffect(() => {
    if (audioRef.current) audioRef.current.playbackRate = velocidade;
  }, [velocidade, aberta]);

  const fechar = () => {
    audioRef.current?.pause();
    setTocando(false);
    setAberta(false);
  };

  useEffect(() => {
    if (!aberta) return;
    const anterior = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const aoTeclar = (e: KeyboardEvent) => { if (e.key === 'Escape') fechar(); };
    window.addEventListener('keydown', aoTeclar);
    const t = window.setTimeout(() => {
      void audioRef.current?.play().catch(() => setTocando(false));
    }, 320);
    return () => {
      document.body.style.overflow = anterior;
      window.removeEventListener('keydown', aoTeclar);
      window.clearTimeout(t);
    };
  }, [aberta]);

  const alternar = () => {
    const audio = audioRef.current;
    if (!audio) return;
    haptic.light();
    if (audio.paused) void audio.play().catch(() => setTocando(false));
    else audio.pause();
  };

  const pular = (delta: number) => {
    const audio = audioRef.current;
    if (!audio) return;
    audio.currentTime = Math.min(Math.max(audio.currentTime + delta, 0), duracao || audio.duration || 0);
  };

  const irPara = (tempoCapitulo: number) => {
    const audio = audioRef.current;
    if (!audio) return;
    audio.currentTime = tempoCapitulo;
    void audio.play().catch(() => setTocando(false));
  };

  return (
    <div className="min-h-dvh overflow-x-clip bg-[#0B0B0D] pb-nav-safe text-foreground">
      <style>{`@keyframes pilulas-icone-subindo { 0% { transform: translateY(18px); opacity: 0; } 18% { opacity: .55; } 72% { opacity: .28; } 100% { transform: translateY(-54px); opacity: 0; } } .pilulas-icone-subindo { animation: pilulas-icone-subindo 7s ease-in-out infinite; will-change: transform, opacity; } @media (prefers-reduced-motion: reduce) { .pilulas-icone-subindo { animation: none; opacity: .18; } }`}</style>
      <section className="relative flex min-h-[calc(250px+var(--sai-top,0px))] flex-col overflow-hidden rounded-b-[2rem] bg-[#17102f] pt-[var(--sai-top,0px)] shadow-2xl shadow-black/60 sm:min-h-[calc(265px+var(--sai-top,0px))] lg:min-h-[215px] lg:max-h-[235px]">
        <div className="absolute inset-0" style={{ background: telaArea ? `linear-gradient(120deg, ${area.cor} 0%, #17142A 82%)` : 'linear-gradient(135deg, #241a5e, #3d24b8 55%, #17102f)' }} />
        <div className="absolute -right-16 -top-16 h-64 w-64 rounded-full border-[34px] border-white/10" aria-hidden="true" />
        <HeroAnimatedWave themeColor={telaArea ? area.cor : "#8B74FF"} />
        <Scale className="absolute right-[18%] top-8 hidden h-16 w-16 text-white/10 lg:block" aria-hidden="true" />
        <Gavel className="absolute right-[9%] top-20 hidden h-12 w-12 rotate-12 text-amber-300/20 lg:block" aria-hidden="true" />
        <BookOpen className="absolute right-[27%] bottom-10 hidden h-12 w-12 text-white/10 lg:block" aria-hidden="true" />
        <Landmark className="absolute right-8 top-7 hidden h-20 w-20 text-white/[0.07] sm:block" aria-hidden="true" />
        <span className="pilulas-icone-subindo pointer-events-none absolute bottom-5 right-[34%] hidden text-amber-200/70 lg:block" aria-hidden="true"><Scale className="h-5 w-5" strokeWidth={1.2} /></span>
        <span className="pilulas-icone-subindo pointer-events-none absolute bottom-4 right-[22%] text-white/70 [animation-delay:1.8s]" aria-hidden="true"><BookOpen className="h-5 w-5" strokeWidth={1.2} /></span>
        <span className="pilulas-icone-subindo pointer-events-none absolute bottom-6 right-[12%] text-amber-200/70 [animation-delay:3.4s]" aria-hidden="true"><Gavel className="h-5 w-5" strokeWidth={1.2} /></span>
        <div className="relative z-10 flex flex-1 flex-col justify-center px-6 pb-10 pt-10 sm:px-8 lg:px-14 lg:pb-10">
          <span className="inline-flex w-fit items-center gap-2 rounded-full border border-white/30 bg-white/15 px-3 py-1.5 text-[11px] font-bold uppercase tracking-[0.14em] text-white">
            <Headphones className="h-4 w-4 text-amber-300" /> Só escutar
          </span>
          <h1 className="mt-4 font-serif text-[34px] font-bold italic leading-none text-white sm:text-[42px]">{telaArea ? area.nome : 'Pílulas'}</h1>
          <div className="mt-3 flex max-w-xl items-stretch gap-2.5">
            <span className="w-[2px] shrink-0 rounded-full bg-white/70" aria-hidden="true" />
            <p className="font-serif text-[14px] italic leading-relaxed text-violet-100/90 sm:text-[15px]">
              {telaArea ? `${area.lei} · Pílulas em áudio, um artigo por vez` : 'Um artigo por vez, em áudio curto, para entender hoje e lembrar amanhã.'}
            </p>
          </div>
        </div>
      </section>

      <main className="mx-auto w-full max-w-[1360px] px-5 py-6 sm:px-8 lg:px-14 lg:py-8">
        {!telaArea ? (<>
        <section aria-labelledby="pilulas-em-alta">
          <div className="flex items-center gap-2 px-1">
            <Flame className="h-5 w-5 text-amber-400" />
            <h2 id="pilulas-em-alta" className="font-display text-xl font-bold text-white">Em alta</h2>
          </div>
          <div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <button type="button" onClick={() => { setAreaId('penal'); setAberta(true); }} className="group relative min-h-[104px] overflow-hidden rounded-[20px] bg-gradient-to-br from-[#5b3df0] to-[#241a5e] p-4 text-left shadow-lg shadow-violet-950/40 sm:col-span-2">
              <Scale className="absolute -right-3 -top-3 h-20 w-20 text-white/10" strokeWidth={1.1} aria-hidden="true" />
              <span className="relative inline-flex rounded-full bg-amber-400 px-3 py-1 text-[11px] font-bold uppercase tracking-wide text-amber-950">Destaque</span>
              <span className="relative mt-2.5 block font-display text-[19px] font-black leading-tight text-white">Art. 5º · Territorialidade</span>
              <span className="relative mt-1 block text-sm font-semibold text-violet-100/80">Código Penal · 2 min 16 s · Só escutar</span>
              <span className="relative mt-3 inline-grid h-9 w-9 place-items-center rounded-full bg-white text-violet-700 transition group-hover:scale-105"><Play className="ml-0.5 h-5 w-5 fill-current" /></span>
            </button>
            {[
              { area: 'Direito Civil', artigo: 'Art. 186º', cor: '#1d4ed8', Icone: Scale },
              { area: 'Constitucional', artigo: 'Art. 5º', cor: '#15803d', Icone: Landmark },
            ].map((item) => (
              <div key={item.area} className="relative min-h-[96px] overflow-hidden rounded-[20px] p-4 opacity-90 sm:min-h-[104px]" style={{ background: `linear-gradient(135deg, ${item.cor}, #111827)` }}>
                <item.Icone className="absolute -right-3 -top-3 h-[72px] w-[72px] text-white/10" strokeWidth={1.1} aria-hidden="true" />
                <span className="relative inline-flex rounded-full bg-white/15 px-3 py-1 text-[11px] font-bold uppercase tracking-wide text-white">Em breve</span>
                <span className="relative mt-2.5 block font-display text-[17px] font-black leading-tight text-white">{item.artigo}</span>
                <span className="relative mt-1 block text-sm font-semibold text-white/75">{item.area}</span>
              </div>
            ))}
          </div>
        </section>

        <section className="mt-8" aria-labelledby="pilulas-areas">
          <div className="flex items-center gap-2 px-1">
            <BookOpen className="h-5 w-5 text-violet-300" />
            <h2 id="pilulas-areas" className="font-display text-xl font-bold text-white">Áreas do Direito</h2>
          </div>
          <div className="mt-4 grid grid-cols-2 gap-3.5 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6" aria-label="Áreas das Pílulas">
            {PILULAS_AREAS.map((item) => {
              const ativa = item.id === areaId;
              const Icone = AREA_ICONES[item.id] ?? Scale;
              const disponiveis = item.artigos.filter((a) => a.disponivel).length;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => { haptic.light(); setAreaId(item.id); setTituloId(item.titulos[0].id); setAberta(false); setTelaArea(true); window.scrollTo({ top: 0, behavior: 'smooth' }); }}
                  className={`group relative aspect-square overflow-hidden rounded-[24px] border p-4 text-left transition active:scale-[0.98] ${ativa ? 'border-white/70 ring-2 ring-violet-400/70' : 'border-white/10 hover:border-white/30'}`}
                  style={{ background: `linear-gradient(145deg, ${item.cor} 0%, #17142A 78%)` }}
                >
                  <span className="pilulas-icone-subindo pointer-events-none absolute bottom-16 right-4 z-0 text-white/60" aria-hidden="true"><Scale className="h-5 w-5" strokeWidth={1.1} /></span>
                  <span className="relative z-10 block bg-transparent text-white">
                    <Icone className="h-9 w-9 bg-transparent" strokeWidth={1.15} />
                  </span>
                  <span className="absolute inset-x-4 bottom-4 z-10">
                    <span className="block font-display text-[15px] font-black leading-tight text-white">{item.nome}</span>
                    <span className="mt-1 block truncate text-[12px] font-semibold text-white/70">{item.lei}</span>
                    <span className="mt-2 inline-flex rounded-full bg-black/30 px-2.5 py-1 text-[10.5px] font-bold uppercase tracking-wide text-white/85">{disponiveis ? `${disponiveis} disponível` : 'Em breve'}</span>
                  </span>
                </button>
              );
            })}
          </div>
        </section>

        </>) : (
        <section aria-labelledby="pilulas-area-titulo">
          <button type="button" onClick={() => setTelaArea(false)} className="mb-5 inline-flex min-h-[44px] items-center gap-2 rounded-full border border-white/15 bg-white/[0.06] px-4 text-sm font-bold text-white">
            <ArrowLeft className="h-4 w-4" /> Todas as áreas
          </button>

          <div className="flex flex-wrap items-end justify-between gap-2 px-1">
            <div>
              <h2 id="pilulas-area-titulo" className="font-display text-xl font-bold text-white">Pílulas de {area.nome}</h2>
              <p className="mt-1 text-sm text-white/55">Escolha um título para ver os artigos daquela faixa.</p>
            </div>
            <span className="text-xs font-semibold text-white/50">
              {area.artigos.filter((a) => a.disponivel).length} disponível · {area.artigos.filter((a) => !a.disponivel).length} em breve
            </span>
          </div>

          <nav className="mt-4 flex gap-2.5 overflow-x-auto pb-2 scrollbar-none" aria-label={`Títulos de ${area.lei}`}>
            {area.titulos.map((titulo) => {
              const ativo = titulo.id === tituloAtual.id;
              const total = area.artigos.filter((a) => a.tituloId === titulo.id).length;
              return (
                <button
                  key={titulo.id}
                  type="button"
                  aria-pressed={ativo}
                  onClick={() => { haptic.light(); setTituloId(titulo.id); }}
                  className={`min-h-[88px] w-[220px] shrink-0 rounded-2xl border p-3.5 text-left transition active:scale-[0.98] sm:w-[240px] ${ativo ? 'border-white/70 text-white shadow-lg' : 'border-white/10 bg-white/[0.035] text-white/70 hover:border-white/30'}`}
                  style={ativo ? { background: `linear-gradient(145deg, ${area.cor} 0%, #17142A 82%)` } : undefined}
                >
                  {titulo.parte ? <span className="block text-[10.5px] font-bold uppercase tracking-[0.13em] opacity-70">{titulo.parte}</span> : null}
                  <span className="mt-0.5 block font-display text-[16px] font-black leading-tight">{titulo.rotulo}</span>
                  <span className="mt-1 line-clamp-2 block min-h-[32px] text-[12.5px] font-semibold leading-snug opacity-80">{titulo.nome}</span>
                  <span className="mt-2 flex items-center justify-between gap-2 text-[11.5px] font-bold opacity-75">
                    <span>{titulo.faixa}</span>
                    <span>{total ? `${total} ${total === 1 ? 'pílula' : 'pílulas'}` : 'Em breve'}</span>
                  </span>
                </button>
              );
            })}
          </nav>

          <div className="mt-3 rounded-2xl border border-white/10 bg-white/[0.035] px-4 py-3.5">
            <p className="text-[11px] font-bold uppercase tracking-[0.13em] text-white/45">{tituloAtual.parte ? `${tituloAtual.parte} · ` : ''}{tituloAtual.rotulo}</p>
            <h3 className="mt-1 font-display text-[17px] font-black leading-tight text-white">{tituloAtual.nome}</h3>
            <p className="mt-1 text-[13px] font-semibold text-white/55">{tituloAtual.faixa} · {artigosTitulo.length ? 'Escolha um artigo para ouvir e revisar na tabela Cornell.' : 'Pílulas deste título em produção.'}</p>
          </div>

          <div className="mt-4 grid grid-cols-1 gap-3.5">
            {artigosTitulo.length ? artigosTitulo.map((artigo) => (
              <button
                key={artigo.id}
                type="button"
                disabled={!artigo.disponivel}
                onClick={() => setAberta(true)}
                className={`flex min-h-[82px] items-center gap-4 rounded-2xl border p-4 text-left transition sm:p-5 ${artigo.disponivel ? 'border-white/25 bg-white/[0.06] hover:border-white/45' : 'cursor-default border-white/[0.08] bg-white/[0.035] opacity-75'}`}
              >
                <span className="grid h-12 w-12 shrink-0 place-items-center rounded-full text-white" style={{ backgroundColor: artigo.disponivel ? area.cor : '#26262B' }}>
                  {artigo.disponivel ? <Play className="ml-0.5 h-5 w-5 fill-white" /> : <Clock3 className="h-5 w-5 text-white/55" />}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block font-display text-[16px] font-bold text-white">{artigo.artigo} · {artigo.titulo}</span>
                  <span className="mt-1 block text-[13px] text-white/55">{artigo.disponivel ? `${artigo.duracao} · Entender em 24 horas` : 'Em breve'}</span>
                </span>
                {artigo.disponivel ? (
                  <span className="hidden items-center gap-1 text-sm font-semibold text-white sm:inline-flex">Ouvir <ChevronRight className="h-4 w-4" /></span>
                ) : (
                  <span className="rounded-full bg-white/[0.07] px-3 py-1 text-[11px] font-bold uppercase tracking-wide text-white/55">Em breve</span>
                )}
              </button>
            )) : (
              <div className="grid min-h-[132px] place-items-center rounded-2xl border border-dashed border-white/15 bg-white/[0.03] p-6 text-center">
                <div>
                  <Clock3 className="mx-auto h-8 w-8 text-white/45" strokeWidth={1.3} />
                  <p className="mt-3 font-display text-[16px] font-black text-white">Pílulas em produção</p>
                  <p className="mt-1 text-[13px] font-medium text-white/55">{tituloAtual.rotulo}, {tituloAtual.faixa.toLowerCase()}.</p>
                </div>
              </div>
            )}
          </div>
        </section>
        )}
      </main>

      <AnimatePresence>
        {aberta && (
          <motion.div className="fixed inset-0 z-[90]" role="dialog" aria-modal="true" aria-label="Pílula do artigo 5º do Código Penal">
            <motion.button type="button" aria-label="Fechar pílula" onClick={fechar} className="absolute inset-0 h-full w-full bg-black/70 backdrop-blur-sm" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.25 }} />
            <motion.section
              initial={{ y: '100%' }}
              animate={{ y: 0 }}
              exit={{ y: '100%' }}
              transition={{ type: 'spring', damping: 30, stiffness: 260, mass: 0.9 }}
              className="absolute inset-x-0 bottom-0 h-[96dvh] overflow-y-auto overscroll-contain rounded-t-[2rem] bg-[#100d22] px-4 pb-[calc(1.5rem+env(safe-area-inset-bottom,0px))] pt-3 shadow-2xl shadow-black sm:px-6 lg:inset-x-6 lg:mx-auto lg:max-w-[1500px] lg:px-8"
            >
              <div className="sticky top-0 z-20 -mx-1 mb-4 flex items-center justify-between bg-[#100d22]/95 px-1 py-2 backdrop-blur-md">
                <span className="mx-auto h-1.5 w-12 rounded-full bg-white/25" aria-hidden="true" />
                <button type="button" onClick={fechar} aria-label="Fechar e voltar" className="absolute right-1 grid h-11 w-11 place-items-center rounded-full border border-white/15 bg-white/[0.06] text-white">
                  <X className="h-5 w-5" />
                </button>
              </div>
            <nav className="mb-4 flex gap-2 overflow-x-auto pb-2 scrollbar-none lg:hidden" aria-label="Pílulas desta área">
              {area.artigos.map((artigo) => (
                <button key={artigo.id} type="button" disabled={!artigo.disponivel} onClick={() => { if (audioRef.current) audioRef.current.currentTime = 0; void audioRef.current?.play().catch(() => setTocando(false)); }} className={`min-h-[44px] shrink-0 rounded-full border px-4 text-[13px] font-bold ${artigo.disponivel ? 'border-violet-400/60 bg-violet-600/20 text-white' : 'border-white/10 bg-white/[0.04] text-white/45'}`}>{artigo.artigo}{artigo.disponivel ? '' : ' · Em breve'}</button>
              ))}
            </nav>

            <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_270px]">
              <div className="min-w-0">
              {disponivel?.audioUrl ? (
              <>
            <div className="overflow-hidden mx-auto max-w-[860px] rounded-[24px] border border-violet-400/25 bg-[#17142A] shadow-2xl shadow-black/50">
              <div className="relative overflow-hidden bg-gradient-to-br from-[#241a5e] to-[#5b3df0] p-5 text-white sm:p-6">
                <div className="absolute -right-12 -top-12 h-44 w-44 rounded-full border-[26px] border-white/10" aria-hidden="true" /><Scale className="absolute bottom-4 right-5 h-16 w-16 text-white/10" aria-hidden="true" /><Gavel className="absolute right-20 top-5 h-9 w-9 rotate-12 text-amber-300/25" aria-hidden="true" />
                <span className="relative inline-flex w-fit rounded-full border border-white/35 bg-white/15 px-3 py-1.5 text-[11px] font-bold uppercase tracking-[0.14em]">Pílula</span>
                <h2 className="relative mt-3 font-display text-[24px] font-black leading-[1.05] sm:text-[28px]">Artigo 5º do Código Penal</h2>
                <p className="relative mt-1 text-[15px] font-bold text-violet-200">Territorialidade</p>
                <div className="relative mt-3 flex flex-wrap gap-2 text-[11.5px] font-bold">
                  <span className="rounded-full bg-amber-400 px-3 py-1.5 text-amber-950">Entender em 24 horas</span>
                  <span className="rounded-full border border-white/25 bg-black/25 px-3 py-1.5">2 min 16 s</span>
                  <span className="rounded-full border border-white/25 bg-black/25 px-3 py-1.5">Só escutar</span>
                </div>
              </div>

              <div className="p-5 sm:p-6">
                <input
                  type="range"
                  min={0}
                  max={duracao || 135.821}
                  step={0.1}
                  value={Math.min(tempo, duracao || 135.821)}
                  onChange={(e) => { if (audioRef.current) audioRef.current.currentTime = Number(e.target.value); }}
                  aria-label="Progresso da pílula"
                  className="w-full accent-violet-500"
                />
                <div className="mt-2 flex justify-between font-mono text-[13px] font-semibold text-white/55">
                  <span className="text-white">{fmt(tempo)}</span>
                  <span>{fmt(duracao)}</span>
                </div>

                <div className="mt-3 flex items-center justify-center gap-3">
                  <button type="button" onClick={() => pular(-10)} aria-label="Voltar 10 segundos" className="flex h-11 w-11 flex-col items-center justify-center rounded-full border border-white/15 text-[10px] font-bold text-white/65">
                    <RotateCcw className="h-5 w-5 text-white" />10 s
                  </button>
                  <button type="button" onClick={alternar} aria-label={tocando ? 'Pausar pílula' : 'Ouvir pílula'} className="grid h-[62px] w-[62px] place-items-center rounded-full bg-violet-600 text-white shadow-xl shadow-violet-950/60 transition active:scale-95">
                    {tocando ? <Pause className="h-8 w-8 fill-white" /> : <Play className="ml-1 h-8 w-8 fill-white" />}
                  </button>
                  <button type="button" onClick={() => pular(10)} aria-label="Avançar 10 segundos" className="flex h-11 w-11 flex-col items-center justify-center rounded-full border border-white/15 text-[10px] font-bold text-white/65">
                    <RotateCw className="h-5 w-5 text-white" />10 s
                  </button>
                </div>

                <div className="mt-3 flex items-center justify-between gap-3">
                  <button
                    type="button"
                    onClick={() => setVelocidade((v) => (v === 1 ? 1.25 : v === 1.25 ? 1.5 : v === 1.5 ? 2 : 1))}
                    aria-label="Velocidade de reprodução"
                    className="min-h-[40px] min-w-[68px] rounded-full border border-white/15 px-4 font-mono text-sm font-semibold text-white"
                  >
                    {velocidade.toFixed(2).replace('.', ',').replace(/0$/, '')}x
                  </button>
                  <span className="text-right text-[12.5px] font-semibold leading-snug text-white/55">Entender hoje,<br />lembrar amanhã</span>
                </div>

                <nav className="mt-3 flex flex-wrap gap-1.5" aria-label="Partes da pílula">
                  {PILULA_CP5_CAPITULOS.map((capitulo) => (
                    <button key={capitulo.titulo} type="button" onClick={() => irPara(capitulo.tempo)} className="min-h-[36px] rounded-full border border-white/10 px-3 text-[12px] text-white/55 font-bold text-white/65 transition hover:border-violet-400 hover:text-violet-300">
                      {capitulo.titulo}
                    </button>
                  ))}
                </nav>

                <audio
                  ref={audioRef}
                  src={disponivel.audioUrl}
                  preload="metadata"
                  onPlay={() => setTocando(true)}
                  onPause={() => setTocando(false)}
                  onEnded={() => setTocando(false)}
                  onTimeUpdate={(e) => setTempo(e.currentTarget.currentTime)}
                  onLoadedMetadata={(e) => setDuracao(e.currentTarget.duration || 135.821)}
                  onError={(e) => {
                    const reserva = `${import.meta.env.BASE_URL}pilulas/codigo-penal/artigo-5.mp3`;
                    if (!e.currentTarget.src.endsWith(reserva)) e.currentTarget.src = reserva;
                  }}
                />
              </div>
            </div>

            <section className="mx-auto mt-4 max-w-[860px] rounded-[24px] border border-violet-400/25 bg-[#17142A] p-5 shadow-2xl shadow-black/40 sm:p-6" aria-labelledby="pilula-cornell-title">
              <span className="inline-block rounded-full bg-violet-600 px-3 py-1.5 text-[11px] font-bold uppercase tracking-[0.14em] text-white">Método Cornell</span>
              <h2 id="pilula-cornell-title" className="mt-3 font-display text-[22px] font-black leading-tight text-white sm:text-[25px]">O artigo 5º em tabela</h2>
              <p className="mt-2 max-w-3xl text-[15px] font-medium leading-relaxed text-white/60">
                À esquerda ficam as perguntas, à direita as respostas curtas. Para revisar amanhã, cubra a coluna da direita e tente responder só olhando a pergunta.
              </p>

              <div className="mt-4 overflow-hidden rounded-2xl border border-violet-400/25">
                <table className="w-full table-fixed border-collapse">
                  <thead>
                    <tr className="bg-gradient-to-r from-[#241a5e] to-[#5b3df0] text-left text-[12px] font-bold uppercase tracking-[0.1em] text-white">
                      <th scope="col" className="w-[38%] px-4 py-3.5">Pergunta</th>
                      <th scope="col" className="px-4 py-3.5">Resposta curta</th>
                    </tr>
                  </thead>
                  <tbody>
                    {PILULA_CP5_CORNELL.map((linha) => (
                      <tr key={linha.pergunta} className="border-t border-white/10 align-top">
                        <td className="border-r border-white/10 bg-white/[0.04] px-3 py-3.5 text-[13.5px] font-bold leading-relaxed text-white sm:px-4 sm:py-4 sm:text-[15px]">{linha.pergunta}</td>
                        <td className="px-3 py-3.5 text-[13.5px] leading-relaxed text-white/70 sm:px-4 sm:py-4 sm:text-[15px]">{linha.resposta}</td>
                      </tr>
                    ))}
                    <tr className="bg-amber-400 align-top text-amber-950">
                      <td colSpan={2} className="px-4 py-4 text-[14px] font-bold leading-relaxed sm:text-[15px]">
                        Resumo em uma frase: dentro da casa, regra da casa. Cômodo brasileiro passeando continua sendo casa. Visita estrangeira dentro da casa segue a regra da casa.
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
              <p className="mt-4 text-[14px] font-medium leading-relaxed text-white/55">
                Revisão rápida: leia só as perguntas, responda de cabeça e confira nas respostas. Onde travar, volte naquele pedaço da pílula.
              </p>
            </section>
              </>
              ) : (
                <section className="grid min-h-[420px] place-items-center rounded-[28px] border border-white/10 bg-[#17142A] p-8 text-center">
                  <div>
                    <Clock3 className="mx-auto h-10 w-10 text-violet-300" />
                    <h2 className="mt-4 font-display text-2xl font-black text-white">{area.nome} em breve</h2>
                    <p className="mt-2 text-sm leading-relaxed text-white/60">As pílulas de {area.lei} estão em produção. Escolha Direito Penal para ouvir o artigo 5º do Código Penal.</p>
                  </div>
                </section>
              )}
              </div>

              <aside className="sticky top-[72px] hidden max-h-[calc(96dvh-110px)] overflow-y-auto rounded-[24px] border border-white/10 bg-white/[0.035] p-3 lg:block" aria-label="Outras pílulas desta área">
                <p className="px-2 pb-1 text-[11px] font-bold uppercase tracking-[0.14em] text-white/45">Nesta área</p>
                <p className="px-2 pb-3 text-[13px] font-semibold text-white/60">{area.nome} · {area.lei}</p>
                <div className="grid gap-2">
                  {area.artigos.map((artigo) => (
                    <button key={artigo.id} type="button" disabled={!artigo.disponivel} onClick={() => { if (audioRef.current) audioRef.current.currentTime = 0; void audioRef.current?.play().catch(() => setTocando(false)); }} className={`flex min-h-[64px] items-center gap-3 rounded-2xl border p-3 text-left ${artigo.disponivel ? 'border-violet-400/50 bg-violet-600/15 text-white' : 'border-white/[0.08] bg-white/[0.03] text-white/50'}`}>
                      <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-white/[0.07]">{artigo.disponivel ? <Play className="ml-0.5 h-4 w-4 fill-white" /> : <Clock3 className="h-4 w-4" />}</span>
                      <span className="min-w-0">
                        <span className="block truncate text-[13.5px] font-bold">{artigo.artigo} · {artigo.titulo}</span>
                        <span className="mt-0.5 block text-[12px] opacity-70">{artigo.disponivel ? artigo.duracao : 'Em breve'}</span>
                      </span>
                    </button>
                  ))}
                </div>
              </aside>
            </div>
            </motion.section>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default Pilulas;
