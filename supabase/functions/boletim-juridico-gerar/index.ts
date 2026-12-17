// Boletim Jurídico Diário — gera roteiro + narração TTS para o vídeo do dia.
//
// Fluxo (Fase 1 — MVP):
// 1. Coleta últimas normas da `resenha_diaria` com texto/ementa reais.
// 2. Usa Gemini Flash para produzir, em JSON, título curto + resumo narrado de ~15s por norma.
// 3. Classifica o tipo da norma e busca imagem fixa em `boletim_tipo_imagens`.
// 4. Gera narração TTS (Gemini TTS multi-vozes) para cada cena e salva WAV em Storage.
// 5. Persiste o boletim em `boletins_juridicos` com `roteiro_json` completo.
//
// A renderização em MP4 via Remotion + GitHub Actions é feita numa fase posterior,
// consumindo o mesmo `roteiro_json`. Enquanto isso, o app reproduz as cenas com
// animação nativa React sincronizada com os áudios.

import { createClient } from "npm:@supabase/supabase-js@2";
const corsHeaders = { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type" };
// Autossuficiente: sem esm.sh nem _shared, que derrubavam a funcao na VPS.
// geminiFetch embutido com chave reserva e fallback OmniRoute para texto.
// Shared helper: chama a API do Gemini com fallback para chave reserva (gratuita).
//
// Uso: substitua `fetch(url, init)` por `geminiFetch(url, init)` em toda chamada
// para `generativelanguage.googleapis.com`. A `url` continua vindo com o
// `?key=${chave}` embutido — o helper reescreve o parâmetro quando precisa
// tentar a reserva.
//
// Regras:
// - Tenta primeiro com a chave paga (GEMINI_API_KEY).
// - Se a paga retornar 429 (RESOURCE_EXHAUSTED / créditos esgotados) e a reserva
//   NÃO estiver marcada como esgotada, refaz a chamada com GEMINI_API_KEY_RESERVA.
// - Se a reserva também retornar 429, marca-a como esgotada por 1h em memória
//   (do isolate) para não continuar chamando e sofrer restrição.
// - A marcação é apenas em memória do isolate: reinicia sozinha e não persiste.

const PRIMARY = Deno.env.get("GEMINI_API_KEY") ?? "";
const RESERVA = Deno.env.get("GEMINI_API_KEY_RESERVA") ?? "";

const COOLDOWN_MS = 60 * 60 * 1000; // 1 hora
let reservaExhaustedUntil = 0;

function replaceKey(url: string, newKey: string): string {
  // Substitui apenas o valor de key= (mantém demais parâmetros)
  if (url.includes("key=")) {
    return url.replace(/([?&])key=[^&]*/, `$1key=${encodeURIComponent(newKey)}`);
  }
  const sep = url.includes("?") ? "&" : "?";
  return `${url}${sep}key=${encodeURIComponent(newKey)}`;
}

function isQuotaExhausted(status: number, bodyText: string): boolean {
  if (status === 429) return true;
  if (!bodyText) return false;
  const lower = bodyText.toLowerCase();
  return (
    lower.includes("resource_exhausted") ||
    lower.includes("quota") ||
    lower.includes("prepayment credits are depleted") ||
    lower.includes("credits are depleted")
  );
}

// Chave inválida / sem permissão / faturamento — também deve tentar a próxima chave.
function isKeyProblem(status: number, bodyText: string): boolean {
  const lower = (bodyText || "").toLowerCase();
  if (status === 401 || status === 403) return true;
  return (
    lower.includes("api_key_invalid") ||
    lower.includes("api key not valid") ||
    lower.includes("invalid api key") ||
    lower.includes("permission_denied") ||
    lower.includes("billing")
  );
}

async function readBodySafely(res: Response): Promise<string> {
  try {
    // Clona para não consumir o body original
    return await res.clone().text();
  } catch {
    return "";
  }
}

function extractKey(url: string): string {
  const m = url.match(/[?&]key=([^&]*)/);
  return m ? decodeURIComponent(m[1]) : "";
}

async function geminiFetch(
  url: string,
  init?: RequestInit,
): Promise<Response> {
  const isGemini = typeof url === "string" && url.includes("generativelanguage.googleapis.com");
  if (!isGemini) {
    return fetch(url, init);
  }

  // Monta a fila de chaves a tentar, na ordem:
  // 1) a chave que veio na URL (respeita quem chamou)
  // 2) GEMINI_API_KEY (principal)
  // 3) GEMINI_API_KEY_RESERVA (reserva, se não estiver em cooldown)
  const urlKey = extractKey(url);
  const candidates: string[] = [];
  const pushUnique = (k: string) => { if (k && !candidates.includes(k)) candidates.push(k); };
  pushUnique(urlKey);
  pushUnique(PRIMARY);
  if (RESERVA && Date.now() >= reservaExhaustedUntil) pushUnique(RESERVA);

  if (candidates.length === 0) {
    // Sem nenhuma chave — devolve a resposta da URL original para o chamador tratar.
    return fetch(url, init);
  }

  let lastResponse: Response | null = null;
  for (let i = 0; i < candidates.length; i++) {
    const key = candidates[i];
    const attemptUrl = replaceKey(url, key);
    const response = await fetch(attemptUrl, init);
    if (response.ok) return response;

    const bodyText = await readBodySafely(response);
    const exhausted = isQuotaExhausted(response.status, bodyText);
    const keyProblem = isKeyProblem(response.status, bodyText);

    // Marca a reserva gratuita como esgotada para não continuar tentando por 1h.
    if (exhausted && key === RESERVA) {
      reservaExhaustedUntil = Date.now() + COOLDOWN_MS;
      console.warn("[geminiFetch] Reserva gratuita esgotada — cooldown de 1h ativado.");
    }

    lastResponse = response;
    // Continua para a próxima chave em problema de quota OU de chave inválida.
    if (!exhausted && !keyProblem) return response;
    console.warn(`[geminiFetch] Chave #${i + 1} falhou (${exhausted ? "quota" : "chave inválida"}) — tentando próxima.`);
  }

  // Plano B final: cota esgotada em todas as chaves diretas cai na
  // Gemini Reserva pelo OmniRoute da VPS, modelo gemini/gemini-2.5-flash.
  // A chave da reserva vive dentro do OmniRoute, nunca neste repositorio.
  if (lastResponse) {
    const reserva = await tentarGeminiReserva(init);
    if (reserva) return reserva;
  }
  return lastResponse ?? fetch(url, init);
}

const OMNIROUTE_URL =
  Deno.env.get("OMNIROUTE_URL") || "http://147.224.236.150:20128/v1";
const MODELO_RESERVA = "gemini/gemini-2.5-flash";

// Traduz o corpo generateContent do Gemini para mensagens de chat,
// chama a reserva e devolve a resposta no formato Gemini que os
// chamadores ja leem. Ferramentas nao vao na reserva: em cota
// esgotada o Mentor responde em texto, sem actions, em vez de falhar.
async function tentarGeminiReserva(
  init?: RequestInit,
): Promise<Response | null> {
  try {
    const corpo = JSON.parse(String(init?.body || "{}"));
    const mensagens: { role: string; content: string }[] = [];
    const sistema = corpo?.systemInstruction?.parts
      ?.map((p: { text?: string }) => p.text || "")
      .join("\n")
      .trim();
    if (sistema) mensagens.push({ role: "system", content: sistema });
    for (const item of corpo?.contents ?? []) {
      const texto = (item?.parts ?? [])
        .map((p: { text?: string }) => p.text || "")
        .join("\n")
        .trim();
      if (texto) {
        mensagens.push({
          role: item?.role === "model" ? "assistant" : "user",
          content: texto,
        });
      }
    }
    if (!mensagens.length) return null;
    const cabecalhos: Record<string, string> = {
      "Content-Type": "application/json",
    };
    const chaveOmni = Deno.env.get("OMNIROUTE_API_KEY");
    if (chaveOmni) cabecalhos.Authorization = `Bearer ${chaveOmni}`;
    const resp = await fetch(
      `${OMNIROUTE_URL.replace(/\/$/, "")}/chat/completions`,
      {
        method: "POST",
        headers: cabecalhos,
        body: JSON.stringify({ model: MODELO_RESERVA, messages: mensagens }),
      },
    );
    if (!resp.ok) {
      console.warn(`[geminiFetch] Gemini Reserva respondeu ${resp.status}`);
      return null;
    }
    const dados = await resp.json();
    const texto = (dados?.choices?.[0]?.message?.content || "").trim();
    if (!texto) return null;
    console.warn("[geminiFetch] Resposta veio da Gemini Reserva");
    return new Response(
      JSON.stringify({
        candidates: [{ content: { role: "model", parts: [{ text: texto }] } }],
      }),
      { status: 200, headers: { "Content-Type": "application/json" } },
    );
  } catch (erro) {
    console.warn("[geminiFetch] Gemini Reserva falhou:", erro);
    return null;
  }
}

const logAiCall = async (_a: any) => {};

const SUPABASE_URL = Deno.env.get("SUPABASE_URL")!;
const SERVICE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
const GEMINI_API_KEY = Deno.env.get("GEMINI_API_KEY")!;

const TTS_MODEL = "gemini-2.5-flash-preview-tts";
// gemini-flash-latest foi descontinuado no endpoint direto; usar alias -latest.
const TEXT_MODEL = "gemini-flash-lite-latest";
const BUCKET_AUDIO = "boletins-audio";
const BUCKET_IMG = "boletins-thumbnails";

// Narração vai para o R2 público vacatio-midias, prefixo boletins/.
// Credencial vem do ambiente da função na VPS, nunca do código.
// Sem credencial que alcance o bucket, a geração falha visível em vez
// de gravar cena muda e marcar pronto.
const R2_ENDPOINT = (Deno.env.get("R2_ENDPOINT") || "https://f654819db5e99f6d7f9475abf6e3f834.r2.cloudflarestorage.com").replace(/\/+$/, "");
const R2_ACCESS_KEY_ID = Deno.env.get("R2_ACCESS_KEY_ID") || "";
const R2_SECRET_ACCESS_KEY = Deno.env.get("R2_SECRET_ACCESS_KEY") || "";
const R2_BUCKET = "vacatio-midias";
const R2_PUBLIC = "https://pub-0c1a0e4ebbdd44dfa883dd36c269f19f.r2.dev";

async function sha256Hex(data: Uint8Array): Promise<string> {
  const buf = await crypto.subtle.digest("SHA-256", data as BufferSource);
  return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, "0")).join("");
}
async function hmac(key: Uint8Array, msg: string): Promise<Uint8Array> {
  const k = await crypto.subtle.importKey("raw", key as BufferSource, { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  return new Uint8Array(await crypto.subtle.sign("HMAC", k, new TextEncoder().encode(msg)));
}
async function subirAudioR2(key: string, wav: Uint8Array): Promise<string> {
  if (!R2_ACCESS_KEY_ID || !R2_SECRET_ACCESS_KEY) {
    throw new Error("Credencial R2 ausente no ambiente da funcao, narracao nao subiu");
  }
  const host = new URL(R2_ENDPOINT).host;
  const now = new Date();
  const amzDate = now.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}Z$/, "Z");
  const dateStamp = amzDate.slice(0, 8);
  const payloadHash = await sha256Hex(wav);
  const canonicalUri = `/${R2_BUCKET}/${key.split("/").map(encodeURIComponent).join("/")}`;
  const canonicalHeaders = `content-type:audio/wav\nhost:${host}\nx-amz-content-sha256:${payloadHash}\nx-amz-date:${amzDate}\n`;
  const signedHeaders = "content-type;host;x-amz-content-sha256;x-amz-date";
  const canonicalRequest = ["PUT", canonicalUri, "", canonicalHeaders, signedHeaders, payloadHash].join("\n");
  const scope = `${dateStamp}/auto/s3/aws4_request`;
  const stringToSign = ["AWS4-HMAC-SHA256", amzDate, scope, await sha256Hex(new TextEncoder().encode(canonicalRequest))].join("\n");
  let signingKey = await hmac(new TextEncoder().encode(`AWS4${R2_SECRET_ACCESS_KEY}`), dateStamp);
  signingKey = await hmac(signingKey, "auto");
  signingKey = await hmac(signingKey, "s3");
  signingKey = await hmac(signingKey, "aws4_request");
  const signature = [...await hmac(signingKey, stringToSign)].map((b) => b.toString(16).padStart(2, "0")).join("");
  const res = await fetch(`${R2_ENDPOINT}${canonicalUri}`, {
    method: "PUT",
    headers: {
      "Content-Type": "audio/wav",
      "x-amz-content-sha256": payloadHash,
      "x-amz-date": amzDate,
      Authorization: `AWS4-HMAC-SHA256 Credential=${R2_ACCESS_KEY_ID}/${scope}, SignedHeaders=${signedHeaders}, Signature=${signature}`,
    },
    body: wav as BodyInit,
  });
  if (!res.ok) throw new Error(`Upload R2 falhou: ${res.status} ${(await res.text()).slice(0, 200)}`);
  return `${R2_PUBLIC}/${key}`;
}

