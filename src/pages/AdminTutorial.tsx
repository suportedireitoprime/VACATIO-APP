import { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Captions, CaptionsOff, Check, Clock3, Gauge, Music, Pause, Play, Rewind, RotateCcw, ShieldAlert, TriangleAlert, VolumeX } from 'lucide-react';
import { PageHeader } from '@/components/vademecum/PageHeader';
import { useAuth } from '@/hooks/useAuth';
import { isAdminEmail } from '@/lib/adminEmails';
import { FASES_TUTORIAIS, TUTORIAL_MEDIA_BASE, type TutorialAdmin } from '@/data/tutoriaisAdmin';

const formatarTempo = (s: number) => {
  const m = Math.floor(s / 60);
  const seg = Math.floor(s % 60);
  return `${m}:${String(seg).padStart(2, '0')}`;
};

function PreviaTutorial({ tutorial }: { tutorial: TutorialAdmin }) {
  const narracaoRef = useRef<HTMLAudioElement | null>(null);
  const musicaRef = useRef<HTMLAudioElement | null>(null);
  const ultimoTempoRef = useRef(0);
  const [tocando, setTocando] = useState(false);
  const [tempo, setTempo] = useState(0);
  const [musicaMuda, setMusicaMuda] = useState(false);
  const [erroAudio, setErroAudio] = useState(false);
  const [velocidade, setVelocidade] = useState(1);
  const [legendaLigada, setLegendaLigada] = useState(true);
  const duracao = tutorial.duracao ?? 0;

  const cena = useMemo(
    () => tutorial.cenas?.find((c) => tempo >= c.inicio && tempo < c.fim) ?? tutorial.cenas?.[tutorial.cenas.length - 1],
    [tutorial, tempo],
  );
  const legenda = useMemo(
    () => tutorial.legendas?.find((l) => tempo >= l.inicio && tempo < l.fim),
    [tutorial, tempo],
  );

  useEffect(() => {
    setTocando(false);
    setTempo(0);
    setErroAudio(false);
  }, [tutorial.numero]);

  useEffect(() => {
    let raf = 0;
    const loop = () => {
      const audio = narracaoRef.current;
      if (audio && !audio.paused) setTempo(audio.currentTime);
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, []);

  const aplicarMusica = (tocar: boolean) => {
    const musica = musicaRef.current;
    if (!musica) return;
    musica.loop = true;
    musica.muted = musicaMuda;
    // Ducking: música bem baixa sob a narração, sobe um pouco nas pontas.
    const t = narracaoRef.current?.currentTime ?? 0;
    musica.volume = t < 1.5 || t > duracao - 2 ? 0.16 : 0.05;
    if (tocar) musica.play().catch(() => {});
    else musica.pause();
  };

  // Clique em cada toque do dedo e transição leve ao abrir lei ou
  // artigo, baixinhos abaixo da narração. Só dispara com o tempo
  // avançando, então pausa junto e não toca ao reiniciar ou voltar.
  useEffect(() => {
    const anterior = ultimoTempoRef.current;
    ultimoTempoRef.current = tempo;
    if (!tocando || !tutorial.sons || tempo <= anterior || tempo - anterior > 1) return;
    const tocarSom = (arquivo: string, volume: number) => {
      const som = new Audio(`${TUTORIAL_MEDIA_BASE}${arquivo}`);
      som.volume = volume;
      som.play().catch(() => {});
    };
    if (tutorial.sons.toques.some((t) => anterior < t && tempo >= t)) tocarSom(tutorial.sons.clique, 0.22);
    if (tutorial.sons.aberturas.some((t) => anterior < t && tempo >= t)) tocarSom(tutorial.sons.transicao, 0.14);
  }, [tempo, tocando, tutorial.sons]);

  useEffect(() => {
    if (tocando) aplicarMusica(true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tempo, musicaMuda]);

  const alternar = async () => {
    const audio = narracaoRef.current;
    if (!audio) return;
    if (tocando) {
      audio.pause();
      aplicarMusica(false);
      setTocando(false);
      return;
    }
    if (audio.ended || audio.currentTime >= duracao - 0.1) {
      audio.currentTime = 0;
      if (musicaRef.current) musicaRef.current.currentTime = 0;
      setTempo(0);
    }
    try {
      // Narração e música destravam juntas no mesmo toque.
      await audio.play();
      aplicarMusica(true);
      setTocando(true);
      setErroAudio(false);
    } catch {
      setErroAudio(true);
      setTocando(false);
    }
  };

  const irPara = (t: number) => {
    const audio = narracaoRef.current;
    if (!audio) return;
    const destino = Math.max(0, Math.min(duracao - 0.05, t));
    audio.currentTime = destino;
    ultimoTempoRef.current = destino;
    setTempo(destino);
  };

  const alternarVelocidade = () => {
    const proxima = velocidade === 1 ? 1.25 : velocidade === 1.25 ? 1.5 : 1;
    setVelocidade(proxima);
    if (narracaoRef.current) narracaoRef.current.playbackRate = proxima;
    if (musicaRef.current) musicaRef.current.playbackRate = proxima;
  };

  const capituloAtual = tutorial.capitulos
    ? [...tutorial.capitulos].reverse().find((c) => tempo >= c.inicio) ?? tutorial.capitulos[0]
    : undefined;
  const passoAtual = tutorial.capitulos && capituloAtual
    ? tutorial.capitulos.indexOf(capituloAtual) + 1
    : undefined;

  const reiniciar = () => {
    const audio = narracaoRef.current;
    if (!audio) return;
    audio.currentTime = 0;
    if (musicaRef.current) musicaRef.current.currentTime = 0;
    setTempo(0);
    if (!tocando) void alternar();
  };

  const dedo = cena?.dedo;
  const tocouAgora = dedo?.toqueEm !== undefined && tempo >= dedo.toqueEm && tempo < dedo.toqueEm + 0.7;

  return (
    <div className="mx-auto w-full max-w-[360px]">
      <style>{`
        @keyframes tutorial-legenda-entra {
          0% { opacity: 0; transform: translateY(9px) scale(0.96); filter: brightness(1.7); }
          55% { opacity: 1; transform: translateY(0) scale(1.02); filter: brightness(1.25); }
          100% { opacity: 1; transform: translateY(0) scale(1); filter: brightness(1); }
        }
        .tutorial-legenda { animation: tutorial-legenda-entra 0.38s ease-out both; }
        @keyframes tutorial-foco-pulso {
          0% { opacity: 0; box-shadow: 0 0 0 0 rgba(252, 211, 77, 0.45); }
          35% { opacity: 1; }
          100% { opacity: 0.85; box-shadow: 0 0 0 14px rgba(252, 211, 77, 0); }
        }
        .tutorial-foco-anel { animation: tutorial-foco-pulso 1.6s ease-out infinite; }
      `}</style>
      <div
        role="button"
        aria-label={tocando ? 'Pausar tutorial' : 'Tocar tutorial'}
        onClick={() => void alternar()}
        className="relative aspect-[390/693] w-full cursor-pointer select-none overflow-hidden rounded-[2rem] border border-white/15 bg-black shadow-2xl"
      >
        {cena && (
          <img
            key={cena.imagem}
            src={`${TUTORIAL_MEDIA_BASE}${cena.imagem}`}
            alt={`Tela real do Vacatio, ${tutorial.titulo}`}
            className="absolute inset-0 h-full w-full object-cover"
            draggable={false}
          />
        )}
        {cena?.foco && (
          <>
            <div
              className="pointer-events-none absolute inset-0 z-[5]"
              style={{
                backdropFilter: 'blur(3px) brightness(0.55)',
                WebkitBackdropFilter: 'blur(3px) brightness(0.55)',
                maskImage: `radial-gradient(circle at ${cena.foco.x * 100}% ${cena.foco.y * 100}%, transparent ${cena.foco.raio * 0.72}%, black ${cena.foco.raio}%)`,
                WebkitMaskImage: `radial-gradient(circle at ${cena.foco.x * 100}% ${cena.foco.y * 100}%, transparent ${cena.foco.raio * 0.72}%, black ${cena.foco.raio}%)`,
              }}
            />
            <span
              key={`${cena.inicio}-${cena.foco.x}-${cena.foco.y}`}
              className="tutorial-foco-anel pointer-events-none absolute z-[6] rounded-full border-2 border-amber-300/90"
              style={{
                left: `${cena.foco.x * 100}%`,
                top: `${cena.foco.y * 100}%`,
                width: `${cena.foco.raio * 1.5}%`,
                aspectRatio: '1',
                transform: 'translate(-50%, -50%)',
              }}
            />
          </>
        )}
        {dedo && (
          <div
            className="pointer-events-none absolute z-10 transition-all duration-700 ease-out"
            style={{ left: `${dedo.x * 100}%`, top: `${dedo.y * 100}%` }}
          >
            {tocouAgora && (
              <span className="absolute -left-7 -top-7 h-14 w-14 animate-ping rounded-full border-2 border-red-500/80" />
            )}
            <span
              className={`block h-11 w-8 -translate-x-1/2 -translate-y-2 rounded-t-full rounded-b-[2rem] border border-black/20 bg-gradient-to-b from-[#f2c29b] to-[#d99a68] shadow-[0_10px_18px_rgba(0,0,0,0.45)] transition-transform duration-150 ${tocouAgora ? 'scale-y-90' : ''} ${dedo.apontar ? '-rotate-12' : 'rotate-6'}`}
            >
              <span className="mx-auto mt-1 block h-3.5 w-4 rounded-full bg-[#f7dcc4]/90" />
            </span>
          </div>
        )}
        {cena?.rotulo && tocando && (
          <span
            key={`rotulo-${cena.inicio}`}
            className="tutorial-legenda pointer-events-none absolute left-3 top-3 z-10 rounded-full bg-black/70 px-3 py-1 text-xs font-bold text-amber-200"
          >
            {cena.rotulo}
          </span>
        )}
        {tutorial.avisoErro && tempo >= tutorial.avisoErro.inicio && tempo < tutorial.avisoErro.fim && (
          <div className="tutorial-legenda pointer-events-none absolute inset-x-4 top-12 z-10 flex items-start gap-2 rounded-2xl bg-amber-400/95 px-3 py-2 text-[13px] font-semibold leading-snug text-zinc-900 shadow-lg">
            <TriangleAlert className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{tutorial.avisoErro.texto}</span>
          </div>
        )}
        {tutorial.fechamento && tempo >= tutorial.fechamento.inicio && (
          <div className="pointer-events-none absolute inset-x-4 bottom-24 z-10 rounded-2xl bg-black/80 px-4 py-3 shadow-xl">
            <ul className="space-y-1.5">
              {tutorial.fechamento.checklist.map((item, i) => (
                <li
                  key={item}
                  className="tutorial-legenda flex items-center gap-2 text-sm font-semibold text-white"
                  style={{ animationDelay: `${i * 0.45}s` }}
                >
                  <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-emerald-500">
                    <Check className="h-3.5 w-3.5" />
                  </span>
                  {item}
                </li>
              ))}
            </ul>
            <p className="tutorial-legenda mt-2.5 text-sm font-bold text-[#ffd60a]" style={{ animationDelay: '1.4s' }}>
              {tutorial.fechamento.desafio}
            </p>
            <button
              type="button"
              onClick={(e) => { e.stopPropagation(); irPara(56.6); }}
              className="tutorial-legenda pointer-events-auto mt-2.5 rounded-full bg-white/15 px-3 py-1.5 text-xs font-bold text-white"
              style={{ animationDelay: '1.7s' }}
            >
              Rever trecho do termo
            </button>
          </div>
        )}
        {legenda && legendaLigada && (
          <div className="pointer-events-none absolute inset-x-2 bottom-14 z-10 flex justify-center">
            <p
              key={`${legenda.inicio}-${legenda.texto}`}
              className="tutorial-legenda max-w-full truncate px-2 py-1 text-center text-[16px] font-extrabold leading-tight text-[#ffd60a]"
              style={{ textShadow: '0 1px 0 #000, 0 -1px 0 #000, 1px 0 0 #000, -1px 0 0 #000, 0 2px 6px rgba(0,0,0,0.9)' }}
            >
              {legenda.texto.split(' ').map((palavra, i, todas) => {
                const progresso = legenda.fim > legenda.inicio ? (tempo - legenda.inicio) / (legenda.fim - legenda.inicio) : 1;
                const falada = i < Math.floor(progresso * todas.length);
                const atual = i === Math.floor(progresso * todas.length);
                return (
                  <span
                    key={i}
                    className={atual ? 'text-white underline decoration-[#ffd60a] decoration-2 underline-offset-4' : falada ? 'text-[#ffe970]' : undefined}
                  >
                    {palavra}{i < todas.length - 1 ? ' ' : ''}
                  </span>
                );
              })}
            </p>
          </div>
        )}
        {!tocando && tempo < 0.3 && tutorial.objetivo ? (
          <div className="absolute inset-0 z-20 flex flex-col items-center justify-center bg-black/55 px-7 text-center">
            <span className="rounded-full bg-white/15 px-3 py-1 text-xs font-bold uppercase tracking-wider text-zinc-100">
              {tutorial.nivel} · {formatarTempo(duracao)}
            </span>
            <p className="mt-4 text-xl font-extrabold leading-tight text-white">{tutorial.objetivo}</p>
            <p className="mt-2 text-sm leading-snug text-zinc-200">{tutorial.resultado}</p>
            <span className="mt-6 flex h-20 w-20 items-center justify-center rounded-full bg-red-600 text-white shadow-xl">
              <Play className="ml-1 h-10 w-10" fill="currentColor" />
            </span>
          </div>
        ) : !tocando ? (
          <div className="absolute inset-0 z-20 flex items-center justify-center bg-black/35">
            <span className="flex h-20 w-20 items-center justify-center rounded-full bg-red-600 text-white shadow-xl">
              <Play className="ml-1 h-10 w-10" fill="currentColor" />
            </span>
          </div>
        ) : null}
        {capituloAtual && (
          <span className="pointer-events-none absolute bottom-3 left-3 z-10 rounded-full bg-black/65 px-2.5 py-0.5 text-[11px] font-bold text-white">
            Passo {passoAtual} de {tutorial.capitulos?.length} · {capituloAtual.titulo}
          </span>
        )}
        <div className="absolute inset-x-0 bottom-0 z-20 flex h-2.5 gap-0.5" onClick={(e) => e.stopPropagation()}>
          {(tutorial.capitulos ?? [{ inicio: 0, titulo: tutorial.titulo }]).map((cap, i, todos) => {
            const fim = i + 1 < todos.length ? todos[i + 1].inicio : duracao;
            const largura = duracao ? ((fim - cap.inicio) / duracao) * 100 : 100;
            const preenchido = Math.max(0, Math.min(1, (tempo - cap.inicio) / Math.max(0.01, fim - cap.inicio)));
            return (
              <button
                key={cap.titulo}
                type="button"
                aria-label={`Ir para o capítulo ${cap.titulo}`}
                title={cap.titulo}
                onClick={() => irPara(cap.inicio + 0.01)}
                className="relative h-full overflow-hidden bg-white/25"
                style={{ width: `${largura}%` }}
              >
                <span className="absolute inset-y-0 left-0 bg-red-600" style={{ width: `${preenchido * 100}%` }} />
              </button>
            );
          })}
        </div>
      </div>

      {erroAudio && (
        <p className="mt-3 rounded-xl bg-red-500/15 px-4 py-3 text-sm text-red-200">
          O áudio não destravou neste aparelho. Toque de novo no celular para tentar.
        </p>
      )}

      <div className="mt-4 flex flex-wrap items-center justify-center gap-2.5">
        <button type="button" onClick={() => void alternar()} className="flex h-12 w-12 items-center justify-center rounded-full bg-red-600 text-white" aria-label={tocando ? 'Pausar' : 'Tocar'}>
          {tocando ? <Pause className="h-6 w-6" fill="currentColor" /> : <Play className="ml-0.5 h-6 w-6" fill="currentColor" />}
        </button>
        <button type="button" onClick={() => irPara(tempo - 10)} className="flex h-12 w-12 items-center justify-center rounded-full bg-white/10 text-white" aria-label="Voltar 10 segundos">
          <Rewind className="h-5 w-5" />
        </button>
        <button type="button" onClick={reiniciar} className="flex h-12 w-12 items-center justify-center rounded-full bg-white/10 text-white" aria-label="Reiniciar">
          <RotateCcw className="h-5 w-5" />
        </button>
        <button type="button" onClick={alternarVelocidade} className="flex h-12 min-w-12 items-center justify-center gap-1 rounded-full bg-white/10 px-2 text-sm font-bold text-white" aria-label={`Velocidade ${velocidade}x, tocar para mudar`}>
          <Gauge className="h-4 w-4" />
          {String(velocidade).replace('.', ',')}x
        </button>
        <button
          type="button"
          onClick={() => setLegendaLigada((v) => !v)}
          className="flex h-12 w-12 items-center justify-center rounded-full bg-white/10 text-white"
          aria-label={legendaLigada ? 'Desligar legenda' : 'Ligar legenda'}
        >
          {legendaLigada ? <Captions className="h-5 w-5" /> : <CaptionsOff className="h-5 w-5" />}
        </button>
        <span className="min-w-[92px] text-center text-sm tabular-nums text-zinc-300">
          {formatarTempo(tempo)} de {formatarTempo(duracao)}
        </span>
        <button
          type="button"
          onClick={() => setMusicaMuda((v) => !v)}
          className="flex h-12 w-12 items-center justify-center rounded-full bg-white/10 text-white"
          aria-label={musicaMuda ? 'Ligar música de fundo' : 'Silenciar música de fundo'}
        >
          {musicaMuda ? <VolumeX className="h-5 w-5" /> : <Music className="h-5 w-5" />}
        </button>
      </div>
      <p className="mt-2 text-center text-xs text-zinc-500">Toque no celular para pausar e retomar.</p>

      <audio
        ref={narracaoRef}
        src={tutorial.narracao ? `${TUTORIAL_MEDIA_BASE}${tutorial.narracao}` : undefined}
        preload="auto"
        onEnded={() => { setTocando(false); aplicarMusica(false); setTempo(duracao); }}
        onPause={() => setTocando(false)}
        onPlay={() => setTocando(true)}
      />
      <audio ref={musicaRef} src={tutorial.musica ? `${TUTORIAL_MEDIA_BASE}${tutorial.musica}` : undefined} preload="auto" loop />
    </div>
  );
}

export default function AdminTutorial() {
  const navigate = useNavigate();
  const { user, loading } = useAuth();
  const todos = FASES_TUTORIAIS.flatMap((f) => f.tutoriais);
  const prontos = todos.filter((t) => t.status === 'pronto');
  const [selecionado, setSelecionado] = useState<TutorialAdmin>(prontos[0] ?? todos[0]);

  if (loading) return null;
  if (!isAdminEmail(user?.email)) {
    return (
      <main className="min-h-screen bg-[#0a0a0c] px-6 py-16 text-white">
        <div className="mx-auto max-w-md rounded-3xl bg-white/5 p-8 text-center">
          <ShieldAlert className="mx-auto h-10 w-10 text-red-500" />
          <h1 className="mt-4 text-xl font-bold">Só para admin</h1>
          <p className="mt-2 text-sm text-zinc-400">As prévias dos tutoriais ficam nas Funções Admin enquanto são criadas.</p>
          <button type="button" onClick={() => navigate('/')} className="mt-6 rounded-full bg-red-600 px-6 py-3 font-semibold text-white">
            Voltar ao início
          </button>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#0a0a0c] text-white">
      <PageHeader title="Tutorial" onBack={() => navigate('/admin-funcoes')} />
      <div className="mx-auto w-full max-w-6xl px-6 pb-16 pt-6 sm:px-8 lg:px-14">
        <p className="max-w-2xl text-sm leading-relaxed text-zinc-400">
          Prévias dos tutoriais das funções do Vacatio mobile, em código, só para admin ver como vão ficar antes de ir para o aluno.
        </p>
        <div className="mt-5 flex items-center gap-4">
          <div className="h-2.5 flex-1 overflow-hidden rounded-full bg-white/10">
            <div className="h-full rounded-full bg-red-600" style={{ width: `${(prontos.length / todos.length) * 100}%` }} />
          </div>
          <span className="text-sm font-semibold text-zinc-200">{prontos.length} de {todos.length} prontos</span>
        </div>

        <div className="mt-8 grid gap-10 lg:grid-cols-[minmax(0,420px)_1fr]">
          <section aria-label="Prévia do tutorial">
            <h2 className="mb-4 text-center text-lg font-bold">
              {selecionado.numero}. {selecionado.titulo}
            </h2>
            {selecionado.status === 'pronto' ? (
              <PreviaTutorial tutorial={selecionado} />
            ) : (
              <div className="mx-auto flex aspect-[390/693] w-full max-w-[360px] flex-col items-center justify-center rounded-[2rem] border border-dashed border-white/20 bg-white/5 px-8 text-center">
                <Clock3 className="h-10 w-10 text-zinc-500" />
                <p className="mt-4 font-semibold">{selecionado.status === 'producao' ? 'Próximo episódio, em produção' : 'Na fila'}</p>
                <p className="mt-2 text-sm text-zinc-400">
                  {selecionado.status === 'producao'
                    ? 'Continuidade do episódio anterior: do artigo aberto, explicamos Ideia, Explicação, Raio-X, Exemplo e Termos, o que cada função faz e quando usar. Entra aqui como prévia assim que fechar.'
                    : 'Este tutorial entra aqui como prévia assim que for criado.'}
                </p>
                {selecionado.objetivo && <p className="mt-3 text-sm font-semibold text-zinc-200">{selecionado.objetivo}</p>}
                {selecionado.resultado && <p className="mt-1 text-sm text-zinc-400">{selecionado.resultado}</p>}
              </div>
            )}
          </section>

          <section aria-label="Playlist dos tutoriais" className="min-w-0">
            {FASES_TUTORIAIS.map((fase) => (
              <div key={fase.id} className="mb-8">
                <h3 className="mb-3 text-sm font-bold uppercase tracking-wider text-zinc-400">{fase.titulo}</h3>
                <ul className="space-y-2">
                  {fase.tutoriais.map((t) => {
                    const ativo = t.numero === selecionado.numero;
                    return (
                      <li key={t.numero}>
                        <button
                          type="button"
                          onClick={() => setSelecionado(t)}
                          className={`flex w-full items-center gap-3 rounded-2xl border px-4 py-3 text-left transition ${ativo ? 'border-red-600/70 bg-red-600/10' : 'border-white/10 bg-white/[0.04] hover:bg-white/[0.08]'}`}
                        >
                          <span className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-sm font-bold ${t.status === 'pronto' ? 'bg-red-600 text-white' : 'bg-white/10 text-zinc-400'}`}>
                            {t.numero}
                          </span>
                          <span className="min-w-0 flex-1 truncate font-medium">{t.titulo}</span>
                          {t.status === 'pronto' ? (
                            <span className="flex shrink-0 items-center gap-1 text-xs font-semibold text-emerald-400">
                              <Check className="h-4 w-4" /> Pronto
                            </span>
                          ) : t.status === 'producao' ? (
                            <span className="flex shrink-0 items-center gap-1 text-xs font-semibold text-sky-400">
                              <Clock3 className="h-4 w-4" /> Próximo episódio
                            </span>
                          ) : t.status === 'neste-tutorial' ? (
                            <span className="flex shrink-0 items-center gap-1 text-xs font-semibold text-amber-400">
                              <Check className="h-4 w-4" /> Neste tutorial
                            </span>
                          ) : (
                            <span className="shrink-0 text-xs text-zinc-500">Na fila</span>
                          )}
                        </button>
                      </li>
                    );
                  })}
                </ul>
              </div>
            ))}
          </section>
        </div>
      </div>
    </main>
  );
}
