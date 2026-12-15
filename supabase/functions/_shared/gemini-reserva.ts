// Helper compartilhado das funcoes de texto mentor-chat e gerar-resumo.
//
// Chamada principal: Gemini direto, com a chave que ja vive no ambiente
// da VPS (GEMINI_API_KEY). Se o principal devolver cota esgotada, a mesma
// chamada e refeita no modelo gemini/gemini-2.5-flash pelo OmniRoute,
// conexao Gemini Reserva cadastrada pelo Mason no painel da VPS.
// Nenhuma chave fica no repositorio nem vai para o cliente: a chave da
// reserva vive dentro do OmniRoute e a do principal no ambiente da VPS.

export const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type",
};

export function jsonResponse(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });
}

export interface MensagemIA {
  role: "system" | "user" | "assistant";
  content: string;
}

const MODELO_PRINCIPAL =
  Deno.env.get("GEMINI_MODEL") || "gemini-2.5-flash";
const MODELO_RESERVA = "gemini/gemini-2.5-flash";
const OMNIROUTE_URL =
  Deno.env.get("OMNIROUTE_URL") || "http://147.224.236.150:20128/v1";

function ehErroDeCota(status: number, detalhe: string): boolean {
  return (
    status === 429 ||
    /quota|rate.?limit|resource[_ ]exhausted|too many requests|exhausted/i.test(
      detalhe,
    )
  );
}

async function chamarGeminiDireto(mensagens: MensagemIA[]): Promise<string> {
  const chave = Deno.env.get("GEMINI_API_KEY");
  if (!chave) throw new Error("GEMINI_API_KEY ausente no ambiente da VPS");
  const sistema = mensagens
    .filter((m) => m.role === "system")
    .map((m) => m.content)
    .join("\n\n");
  const conversa = mensagens
    .filter((m) => m.role !== "system")
    .map((m) => ({
      role: m.role === "assistant" ? "model" : "user",
      parts: [{ text: m.content }],
    }));
  const resp = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/${MODELO_PRINCIPAL}:generateContent`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-goog-api-key": chave,
      },
      body: JSON.stringify({
        ...(sistema
          ? { systemInstruction: { parts: [{ text: sistema }] } }
          : {}),
        contents: conversa,
      }),
    },
  );
  const texto = await resp.text();
  if (!resp.ok) {
    const erro = new Error(`Gemini principal ${resp.status}: ${texto}`);
    (erro as { quota?: boolean }).quota = ehErroDeCota(resp.status, texto);
    throw erro;
  }
  const dados = JSON.parse(texto);
  const partes = dados?.candidates?.[0]?.content?.parts ?? [];
  return partes.map((p: { text?: string }) => p.text || "").join("").trim();
}

async function chamarReservaOmniRoute(
  mensagens: MensagemIA[],
): Promise<string> {
  const cabecalhos: Record<string, string> = {
    "Content-Type": "application/json",
  };
  const chaveOmni = Deno.env.get("OMNIROUTE_API_KEY");
  if (chaveOmni) cabecalhos.Authorization = `Bearer ${chaveOmni}`;
  const resp = await fetch(`${OMNIROUTE_URL.replace(/\/$/, "")}/chat/completions`, {
    method: "POST",
    headers: cabecalhos,
    body: JSON.stringify({ model: MODELO_RESERVA, messages: mensagens }),
  });
  const texto = await resp.text();
  if (!resp.ok) {
    throw new Error(`Gemini Reserva ${resp.status}: ${texto}`);
  }
  const dados = JSON.parse(texto);
  return (dados?.choices?.[0]?.message?.content || "").trim();
}

// callGemini com plano B: cota esgotada no principal cai na Gemini
// Reserva pelo OmniRoute, sem a pessoa ver o erro.
export async function callGemini(mensagens: MensagemIA[]): Promise<string> {
  try {
    const resposta = await chamarGeminiDireto(mensagens);
    if (resposta) return resposta;
    throw new Error("Gemini principal respondeu vazio");
  } catch (erro) {
    if (!(erro as { quota?: boolean })?.quota) throw erro;
    console.warn("[IA] Cota do principal esgotada, tentando a Gemini Reserva");
    const reserva = await chamarReservaOmniRoute(mensagens);
    if (!reserva) throw new Error("Gemini Reserva respondeu vazio");
    return reserva;
  }
}