async function comRetentativas<T>(rotulo: string, fn: () => Promise<T>, tentativas = 3): Promise<T> {
  let ultimo: unknown;
  for (let t = 1; t <= tentativas; t++) {
    try { return await fn(); } catch (e) {
      ultimo = e;
      console.warn(`[boletim] ${rotulo} tentativa ${t} falhou:`, e);
      if (t < tentativas) await new Promise((r) => setTimeout(r, 1500 * t));
    }
  }
  throw ultimo;
}


const TIPO_KEYS = [
  "lei",
  "decreto",
  "medida_provisoria",
  "portaria",
  "resolucao",
  "instrucao_normativa",
  "generico",
] as const;
type TipoKey = (typeof TIPO_KEYS)[number];

function classifyTipo(raw: string): TipoKey {
  const s = (raw || "").toLowerCase();
  if (s.includes("medida provis")) return "medida_provisoria";
  if (s.includes("instru")) return "instrucao_normativa";
  if (s.includes("resolu")) return "resolucao";
  if (s.includes("portaria")) return "portaria";
  if (s.includes("decreto")) return "decreto";
  if (s.startsWith("lei") || s.includes(" lei ")) return "lei";
  return "generico";
}

function base64ToBytes(b64: string): Uint8Array {
  const bin = atob(b64);
  const out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
  return out;
}

