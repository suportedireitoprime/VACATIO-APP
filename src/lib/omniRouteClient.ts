import { supabase, SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY } from '@/integrations/supabase/client';

// Mensagem que a pessoa le quando a IA nao responde. O detalhe tecnico
// (status, corpo da resposta) vai so para o console, nunca para a conversa.
export const CHAT_ERRO_AMIGAVEL = 'Não consegui responder agora. Tente de novo em instantes.';

export interface OmniRouteConfig {
  baseUrl: string;
  apiKey: string;
  defaultModel: string;
  enabled: boolean;
}

export type OmniModelComplexity = 'low' | 'medium' | 'high' | 'tiered';

export const OMNI_MODELS: Record<OmniModelComplexity, string> = {
  low: 'antigravity/gemini-3-flash',
  medium: 'antigravity/gemini-3-flash',
  high: 'antigravity/gemini-3-flash',
  tiered: 'antigravity/gemini-3-flash',
};

export const DEFAULT_OMNIROUTE_URL = 'http://147.224.236.150:20128/v1';
export const DEFAULT_OMNIROUTE_MODEL = 'antigravity/gemini-3-flash';

// Plano B de cota: provedor Gemini (Google AI Studio) cadastrado no
// OmniRoute da VPS com o nome Gemini Reserva e a chave colada la pelo
// Mason. O nome no painel e so identificacao, quem chama e este modelo.
// A chave nunca vem para o cliente, a chamada segue pela funcao segura.
export const OMNI_RESERVA_NOME = 'Gemini Reserva';
export const OMNI_MODELO_RESERVA = 'gemini/gemini-2.5-flash';

function ehErroDeCota(detalhe: unknown): boolean {
  const texto = typeof detalhe === 'string' ? detalhe : JSON.stringify(detalhe ?? '');
  return /\b429\b|quota|rate.?limit|resource[_ ]exhausted|too many requests|exhausted/i.test(texto);
}

function ehRespostaDeFalhaDaIA(texto: unknown): boolean {
  if (typeof texto !== 'string') return false;
  const normalizado = texto.trim().toLocaleLowerCase('pt-BR');
  return /^(desculpe[,! ]*)?(não|nao) consegui (gerar|responder|processar)/.test(normalizado)
    || normalizado === CHAT_ERRO_AMIGAVEL.toLocaleLowerCase('pt-BR')
    || /^(erro|falha) (ao|na) (gerar|processar) (a )?resposta/.test(normalizado);
}

function erroDeCota(detalhe: unknown): Error {
  const err = new Error(`Cota esgotada no provedor principal: ${typeof detalhe === 'string' ? detalhe : JSON.stringify(detalhe)}`);
  (err as any).quota = true;
  return err;
}

async function invocarOmniChat(url: string, messages: any[], model: string): Promise<string> {
  const { data, error } = await supabase.functions.invoke('assistente-juridica', {
    body: { mode: 'omniroute_proxy', url, payload: { model, messages } }
  });
  if (error) {
    if (ehErroDeCota(error.message || error)) throw erroDeCota(error.message || error);
    throw new Error(`OmniRoute Proxy: ${error.message || JSON.stringify(error)}`);
  }
  let parsedData = data;
  if (typeof data === 'string') {
    try { parsedData = JSON.parse(data); } catch { parsedData = null; }
  }
  if (parsedData?.error) {
    if (ehErroDeCota(parsedData.error)) throw erroDeCota(parsedData.error);
    throw new Error(`OmniRoute HTTP Error: ${JSON.stringify(parsedData.error)}`);
  }
  return parsedData?.choices?.[0]?.message?.content || (typeof data === 'string' ? data : '');
}

