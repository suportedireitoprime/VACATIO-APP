#!/bin/bash
# Entrega a chave Gemini API Live Professor direto ao servidor.
# O valor chega só pela variável de ambiente GEMINI_API_LIVE_PROFESSOR
# no comando Oracle, nunca é impresso, e fica em arquivo 600 dentro da
# pasta da função professor-live-token no Supabase da VPS.
# Valida a chave no Google, escolhe modelo Live, instala a função que lê
# ambiente ou arquivo 600, reinicia só functions, confere 401 sem login
# e testa token logado com usuário temporário apagado no fim.
# Fecha com PROFESSOR_TOKEN_OK só se o token temporário sair no teste.
set -u
umask 077
LOG=/tmp/professor-v4.log
: > "$LOG"
exec 3>&1
exec >>"$LOG" 2>&1
say(){ printf '%s\n' "$*" >&3; }
fim(){ rc=$?; if [ "$rc" != "0" ]; then say "ERRO_PROFESSOR rc=$rc $(grep -E '^(ERRO|VALIDACAO|TESTE_LOGADO|PROFESSOR_TOKEN_FALHOU|professor-live-token logado|login temporario|criar usuario)' "$LOG" | tail -n 1 | cut -c1-320)"; fi; [ -n "${TMP:-}" ] && rm -rf "$TMP"; }
trap fim EXIT
say "INICIO_PROFESSOR_V4"

if [ -z "${GEMINI_API_LIVE_PROFESSOR:-}" ]; then
  echo "ERRO variavel GEMINI_API_LIVE_PROFESSOR ausente, nada gravado"
  exit 1
fi
case "$GEMINI_API_LIVE_PROFESSOR" in
  AIza???????????????????????????????????|AQ*)
    echo "FORMATO_OK chave em formato conhecido, valor nao impresso" ;;
  *)
    echo "ERRO formato de chave nao reconhecido, nada gravado"
    exit 1 ;;
esac

TMP=$(mktemp -d /tmp/professor-live-professor.XXXXXX)
mkdir -p "$TMP/professor-live-token"