function pcmToWav(pcm: Uint8Array, sampleRate = 24000): { wav: Uint8Array; durationS: number } {
  const numChannels = 1;
  const bitsPerSample = 16;
  const byteRate = sampleRate * numChannels * (bitsPerSample / 8);
  const blockAlign = numChannels * (bitsPerSample / 8);
  const dataSize = pcm.length;
  const wavSize = 44 + dataSize;
  const buf = new ArrayBuffer(wavSize);
  const view = new DataView(buf);
  const w = (o: number, s: string) => {
    for (let i = 0; i < s.length; i++) view.setUint8(o + i, s.charCodeAt(i));
  };
  w(0, "RIFF");
  view.setUint32(4, wavSize - 8, true);
  w(8, "WAVE");
  w(12, "fmt ");
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true);
  view.setUint16(22, numChannels, true);
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, byteRate, true);
  view.setUint16(32, blockAlign, true);
  view.setUint16(34, bitsPerSample, true);
  w(36, "data");
  view.setUint32(40, dataSize, true);
  const bytes = new Uint8Array(buf);
  bytes.set(pcm, 44);
  const durationS = dataSize / byteRate;
  return { wav: bytes, durationS };
}

async function gerarTTS(
  texto: string,
  voz: string,
  promptExtra: string,
): Promise<{ wav: Uint8Array; durationS: number }> {
  const prompt =
    `${promptExtra}\n\nLeia em português brasileiro, exatamente o texto abaixo, sem repetir instruções:\n\n${texto}`;
  const _t0 = Date.now();
  const res = await geminiFetch(
    `https://generativelanguage.googleapis.com/v1beta/models/${TTS_MODEL}:generateContent?key=${GEMINI_API_KEY}`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        contents: [{ parts: [{ text: prompt }] }],
        generationConfig: {
          response_modalities: ["AUDIO"],
          speech_config: {
            voiceConfig: { prebuiltVoiceConfig: { voiceName: voz } },
          },
        },
      }),
    },
  );
  const data = await res.json();
  if (!res.ok || data?.error) {
    await logAiCall({ functionName: "boletim-juridico-gerar", kind: "tts", model: TTS_MODEL, triggerType: "auto", inputUnits: texto.length, success: false, error: String(data?.error?.message ?? res.status).slice(0, 200), durationMs: Date.now() - _t0 });
    throw new Error(`TTS falhou: ${res.status} ${JSON.stringify(data?.error || data).slice(0, 300)}`);
  }
  await logAiCall({ functionName: "boletim-juridico-gerar", kind: "tts", model: TTS_MODEL, triggerType: "auto", inputUnits: texto.length, durationMs: Date.now() - _t0 });
  const audioPart = data.candidates?.[0]?.content?.parts?.find(
    (p: any) => p?.inlineData?.data,
  );
  const b64 = audioPart?.inlineData?.data;
  if (!b64) throw new Error("TTS sem áudio na resposta");
  const pcm = base64ToBytes(b64);
  return pcmToWav(pcm);
}

