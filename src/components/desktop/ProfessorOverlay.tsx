import { useCallback, useEffect, useRef, useState } from 'react';
import { Mic, PhoneOff, X } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';

type Estado = 'idle' | 'conectando' | 'ouvindo' | 'pensando' | 'falando' | 'erro' | 'encerrado';
type Fala = { quem: 'voce' | 'professor'; texto: string };

function base64DePcm(pcm: Int16Array): string {
  const bytes = new Uint8Array(pcm.buffer, pcm.byteOffset, pcm.byteLength);
  let bin = '';
  for (let i = 0; i < bytes.length; i += 0x8000) {
    bin += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
  }
  return btoa(bin);
}

function pcmDeBase64(b64: string): Int16Array {
  const bin = atob(b64);
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
  return new Int16Array(bytes.buffer, 0, Math.floor(bytes.byteLength / 2));
}

/**
 * Professor por voz em tempo real, Gemini Live API.
 * A chave nunca chega ao navegador: a função professor-live-token, na VPS,
 * confere o login e devolve token temporário de uso único travado no modelo
 * e na instrução do Professor. O navegador conecta direto no endpoint
 * Constrained com esse token.
 */
export default function ProfessorOverlay({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [estado, setEstado] = useState<Estado>('idle');
  const [erro, setErro] = useState('');
  const [segundos, setSegundos] = useState(0);
  const [nivel, setNivel] = useState(0);
  const [nivelSaida, setNivelSaida] = useState(0);
  const [falas, setFalas] = useState<Fala[]>([]);

  const wsRef = useRef<WebSocket | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const ctxRef = useRef<AudioContext | null>(null);
  const procRef = useRef<ScriptProcessorNode | null>(null);
  const filaRef = useRef<AudioBufferSourceNode[]>([]);
  const proximoInicioRef = useRef(0);
  const timerRef = useRef<number | null>(null);
  const ativoRef = useRef(false);

  const pararAudio = useCallback(() => {
    filaRef.current.forEach((s) => {
      try { s.stop(); } catch { /* já parou */ }
    });
    filaRef.current = [];
    proximoInicioRef.current = 0;
  }, []);

  const encerrar = useCallback((novoEstado: Estado = 'encerrado') => {
    ativoRef.current = false;
    if (timerRef.current) window.clearInterval(timerRef.current);
    timerRef.current = null;
    try { procRef.current?.disconnect(); } catch { /* noop */ }
    procRef.current = null;
    streamRef.current?.getTracks().forEach((t) => t.stop());
    streamRef.current = null;
    pararAudio();
    if (wsRef.current && wsRef.current.readyState <= WebSocket.OPEN) {
      try { wsRef.current.close(1000, 'Encerrado'); } catch { /* noop */ }
    }
    wsRef.current = null;
    if (ctxRef.current && ctxRef.current.state !== 'closed') void ctxRef.current.close().catch(() => {});
    ctxRef.current = null;
    setNivel(0);
    setEstado((atual) => (atual === 'erro' && novoEstado === 'encerrado' ? atual : novoEstado));
  }, [pararAudio]);

  useEffect(() => {
    if (!open) encerrar('idle');
    return () => encerrar('idle');
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  const tocarPcm = useCallback((b64: string) => {
    const ctx = ctxRef.current;
    if (!ctx) return;
    const pcm = pcmDeBase64(b64);
    if (!pcm.length) return;
    let soma = 0;
    for (let i = 0; i < pcm.length; i++) soma += (pcm[i] / 32768) ** 2;
    setNivelSaida(Math.min(1, Math.sqrt(soma / pcm.length) * 5));
    const buffer = ctx.createBuffer(1, pcm.length, 24000);
    const canal = buffer.getChannelData(0);
    for (let i = 0; i < pcm.length; i++) canal[i] = pcm[i] / 32768;
    const fonte = ctx.createBufferSource();
    fonte.buffer = buffer;
    fonte.connect(ctx.destination);
    const inicio = Math.max(ctx.currentTime + 0.03, proximoInicioRef.current);
    fonte.start(inicio);
    proximoInicioRef.current = inicio + buffer.duration;
    filaRef.current.push(fonte);
    fonte.onended = () => {
      filaRef.current = filaRef.current.filter((s) => s !== fonte);
      if (!filaRef.current.length && ativoRef.current) setEstado('ouvindo');
    };
    setEstado('falando');
  }, []);

  const juntarFala = useCallback((quem: Fala['quem'], trecho: string) => {
    if (!trecho) return;
    setFalas((prev) => {
      const copia = [...prev];
      const ultima = copia[copia.length - 1];
      if (ultima && ultima.quem === quem) {
        copia[copia.length - 1] = { quem, texto: ultima.texto + trecho };
      } else {
        copia.push({ quem, texto: trecho });
      }
      return copia.slice(-30);
    });
  }, []);

  const iniciar = useCallback(async () => {
    setErro('');
    setFalas([]);
    setSegundos(0);
    setEstado('conectando');
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: { echoCancellation: true, noiseSuppression: true },
      });
      streamRef.current = stream;

      const { data, error } = await supabase.functions.invoke('professor-live-token', { body: {} });
      const token = (data as { token?: string } | null)?.token;
      const model = (data as { model?: string } | null)?.model || 'gemini-live-1';
      // Token efêmero do Gemini Live só vale na v1alpha, na criação e no
      // WebSocket. A v1beta recusava e a conversa morria na abertura.
      const versao = (data as { versao?: string } | null)?.versao === 'v1beta' ? 'v1beta' : 'v1alpha';
      const formato = (data as { formato?: string } | null)?.formato || '';
      if (error || !token) {
        throw new Error(
          'O Professor ainda não está ativo no servidor. A função de token temporário precisa subir na VPS.',
        );
      }

      const ctx = new AudioContext();
      ctxRef.current = ctx;
      await ctx.resume();

      const ws = new WebSocket(
        `wss://generativelanguage.googleapis.com/ws/google.ai.generativelanguage.${versao}.GenerativeService.BidiGenerateContentConstrained?access_token=${token}`,
      );
      wsRef.current = ws;
      ativoRef.current = true;

      ws.onopen = () => {
        // Token restrito já trava modelo, instrução e transcrição no
        // servidor. Repetir campo no setup faz o Google encerrar a sessão
        // na abertura, relógio em 00:00. Só token mínimo recebe setup cheio.
        const setup: Record<string, unknown> = {
          model: `models/${model}`,
          generationConfig: { responseModalities: ['AUDIO'] },
        };
        if (!formato.includes('restrito')) {
          setup.systemInstruction = {
            parts: [{
              text: 'Você é o Professor do Vacatio, especialista em Direito brasileiro. Converse por voz em português do Brasil, direto e reto, frases curtas. Explique para leigo primeiro e cite o artigo quando ajudar. Não invente lei, artigo ou jurisprudência. Se não tiver certeza, diga. Faça uma pergunta por vez para guiar o estudo.',
            }],
          };
          setup.inputAudioTranscription = {};
          setup.outputAudioTranscription = {};
        }
        ws.send(JSON.stringify({ setup }));
      };

      ws.onmessage = async (event) => {
        const bruto = typeof event.data === 'string' ? event.data : await (event.data as Blob).text();
        let msg: Record<string, unknown>;
        try { msg = JSON.parse(bruto); } catch { return; }

        if (msg.setupComplete) {
          setEstado('ouvindo');
          timerRef.current = window.setInterval(() => setSegundos((s) => s + 1), 1000);
          window.setInterval(() => setNivelSaida((n) => n * 0.55), 110);
          const fonte = ctx.createMediaStreamSource(stream);
          const proc = ctx.createScriptProcessor(4096, 1, 1);
          procRef.current = proc;
          proc.onaudioprocess = (e) => {
            if (!ativoRef.current || ws.readyState !== WebSocket.OPEN) return;
            const entrada = e.inputBuffer.getChannelData(0);
            let soma = 0;
            for (let i = 0; i < entrada.length; i++) soma += entrada[i] * entrada[i];
            setNivel(Math.min(1, Math.sqrt(soma / entrada.length) * 6));
            const razao = ctx.sampleRate / 16000;
            const total = Math.floor(entrada.length / razao);
            const pcm = new Int16Array(total);
            for (let i = 0; i < total; i++) {
              const amostra = entrada[Math.floor(i * razao)];
              pcm[i] = Math.max(-32768, Math.min(32767, Math.round(amostra * 32767)));
            }
            ws.send(JSON.stringify({
              realtimeInput: { audio: { data: base64DePcm(pcm), mimeType: 'audio/pcm;rate=16000' } },
            }));
          };
          fonte.connect(proc);
          proc.connect(ctx.destination);
          ws.send(JSON.stringify({
            realtimeInput: { text: 'Cumprimente em uma frase curta e pergunte o que a pessoa quer estudar.' },
          }));
          return;
        }

        const conteudo = msg.serverContent as Record<string, unknown> | undefined;
        if (!conteudo) return;
        if (conteudo.interrupted) pararAudio();
        const entrada = conteudo.inputTranscription as { text?: string } | undefined;
        if (entrada?.text) { juntarFala('voce', entrada.text); setEstado((a) => (a === 'falando' ? a : 'pensando')); }
        const saida = conteudo.outputTranscription as { text?: string } | undefined;
        if (saida?.text) juntarFala('professor', saida.text);
        const turno = conteudo.modelTurn as { parts?: Array<{ inlineData?: { data?: string } }> } | undefined;
        turno?.parts?.forEach((parte) => {
          if (parte.inlineData?.data) tocarPcm(parte.inlineData.data);
        });
      };

      ws.onerror = () => {
        if (!ativoRef.current) return;
        setErro('A conexão com o Professor caiu. Confira a internet e tente de novo.');
        encerrar('erro');
      };
      ws.onclose = (event) => {
        if (!ativoRef.current) return;
        if (event.code !== 1000) {
          setErro(`A sessão do Professor foi encerrada pelo servidor, código ${event.code}${event.reason ? `, ${event.reason}` : ''}. Toque em conversar para começar outra.`);
          encerrar('erro');
        }
      };
    } catch (e) {
      const nome = (e as { name?: string })?.name;
      setErro(
        nome === 'NotAllowedError'
          ? 'Microfone bloqueado. Libere o microfone para este site no navegador e tente de novo.'
          : e instanceof Error
            ? e.message
            : 'Não foi possível iniciar o Professor.',
      );
      encerrar('erro');
    }
  }, [encerrar, juntarFala, pararAudio, tocarPcm]);

  if (!open) return null;

  const tempo = `${String(Math.floor(segundos / 60)).padStart(2, '0')}:${String(segundos % 60).padStart(2, '0')}`;
  const rotuloEstado =
    estado === 'conectando' ? 'Conectando'
    : estado === 'ouvindo' ? 'Ouvindo, pode falar'
    : estado === 'pensando' ? 'Professor pensando'
    : estado === 'falando' ? 'Professor falando'
    : estado === 'erro' ? 'Não deu para conversar'
    : estado === 'encerrado' ? 'Conversa encerrada'
    : 'Pronto para conversar';

  return (
    <div className="fixed inset-0 z-[70] flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm sm:p-6" role="dialog" aria-modal="true" aria-label="Professor por voz">
      <div className="relative max-h-[92dvh] w-full max-w-[560px] overflow-y-auto overflow-x-hidden rounded-[28px] border border-white/10 bg-[#121014] shadow-[0_32px_80px_rgba(0,0,0,0.7)]">
        <div className="bg-gradient-to-br from-red-800 via-red-700 to-[#3d0714] px-7 pb-6 pt-7">
          <button
            type="button"
            onClick={onClose}
            aria-label="Fechar Professor"
            className="absolute right-4 top-4 flex h-9 w-9 items-center justify-center rounded-full bg-black/30 text-white/85 transition hover:bg-black/50"
          >
            <X className="h-5 w-5" />
          </button>
          <Mic className="h-7 w-7 text-amber-200" strokeWidth={1.9} />
          <h2 className="mt-2 font-serif text-[30px] font-semibold italic leading-none text-white">Professor</h2>
          <p className="mt-2 flex items-center gap-2.5 text-[13px] text-white/85">
            <span className="h-5 w-[2px] rounded-full bg-amber-200/80" />
            Conversa falada em tempo real sobre Direito.
          </p>
        </div>

        <div className="px-7 py-6">
          <div className="flex items-center justify-between">
            <p className="text-[13px] font-semibold text-white">{rotuloEstado}</p>
            <p className="font-mono text-[13px] text-white/60">{tempo}</p>
          </div>


          {/* Professor 2D: boca sincronizada pela amplitude da voz do Live */}
          <div className="mt-2 flex justify-center" aria-hidden="true">
            <svg width="190" height="190" viewBox="0 0 200 200" className={estado === 'ouvindo' ? 'animate-pulse' : ''}>
              <circle cx="100" cy="100" r="96" fill="#2a0a12" />
              <circle cx="100" cy="100" r="96" fill="none" stroke="#f59e0b" strokeOpacity="0.35" strokeWidth="2" />
              {/* terno e gravata */}
              <path d="M28 200 C34 158 62 142 100 142 C138 142 166 158 172 200 Z" fill="#1f2430" />
              <path d="M84 144 L100 176 L116 144 L108 140 L92 140 Z" fill="#f8fafc" />
              <path d="M96 148 L104 148 L102 186 L100 194 L98 186 Z" fill="#b91c1c" />
              <path d="M84 144 L70 200 L92 200 L96 162 Z" fill="#161a24" />
              <path d="M116 144 L130 200 L108 200 L104 162 Z" fill="#161a24" />
              {/* pescoco e rosto */}
              <rect x="90" y="122" width="20" height="24" rx="8" fill="#e8b08a" />
              <ellipse cx="100" cy="88" rx="42" ry="48" fill="#f2c49b" />
              <ellipse cx="58" cy="92" rx="7" ry="11" fill="#e8b08a" />
              <ellipse cx="142" cy="92" rx="7" ry="11" fill="#e8b08a" />
              {/* cabelo grisalho elegante */}
              <path d="M58 84 C54 44 76 30 100 30 C124 30 146 44 142 84 C138 58 124 48 100 48 C76 48 62 58 58 84 Z" fill="#d6d3d1" />
              {/* sobrancelhas e olhos */}
              <path d="M70 80 Q82 75 94 80" stroke="#78716c" strokeWidth="4" fill="none" strokeLinecap="round" />
              <path d="M106 80 Q118 75 130 80" stroke="#78716c" strokeWidth="4" fill="none" strokeLinecap="round" />
              <circle cx="82" cy="90" r="4" fill="#1c1917" />
              <circle cx="118" cy="90" r="4" fill="#1c1917" />
              {/* oculos dourados */}
              <circle cx="82" cy="90" r="15" fill="none" stroke="#d97706" strokeWidth="2.5" />
              <circle cx="118" cy="90" r="15" fill="none" stroke="#d97706" strokeWidth="2.5" />
              <path d="M97 90 L103 90" stroke="#d97706" strokeWidth="2.5" />
              {/* nariz */}
              <path d="M100 94 L96 108 Q100 111 104 108" stroke="#d99a68" strokeWidth="3" fill="none" strokeLinecap="round" />
              {/* boca: altura pela amplitude da voz */}
              <ellipse
                cx="100"
                cy="122"
                rx={estado === 'falando' ? 11 : 9}
                ry={estado === 'falando' ? 2.5 + nivelSaida * 9 : estado === 'pensando' ? 2 : 3.5}
                fill="#7f1d1d"
                style={{ transition: 'ry 90ms linear' }}
              />
              {estado === 'pensando' && (
                <g fill="#fbbf24">
                  <circle cx="152" cy="52" r="4" className="animate-pulse" />
                  <circle cx="166" cy="42" r="5" className="animate-pulse" />
                  <circle cx="182" cy="30" r="6" className="animate-pulse" />
                </g>
              )}
            </svg>
          </div>
          <div className="mt-1 flex h-10 items-center justify-center gap-1.5" aria-hidden="true">
            {Array.from({ length: 28 }).map((_, i) => {
              const base = estado === 'falando' ? 0.55 : nivel;
              const altura = 6 + Math.abs(Math.sin(i * 1.7)) * 42 * Math.max(0.08, base);
              return (
                <span
                  key={i}
                  className="w-1.5 rounded-full bg-gradient-to-t from-red-600 to-amber-300 transition-[height] duration-100"
                  style={{ height: `${altura}px` }}
                />
              );
            })}
          </div>

          {erro && (
            <p className="mt-3 rounded-2xl border border-amber-300/30 bg-amber-300/10 px-4 py-3 text-[13px] leading-relaxed text-amber-100">
              {erro}
            </p>
          )}

          <div className="mt-4 max-h-[220px] space-y-2.5 overflow-y-auto pr-1">
            {falas.length === 0 && estado !== 'erro' && (
              <p className="text-[13px] leading-relaxed text-white/55">
                Ao tocar em conversar, o navegador pede o microfone. Sua voz vai para o Professor
                responder falando, e a transcrição aparece aqui.
              </p>
            )}
            {falas.map((fala, i) => (
              <div
                key={i}
                className={`rounded-2xl px-4 py-2.5 text-[13px] leading-relaxed ${
                  fala.quem === 'voce'
                    ? 'ml-10 bg-white/[0.07] text-white/90'
                    : 'mr-10 border border-red-400/25 bg-red-500/10 text-white'
                }`}
              >
                <span className="mb-0.5 block text-[10px] font-bold uppercase tracking-[0.18em] text-amber-200/90">
                  {fala.quem === 'voce' ? 'Você' : 'Professor'}
                </span>
                {fala.texto}
              </div>
            ))}
          </div>

          <div className="mt-6 flex justify-center gap-3">
            {estado === 'ouvindo' || estado === 'pensando' || estado === 'falando' || estado === 'conectando' ? (
              <button
                type="button"
                onClick={() => encerrar('encerrado')}
                className="flex items-center gap-2 rounded-full bg-red-600 px-6 py-3 text-[14px] font-bold text-white shadow-[0_14px_32px_rgba(220,38,38,0.45)] transition hover:bg-red-500"
              >
                <PhoneOff className="h-5 w-5" /> Encerrar
              </button>
            ) : (
              <button
                type="button"
                onClick={() => void iniciar()}
                className="flex items-center gap-2 rounded-full bg-gradient-to-br from-red-500 to-red-700 px-6 py-3 text-[14px] font-bold text-white shadow-[0_14px_32px_rgba(220,38,38,0.45)] transition hover:scale-[1.03]"
              >
                <Mic className="h-5 w-5" /> Conversar com o Professor
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