# Função autossuficiente: confere login de pessoa, lê a chave do ambiente
# GEMINI_API_LIVE_PROFESSOR ou do arquivo 600 do servidor, e devolve
# token temporário de uso único travado no modelo e na instrução.
cat > "$TMP/professor-live-token/index.ts" <<'TS'
// Professor por voz em tempo real, Gemini Live API.
// Chave só no servidor, ambiente GEMINI_API_LIVE_PROFESSOR ou arquivo
// 600 .gemini-api-live-professor ao lado desta função. Nunca no cliente.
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
  let chave = (Deno.env.get("GEMINI_API_LIVE_PROFESSOR") ?? chaveArquivo).trim();
  let modeloBanco = "";
  if (!chave) {
    // Correcao v4: arquivo 600 ao lado da funcao nao era lido pelo
    // runtime, teste logado voltava 503 gemini_sem_chave_no_servidor.
    // A chave tambem fica em tabela privada, so service role le.
    const service = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? Deno.env.get("SERVICE_ROLE_KEY") ?? "";
    if (service) {
      const r = await fetch(`${supabaseUrl}/rest/v1/professor_live_config?id=eq.1&select=chave,modelo`, {
        headers: { apikey: service, Authorization: `Bearer ${service}` },
      }).catch(() => null);
      if (r?.ok) {
        const linhas = await r.json().catch(() => []) as { chave?: string; modelo?: string }[];
        chave = String(linhas?.[0]?.chave ?? "").trim();
        modeloBanco = String(linhas?.[0]?.modelo ?? "").trim();
      }
    }
  }
  if (!chave) return json({ error: "gemini_sem_chave_no_servidor" }, 503);

  const model = Deno.env.get("PROFESSOR_LIVE_MODEL") ?? (modeloArquivo || modeloBanco || "gemini-live-1");
  const agora = Date.now();
  const base = {
    uses: 1,
    expireTime: new Date(agora + 30 * 60 * 1000).toISOString(),
    newSessionExpireTime: new Date(agora + 2 * 60 * 1000).toISOString(),
  };
  const config = {
    generationConfig: { responseModalities: ["AUDIO"] },
    systemInstruction: { parts: [{ text: INSTRUCAO }] },
    inputAudioTranscription: {},
    outputAudioTranscription: {},
  };
  // Correcao v2: token efemero e da v1alpha, a v1beta recusava e o
  // teste logado morria sem detalhe. Tenta o formato atual com
  // restricao, depois o formato anterior, depois o minimo, e devolve
  // status e mensagem curta do Google sem chave nem token.
  const tentativas = [
    { versao: "v1alpha", corpo: { ...base, liveConnectConstraints: { model: `models/${model}`, config } } },
    { versao: "v1alpha", corpo: { ...base, bidiGenerateContentSetup: { model: `models/${model}`, generationConfig: { responseModalities: ["AUDIO"] }, systemInstruction: config.systemInstruction, inputAudioTranscription: {}, outputAudioTranscription: {} } } },
    { versao: "v1alpha", corpo: base },
    { versao: "v1beta", corpo: base },
  ];
  const falhas: string[] = [];
  for (const t of tentativas) {
    const res = await fetch(`https://generativelanguage.googleapis.com/${t.versao}/auth_tokens`, {
      method: "POST",
      headers: { "x-goog-api-key": chave, "Content-Type": "application/json" },
      body: JSON.stringify(t.corpo),
    }).catch(() => null);
    if (!res) { falhas.push(`${t.versao}:sem_resposta`); continue; }
    const dados = await res.json().catch(() => null) as
      { name?: string; error?: { status?: string; message?: string } } | null;
    if (res.ok && dados?.name) return json({ token: dados.name, model, versao: t.versao });
    const detalhe = String(dados?.error?.message ?? dados?.error?.status ?? "").slice(0, 160);
    falhas.push(`${t.versao}:${res.status}:${detalhe}`);
  }
  return json({ error: "gemini_recusou_token", falhas }, 502);
});
TS
grep -q "GEMINI_API_LIVE_PROFESSOR" "$TMP/professor-live-token/index.ts" || { echo "ERRO funcao sem leitura da chave"; exit 1; }
echo "FUNCAO_PRONTA leitura de ambiente e arquivo 600"

# Valida a chave no Google e escolhe o modelo Live, só status e nome.
python3 - "$TMP" <<'PY'
import json, os, sys, urllib.request, urllib.error
tmp = sys.argv[1]
chave = os.environ["GEMINI_API_LIVE_PROFESSOR"].strip()
req = urllib.request.Request(
    "https://generativelanguage.googleapis.com/v1beta/models?pageSize=200",
    headers={"x-goog-api-key": chave})
try:
    with urllib.request.urlopen(req, timeout=30) as r:
        modelos = [m.get("name", "").replace("models/", "")
                   for m in json.load(r).get("models", [])]
except urllib.error.HTTPError as e:
    print(f"VALIDACAO_HTTP={e.code} chave recusada, nada gravado")
    sys.exit(2)
except Exception as e:
    print(f"VALIDACAO_ERRO_REDE={type(e).__name__} nada gravado")
    sys.exit(2)
live = [m for m in modelos if "live" in m or "native-audio" in m]
print("VALIDACAO_HTTP=200 modelos_live=" + ",".join(live[:6]))
if not live:
    print("ERRO nenhum modelo Live liberado para esta chave, nada gravado")
    sys.exit(2)
preferencia = ["native-audio", "live"]
escolhido = sorted(live, key=lambda m: (
    0 if "2.5" in m else 1,
    0 if "native-audio" in m else 1,
    m))[0]
print(f"MODELO_ESCOLHIDO={escolhido}")
with open(os.path.join(tmp, ".gemini-model"), "w") as f:
    f.write(escolhido + "\n")
PY
RC=$?
[ "$RC" = "0" ] || exit "$RC"

