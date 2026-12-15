// Gerar resumo de lei ou artigo. Aceita texto direto ou campos de
// artigo e devolve resumo no formato que as telas ja consomem.
// A chamada de texto passa pelo helper compartilhado, que cai na
// Gemini Reserva pelo OmniRoute quando a cota do principal esgota.

import {
  callGemini,
  corsHeaders,
  jsonResponse,
} from "../_shared/gemini-reserva.ts";

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }
  try {
    const corpo = await req.json().catch(() => ({}));
    const texto = String(
      corpo?.texto || corpo?.artigo_texto || corpo?.conteudo || "",
    ).trim();
    if (!texto) {
      return jsonResponse({ error: "texto obrigatorio" }, 400);
    }
    const titulo = corpo?.titulo || corpo?.lei_nome || "";
    const numero = corpo?.numero || corpo?.artigo_numero || "";
    const resumo = await callGemini([
      {
        role: "system",
        content:
          "Voce resume leis e artigos para estudantes de Direito, em " +
          "portugues claro, fiel ao texto, sem inventar conteudo.",
      },
      {
        role: "user",
        content:
          `Resuma de forma completa e organizada` +
          `${titulo ? ` (${titulo}${numero ? `, artigo ${numero}` : ""})` : ""}:\n\n` +
          texto.slice(0, 30000),
      },
    ]);
    return jsonResponse({ resumo, reply: resumo, text: resumo });
  } catch (erro) {
    console.error("[gerar-resumo]", erro);
    return jsonResponse(
      { error: "Nao consegui gerar o resumo agora. Tente de novo em instantes." },
      502,
    );
  }
});