async function gerarRoteirosGemini(
  normas: Array<{ tipo_ato: string; numero_ato: string; ementa: string | null; texto_completo: string | null }>,
): Promise<Array<{ tipo: TipoKey; titulo: string; resumo: string }>> {
  const lista = normas
    .map((n, i) => {
      const src = (n.texto_completo || n.ementa || "").slice(0, 1500);
      return `[${i + 1}] TIPO: ${n.tipo_ato}\nNÚMERO: ${n.numero_ato}\nCONTEÚDO: ${src}`;
    })
    .join("\n\n---\n\n");

  const prompt = `Você é redator do "Boletim Jurídico Diário" — um mini-podcast em vídeo com narração feminina.
Para cada norma abaixo, produza:
- "tipo": um dos valores: lei | decreto | medida_provisoria | portaria | resolucao | instrucao_normativa | generico
- "titulo": título curto e forte (máx. 8 palavras), começando pelo nome oficial da norma (ex.: "Lei nº 15.469 — Cria o Fundo X")
- "resumo": narração pronta em português brasileiro, com 40-70 palavras, tom jornalístico e entusiasmado, explicando ao ouvinte o que a norma faz e por que importa. NÃO cite artigos por número. NÃO use markdown. NÃO abrevie. Termine numa frase de impacto.

Retorne SOMENTE JSON válido no formato:
{ "normas": [ { "tipo": "...", "titulo": "...", "resumo": "..." } ] }

NORMAS:
${lista}`;

  const _t0 = Date.now();
  const res = await geminiFetch(
    `https://generativelanguage.googleapis.com/v1beta/models/${TEXT_MODEL}:generateContent?key=${GEMINI_API_KEY}`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        contents: [{ parts: [{ text: prompt }] }],
        generationConfig: { responseMimeType: "application/json", temperature: 0.7 },
      }),
    },
  );
  const data = await res.json();
  if (!res.ok) {
    await logAiCall({ functionName: "boletim-juridico-gerar", kind: "text", model: TEXT_MODEL, triggerType: "auto", success: false, error: String(res.status).slice(0, 200), durationMs: Date.now() - _t0 });
    throw new Error(`Roteiro falhou: ${res.status} ${JSON.stringify(data).slice(0, 300)}`);
  }
  const _u = data?.usageMetadata ?? {};
  await logAiCall({ functionName: "boletim-juridico-gerar", kind: "text", model: TEXT_MODEL, triggerType: "auto", inputUnits: _u.promptTokenCount ?? 0, outputUnits: _u.candidatesTokenCount ?? 0, durationMs: Date.now() - _t0 });
  const raw = data.candidates?.[0]?.content?.parts?.[0]?.text || "{}";
  const parsed = JSON.parse(raw);
  const arr = Array.isArray(parsed?.normas) ? parsed.normas : [];
  return arr.map((x: any) => ({
    tipo: TIPO_KEYS.includes(x?.tipo) ? (x.tipo as TipoKey) : "generico",
    titulo: String(x?.titulo || "").trim(),
    resumo: String(x?.resumo || "").trim(),
  }));
}