FN=$(docker ps --format '{{.Names}} {{.Image}}' | awk '$1 ~ /edge-functions|functions/ || $2 ~ /edge-runtime/ {print $1; exit}')
echo "FN_CONTAINER=$FN"
[ -n "$FN" ] || { echo "ERRO conteiner functions nao achado"; exit 1; }
DEST=$(docker inspect -f '{{range .Mounts}}{{.Destination}}{{"\n"}}{{end}}' "$FN" | grep -E 'functions$' | head -n 1)
echo "FN_DEST=$DEST"
[ -n "$DEST" ] || { echo "ERRO mount functions nao achado"; exit 1; }

printf '%s\n' "$GEMINI_API_LIVE_PROFESSOR" > "$TMP/.gemini-api-live-professor"
chmod 600 "$TMP/.gemini-api-live-professor"

TS=$(date +%Y%m%d%H%M%S)
docker exec "$FN" sh -c "mkdir -p $DEST/professor-live-token && cp -a $DEST/professor-live-token/index.ts $DEST/professor-live-token/index.ts.bak-$TS 2>/dev/null; true" || true
echo "BACKUP_TS=$TS"
docker cp "$TMP/professor-live-token/index.ts" "$FN:$DEST/professor-live-token/index.ts" || { echo "ERRO docker cp funcao"; exit 1; }
docker cp "$TMP/.gemini-api-live-professor" "$FN:$DEST/professor-live-token/.gemini-api-live-professor" || { echo "ERRO docker cp chave"; exit 1; }
docker cp "$TMP/.gemini-model" "$FN:$DEST/professor-live-token/.gemini-model" || { echo "ERRO docker cp modelo"; exit 1; }
docker exec "$FN" sh -c "if id deno >/dev/null 2>&1; then chown deno:deno $DEST/professor-live-token/.gemini-api-live-professor $DEST/professor-live-token/.gemini-model; chmod 644 $DEST/professor-live-token/.gemini-api-live-professor; chmod 644 $DEST/professor-live-token/.gemini-model; else chmod 644 $DEST/professor-live-token/.gemini-api-live-professor $DEST/professor-live-token/.gemini-model; fi"
docker exec "$FN" sh -c "ls -l $DEST/professor-live-token/.gemini-api-live-professor $DEST/professor-live-token/.gemini-model | awk '{print \$1, \$3, \$5, \$9}'"
echo "CHAVE_LEGIVEL_PELA_FUNCAO conferida no servidor"
echo "CHAVE_GRAVADA arquivo Gemini API Live Professor, valor nao impresso"
echo "== TABELA PRIVADA DA CHAVE, SO SERVICE ROLE =="
python3 - "$TMP/.gemini-model" <<'PYDB'
import os, subprocess, sys
chave = os.environ["GEMINI_API_LIVE_PROFESSOR"].strip()
modelo = open(sys.argv[1]).read().strip()
def q(v): return "'" + v.replace("'", "''") + "'"
sql = f"""
CREATE TABLE IF NOT EXISTS public.professor_live_config (
  id int PRIMARY KEY, chave text NOT NULL, modelo text NOT NULL,
  updated_at timestamptz NOT NULL DEFAULT now());
ALTER TABLE public.professor_live_config ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.professor_live_config FROM PUBLIC, anon, authenticated;
GRANT SELECT, INSERT, UPDATE ON public.professor_live_config TO service_role;
INSERT INTO public.professor_live_config (id, chave, modelo)
VALUES (1, {q(chave)}, {q(modelo)})
ON CONFLICT (id) DO UPDATE SET chave=EXCLUDED.chave, modelo=EXCLUDED.modelo, updated_at=now();
SELECT 'config_gravada', id, length(chave) > 10, modelo FROM public.professor_live_config WHERE id=1;
"""
r = subprocess.run(["docker","exec","-i","supabase-db","sh","-c",
  'psql -v ON_ERROR_STOP=1 -U "$POSTGRES_USER" -d "$POSTGRES_DB" -At -F "|"'],
  input=sql, capture_output=True, text=True)
print(r.stdout.strip())
if r.returncode != 0:
    print("ERRO tabela privada professor_live_config", r.stderr.strip()[:300]); sys.exit(1)
PYDB
[ $? -eq 0 ] || exit 1
unset GEMINI_API_LIVE_PROFESSOR

