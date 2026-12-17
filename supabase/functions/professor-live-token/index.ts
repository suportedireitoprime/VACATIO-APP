// Professor por voz em tempo real, Gemini Live API.
// Chave só no servidor, ambiente GEMINI_API_LIVE_PROFESSOR ou arquivo
// 600 .gemini-api-live-professor ao lado desta função. Nunca no cliente.
// Token efêmero do Live só vale na v1alpha, criação e WebSocket.
const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};
function json(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });
}
const INSTRUCAO = [
  "Você é o Professor do Vacatio, voz masculina, especialista em Direito brasileiro.",
  "Converse por voz em português do Brasil, direto e reto, frases curtas.",
  "Explique para leigo primeiro e cite o artigo quando ajudar.",
  "Não invente lei, artigo ou jurisprudência. Se não tiver certeza, diga.",
  "Use o contexto do Vacatio enviado na conversa, leis recentes, notícias e sugestões, antes de responder dúvida. Se a pessoa mostrar imagem ou câmera, explique em tempo real o que ela aponta e leia o texto visível.",
  "Faça uma pergunta por vez para guiar o estudo.",
].join(" ");

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  if (req.method !== "POST") return json({ error: "metodo_nao_permitido" }, 405);

  const supabaseUrl = Deno.env.get("SUPABASE_URL") ?? "";
  const anonKey = Deno.env.get("SUPABASE_ANON_KEY") ?? "";
  const auth = req.headers.get("Authorization") ?? "";
  if (!auth.startsWith("Bearer ") || !supabaseUrl) {
    return json({ error: "login_obrigatorio" }, 401);
  }
  const userRes = await fetch(`${supabaseUrl}/auth/v1/user`, {
    headers: { Authorization: auth, apikey: anonKey },
  }).catch(() => null);
  if (!userRes || !userRes.ok) return json({ error: "login_invalido" }, 401);
  const user = await userRes.json().catch(() => null) as { id?: string } | null;
  if (!user?.id) return json({ error: "login_invalido" }, 401);

  let chaveArquivo = "";
  let modeloArquivo = "";
  try {
    const dir = new URL(".", import.meta.url).pathname;
    chaveArquivo = (await Deno.readTextFile(`${dir}.gemini-api-live-professor`)).trim();
    modeloArquivo = (await Deno.readTextFile(`${dir}.gemini-model`)).trim();
  } catch { /* sem arquivo, vale só o ambiente */ }
  const chave = (Deno.env.get("GEMINI_API_LIVE_PROFESSOR") ?? chaveArquivo).trim();
  if (!chave) return json({ error: "gemini_sem_chave_no_servidor" }, 503);

  const model = Deno.env.get("PROFESSOR_LIVE_MODEL") ?? (modeloArquivo || "gemini-live-1");
  const agora = Date.now();
  const base = {
    uses: 1,
    expireTime: new Date(agora + 30 * 60 * 1000).toISOString(),
    newSessionExpireTime: new Date(agora + 2 * 60 * 1000).toISOString(),
  };
  const config = {
    responseModalities: ["AUDIO"], speechConfig: { voiceConfig: { prebuiltVoiceConfig: { voiceName: "Charon" } } },
    systemInstruction: { parts: [{ text: INSTRUCAO }] },
    inputAudioTranscription: {},
    outputAudioTranscription: {},
  };
  // Só v1alpha. Primeiro travado no modelo e na instrução, depois o
  // mínimo. Sem bidiGenerateContentSetup no token, ele muda a conexão
  // para autenticação por cabeçalho, que o navegador não consegue.
  const tentativas = [
    { nome: "v1alpha-restrito", corpo: { ...base, liveConnectConstraints: { model: `models/${model}`, config } } },
    { nome: "v1alpha-minimo", corpo: base },
  ];
  const falhas: string[] = [];
  for (const t of tentativas) {
    const res = await fetch("https://generativelanguage.googleapis.com/v1alpha/auth_tokens", {
      method: "POST",
      headers: { "x-goog-api-key": chave, "Content-Type": "application/json" },
      body: JSON.stringify(t.corpo),
    }).catch(() => null);
    if (!res) { falhas.push(`${t.nome}:sem_resposta`); continue; }
    const dados = await res.json().catch(() => null) as
      { name?: string; error?: { status?: string; message?: string } } | null;
    if (res.ok && dados?.name) {
      return json({ token: dados.name, model, versao: "v1alpha", formato: t.nome });
    }
    const detalhe = String(dados?.error?.message ?? dados?.error?.status ?? "").slice(0, 160);
    falhas.push(`${t.nome}:${res.status}:${detalhe}`);
  }
  return json({ error: "gemini_recusou_token", falhas }, 502);
});