async function invocarComReserva(url: string, messages: any[], model: string): Promise<string> {
  try {
    return await invocarOmniChat(url, messages, model);
  } catch (err: any) {
    if (!err?.quota || model === OMNI_MODELO_RESERVA) throw err;
    console.warn('[OmniRoute] Cota do principal esgotada, tentando a reserva Gemini Reserva');
    try {
      return await invocarOmniChat(url, messages, OMNI_MODELO_RESERVA);
    } catch (errReserva: any) {
      console.error('[OmniRoute] Reserva tambem falhou:', errReserva);
      throw new Error(CHAT_ERRO_AMIGAVEL);
    }
  }
}

// Caminho comum das chamadas de texto da funcao assistente-juridica
// (anotacoes, perguntar, baixar artigo, videoaula, artefatos do chat,
// explicacoes, headlines, gerador de post). Se a funcao devolver erro
// de cota, a mesma tarefa e refeita na reserva Gemini Reserva pelo
// OmniRoute, sem a pessoa ver o erro e sem duplicar a pergunta.
export async function invocarAssistenteJuridica(body: Record<string, any>): Promise<{ data: any; error: any }> {
  const primeira = await supabase.functions.invoke('assistente-juridica', { body });
  const detalheErro = primeira.error?.message || primeira.data?.error || '';
  const textoResposta = primeira.data?.reply || primeira.data?.resposta || primeira.data?.text || '';
  const semResposta = !textoResposta;
  // Algumas funcoes escondem a cota esgotada atras de um pedido de
  // desculpas com HTTP 200. Isso tambem precisa cair na reserva, igual
  // ao chat juridico, em vez de mostrar a falha para a pessoa.
  const precisaReserva = ehErroDeCota(detalheErro)
    || ehErroDeCota(primeira.data)
    || semResposta
    || ehRespostaDeFalhaDaIA(textoResposta);
  if (!precisaReserva) return primeira as any;
  console.warn('[IA] Principal sem resposta util, tentando a reserva Gemini Reserva');
  try {
    const config = getOmniRouteConfig();
    const url = config.baseUrl.endsWith('/v1') ? `${config.baseUrl}/chat/completions` : `${config.baseUrl.replace(/\/$/, '')}/v1/chat/completions`;
    const mensagens = Array.isArray(body.messages) && body.messages.length
      ? body.messages
      : body.mode === 'sugerir-anotacoes'
        ? [{
            role: 'user',
            content: `Você é o assistente jurídico do Vacatio. Sugira de 4 a 6 anotações curtas e úteis para o estudante guardar sobre o artigo ${body.artigoNumero || ''} de ${body.leiNome || 'lei não informada'}. Cada sugestão deve ter uma frase completa, destacar regra, condição, exceção, efeito ou pegadinha presente no texto e poder ser salva como anotação. Responda somente com uma sugestão por linha, sem numeração, sem título e sem explicação extra. Texto do artigo: ${String(body.artigoTexto || '').slice(0, 12000)}`,
          }]
        : [{ role: 'user', content: `Execute a tarefa de texto do Vacatio indicada pelos dados abaixo e responda somente com o resultado pedido, no mesmo formato esperado pela tarefa. Dados: ${JSON.stringify(body).slice(0, 12000)}` }];
    const texto = await invocarOmniChat(url, mensagens, OMNI_MODELO_RESERVA);
    if (!texto || ehRespostaDeFalhaDaIA(texto)) throw new Error(CHAT_ERRO_AMIGAVEL);
    return { data: { reply: texto, resposta: texto, text: texto, reserva: OMNI_RESERVA_NOME }, error: null };
  } catch (err: any) {
    console.error('[IA] Reserva Gemini Reserva tambem falhou:', err);
    return { data: null, error: new Error(CHAT_ERRO_AMIGAVEL) };
  }
}

