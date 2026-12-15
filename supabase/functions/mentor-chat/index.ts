// Mentor juridico: recebe mensagem, historico e contexto opcional e
// responde no formato que o aplicativo ja espera, reply e actions.
// A chamada de texto passa pelo helper compartilhado, que cai na
// Gemini Reserva pelo OmniRoute quando a cota do principal esgota.

import {
  callGemini,
  corsHeaders,
  jsonResponse,
  type MensagemIA,
} from "../_shared/gemini-reserva.ts";

const SISTEMA =
  "Voce e o Mentor juridico do Vacatio. Responda em portugues claro, " +
  "direto e util para quem estuda Direito, citando a base legal quando " +
  "ajudar. Sem inventar artigo ou sumula.";

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }
  try {
    const corpo = await req.json().catch(() => ({}));
    const mensagem = String(corpo?.mensagem || "").trim();
    if (!mensagem && !corpo?.anexo) {
      return jsonResponse({ error: "mensagem obrigatoria" }, 400);
    }
    const historico: MensagemIA[] = Array.isArray(corpo?.historico)
      ? corpo.historico
          .filter((m: { content?: unknown }) => m?.content)
          .slice(-12)
          .map((m: { role?: string; content: unknown }) => ({
            role: m.role === "assistant" ? "assistant" : "user",
            content: String(m.content),
          }))
      : [];
    const contexto = corpo?.contexto_aprender
      ? `\nContexto da aula: ${JSON.stringify(corpo.contexto_aprender).slice(0, 4000)}`
      : "";
    const mensagens: MensagemIA[] = [
      { role: "system", content: SISTEMA + contexto },
      ...historico,
      { role: "user", content: mensagem || "Analise o arquivo em anexo." },
    ];
    const reply = await callGemini(mensagens);
    return jsonResponse({
      reply,
      actions: [],
      conversa_id: corpo?.conversa_id ?? null,
    });
  } catch (erro) {
    console.error("[mentor-chat]", erro);
    return jsonResponse(
      { error: "Nao consegui responder agora. Tente de novo em instantes." },
      502,
    );
  }
});