function hojeBRT(): string {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: "America/Sao_Paulo",
    year: "numeric", month: "2-digit", day: "2-digit",
  }).formatToParts(new Date());
  const y = parts.find((p) => p.type === "year")!.value;
  const m = parts.find((p) => p.type === "month")!.value;
  const d = parts.find((p) => p.type === "day")!.value;
  return `${y}-${m}-${d}`;
}


function datasPossiveis(dataRef: string): string[] {
  const meses = ["janeiro","fevereiro","março","abril","maio","junho","julho","agosto","setembro","outubro","novembro","dezembro"];
  const [y,m,d] = dataRef.split("-").map(Number);
  const pt = `${d} de ${meses[m-1]} de ${y}`;
  const ptOrd = d === 1 ? `1º de ${meses[m-1]} de ${y}` : pt;
  return [dataRef, pt, ptOrd];
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });

  const supa = createClient(SUPABASE_URL, SERVICE_KEY);

  try {
    const body = await req.json().catch(() => ({}));
    const dataRef = (body.dataRef as string) || hojeBRT();
    const triggeredBy = (body.triggeredBy as string) || null;

    // Config
    const { data: cfg } = await supa
      .from("boletim_config")
      .select("*")
      .eq("id", 1)
      .maybeSingle();
    const voz = cfg?.voz_id || "Sulafat";
    const promptExtra =
      cfg?.prompt_tts_extra ||
      "Narração jornalística com entusiasmo, ritmo dinâmico e voz clara.";
    const maxNormas = Math.max(1, Math.min(10, cfg?.max_normas || 6));

    // Imagens por tipo
    const { data: imgs } = await supa
      .from("boletim_tipo_imagens")
      .select("tipo,imagem_url,cor_hex,nome")
      .eq("ativo", true);
    const imgMap = new Map<string, { url: string; cor: string; nome: string }>();
    for (const i of imgs || []) {
      imgMap.set(i.tipo, { url: i.imagem_url, cor: i.cor_hex || "#3B82F6", nome: i.nome });
    }
    const getImg = (t: TipoKey) => imgMap.get(t) || imgMap.get("generico") || { url: "", cor: "#DC2626", nome: "Norma" };

    // Normas: apenas as publicadas na data de referência do boletim.
    // Regra: se não houver leis novas nesse dia, o boletim NÃO é gerado.
    const { data: normas, error: normasErr } = await supa
      .from("resenha_diaria")
      .select("tipo_ato,numero_ato,ementa,texto_completo,url,data_publicacao")
      .in("data_publicacao", datasPossiveis(dataRef))
      .not("ementa", "is", null)
      .neq("ementa", "")
      .order("created_at", { ascending: false })
      .limit(maxNormas * 3);
    if (normasErr) throw normasErr;

    // Filtra ruído (títulos genéricos como "Projetos de Lei do Congresso Nacional")
    const filtradas = (normas || [])
      .filter((n: any) => {
        const t = (n.tipo_ato || "").toLowerCase();
        const num = (n.numero_ato || "").toLowerCase();
        if (t.includes("projeto")) return false;
        if (!/\d/.test(num)) return false; // exige algum número no identificador
        return true;
      })
      .slice(0, maxNormas);

    if (filtradas.length === 0) {
      // Registra um "boletim vazio" do dia para que a timeline mostre o dia
      // com um marcador apagado ("sem leis publicadas"), em vez de sumir.
      const tituloVazio = `Boletim Jurídico — ${new Date(dataRef + "T12:00:00").toLocaleDateString("pt-BR", { day: "2-digit", month: "long" })}`;
      const { data: existente } = await supa
        .from("boletins_juridicos")
        .select("id")
        .eq("data_ref", dataRef)
        .eq("tipo", "juridico")
        .maybeSingle();
      if (!existente) {
        await supa.from("boletins_juridicos").insert({
          data_ref: dataRef,
          tipo: "juridico",
          titulo: tituloVazio,
          subtitulo: "Nenhuma lei nova publicada neste dia",
          status: "sem_leis",
          roteiro_json: [],
        });
      }
      return new Response(
        JSON.stringify({
          skipped: true,
          reason: "sem_leis_novas",
          dataRef,
          message: `Nenhuma lei nova publicada em ${dataRef}. Registrado como dia sem leis.`,
        }),
        { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } },
      );
    }

    const { data: jaExiste } = await supa.from("boletins_juridicos").select("id,status,roteiro_json").eq("data_ref", dataRef).eq("tipo", "juridico").maybeSingle();
    if (jaExiste?.status === "pronto" && !body.force && Array.isArray(jaExiste.roteiro_json) && jaExiste.roteiro_json.length > 0 && jaExiste.roteiro_json.every((c: any) => c?.audio_url)) {
      return new Response(JSON.stringify({ skipped: true, reason: "ja_pronto", boletim_id: jaExiste.id, dataRef }), { headers: { ...corsHeaders, "Content-Type": "application/json" } });
    }
    if (jaExiste) await supa.from("boletins_juridicos").delete().eq("id", jaExiste.id);
    // Cria registro do boletim (status: gerando)
    const titulo = `Boletim Jurídico — ${new Date(dataRef + "T12:00:00").toLocaleDateString("pt-BR", { day: "2-digit", month: "long" })}`;
    const { data: boletim, error: insErr } = await supa
      .from("boletins_juridicos")
      .insert({
        data_ref: dataRef,
        tipo: "juridico",
        titulo,
        subtitulo: `${filtradas.length} ${filtradas.length === 1 ? "norma comentada" : "normas comentadas"}`,
        status: "gerando",
        gerado_por: triggeredBy,
        roteiro_json: [],
      })
      .select("id")
      .single();
    if (insErr) throw insErr;
    const boletimId = boletim.id as string;

    // Gera roteiros via Gemini
    let roteiros: Array<{ tipo: TipoKey; titulo: string; resumo: string }> = [];
    try { roteiros = await gerarRoteirosGemini(filtradas); } catch (e) { console.warn('[boletim] roteiro IA falhou, usando ementa:', e); }
    // Se Gemini retornou menos itens que o esperado, complementa com fallback simples
    const scenes: any[] = [];

    // Intro
    const intro = `Bom dia! Aqui é o Boletim Jurídico do dia ${new Date(dataRef + "T12:00:00").toLocaleDateString("pt-BR", { day: "numeric", month: "long" })}. Separamos ${filtradas.length} ${filtradas.length === 1 ? "norma quente" : "normas quentes"} pra você começar o dia por dentro do que mudou. Bora?`;
    scenes.push({ kind: "intro", tipo: "generico", titulo: "Boletim Jurídico", texto: intro });

    // Normas
    for (let i = 0; i < filtradas.length; i++) {
      const src = filtradas[i];
      const g = roteiros[i];
      const tipo = g?.tipo || classifyTipo(src.tipo_ato);
      const titulo = g?.titulo || `${src.tipo_ato} — ${src.numero_ato}`;
      const resumo =
        g?.resumo ||
        (src.ementa || `${src.tipo_ato} ${src.numero_ato}`).slice(0, 400);
      scenes.push({ kind: "norma", tipo, titulo, texto: resumo, url_fonte: src.url });
    }

    // Outro
    scenes.push({
      kind: "outro",
      tipo: "generico",
      titulo: "Bom dia!",
      texto:
        "Foi isso por hoje. Compartilhe o boletim com um colega, tenha um ótimo dia e nos vemos amanhã com mais direito quentinho. Vacatio, com você todo dia.",
    });

    // Gera TTS cena por cena, sobe ao R2 e só marca pronto com áudio em todas.
    const audioUrls: string[] = [];
    const falhasAudio: string[] = [];
    for (let i = 0; i < scenes.length; i++) {
      const s = scenes[i];
      const imgPadrao = getImg(s.tipo as TipoKey);
      s.cor_hex = imgPadrao.cor;
      s.tipo_label = imgPadrao.nome;
      s.imagem_url = imgPadrao.url || null;
      s.imagem_fonte = "tipo_padrao";
      s.imagem_credito = null;
      try {
        const t = await comRetentativas(`TTS cena ${i}`, () => gerarTTS(s.texto, voz, promptExtra));
        const path = `boletins/${dataRef}-juridico-${String(i).padStart(2, "0")}-${s.kind}.wav`;
        s.audio_url = await comRetentativas(`R2 cena ${i}`, () => subirAudioR2(path, t.wav));
        s.audio_path = path;
        s.duracao_s = Math.max(2, Math.round(t.durationS * 10) / 10);
      } catch (e) {
        console.error(`[boletim] cena ${i} sem audio apos retentativas:`, e);
        falhasAudio.push(`cena ${i}: ${String((e as Error).message || e).slice(0, 200)}`);
        s.audio_url = null;
        s.audio_path = null;
        s.duracao_s = Math.max(3, Math.round((s.texto || "").split(/\s+/).length / 2.5));
      }
      audioUrls.push(s.audio_url || "");
    }

    const duracaoTotal = scenes.reduce((acc, s) => acc + (s.duracao_s || 0), 0);
    const completo = falhasAudio.length === 0 && scenes.every((s) => s.audio_url);

    await supa
      .from("boletins_juridicos")
      .update({
        status: completo ? "pronto" : "erro",
        erro: completo ? null : `Narracao incompleta, ${falhasAudio.length} de ${scenes.length} cenas sem audio. ${falhasAudio.join(" | ")}`.slice(0, 1000),
        roteiro_json: scenes,
        audio_urls: audioUrls,
        duracao_s: Math.round(duracaoTotal),
      })
      .eq("id", boletimId);

    if (!completo) {
      return new Response(
        JSON.stringify({ error: "boletim sem narracao completa", boletim_id: boletimId, cenas: scenes.length, falhas: falhasAudio }),
        { status: 502, headers: { ...corsHeaders, "Content-Type": "application/json" } },
      );
    }

    // Push fora desta funcao autossuficiente, boletim gravado e pronto.

    return new Response(
      JSON.stringify({ boletim_id: boletimId, duracao_s: Math.round(duracaoTotal), cenas: scenes.length }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" } },
    );
  } catch (e) {
    console.error("boletim-juridico-gerar erro:", e);
    return new Response(
      JSON.stringify({ error: String((e as Error).message || e) }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } },
    );
  }
});