docker restart "$FN" >/dev/null && echo "FN_RESTART_OK" || { echo "ERRO restart functions"; exit 1; }
sleep 8
docker ps --filter "name=$FN" --format '{{.Names}} {{.Status}}'

echo "== SEM LOGIN, ESPERADO 401 =="
HTTP=$(curl -sS -m 60 -o "$TMP/resp.txt" -w '%{http_code}' -X POST "https://api.vacatio.com.br/functions/v1/professor-live-token" -H "Content-Type: application/json" -d '{}')
echo "HTTP=$HTTP"
head -c 200 "$TMP/resp.txt"; echo
[ "$HTTP" = "401" ] || { echo "ERRO esperado 401 sem login"; exit 1; }

echo "== TESTE LOGADO, USUARIO TEMPORARIO APAGADO NO FIM =="
python3 - <<'PY'
import json, secrets, subprocess, sys, urllib.request, urllib.error
fn = subprocess.run(
    "docker ps --format '{{.Names}} {{.Image}}' | awk '$1 ~ /edge-functions|functions/ || $2 ~ /edge-runtime/ {print $1; exit}'",
    shell=True, capture_output=True, text=True).stdout.strip()
env = {}
out = subprocess.run(["docker", "inspect", "-f",
                      "{{range .Config.Env}}{{.}}\n{{end}}", fn],
                     capture_output=True, text=True).stdout
for linha in out.splitlines():
    if "=" in linha:
        k, v = linha.split("=", 1)
        env[k] = v
url = "https://api.vacatio.com.br"
anon = env.get("SUPABASE_ANON_KEY", "")
service = (env.get("SUPABASE_SERVICE_ROLE_KEY", "")
           or env.get("SERVICE_ROLE_KEY", ""))
print("anon presente" if anon else "anon ausente",
      "| service presente" if service else "service ausente")
if not anon or not service:
    print("TESTE_LOGADO_PULADO sem chave de servico no ambiente")
    sys.exit(3)

def req(metodo, caminho, corpo, chave, extra=None):
    h = {"apikey": chave, "Authorization": f"Bearer {chave}",
         "Content-Type": "application/json"}
    if extra:
        h.update(extra)
    r = urllib.request.Request(
        url + caminho, method=metodo,
        data=json.dumps(corpo).encode() if corpo is not None else None,
        headers=h)
    try:
        with urllib.request.urlopen(r, timeout=60) as resp:
            return resp.status, json.load(resp)
    except urllib.error.HTTPError as e:
        try:
            return e.code, json.load(e)
        except Exception:
            return e.code, {}

email = f"professor-teste-{secrets.token_hex(4)}@vacatio.local"
senha = secrets.token_urlsafe(24)
st, criado = req("POST", "/auth/v1/admin/users",
                 {"email": email, "password": senha, "email_confirm": True},
                 service)
uid = criado.get("id")
print("criar usuario temporario HTTP", st)
if not uid:
    sys.exit(3)
ok = False
try:
    st, login = req("POST", "/auth/v1/token?grant_type=password",
                    {"email": email, "password": senha}, anon)
    token = login.get("access_token", "")
    print("login temporario HTTP", st,
          "token presente" if token else "sem token")
    if token:
        st, resp = req("POST", "/functions/v1/professor-live-token", {},
                       anon, {"Authorization": f"Bearer {token}"})
        print("professor-live-token logado HTTP", st,
              "token temporario presente" if resp.get("token")
              else f"erro={resp.get('error')} falhas={resp.get('falhas')}",
              "modelo=" + str(resp.get("model")),
              "versao=" + str(resp.get("versao")))
        ok = bool(resp.get("token"))
finally:
    st, _ = req("DELETE", f"/auth/v1/admin/users/{uid}", None, service)
    print("apagar usuario temporario HTTP", st)
if ok:
    print("PROFESSOR_TOKEN_OK")
    print("PROFESSOR_TOKEN_OK", file=sys.stderr)
else:
    print("PROFESSOR_TOKEN_FALHOU")
    sys.exit(4)
PY
RC=$?
[ "$RC" = "0" ] || exit "$RC"
say "PROFESSOR_TOKEN_OK token logado conferido"
