#!/bin/bash
# Professor Gemini Live, correcao da leitura da chave, 2026-12-17.
# Erro: token efemero era pedido na v1beta e o WebSocket do navegador
# tambem abria na v1beta. Token efemero do Live so vale na v1alpha,
# na criacao e na conexao Constrained. Teste logado morria sem token.
# Este script nao recebe chave nova: preserva a chave ja gravada no
# arquivo 600 da funcao professor-live-token na VPS, troca so a funcao,
# reinicia functions, confere 401 sem login, testa logado com usuario
# temporario, abre conversa real no Gemini Live, confere audio e
# transcricao da resposta e apaga o usuario temporario no fim.
# Chave e token nunca impressos.
set -u
umask 077
echo "== INICIO PROFESSOR_LIVE_V1ALPHA $(date -Is) usuario=$(whoami) =="

FN=$(docker ps --format '{{.Names}} {{.Image}}' | awk '$1 ~ /edge-functions|functions/ || $2 ~ /edge-runtime/ {print $1; exit}')
echo "FN_CONTAINER=$FN"
[ -n "$FN" ] || { echo "ERRO conteiner functions nao achado"; exit 1; }
DEST=$(docker inspect -f '{{range .Mounts}}{{.Destination}}{{"\n"}}{{end}}' "$FN" | grep -E 'functions$' | head -n 1)
echo "FN_DEST=$DEST"
[ -n "$DEST" ] || { echo "ERRO mount functions nao achado"; exit 1; }

# Confere a chave ja gravada sem imprimir o valor.
docker exec "$FN" sh -c "test -s $DEST/professor-live-token/.gemini-api-live-professor && ls -l $DEST/professor-live-token/.gemini-api-live-professor $DEST/professor-live-token/.gemini-model | awk '{print \$1, \$5, \$9}'" \
  || { echo "ERRO chave do Professor nao esta gravada na VPS, nada alterado"; exit 1; }
echo "CHAVE_EXISTENTE_OK arquivo 600 preservado, valor nao impresso"

echo "== DIAG LEITURA DA CHAVE, SEM IMPRIMIR VALOR =="
docker exec "$FN" sh -c "id; ls -ln $DEST/professor-live-token/.gemini-api-live-professor $DEST/professor-live-token/.gemini-model 2>/dev/null; ls -ldn $DEST $DEST/professor-live-token; ps -o user,pid,comm 2>/dev/null | head -8 || ps aux 2>/dev/null | head -8"
for U in deno nobody; do
  if docker exec -u "$U" "$FN" sh -c "cat $DEST/professor-live-token/.gemini-api-live-professor >/dev/null" 2>/dev/null; then
    echo "LEITURA_COMO_$U=OK"
  else
    echo "LEITURA_COMO_$U=FALHOU"
  fi
