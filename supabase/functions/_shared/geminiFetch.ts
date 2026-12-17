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

export async function geminiFetch(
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
    // Sem chave direta, a reserva do OmniRoute e o caminho, nao o
    // Google sem chave. Era a causa do 503 nenhuma chave configurada.
    const reserva = await tentarGeminiReserva(init);
    if (reserva) return reserva;
    return new Response(
      JSON.stringify({ error: { message: "sem chave direta e reserva indisponivel" } }),
      { status: 503, headers: { "Content-Type": "application/json" } },
    );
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