export function getOmniRouteConfig(): OmniRouteConfig {
  try {
    const raw = localStorage.getItem('omniroute_config');
    if (raw) {
      const config = JSON.parse(raw) as Partial<OmniRouteConfig>;
      let formattedUrl = config.baseUrl || DEFAULT_OMNIROUTE_URL;
      if (!/^https?:\/\//i.test(formattedUrl)) {
        formattedUrl = `https://${formattedUrl}`;
      }
      let model = config.defaultModel;
      if (!model || model.startsWith('openrouter/') || model === 'omniroute/auto' || model === 'auto') {
        model = DEFAULT_OMNIROUTE_MODEL;
      }
      return {
        enabled: config.enabled ?? true,
        baseUrl: formattedUrl,
        apiKey: config.apiKey || '',
        defaultModel: model,
      };
    }
  } catch (e) {
    console.error('Erro ao ler omniroute_config', e);
  }

  // Padrão do sistema: OmniRoute sempre ativo usando antigravity/gemini-3.8-flash-tiered
  return {
    enabled: true,
    baseUrl: DEFAULT_OMNIROUTE_URL,
    apiKey: '',
    defaultModel: DEFAULT_OMNIROUTE_MODEL,
  };
}

/**
 * Função para gerar texto usando o OmniRoute Gateway ou fallback para Supabase (Gemini puro)
 */
export async function generateOmniText({
  prompt,
  systemPrompt,
  temperature = 0.7,
  modelOverride,
  complexity,
  responseFormat
}: {
  prompt: string;
  responseFormat?: 'json' | 'text';
  systemPrompt?: string;
  temperature?: number;
  modelOverride?: string;
  complexity?: OmniModelComplexity;
}) {
  const config = getOmniRouteConfig();
  
  if (!config) {
    // Fallback: Se o OmniRoute não estiver configurado/habilitado, usa o Supabase/Gemini original
    console.log('OmniRoute desativado, usando Edge Function original...');
    const { data, error } = await supabase.functions.invoke('assistente-juridica', {
      body: { prompt, systemPrompt, temperature, responseFormat }
    });
    if (error) throw error;
    return data.text || data.response;
  }

  const url = config.baseUrl.endsWith('/v1')
    ? `${config.baseUrl}/chat/completions`
    : `${config.baseUrl.replace(/\/$/, '')}/v1/chat/completions`;

  const messages = [];
  if (systemPrompt) {
    messages.push({ role: 'system', content: systemPrompt });
  }
  messages.push({ role: 'user', content: prompt });

  const candidateModel = modelOverride || (complexity ? OMNI_MODELS[complexity] : config.defaultModel) || DEFAULT_OMNIROUTE_MODEL;
  const finalModel = (candidateModel.startsWith('openrouter/') || candidateModel === 'omniroute/auto' || candidateModel === 'auto')
    ? DEFAULT_OMNIROUTE_MODEL
    : candidateModel;

  try {
    return await invocarComReserva(url, messages, finalModel);
  } catch (err: any) {
    console.error('[OmniRoute] Falhou:', err);
    throw err;
  }
}

/**
 * Função para Chat contínuo (usado no Assistente Hórus)
 */
export async function generateOmniChat({
  messages,
  temperature = 0.7,
  modelOverride,
  complexity
}: {
  messages: Array<{ role: 'system' | 'user' | 'assistant'; content: string }>;
  temperature?: number;
  modelOverride?: string;
  complexity?: OmniModelComplexity;
}) {
  const config = getOmniRouteConfig();
  
  if (!config) {
    // Fallback Supabase/Gemini
    const { data, error } = await supabase.functions.invoke('assistente-juridica', {
      body: { messages, temperature }
    });
    if (error) throw error;
    return data.text || data.response;
  }

  const url = config.baseUrl.endsWith('/v1')
    ? `${config.baseUrl}/chat/completions`
    : `${config.baseUrl.replace(/\/$/, '')}/v1/chat/completions`;

  const candidateModel = modelOverride || (complexity ? OMNI_MODELS[complexity] : config.defaultModel) || DEFAULT_OMNIROUTE_MODEL;
  const finalModel = (candidateModel.startsWith('openrouter/') || candidateModel === 'omniroute/auto' || candidateModel === 'auto')
    ? DEFAULT_OMNIROUTE_MODEL
    : candidateModel;

  try {
    return await invocarComReserva(url, messages, finalModel);
  } catch (err: any) {
    console.error('[OmniRoute] Falhou:', err);
    throw err;
  }
}

