import { useCallback, useEffect, useRef, useState } from 'react';
import { Camera, ImagePlus, Mic, Pause, PhoneOff, Play, VideoOff, X } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';

type Estado = 'idle' | 'conectando' | 'ouvindo' | 'pensando' | 'falando' | 'analisando' | 'pausado' | 'saindo' | 'erro' | 'encerrado';
type Fala = { quem: 'voce' | 'professor'; texto: string; imagem?: string };

const LIMITE_SEGUNDOS = 300;

const SUGESTOES = [
  'Aprofunde esse tema',
  'Explique com um exemplo prático',
  'Faça uma questão de prova sobre isso',
  'Resuma em um minuto',
  'Cite o artigo da lei',
  'Qual a pegadinha disso?',
];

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
  const [esperaSegundos, setEsperaSegundos] = useState(0);
  const [nivel, setNivel] = useState(0);
  const [nivelSaida, setNivelSaida] = useState(0);
  const [falas, setFalas] = useState<Fala[]>([]);
  const [cameraLigada, setCameraLigada] = useState(false);
  const [pausado, setPausado] = useState(false);
  const [perguntasMaterial, setPerguntasMaterial] = useState<string[]>([]);
  const sessaoIdRef = useRef<string | null>(null);
  const segundosRef = useRef(0);
  const avisoLimiteRef = useRef(false);
  const pausadoRef = useRef(false);
  const [piscando, setPiscando] = useState(false);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const cameraStreamRef = useRef<MediaStream | null>(null);
  const cameraTimerRef = useRef<number | null>(null);
  const arquivoRef = useRef<HTMLInputElement | null>(null);

  const wsRef = useRef<WebSocket | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const ctxRef = useRef<AudioContext | null>(null);
  const procRef = useRef<ScriptProcessorNode | null>(null);
  const filaRef = useRef<AudioBufferSourceNode[]>([]);
  const analisadorRef = useRef<AnalyserNode | null>(null);
  const labioRafRef = useRef<number | null>(null);
  const proximoInicioRef = useRef(0);
  const timerRef = useRef<number | null>(null);
  const ativoRef = useRef(false);
  const aguardandoPrimeiraFalaRef = useRef(false);
  const nomePessoaRef = useRef('');

  const pararAudio = useCallback(() => {
    filaRef.current.forEach((s) => {
      try { s.stop(); } catch { /* já parou */ }
    });
    filaRef.current = [];
    proximoInicioRef.current = 0;
  }, []);

  const encerrar = useCallback((novoEstado: Estado = 'encerrado') => {
    ativoRef.current = false;
    aguardandoPrimeiraFalaRef.current = false;
    if (timerRef.current) window.clearInterval(timerRef.current);
    timerRef.current = null;
    try { procRef.current?.disconnect(); } catch { /* noop */ }
    procRef.current = null;
    if (cameraTimerRef.current) window.clearInterval(cameraTimerRef.current);
    cameraTimerRef.current = null;
    cameraStreamRef.current?.getTracks().forEach((t) => t.stop());
    cameraStreamRef.current = null;
    setCameraLigada(false);
    streamRef.current?.getTracks().forEach((t) => t.stop());
    streamRef.current = null;
    pararAudio();
    if (labioRafRef.current) cancelAnimationFrame(labioRafRef.current);
    labioRafRef.current = null;
    analisadorRef.current = null;
    setNivelSaida(0);
    if (wsRef.current && wsRef.current.readyState <= WebSocket.OPEN) {
      try { wsRef.current.close(1000, 'Encerrado'); } catch { /* noop */ }
    }
    wsRef.current = null;
    if (ctxRef.current && ctxRef.current.state !== 'closed') void ctxRef.current.close().catch(() => {});
    ctxRef.current = null;
    setNivel(0);
    if (sessaoIdRef.current) {
      const id = sessaoIdRef.current;
      sessaoIdRef.current = null;
      void supabase.from('professor_sessoes')
        .update({ encerrado_em: new Date().toISOString(), segundos: Math.min(LIMITE_SEGUNDOS, segundosRef.current), motivo: novoEstado })
        .eq('id', id)
        .then(() => {}, () => {});
    }
    pausadoRef.current = false;
    setPausado(false);
    setEstado((atual) => (atual === 'erro' && novoEstado === 'encerrado' ? atual : novoEstado));
  }, [pararAudio]);

  const tocarSom = useCallback((ligando: boolean) => {
    try {
      const ctx = ctxRef.current && ctxRef.current.state !== 'closed' ? ctxRef.current : new AudioContext();
      const notas = ligando ? [660, 880] : [880, 520];
      notas.forEach((freq, i) => {
        const osc = ctx.createOscillator();
        const ganho = ctx.createGain();
        osc.frequency.value = freq;
        osc.type = 'sine';
        ganho.gain.setValueAtTime(0.0001, ctx.currentTime + i * 0.14);
        ganho.gain.exponentialRampToValueAtTime(0.12, ctx.currentTime + i * 0.14 + 0.03);
        ganho.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + i * 0.14 + 0.16);
        osc.connect(ganho); ganho.connect(ctx.destination);
        osc.start(ctx.currentTime + i * 0.14);
        osc.stop(ctx.currentTime + i * 0.14 + 0.18);
      });
    } catch { /* sem som, conversa segue */ }
  }, []);

  const encerrarComTchau = useCallback(() => {
    tocarSom(false);
    setEstado('saindo');
    window.setTimeout(() => encerrar('encerrado'), 1500);
  }, [encerrar, tocarSom]);

  const alternarPausa = useCallback(() => {
    if (!ativoRef.current) return;
    if (pausadoRef.current) {
      pausadoRef.current = false;
      setPausado(false);
      setEstado('ouvindo');
    } else {
      pausadoRef.current = true;
      setPausado(true);
      pararAudio();
      setEstado('pausado');
    }
  }, [pararAudio]);

  useEffect(() => {
    if (!open) { encerrar('idle'); return; }
    // Ele comeca a falar ao abrir a tela, sem esperar toque.
    const t = window.setTimeout(() => { void iniciarRef.current(); }, 0);
    return () => { window.clearTimeout(t); encerrar('idle'); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  // Espera da conexao visivel, contando os segundos.
  useEffect(() => {
    if (estado !== 'conectando') { setEsperaSegundos(0); return; }
    setEsperaSegundos(0);
    const t = window.setInterval(() => setEsperaSegundos((v) => v + 1), 1000);
    return () => window.clearInterval(t);
  }, [estado]);

  useEffect(() => {
    if (segundos >= LIMITE_SEGUNDOS - 30 && segundos < LIMITE_SEGUNDOS && !avisoLimiteRef.current && ativoRef.current) {
      avisoLimiteRef.current = true;
      setErro('Faltam 30 segundos dos 5 minutos do Professor. Encerre e abra de novo para continuar.');
    }
    if (segundos >= LIMITE_SEGUNDOS && ativoRef.current && estado !== 'saindo') {
      encerrarComTchauRef.current();
    }
  }, [segundos, estado]);

  // Piscada natural, intervalo irregular.
  useEffect(() => {
    if (!open) return;
    let vivo = true; let t1 = 0; let t2 = 0;
    const piscar = () => {
      if (!vivo) return;
      setPiscando(true);
      t1 = window.setTimeout(() => setPiscando(false), 140);
      t2 = window.setTimeout(piscar, 1800 + Math.random() * 2800);
    };
    t2 = window.setTimeout(piscar, 900);
    return () => { vivo = false; window.clearTimeout(t1); window.clearTimeout(t2); };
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
    if (!analisadorRef.current) {
      const analisador = ctx.createAnalyser();
      analisador.fftSize = 512;
      analisador.connect(ctx.destination);
      analisadorRef.current = analisador;
      const dados = new Float32Array(analisador.fftSize);
      const medir = () => {
        analisador.getFloatTimeDomainData(dados);
        let acc = 0;
        for (let i = 0; i < dados.length; i++) acc += dados[i] * dados[i];
        setNivelSaida(Math.min(1, Math.sqrt(acc / dados.length) * 6));
        labioRafRef.current = requestAnimationFrame(medir);
      };
      labioRafRef.current = requestAnimationFrame(medir);
    }
    fonte.connect(analisadorRef.current);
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
    segundosRef.current = 0;
    setEstado('conectando');
    try {
      const [, stream, { data, error }] = await Promise.all([
        supabase.auth.getUser().then(({ data: auth }) => {
          const meta = (auth.user?.user_metadata || {}) as Record<string, unknown>;
          nomePessoaRef.current = String(meta.full_name || meta.name || '').trim().split(' ')[0] || '';
        }).catch(() => { nomePessoaRef.current = ''; }),
        navigator.mediaDevices.getUserMedia({
          audio: {
            echoCancellation: true,
            noiseSuppression: true,
            autoGainControl: true,
            channelCount: 1,
            sampleRate: { ideal: 16000 },
          },
        }),
        supabase.functions.invoke('professor-live-token', { body: {} }),
      ]);
      streamRef.current = stream;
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
           generationConfig: { responseModalities: ['AUDIO'], speechConfig: { languageCode: 'pt-BR', voiceConfig: { prebuiltVoiceConfig: { voiceName: 'Charon' } } } },
        };
        if (!formato.includes('restrito')) {
          setup.systemInstruction = {
            parts: [{
              text: 'Você é o Professor do Vacatio, voz masculina, especialista em Direito brasileiro. Converse por voz em português do Brasil, natural, direto e reto, frases curtas. Antes de responder dúvida de lei, use o contexto do Vacatio enviado nesta conversa, leis, notícias e sugestões. Explique para leigo primeiro e cite o artigo quando ajudar. Não invente lei, artigo ou jurisprudência. Se a pessoa mostrar imagem ou câmera, explique em tempo real o que ela aponta. Na abertura, cumprimente e pergunte o que a pessoa quer estudar hoje, sem falar de leis recentes ou novidades. Faça uma pergunta por vez.',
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
          tocarSom(true);
          avisoLimiteRef.current = false;
          void (async () => {
            try {
              const { data: auth } = await supabase.auth.getUser();
              if (!auth.user) return;
              const { data: sessao } = await supabase
                .from('professor_sessoes')
                .insert({ user_id: auth.user.id })
                .select('id')
                .single();
              sessaoIdRef.current = (sessao as { id?: string } | null)?.id || null;
            } catch { sessaoIdRef.current = null; }
          })();
          // Professor fala primeiro: saudacao imediata no setupComplete,
          // sem esperar contexto do Supabase, e microfone segurado ate a
          // primeira fala dele sair, para o aluno nao falar antes.
          aguardandoPrimeiraFalaRef.current = true;
          window.setTimeout(() => { aguardandoPrimeiraFalaRef.current = false; }, 9000);
          setEstado('pensando');
          const nome = nomePessoaRef.current;
          ws.send(JSON.stringify({ realtimeInput: { text: `Comece agora, voce fala primeiro, exatamente nesta ideia, em voz masculina e natural: "Ola${nome ? `, ${nome}` : ''}. Estou te ouvindo. O que voce deseja estudar hoje?" Nao fale de leis recentes nem novidades na abertura.` } }));
          timerRef.current = window.setInterval(() => { if (!pausadoRef.current) setSegundos((s) => { segundosRef.current = s + 1; return s + 1; }); }, 1000);
          window.setInterval(() => setNivelSaida((n) => n * 0.55), 110);
          const fonte = ctx.createMediaStreamSource(stream);
          const proc = ctx.createScriptProcessor(2048, 1, 1);
          procRef.current = proc;
          proc.onaudioprocess = (e) => {
            if (!ativoRef.current || pausadoRef.current || aguardandoPrimeiraFalaRef.current || ws.readyState !== WebSocket.OPEN) return;
            const entrada = e.inputBuffer.getChannelData(0);
            let soma = 0;
            for (let i = 0; i < entrada.length; i++) soma += entrada[i] * entrada[i];
            setNivel(Math.min(1, Math.sqrt(soma / entrada.length) * 6));
            const razao = ctx.sampleRate / 16000;
            const total = Math.floor(entrada.length / razao);
            const pcm = new Int16Array(total);
            for (let i = 0; i < total; i++) {
              // Media do trecho, nao amostra solta: voz mais limpa no 16k.
              const inicioTrecho = Math.floor(i * razao);
              const fimTrecho = Math.max(inicioTrecho + 1, Math.floor((i + 1) * razao));
              let acc = 0;
              for (let j = inicioTrecho; j < fimTrecho && j < entrada.length; j++) acc += entrada[j];
              const amostra = acc / (fimTrecho - inicioTrecho);
              pcm[i] = Math.max(-32768, Math.min(32767, Math.round(amostra * 32767)));
            }
            ws.send(JSON.stringify({
              realtimeInput: { audio: { data: base64DePcm(pcm), mimeType: 'audio/pcm;rate=16000' } },
            }));
          };
          fonte.connect(proc);
          proc.connect(ctx.destination);
          void (async () => {
            // Acesso ao Vacatio antes de falar: leis novas, noticias e catalogo.
            let contexto = '';
            try {
              const [resenha, leis] = await Promise.all([
                supabase.from('resenha_diaria').select('tipo_ato,numero_ato,ementa,data_dou').order('data_dou', { ascending: false }).limit(6),
                supabase.from('vade_mecum_artigos').select('lei_nome').limit(1),
              ]);
              const atos = (resenha.data || []).map((r: Record<string, unknown>) => `- ${r.data_dou || ''} ${r.tipo_ato || ''} ${r.numero_ato || ''}: ${String(r.ementa || '').slice(0, 140)}`).join('\n');
              contexto = `Contexto atual do Vacatio, consultado no Supabase antes desta conversa. Leis e atos recentes:\n${atos || 'sem atos recentes retornados'}\nCatalogo de leis disponivel no aplicativo Vacatio, com artigos, pilulas, biblioteca, boletins e radar. Use isso para tirar duvidas e sugerir estudo. Se pedirem artigo especifico fora deste contexto, responda pelo conhecimento com cautela e sugira abrir a lei no Vacatio, sem inventar texto.`;
              void leis;
            } catch { contexto = 'Contexto Vacatio indisponivel agora, responda com cautela sem inventar.'; }
            if (ws.readyState !== WebSocket.OPEN) return;
            // Contexto silencioso: turnComplete false guarda sem disparar fala.
            ws.send(JSON.stringify({ clientContent: { turns: [{ role: 'user', parts: [{ text: contexto }] }], turnComplete: false } }));
          })();
          return;
        }

        const conteudo = msg.serverContent as Record<string, unknown> | undefined;
        if (!conteudo) return;
        if (conteudo.interrupted) pararAudio();
        if (conteudo.turnComplete) aguardandoPrimeiraFalaRef.current = false;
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
  }, [encerrar, juntarFala, pararAudio, tocarPcm, tocarSom]);

  const encerrarComTchauRef = useRef(encerrarComTchau);
  encerrarComTchauRef.current = encerrarComTchau;
  const iniciarRef = useRef(iniciar);
  iniciarRef.current = iniciar;

  const enviarSugestao = useCallback((texto: string) => {
    const ws = wsRef.current;
    if (!ws || ws.readyState !== WebSocket.OPEN || pausadoRef.current) {
      setErro('Comece ou retome a conversa primeiro, depois toque numa sugestão.');
      return;
    }
    juntarFala('voce', texto);
    setEstado('pensando');
    ws.send(JSON.stringify({ realtimeInput: { text: texto } }));
  }, [juntarFala]);

  const enviarImagem = useCallback(async (arquivo: File) => {
    const ws = wsRef.current;
    if (!ws || ws.readyState !== WebSocket.OPEN) { setErro('Comece a conversa primeiro, depois envie a imagem ou o PDF.'); return; }
    setEstado('analisando');
    try {
      const ehPdf = arquivo.type === 'application/pdf' || arquivo.name.toLowerCase().endsWith('.pdf');
      let contextoArquivo = '';
      let imagemData = '';
      if (ehPdf) {
        // Analisa o PDF antes: texto das primeiras paginas e imagem da capa.
        const pdfjsLib: any = await import('pdfjs-dist');
        const workerMod: any = await import('pdfjs-dist/build/pdf.worker.min.mjs?url');
        pdfjsLib.GlobalWorkerOptions.workerSrc = workerMod.default;
        const pdf = await pdfjsLib.getDocument({ data: await arquivo.arrayBuffer() }).promise;
        const textos: string[] = [];
        for (let n = 1; n <= Math.min(6, pdf.numPages); n++) {
          const pagina = await pdf.getPage(n);
          const conteudo = await pagina.getTextContent();
          textos.push(conteudo.items.map((item: any) => item.str || '').join(' '));
          if (n === 1) {
            const viewport = pagina.getViewport({ scale: 1.2 });
            const canvas = document.createElement('canvas');
            canvas.width = Math.round(viewport.width); canvas.height = Math.round(viewport.height);
            await pagina.render({ canvas, viewport }).promise;
            imagemData = canvas.toDataURL('image/jpeg', 0.8).split(',')[1];
          }
        }
        contextoArquivo = `PDF enviado, ${pdf.numPages} paginas. Texto extraido das primeiras paginas:\n${textos.join('\n').slice(0, 6000)}`;
      } else {
        const bitmap = await createImageBitmap(arquivo).catch(() => null);
        const canvas = document.createElement('canvas');
        const escala = bitmap ? Math.min(1, 1024 / Math.max(bitmap.width, bitmap.height)) : 1;
        canvas.width = bitmap ? Math.round(bitmap.width * escala) : 640;
        canvas.height = bitmap ? Math.round(bitmap.height * escala) : 480;
        const cx = canvas.getContext('2d');
        if (bitmap && cx) cx.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
        imagemData = canvas.toDataURL('image/jpeg', 0.82).split(',')[1];
        contextoArquivo = 'Imagem enviada pela pessoa.';
      }
      // Erro 1007: realtimeInput aceita um campo por mensagem. Imagem e
      // texto vao separados, nunca juntos no mesmo realtimeInput.
      if (imagemData) {
        ws.send(JSON.stringify({ realtimeInput: { video: { data: imagemData, mimeType: 'image/jpeg' } } }));
      }
      ws.send(JSON.stringify({
        realtimeInput: {
          text: `${contextoArquivo}\n\nAnalise esse material com calma, leia o texto visivel ou extraido e responda explicando a duvida juridica em frases curtas, citando o trecho importante.`,
        },
      }));
      setFalas((prev) => [...prev, {
        quem: 'voce' as const,
        texto: ehPdf ? `PDF enviado para o Professor: ${arquivo.name}` : 'Imagem enviada para o Professor.',
        imagem: imagemData ? `data:image/jpeg;base64,${imagemData}` : undefined,
      }].slice(-30));
      setPerguntasMaterial([
        'Explique o conteúdo desse material',
        'Quais perguntas podem cair disso?',
        'Resuma os pontos principais',
        'Faça uma questão sobre esse material',
      ]);
    } catch {
      setErro('Não deu para analisar esse arquivo. Tente uma imagem ou PDF menor.');
      setEstado('ouvindo');
    }
  }, [juntarFala]);

  const alternarCamera = useCallback(async () => {
    const ws = wsRef.current;
    if (cameraLigada) {
      if (cameraTimerRef.current) window.clearInterval(cameraTimerRef.current);
      cameraTimerRef.current = null;
      cameraStreamRef.current?.getTracks().forEach((t) => t.stop());
      cameraStreamRef.current = null;
      setCameraLigada(false);
      return;
    }
    if (!ws || ws.readyState !== WebSocket.OPEN) { setErro('Comece a conversa primeiro, depois ligue a camera.'); return; }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment', width: { ideal: 1280 } } });
      cameraStreamRef.current = stream;
      setCameraLigada(true);
      window.setTimeout(() => { if (videoRef.current) { videoRef.current.srcObject = stream; void videoRef.current.play(); } }, 60);
      ws.send(JSON.stringify({ realtimeInput: { text: 'A pessoa ligou a camera. Explique em tempo real o que ela apontar, leia textos e responda a duvida.' } }));
      const canvas = document.createElement('canvas');
      cameraTimerRef.current = window.setInterval(() => {
        const video = videoRef.current;
        if (!video || !video.videoWidth || ws.readyState !== WebSocket.OPEN) return;
        canvas.width = 768; canvas.height = Math.round(768 * video.videoHeight / video.videoWidth);
        canvas.getContext('2d')?.drawImage(video, 0, 0, canvas.width, canvas.height);
        const data = canvas.toDataURL('image/jpeg', 0.72).split(',')[1];
        ws.send(JSON.stringify({ realtimeInput: { video: { data, mimeType: 'image/jpeg' } } }));
      }, 2000);
    } catch { setErro('Camera bloqueada. Libere a camera para este site e tente de novo.'); }
  }, [cameraLigada]);

  if (!open) return null;

  const tempo = `${String(Math.floor(segundos / 60)).padStart(2, '0')}:${String(segundos % 60).padStart(2, '0')}`;
  const rotuloEstado =
    estado === 'conectando' ? `Conectando, espera ${esperaSegundos}s`
    : estado === 'ouvindo' ? 'Ouvindo, pode falar'
    : estado === 'pensando' ? 'Professor vai falar, estou te ouvindo'
    : estado === 'analisando' ? 'Professor analisando'
    : estado === 'falando' ? 'Professor falando'
    : estado === 'pausado' ? 'Conversa pausada'
    : estado === 'saindo' ? 'Tchau, até logo'
    : estado === 'erro' ? 'Não deu para conversar'
    : estado === 'encerrado' ? 'Conversa encerrada'
    : 'Pronto para conversar';

  return (
    <div className="fixed inset-0 z-[70] flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm sm:p-6" role="dialog" aria-modal="true" aria-label="Professor por voz">
      <div className="relative w-full max-w-[880px]">
      <div className="relative flex max-h-[92dvh] w-full flex-col overflow-hidden rounded-[28px] border border-white/10 bg-[#121014] shadow-[0_32px_80px_rgba(0,0,0,0.7)]">
        <nav aria-label="Sugestões para aprofundar" className="absolute -right-[212px] top-24 z-10 hidden w-[196px] flex-col gap-2 xl:flex">
          <p className="px-1 text-[11px] font-bold uppercase tracking-[0.16em] text-white/70">Aprofundar</p>
          {[...perguntasMaterial, ...SUGESTOES].map((sugestao) => (
            <button key={sugestao} type="button" onClick={() => enviarSugestao(sugestao)} className="rounded-2xl border border-white/15 bg-[#1a1216]/95 px-3.5 py-2.5 text-left text-[12.5px] font-medium leading-snug text-white/90 shadow-lg transition hover:border-amber-300/50 hover:bg-[#24161c]">
              {sugestao}
            </button>
          ))}
        </nav>
        <div className="relative shrink-0 bg-gradient-to-br from-red-800 via-red-700 to-[#3d0714] px-5 pb-4 pt-5 sm:px-7">
          <div className="absolute right-4 top-4 flex items-center gap-2">
            <button
              type="button"
              onClick={alternarPausa}
              disabled={estado !== 'ouvindo' && estado !== 'pensando' && estado !== 'falando' && estado !== 'pausado'}
              aria-label={pausado ? 'Retomar conversa' : 'Pausar conversa'}
              className="flex h-9 items-center gap-1.5 rounded-full bg-black/30 px-3 text-[12px] font-semibold text-white/90 transition hover:bg-black/50 disabled:opacity-40"
            >
              {pausado ? <Play className="h-4 w-4" /> : <Pause className="h-4 w-4" />}
              {pausado ? 'Retomar' : 'Pausar'}
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Fechar Professor"
              className="flex h-9 w-9 items-center justify-center rounded-full bg-black/30 text-white/85 transition hover:bg-black/50"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
          <Mic className="h-7 w-7 text-amber-200" strokeWidth={1.9} />
          <h2 className="mt-2 font-serif text-[30px] font-semibold italic leading-none text-white">Professor</h2>
          <p className="mt-2 flex items-center gap-2.5 text-[13px] text-white/85">
            <span className="h-5 w-[2px] rounded-full bg-amber-200/80" />
            Conversa falada em tempo real sobre Direito.
          </p>
        </div>

        <div className="grid min-h-0 flex-1 grid-cols-[minmax(148px,42%)_1fr] md:grid-cols-[320px_1fr]">
          <div className="flex min-h-0 flex-col overflow-y-auto px-4 py-5 sm:px-6">
          <div className="flex items-center justify-between">
            <p className="text-[13px] font-semibold text-white">{rotuloEstado}</p>
            <p className="font-mono text-[13px] text-white/60">{tempo} / 05:00</p>
          </div>
          {estado === 'conectando' && (
            <div className="mt-2" role="status" aria-live="polite">
              <div className="h-1.5 overflow-hidden rounded-full bg-white/10">
                <div className="h-full rounded-full bg-gradient-to-r from-red-500 to-amber-300 transition-[width] duration-1000" style={{ width: `${Math.min(100, esperaSegundos * 14)}%` }} />
              </div>
              <p className="mt-1.5 text-[12px] text-white/65">
                {esperaSegundos < 4 ? 'Ligando para o Professor, só alguns segundos.' : esperaSegundos < 9 ? 'Quase lá, preparando a voz.' : 'Demorando um pouco, confira a internet se passar de 15s.'}
              </p>
            </div>
          )}


          {/* Professor 2D juiz: cenario tribunal, olho piscando, boca pela voz */}
          <div className="relative mt-2 flex justify-center" aria-hidden="true">
            <svg width="300" height="210" viewBox="0 0 300 210" className="max-w-full">
              <defs>
                <linearGradient id="profFundo" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#3b0a16"/><stop offset="1" stopColor="#15060b"/></linearGradient>
                <linearGradient id="profPele" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#f6cf9f"/><stop offset="1" stopColor="#e5a878"/></linearGradient>
                <radialGradient id="profLuz"><stop offset="0" stopColor="#fbbf24" stopOpacity="0.35"/><stop offset="1" stopColor="#fbbf24" stopOpacity="0"/></radialGradient>
              </defs>
              <rect x="0" y="0" width="300" height="210" rx="22" fill="url(#profFundo)"/>
              <ellipse cx="150" cy="92" rx="110" ry="92" fill="url(#profLuz)"/>
              {[28,58,242,272].map((x)=>(<g key={x}><rect x={x-9} y="18" width="18" height="150" rx="4" fill="#571222"/><rect x={x-13} y="12" width="26" height="10" rx="3" fill="#7f1d2d"/><rect x={x-13} y="164" width="26" height="10" rx="3" fill="#7f1d2d"/><line x1={x-4} y1="26" x2={x-4} y2="160" stroke="#8a2438" strokeWidth="2"/><line x1={x+4} y1="26" x2={x+4} y2="160" stroke="#8a2438" strokeWidth="2"/></g>))}
              <path d="M78 34 Q150 8 222 34 L222 52 Q150 30 78 52 Z" fill="#6d1426"/>
              <circle cx="150" cy="34" r="13" fill="#45101d" stroke="#d97706" strokeWidth="2"/>
              <path d="M150 26 v16 M138 31 h24 M138 31 l-5 9 h10 Z M162 31 l-5 9 h10 Z" stroke="#fbbf24" strokeWidth="2" fill="none" strokeLinecap="round"/>
              <rect x="62" y="176" width="176" height="34" rx="6" fill="#2a0d14"/>
              <rect x="62" y="176" width="176" height="7" fill="#7c2d12"/>
              <g className={estado === 'falando' ? 'animate-[professorBob_1.6s_ease-in-out_infinite]' : estado === 'saindo' ? 'animate-[professorSair_1.5s_ease-in_forwards]' : ''} style={{ transformOrigin: '150px 120px' }}>
                {estado === 'saindo' && (
                  <g className="animate-[professorTchau_0.45s_ease-in-out_3]" style={{ transformOrigin: '198px 150px' }}>
                    <path d="M198 152 Q224 128 228 104" stroke="#151923" strokeWidth="15" fill="none" strokeLinecap="round"/>
                    <circle cx="229" cy="100" r="9" fill="#e5a878"/>
                  </g>
                )}

                {/* Maos gesticulando: sobem e descem alternadas enquanto fala */}
                <g className={estado === 'falando' ? 'animate-[professorGestoEsq_0.9s_ease-in-out_infinite]' : estado === 'ouvindo' ? 'animate-[professorGestoCalmo_2.6s_ease-in-out_infinite]' : ''} style={{ transformOrigin: '104px 196px' }}>
                  <path d="M104 198 Q84 182 80 162" stroke="#151923" strokeWidth="16" fill="none" strokeLinecap="round"/>
                  <circle cx="79" cy="158" r="9.5" fill="#e5a878"/>
                  <path d="M72 150 q-3 -8 2 -11 M79 148 q0 -9 5 -11 M86 151 q3 -8 8 -8" stroke="#e5a878" strokeWidth="4" fill="none" strokeLinecap="round"/>
                </g>
                <g className={estado === 'falando' ? 'animate-[professorGestoDir_0.9s_ease-in-out_infinite]' : estado === 'ouvindo' ? 'animate-[professorGestoCalmo_2.6s_ease-in-out_infinite_reverse]' : ''} style={{ transformOrigin: '196px 196px' }}>
                  <path d="M196 198 Q216 182 220 162" stroke="#151923" strokeWidth="16" fill="none" strokeLinecap="round"/>
                  <circle cx="221" cy="158" r="9.5" fill="#e5a878"/>
                  <path d="M214 151 q-3 -8 -8 -8 M221 148 q0 -9 -5 -11 M228 150 q3 -8 -2 -11" stroke="#e5a878" strokeWidth="4" fill="none" strokeLinecap="round"/>
                </g>
                <path d="M92 210 C98 168 120 154 150 154 C180 154 202 168 208 210 Z" fill="#151923"/>
                <path d="M132 156 L150 188 L168 156 L160 150 L140 150 Z" fill="#f8fafc"/>
                <path d="M145 160 L155 160 L153 198 L150 206 L147 198 Z" fill="#991b1b"/>
                <path d="M132 156 L116 210 L140 210 L145 172 Z" fill="#0d1017"/>
                <path d="M168 156 L184 210 L160 210 L155 172 Z" fill="#0d1017"/>
                <circle cx="150" cy="166" r="4" fill="#d97706"/>
                <rect x="140" y="132" width="20" height="26" rx="8" fill="#dda06f"/>
                <ellipse cx="106" cy="102" rx="8" ry="13" fill="#e5a878"/>
                <ellipse cx="194" cy="102" rx="8" ry="13" fill="#e5a878"/>
                <ellipse cx="150" cy="98" rx="45" ry="52" fill="url(#profPele)"/>
                <ellipse cx="122" cy="122" rx="10" ry="6" fill="#e88f6a" opacity="0.45"/>
                <ellipse cx="178" cy="122" rx="10" ry="6" fill="#e88f6a" opacity="0.45"/>
                <path d="M105 94 C100 48 124 34 150 34 C176 34 200 48 195 94 C190 62 174 52 150 52 C126 52 110 62 105 94 Z" fill="#e7e5e4"/>
                <path d="M112 66 Q150 44 188 66" stroke="#c9c4c0" strokeWidth="3" fill="none"/>
                <path d={estado === 'pensando' ? 'M118 87 Q132 82 145 87' : estado === 'falando' ? 'M118 84 Q132 78 145 84' : 'M118 86 Q132 81 145 86'} stroke="#6b6259" strokeWidth="4.5" fill="none" strokeLinecap="round"/>
                <path d={estado === 'pensando' ? 'M155 87 Q168 82 182 87' : estado === 'falando' ? 'M155 84 Q168 78 182 84' : 'M155 86 Q168 81 182 86'} stroke="#6b6259" strokeWidth="4.5" fill="none" strokeLinecap="round"/>
                <ellipse cx="132" cy="99" rx="8" ry={piscando ? 0.8 : 5.5} fill="#fff7ed"/>
                <ellipse cx="168" cy="99" rx="8" ry={piscando ? 0.8 : 5.5} fill="#fff7ed"/>
                {!piscando && (<g className="animate-[professorOlhar_5s_ease-in-out_infinite]"><circle cx="132" cy="99" r="3.6" fill="#292524"/><circle cx="168" cy="99" r="3.6" fill="#292524"/><circle cx="133.4" cy="97.6" r="1.2" fill="#fff"/><circle cx="169.4" cy="97.6" r="1.2" fill="#fff"/></g>)}
                <path d={estado === 'falando' || estado === 'ouvindo' ? "M123 101 Q132 94 141 101 M159 101 Q168 94 177 101" : "M123 99 Q132 94 141 99 M159 99 Q168 94 177 99"} stroke="#b45309" strokeWidth="1.8" fill="none" strokeLinecap="round"/>
                <circle cx="132" cy="99" r="16" fill="none" stroke="#d97706" strokeWidth="2.6"/>
                <circle cx="168" cy="99" r="16" fill="none" stroke="#d97706" strokeWidth="2.6"/>
                <path d="M148 99 L152 99 M116 96 L106 92 M184 96 L194 92" stroke="#d97706" strokeWidth="2.6"/>
                <path d="M150 103 L145 118 Q150 122 155 118" stroke="#c97e4e" strokeWidth="3" fill="none" strokeLinecap="round"/>
                <ellipse cx="150" cy="133" rx={estado === 'falando' ? 9 + nivelSaida * 5 : 10} ry={estado === 'falando' ? 1.6 + nivelSaida * 10 : estado === 'pensando' ? 2 : 3.2} fill="#7f1d1d" style={{ transition: 'ry 90ms linear' }}/>
                {estado === 'falando' && <ellipse cx="150" cy={134 + nivelSaida * 4} rx="6" ry={1.5 + nivelSaida * 3} fill="#c2410c"/>}
                {estado !== 'falando' && <path d="M140 136 Q150 141 160 136" stroke="#9a3412" strokeWidth="2.4" fill="none" strokeLinecap="round"/>}
              </g>
              <style>{`@keyframes professorBob { 0%,100% { transform: translateY(0) rotate(0deg) } 30% { transform: translateY(-2.5px) rotate(-1.1deg) } 65% { transform: translateY(-1px) rotate(1.1deg) } } @keyframes professorGestoEsq { 0%,100% { transform: rotate(0deg) } 50% { transform: rotate(-16deg) } } @keyframes professorGestoDir { 0%,100% { transform: rotate(16deg) } 50% { transform: rotate(0deg) } } @keyframes professorGestoCalmo { 0%,100% { transform: rotate(0deg) } 50% { transform: rotate(-5deg) } } @keyframes professorOlhar { 0%,55%,100% { transform: translate(0,0) } 65%,80% { transform: translate(2.2px,0.6px) } 88%,96% { transform: translate(-2.2px,0.6px) } } @keyframes professorSair { 0% { transform: translate(0,0) } 35% { transform: translate(0,-14px) } 100% { transform: translate(120px,-18px); opacity: 0 } } @keyframes professorTchau { 0%,100% { transform: rotate(0deg) } 50% { transform: rotate(-22deg) } }`}</style>
            </svg>
            {estado === 'analisando' && (
              <div className="pointer-events-none absolute inset-x-6 top-3 overflow-hidden rounded-full bg-black/45 px-3 py-1.5 text-center text-[11px] font-semibold text-amber-100" role="status" aria-live="polite">
                Professor analisando<span className="animate-pulse">...</span>
                <span className="mt-1 block h-1 animate-[professorScan_1.2s_ease-in-out_infinite] rounded-full bg-gradient-to-r from-transparent via-amber-300 to-transparent" />
                <style>{`@keyframes professorScan { 0% { transform: translateX(-60%) } 100% { transform: translateX(60%) } }`}</style>
              </div>
            )}
            {cameraLigada && (
              <video ref={videoRef} muted playsInline className="absolute bottom-2 right-2 h-24 w-32 rounded-xl border border-amber-300/50 object-cover shadow-lg" />
            )}
          </div>
          <div className="mt-1 flex h-10 items-center justify-center gap-1.5" aria-hidden="true">
            {Array.from({ length: 28 }).map((_, i) => {
              const base = estado === 'falando' ? Math.max(0.12, nivelSaida) : nivel;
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

          <input ref={arquivoRef} type="file" accept="image/*,application/pdf" capture="environment" className="hidden" onChange={(e) => { const f = e.target.files?.[0]; if (f) void enviarImagem(f); e.target.value = ''; }} />
          <div className="mt-4 grid grid-cols-2 gap-2">
            <button type="button" onClick={() => arquivoRef.current?.click()} className="flex items-center justify-center gap-1.5 rounded-full border border-white/15 bg-white/[0.06] px-2 py-2.5 text-[12px] font-semibold text-white transition hover:bg-white/10">
              <ImagePlus className="h-4 w-4 text-amber-200" /> Enviar imagem
            </button>
            <button type="button" onClick={() => void alternarCamera()} className="flex items-center justify-center gap-1.5 rounded-full border border-white/15 bg-white/[0.06] px-2 py-2.5 text-[12px] font-semibold text-white transition hover:bg-white/10">
              {cameraLigada ? <VideoOff className="h-4 w-4 text-red-300" /> : <Camera className="h-4 w-4 text-amber-200" />}
              {cameraLigada ? 'Desligar câmera' : 'Câmera ao vivo'}
            </button>
          </div>
          <div className="sticky bottom-0 mt-4 flex shrink-0 flex-col gap-2 bg-[#121014] pb-1 pt-2">
            {estado === 'ouvindo' || estado === 'pensando' || estado === 'falando' || estado === 'conectando' || estado === 'pausado' ? (
              <button
                type="button"
                onClick={encerrarComTchau}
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
          <div className="min-h-0 space-y-2.5 overflow-y-auto border-l border-white/[0.07] bg-black/20 px-4 py-5 sm:px-5">
            <div className="flex flex-wrap gap-1.5 pb-1 xl:hidden" aria-label="Sugestões para aprofundar">
              {[...perguntasMaterial, ...SUGESTOES].map((sugestao) => (
                <button key={sugestao} type="button" onClick={() => enviarSugestao(sugestao)} className="rounded-full border border-white/15 bg-white/[0.06] px-3 py-1.5 text-[11.5px] font-medium text-white/90 transition hover:border-amber-300/50">
                  {sugestao}
                </button>
              ))}
            </div>
            {falas.length === 0 && estado !== 'erro' && (
              <p className="text-[13px] leading-relaxed text-white/55">
                Ao abrir, o Professor já cumprimenta e o navegador pede o microfone. Você pode enviar imagem ou ligar a câmera para ele explicar o que você aponta. Sua voz vai para o Professor
                responder falando, e a transcrição aparece aqui.
              </p>
            )}
            {falas.map((fala, i) => (
              <div
                key={i}
                className={`rounded-2xl px-4 py-2.5 text-[13px] leading-relaxed ${
                  fala.quem === 'voce'
                    ? 'ml-6 bg-white/[0.07] text-white/90'
                    : 'mr-6 border border-red-400/25 bg-red-500/10 text-white'
                }`}
              >
                <span className="mb-0.5 block text-[10px] font-bold uppercase tracking-[0.18em] text-amber-200/90">
                  {fala.quem === 'voce' ? 'Você' : 'Professor'}
                </span>
                {fala.imagem && <img src={fala.imagem} alt="Anexo enviado" className="mb-2 max-h-36 w-auto rounded-xl border border-white/15 object-cover" />}
                {fala.texto}
              </div>
            ))}
          </div>

        </div>
      </div>
      </div>
    </div>
  );
}