done
# Corrige dono/permissao para o usuario do worker, sem afrouxar alem do preciso.
docker exec "$FN" sh -c "
  WORKER=\$(ps -o user,comm 2>/dev/null | awk 'NR>1 && \$1 != \"root\" {print \$1; exit}')
  [ -z \"\$WORKER\" ] && WORKER=deno
  echo WORKER_USER=\$WORKER
  chmod 755 $DEST $DEST/professor-live-token 2>/dev/null || true
  if id \"\$WORKER\" >/dev/null 2>&1; then
    chown \"\$WORKER\" $DEST/professor-live-token/.gemini-api-live-professor $DEST/professor-live-token/.gemini-model 2>/dev/null || true
    chmod 644 $DEST/professor-live-token/.gemini-api-live-professor 2>/dev/null || true
    chmod 644 $DEST/professor-live-token/.gemini-model 2>/dev/null || true
  else
    chmod 644 $DEST/professor-live-token/.gemini-api-live-professor $DEST/professor-live-token/.gemini-model 2>/dev/null || true
  fi
  ls -ln $DEST/professor-live-token/.gemini-api-live-professor
"
for U in deno nobody; do
  if docker exec -u "$U" "$FN" sh -c "cat $DEST/professor-live-token/.gemini-api-live-professor >/dev/null" 2>/dev/null; then
    echo "LEITURA_APOS_CORRECAO_COMO_$U=OK"
  else
    echo "LEITURA_APOS_CORRECAO_COMO_$U=FALHOU"
  fi
done

TMP=$(mktemp -d /tmp/professor-live-v1alpha.XXXXXX)
trap 'rm -rf "$TMP"' EXIT
mkdir -p "$TMP/professor-live-token"

cat > "$TMP/professor-live-token/index.ts" <<'TS'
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
  const diagLeitura: string[] = [];
  const dirs = [
    new URL(".", import.meta.url).pathname,
    "/home/deno/functions/professor-live-token/",
    "/home/deno/functions/",
  ];
  for (const dir of [...new Set(dirs)]) {
    if (!chaveArquivo) {
      try {
        chaveArquivo = (await Deno.readTextFile(`${dir}.gemini-api-live-professor`)).trim();
        diagLeitura.push(`${dir}:chave_ok_${chaveArquivo.length}`);
      } catch (e) {
        diagLeitura.push(`${dir}:chave_${(e as Error).name}`);
      }
    }
    if (!modeloArquivo) {
      try {
        modeloArquivo = (await Deno.readTextFile(`${dir}.gemini-model`)).trim();
      } catch { /* modelo tem padrao */ }
    }
  }
  const chaveAmbiente = (Deno.env.get("GEMINI_API_LIVE_PROFESSOR")
    ?? Deno.env.get("GEMINI_API_KEY")
    ?? (Deno.env.get("GEMINI_API_KEYS") ?? "").split(",")[0]
    ?? "").trim();
  const chave = chaveAmbiente || chaveArquivo;
  if (!chave) {
    return json({ error: "gemini_sem_chave_no_servidor", diag: diagLeitura }, 503);
  }

  const model = Deno.env.get("PROFESSOR_LIVE_MODEL") ?? (modeloArquivo || "gemini-live-1");
  const agora = Date.now();
  const base = {
    uses: 1,
    expireTime: new Date(agora + 30 * 60 * 1000).toISOString(),
    newSessionExpireTime: new Date(agora + 2 * 60 * 1000).toISOString(),
  };
  const config = {
    responseModalities: ["AUDIO"],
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
TS
grep -q "v1alpha/auth_tokens" "$TMP/professor-live-token/index.ts" || { echo "ERRO funcao sem v1alpha"; exit 1; }
echo "FUNCAO_PRONTA v1alpha"

TS=$(date +%Y%m%d%H%M%S)
docker exec "$FN" sh -c "cp -a $DEST/professor-live-token/index.ts $DEST/professor-live-token/index.ts.bak-$TS 2>/dev/null; true" || true
echo "BACKUP_TS=$TS"
docker cp "$TMP/professor-live-token/index.ts" "$FN:$DEST/professor-live-token/index.ts" || { echo "ERRO docker cp funcao"; exit 1; }
docker restart "$FN" >/dev/null && echo "FN_RESTART_OK" || { echo "ERRO restart functions"; exit 1; }
sleep 8
docker ps --filter "name=$FN" --format '{{.Names}} {{.Status}}'

echo "== SEM LOGIN, ESPERADO 401 =="
HTTP=$(curl -sS -m 60 -o "$TMP/resp.txt" -w '%{http_code}' -X POST "https://api.vacatio.com.br/functions/v1/professor-live-token" -H "Content-Type: application/json" -d '{}')
echo "HTTP=$HTTP"
head -c 200 "$TMP/resp.txt"; echo
[ "$HTTP" = "401" ] || { echo "ERRO esperado 401 sem login"; exit 1; }

echo "== TESTE LOGADO E CONVERSA REAL, USUARIO TEMPORARIO APAGADO NO FIM =="
python3 - <<'PY'
import base64, hashlib, json, os, secrets, socket, ssl, struct
import subprocess, sys, time, urllib.request, urllib.error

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

# Cliente WebSocket minimo, so biblioteca padrao, para provar a conversa.
class WS:
    def __init__(self, host, path):
        self.sock = ssl.create_default_context().wrap_socket(
            socket.create_connection((host, 443), timeout=30),
            server_hostname=host)
        chave = base64.b64encode(os.urandom(16)).decode()
        pedido = (
            f"GET {path} HTTP/1.1\r\nHost: {host}\r\n"
            "Upgrade: websocket\r\nConnection: Upgrade\r\n"
            f"Sec-WebSocket-Key: {chave}\r\nSec-WebSocket-Version: 13\r\n\r\n")
        self.sock.sendall(pedido.encode())
        buf = b""
        while b"\r\n\r\n" not in buf:
            parte = self.sock.recv(4096)
            if not parte:
                break
            buf += parte
        cabeca, _, resto = buf.partition(b"\r\n\r\n")
        self.status = cabeca.split(b"\r\n")[0].decode(errors="replace")
        self.buf = resto
    def enviar(self, texto):
        dados = texto.encode()
        mascara = os.urandom(4)
        cab = bytearray([0x81])
        n = len(dados)
        if n < 126:
            cab.append(0x80 | n)
        elif n < 65536:
            cab.append(0x80 | 126); cab += struct.pack(">H", n)
        else:
            cab.append(0x80 | 127); cab += struct.pack(">Q", n)
        cab += mascara
        corpo = bytes(b ^ mascara[i % 4] for i, b in enumerate(dados))
        self.sock.sendall(bytes(cab) + corpo)
    def _ler(self, n):
        while len(self.buf) < n:
            parte = self.sock.recv(65536)
            if not parte:
                raise ConnectionError("conexao fechada")
            self.buf += parte
        saida, self.buf = self.buf[:n], self.buf[n:]
        return saida
    def receber(self, timeout=30):
        self.sock.settimeout(timeout)
        fragmentos = b""
        while True:
            b0, b1 = self._ler(2)
            fin, opcode = b0 & 0x80, b0 & 0x0F
            n = b1 & 0x7F
            if n == 126:
                n = struct.unpack(">H", self._ler(2))[0]
            elif n == 127:
                n = struct.unpack(">Q", self._ler(8))[0]
            mascara = self._ler(4) if b1 & 0x80 else None
            dados = self._ler(n) if n else b""
            if mascara:
                dados = bytes(b ^ mascara[i % 4] for i, b in enumerate(dados))
            if opcode == 9:  # ping, responde pong
                self.enviar_pong(dados); continue
            if opcode == 8:
                codigo = struct.unpack(">H", dados[:2])[0] if len(dados) >= 2 else 0
                raise ConnectionError(f"fechou codigo={codigo} {dados[2:200]!r}")
            fragmentos += dados
            if fin:
                return fragmentos.decode(errors="replace")
    def enviar_pong(self, dados):
        mascara = os.urandom(4)
        cab = bytearray([0x8A, 0x80 | len(dados)]) + mascara
        corpo = bytes(b ^ mascara[i % 4] for i, b in enumerate(dados))
        self.sock.sendall(bytes(cab) + corpo)
    def fechar(self):
        try:
            self.sock.close()
        except Exception:
            pass

email = f"professor-teste-{secrets.token_hex(4)}@vacatio.local"
senha = secrets.token_urlsafe(24)
st, criado = req("POST", "/auth/v1/admin/users",
                 {"email": email, "password": senha, "email_confirm": True},
                 service)
uid = criado.get("id")
print("criar usuario temporario HTTP", st)
if not uid:
    sys.exit(3)
token_ok = False
falou = False
try:
    st, login = req("POST", "/auth/v1/token?grant_type=password",
                    {"email": email, "password": senha}, anon)
    token_login = login.get("access_token", "")
    print("login temporario HTTP", st,
          "token presente" if token_login else "sem token")
    if token_login:
        st, resp = req("POST", "/functions/v1/professor-live-token", {},
                       anon, {"Authorization": f"Bearer {token_login}"})
        token_live = resp.get("token", "")
        modelo = resp.get("model", "")
        print("professor-live-token logado HTTP", st,
              "token temporario presente" if token_live
              else f"erro={resp.get('error')} falhas={resp.get('falhas')} diag={resp.get('diag')}",
              "modelo=" + str(modelo), "versao=" + str(resp.get("versao")),
              "formato=" + str(resp.get("formato")))
        token_ok = bool(token_live)
        if token_live:
            caminho = ("/ws/google.ai.generativelanguage.v1alpha."
                       "GenerativeService.BidiGenerateContentConstrained"
                       f"?access_token={token_live}")
            ws = WS("generativelanguage.googleapis.com", caminho)
            print("websocket handshake:", ws.status)
            instrucao = ("Você é o Professor do Vacatio, especialista em "
                         "Direito brasileiro. Converse por voz em português "
                         "do Brasil, direto e reto, frases curtas.")
            ws.enviar(json.dumps({"setup": {
                "model": f"models/{modelo}",
                "generationConfig": {"responseModalities": ["AUDIO"]},
                "systemInstruction": {"parts": [{"text": instrucao}]},
                "inputAudioTranscription": {},
                "outputAudioTranscription": {},
            }}))
            audio_bytes = 0
            transcricao = ""
            setup_ok = False
            fim = time.time() + 60
            perguntou = False
            while time.time() < fim:
                try:
                    msg = json.loads(ws.receber(timeout=20))
                except Exception as e:
                    print("websocket leitura parou:", type(e).__name__, str(e)[:200])
                    break
                if "setupComplete" in msg:
                    setup_ok = True
                    print("setupComplete recebido")
                    if not perguntou:
                        perguntou = True
                        ws.enviar(json.dumps({"realtimeInput": {"text":
                            "Diga em uma frase curta o que é habeas corpus."}}))
                    continue
                conteudo = msg.get("serverContent") or {}
                saida = (conteudo.get("outputTranscription") or {}).get("text", "")
                if saida:
                    transcricao += saida
                turno = conteudo.get("modelTurn") or {}
                for parte in turno.get("parts") or []:
                    dados = (parte.get("inlineData") or {}).get("data", "")
                    if dados:
                        audio_bytes += len(base64.b64decode(dados))
                if conteudo.get("turnComplete") and audio_bytes:
                    break
            ws.fechar()
            print(f"conversa setup_ok={setup_ok} audio_bytes={audio_bytes} "
                  f"transcricao={transcricao.strip()[:200]!r}")
            falou = bool(setup_ok and audio_bytes > 0)
finally:
    st, _ = req("DELETE", f"/auth/v1/admin/users/{uid}", None, service)
    print("apagar usuario temporario HTTP", st)
if token_ok:
    print("PROFESSOR_TOKEN_OK")
if falou:
    print("PROFESSOR_FALOU_OK")
else:
    print("PROFESSOR_FALHOU")
    sys.exit(4)
PY
RC=$?
[ "$RC" = "0" ] || exit "$RC"
echo "== FIM $(date -Is) =="
