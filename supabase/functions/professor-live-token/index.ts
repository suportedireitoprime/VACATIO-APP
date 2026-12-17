// Professor por voz em tempo real, Gemini Live API.
// Autossuficiente de propósito, sem import externo, para não quebrar na
// carga na VPS. A chave do Gemini fica só no ambiente do servidor: esta
// função confere o login da pessoa e devolve token temporário de uso
// único, travado no modelo e na instrução do Professor.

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
  "Você é o Professor do Vacatio, especialista em Direito brasileiro.",
  "Converse por voz em português do Brasil, direto e reto, frases curtas.",
  "Explique para leigo primeiro e cite o artigo quando ajudar.",
  "Não invente lei, artigo ou jurisprudência. Se não tiver certeza, diga.",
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

  // Confere o login de verdade, token de pessoa, não chave pública.
  const userRes = await fetch(`${supabaseUrl}/auth/v1/user`, {
    headers: { Authorization: auth, apikey: anonKey },
  }).catch(() => null);
  if (!userRes || !userRes.ok) return json({ error: "login_invalido" }, 401);
  const user = await userRes.json().catch(() => null) as { id?: string } | null;
  if (!user?.id) return json({ error: "login_invalido" }, 401);

  // Chave pelo ambiente certo, com reserva em arquivo só do servidor,
  // gravado pelo script da VPS com permissão 600, nunca no cliente.
  let chaveArquivo = "";
  let modeloArquivo = "";
  try {
    const dir = new URL(".", import.meta.url).pathname;
    chaveArquivo = (await Deno.readTextFile(`${dir}.gemini-key`)).trim();
    modeloArquivo = (await Deno.readTextFile(`${dir}.gemini-model`)).trim();
  } catch { /* sem arquivo, vale só o ambiente */ }
  const chaves = (Deno.env.get("GEMINI_API_KEYS") ?? Deno.env.get("GEMINI_API_KEY") ?? chaveArquivo)
    .split(",")
    .map((c) => c.trim())
    .filter(Boolean);
  if (!chaves.length) return json({ error: "gemini_sem_chave_no_servidor" }, 503);

  const model = Deno.env.get("PROFESSOR_LIVE_MODEL") ?? (modeloArquivo || "gemini-live-1");
  const agora = Date.now();
  const corpo = {
    uses: 1,
    expireTime: new Date(agora + 30 * 60 * 1000).toISOString(),
    newSessionExpireTime: new Date(agora + 2 * 60 * 1000).toISOString(),
    bidiGenerateContentSetup: {
      model: `models/${model}`,
      generationConfig: { responseModalities: ["AUDIO"] },
      systemInstruction: { parts: [{ text: INSTRUCAO }] },
      inputAudioTranscription: {},
      outputAudioTranscription: {},
    },
  };

  let ultimoStatus = 0;
  for (const chave of chaves) {
    const res = await fetch("https://generativelanguage.googleapis.com/v1beta/auth_tokens", {
      method: "POST",
      headers: { "x-goog-api-key": chave, "Content-Type": "application/json" },
      body: JSON.stringify(corpo),
    }).catch(() => null);
    if (!res) continue;
    ultimoStatus = res.status;
    if (!res.ok) continue;
    const dados = await res.json().catch(() => null) as { name?: string } | null;
    if (dados?.name) return json({ token: dados.name, model });
  }

  return json({ error: "gemini_recusou_token", status: ultimoStatus }, 502);
});