/**
 * Função para Chat com streaming em tempo real (Estilo ChatGPT)
 * Transmite tokens diretamente para callback conforme são gerados
 */
export async function generateOmniChatStream(args: {
  messages: Array<{ role: 'system' | 'user' | 'assistant'; content: string }>;
  temperature?: number;
  modelOverride?: string;
  complexity?: OmniModelComplexity;
  onDelta: (textChunk: string, accumulated: string) => void;
  signal?: AbortSignal;
}): Promise<string> {
  try {
    return await generateOmniChatStreamOnce(args);
  } catch (err: any) {
    if (!err?.quota || args.modelOverride === OMNI_MODELO_RESERVA) throw err;
    console.warn('[Chat] Cota do principal esgotada, tentando a reserva Gemini Reserva');
    try {
      return await generateOmniChatStreamOnce({ ...args, modelOverride: OMNI_MODELO_RESERVA });
    } catch (errReserva: any) {
      if (args.signal?.aborted) throw errReserva;
      console.error('[Chat] Reserva tambem falhou:', errReserva);
      throw new Error(CHAT_ERRO_AMIGAVEL);
    }
  }
}

async function generateOmniChatStreamOnce({
  messages,
  temperature = 0.7,
  modelOverride,
  complexity,
  onDelta,
  signal,
}: {
  messages: Array<{ role: 'system' | 'user' | 'assistant'; content: string }>;
  temperature?: number;
  modelOverride?: string;
  complexity?: OmniModelComplexity;
  onDelta: (textChunk: string, accumulated: string) => void;
  signal?: AbortSignal;
}): Promise<string> {
  const config = getOmniRouteConfig();

  const url = config.baseUrl.endsWith('/v1')
    ? `${config.baseUrl}/chat/completions`
    : `${config.baseUrl.replace(/\/$/, '')}/v1/chat/completions`;

  const candidateModel = modelOverride || (complexity ? OMNI_MODELS[complexity] : config.defaultModel) || DEFAULT_OMNIROUTE_MODEL;
  const finalModel = (candidateModel.startsWith('openrouter/') || candidateModel === 'omniroute/auto' || candidateModel === 'auto')
    ? DEFAULT_OMNIROUTE_MODEL
    : candidateModel;

  const payload = {
    model: finalModel,
    messages,
    stream: true,
    temperature
  };

  // Mesma base do cliente Supabase, com reserva. Sem isso, build sem
  // VITE_SUPABASE_URL (GitHub Pages) montava o endereco relativo
  // undefined/functions/v1/... e o hospedeiro estatico devolvia 405.
  let res: Response;
  try {
    res = await fetch(`${SUPABASE_URL}/functions/v1/assistente-juridica`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'apikey': SUPABASE_PUBLISHABLE_KEY,
        'Authorization': `Bearer ${SUPABASE_PUBLISHABLE_KEY}`,
      },
      body: JSON.stringify({
        mode: 'omniroute_proxy',
        url,
        payload,
        stream: true
      }),
      signal
    });
  } catch (err: any) {
    if (signal?.aborted) throw err;
    console.error('[Chat] Falha de rede no streaming:', err);
    throw new Error(CHAT_ERRO_AMIGAVEL);
  }

  if (!res.ok) {
    const errorText = await res.text().catch(() => '');
    console.error(`[Chat] Streaming respondeu ${res.status}:`, errorText.slice(0, 500));
    if (res.status === 429 || ehErroDeCota(errorText)) throw erroDeCota(errorText.slice(0, 500));
    throw new Error(CHAT_ERRO_AMIGAVEL);
  }

  const reader = res.body?.getReader();
  if (!reader) {
    throw new Error('ReadableStream não suportado pelo navegador');
  }

  const decoder = new TextDecoder();
  let buffer = '';
  let accumulated = '';

  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;

      buffer += decoder.decode(value, { stream: true });
      const lines = buffer.split('\n');
      buffer = lines.pop() || '';

      for (const rawLine of lines) {
        const line = rawLine.trim();
        if (!line || line.startsWith(':')) continue;
        if (line === 'data: [DONE]') continue;
        if (line.startsWith('data: ')) {
          const jsonStr = line.slice(6).trim();
          if (!jsonStr) continue;
          let parsed: any;
          try {
            parsed = JSON.parse(jsonStr);
          } catch {
            continue; // Ignora linhas parciais ou inválidas
          }
          if (parsed?.error && !accumulated) {
            console.error('[Chat] Erro do provedor no streaming:', parsed.error);
            if (ehErroDeCota(parsed.error)) throw erroDeCota(parsed.error);
            throw new Error(CHAT_ERRO_AMIGAVEL);
          }
          const delta = parsed.choices?.[0]?.delta?.content;
          if (delta) {
            accumulated += delta;
            onDelta(delta, accumulated);
          }
        }
      }
    }

    if (buffer.trim().startsWith('data: ')) {
      const jsonStr = buffer.trim().slice(6).trim();
      if (jsonStr && jsonStr !== '[DONE]') {
        try {
          const parsed = JSON.parse(jsonStr);
          const delta = parsed.choices?.[0]?.delta?.content;
          if (delta) {
            accumulated += delta;
            onDelta(delta, accumulated);
          }
        } catch {}
      }
    }
  } catch (err: any) {
    if (signal?.aborted) return accumulated;
    if ((err as any)?.quota && !accumulated) throw err;
    console.warn('[Stream] Erro durante leitura dos chunks:', err);
    if (!accumulated) throw new Error(CHAT_ERRO_AMIGAVEL);
  }

  // Se por alguma anomalia o stream não gerou nenhum texto, faz fallback para generateOmniChat
  if (!accumulated) {
    console.warn('[Stream] Stream vazio, acionando fallback síncrono');
    try {
      const fallbackText = await generateOmniChat({ messages, temperature, modelOverride: finalModel });
      if (!fallbackText) throw new Error(CHAT_ERRO_AMIGAVEL);
      accumulated = fallbackText;
      onDelta(fallbackText, fallbackText);
    } catch (err: any) {
      console.error('[Chat] Fallback síncrono falhou:', err);
      throw new Error(CHAT_ERRO_AMIGAVEL);
    }
  }

  return accumulated;
}


/**
 * Função para gerar imagens usando OmniRoute
 */
export async function generateOmniImage({
  prompt,
  modelOverride
}: {
  prompt: string;
  modelOverride?: string;
}) {
  const config = getOmniRouteConfig();
  
  if (!config) {
    // Fallback Supabase/Gemini Image
    const { data, error } = await supabase.functions.invoke('gerar-imagem-slide', {
      body: { prompt }
    });
    if (error) throw error;
    return data.url || data.image;
  }

  const url = config.baseUrl.endsWith('/v1')
    ? `${config.baseUrl}/images/generations`
    : `${config.baseUrl.replace(/\/$/, '')}/v1/images/generations`;

  const headers: Record<string, string> = { 'Content-Type': 'application/json' };
  if (config.apiKey) headers['Authorization'] = `Bearer ${config.apiKey}`;

  const body = JSON.stringify({
    model: modelOverride || config.defaultModel || 'omniroute/auto',
    prompt,
    n: 1,
    size: '1024x1024'
  });

  const res = await fetch(url, { method: 'POST', headers, body });
  if (!res.ok) {
    const err = await res.text();
    throw new Error(`OmniRoute Image Error: ${res.status} - ${err}`);
  }

  const data = await res.json();
  return data.data?.[0]?.url || data.data?.[0]?.b64_json || '';
}
