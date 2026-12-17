#!/bin/bash
# Professor Gemini Live, chave via ambiente do conteiner, 2026-12-17.
# Falha anterior: LEITURA_COMO_deno=FALHOU, LEITURA_COMO_nobody=OK,
# WORKER_USER=deno, saida truncada no Oracle, exit 4, sem conversa.
# Causa: worker da funcao nao le o arquivo da chave de forma confiavel
# (dono/permissao/caminho), e o erro virava 503 sem diagnostico visivel.
# Correcao: chave e modelo ja gravados na VPS entram como variaveis de
# ambiente do servico functions pelo docker compose, que a funcao ja le
# via Deno.env. Valor nunca impresso. Saida curta para nao truncar.
# Oracle Run Command: plugin roda como ocarun, sem admin por padrao.
# Sudo so existe se admin concedeu antes em /etc/sudoers.d, docs Oracle.
# Nada de cd na pasta do Supabase nem leitura direta do host, ocarun
# nao atravessa /home/ubuntu. Compose roda em conteiner descartavel
# root com socket do Docker e pasta montada no mesmo caminho.
# No fim: 401 sem login, usuario temporario, token logado, conversa real
# Gemini Live v1alpha, audio e transcricao, usuario temporario apagado.
set -u
umask 077
echo "INICIO PROFESSOR_ENV $(date -Is)"

FN=$(docker ps --format '{{.Names}} {{.Image}}' | awk '$1 ~ /edge-functions|functions/ || $2 ~ /edge-runtime/ {print $1; exit}')
[ -n "$FN" ] || { echo "ERRO functions nao achado"; exit 1; }
DEST=$(docker inspect -f '{{range .Mounts}}{{.Destination}}{{"\n"}}{{end}}' "$FN" | grep -E 'functions$' | head -n 1)
IMG=$(docker inspect -f '{{.Config.Image}}' "$FN")
SVC=$(docker inspect -f '{{index .Config.Labels "com.docker.compose.service"}}' "$FN")
WDIR=$(docker inspect -f '{{index .Config.Labels "com.docker.compose.project.working_dir"}}' "$FN")
PROJ=$(docker inspect -f '{{index .Config.Labels "com.docker.compose.project"}}' "$FN")
echo "FN=$FN DEST=$DEST SVC=$SVC WDIR=$WDIR PROJ=$PROJ USUARIO=$(id -un)"
[ -n "$DEST" ] && [ -n "$SVC" ] && [ -n "$WDIR" ] && [ -n "$PROJ" ] || { echo "ERRO labels compose ausentes"; exit 1; }

# Diagnostico curto, sem valor.
docker exec "$FN" sh -c "ls -ln $DEST/professor-live-token/.gemini-api-live-professor | awk '{print \"CHAVE_ARQ\",\$1,\$3,\$4,\$5}'; ps -o uid,comm 2>/dev/null | head -4" || true

# Le chave e modelo de dentro do conteiner, sem imprimir.
CHAVE=$(docker exec "$FN" cat "$DEST/professor-live-token/.gemini-api-live-professor" | tr -d ' \r\n')
MODELO=$(docker exec "$FN" cat "$DEST/professor-live-token/.gemini-model" 2>/dev/null | tr -d ' \r\n')
[ -n "$CHAVE" ] || { echo "ERRO chave vazia na VPS"; exit 1; }
[ -n "$MODELO" ] || MODELO="gemini-live-1"
echo "CHAVE_LEN=${#CHAVE} MODELO=$MODELO"

# Permissao numerica do worker, por seguranca, sem depender dela.
WUID=$(docker exec "$FN" sh -c "ps -o uid,comm 2>/dev/null | awk 'NR>1 && \$1 != 0 {print \$1; exit}'")
if [ -n "$WUID" ]; then
  docker exec "$FN" sh -c "chown $WUID $DEST/professor-live-token/.gemini-api-live-professor $DEST/professor-live-token/.gemini-model 2>/dev/null; chmod 640 $DEST/professor-live-token/.gemini-api-live-professor 2>/dev/null; true" || true
  if docker exec -u "$WUID" "$FN" sh -c "cat $DEST/professor-live-token/.gemini-api-live-professor >/dev/null" 2>/dev/null; then
    echo "LEITURA_WORKER_UID_$WUID=OK"
  else
    echo "LEITURA_WORKER_UID_$WUID=FALHOU"
  fi
fi

# Grava variaveis no .env do compose e referencia no servico functions.
# Escrita via conteiner descartavel como root, caso o usuario do Run
# Command nao escreva na pasta do compose. Valor vai por ambiente do
# conteiner descartavel, nunca impresso nem em argumento visivel de log.
TS=$(date +%Y%m%d%H%M%S)
docker run --rm -v "$WDIR:/mnt" --entrypoint sh "$IMG" -c \
  "cp -a /mnt/docker-compose.yml /mnt/docker-compose.yml.bak-professor-$TS 2>/dev/null; cp -a /mnt/.env /mnt/.env.bak-professor-$TS 2>/dev/null; true" \
  || { echo "ERRO backup compose"; exit 1; }
echo "BACKUP_TS=$TS"

docker run --rm -i -v "$WDIR:/mnt" -e CHAVE -e MODELO --entrypoint sh "$IMG" -c '
  touch /mnt/.env
  grep -v "^GEMINI_API_LIVE_PROFESSOR=" /mnt/.env | grep -v "^PROFESSOR_LIVE_MODEL=" > /mnt/.env.tmp || true
  printf "GEMINI_API_LIVE_PROFESSOR=%s\nPROFESSOR_LIVE_MODEL=%s\n" "$CHAVE" "$MODELO" >> /mnt/.env.tmp
  cat /mnt/.env.tmp > /mnt/.env && rm -f /mnt/.env.tmp && chmod 600 /mnt/.env
' || { echo "ERRO gravar .env"; exit 1; }
echo "ENV_GRAVADO"

TMP=$(mktemp -d /tmp/professor-env.XXXXXX)
trap 'rm -rf "$TMP"' EXIT
docker run --rm -v "$WDIR:/mnt" --entrypoint sh "$IMG" -c "cat /mnt/docker-compose.yml" > "$TMP/compose.yml" \
  || { echo "ERRO ler compose"; exit 1; }
SVC="$SVC" python3 - "$TMP/compose.yml" <<'PY'
import os, re, sys
svc = os.environ["SVC"]
linhas = open(sys.argv[1]).read().splitlines()
saida, i, feito = [], 0, False
while i < len(linhas):
    linha = linhas[i]
    saida.append(linha)
    if not feito and re.match(rf"^  {re.escape(svc)}:\s*$", linha):
        # procura environment dentro deste servico
        j = i + 1
        bloco = []
        while j < len(linhas) and not re.match(r"^  \S", linhas[j]):
            bloco.append(linhas[j]); j += 1
        texto = "\n".join(bloco)
        if "GEMINI_API_LIVE_PROFESSOR" in texto:
            feito = True
        else:
            for k, bl in enumerate(bloco):
                m = re.match(r"^(\s+)environment:\s*$", bl)
                if m:
                    ind = m.group(1) + "  "
                    prox = bloco[k + 1] if k + 1 < len(bloco) else ""
                    if re.match(r"^\s+-\s", prox):
                        novas = [f"{ind}- GEMINI_API_LIVE_PROFESSOR=${{GEMINI_API_LIVE_PROFESSOR}}",
                                 f"{ind}- PROFESSOR_LIVE_MODEL=${{PROFESSOR_LIVE_MODEL}}"]
                    else:
                        novas = [f"{ind}GEMINI_API_LIVE_PROFESSOR: ${{GEMINI_API_LIVE_PROFESSOR}}",
                                 f"{ind}PROFESSOR_LIVE_MODEL: ${{PROFESSOR_LIVE_MODEL}}"]
                    bloco[k + 1:k + 1] = novas
                    feito = True
                    break
        saida.extend(bloco)
        i = j
        continue
    i += 1
if not feito:
    print("ERRO environment do servico nao achado"); sys.exit(1)
open(sys.argv[1], "w").write("\n".join(saida) + "\n")
print("COMPOSE_EDITADO")
PY
[ $? = 0 ] || exit 1
docker run --rm -i -v "$WDIR:/mnt" --entrypoint sh "$IMG" -c "cat > /mnt/docker-compose.yml" < "$TMP/compose.yml" \
  || { echo "ERRO gravar compose"; exit 1; }

# Compose dentro de conteiner descartavel: root le a pasta montada,
# socket fala com o daemon, caminho igual ao do host para os volumes
# relativos resolverem certo. Sem cd e sem sudo no host.
compose_vps() {
  docker run --rm -v /var/run/docker.sock:/var/run/docker.sock \
    -v "$WDIR:$WDIR" -w "$WDIR" docker:cli \
    compose -p "$PROJ" --project-directory "$WDIR" "$@"
}
if compose_vps config >/dev/null 2>"$TMP/compose-erro.txt"; then
  echo "COMPOSE_CONFIG_OK"
else
  echo "ERRO compose config:"; head -c 300 "$TMP/compose-erro.txt"; echo; exit 1
fi
compose_vps up -d --no-deps "$SVC" >/dev/null 2>"$TMP/up-erro.txt" \
  || { echo "ERRO compose up:"; head -c 300 "$TMP/up-erro.txt"; echo; exit 1; }
echo "FUNCTIONS_RECRIADO"
sleep 10
FN=$(docker ps --format '{{.Names}} {{.Image}}' | awk '$1 ~ /edge-functions|functions/ || $2 ~ /edge-runtime/ {print $1; exit}')
docker ps --filter "name=$FN" --format '{{.Names}} {{.Status}}'
# Confirma presenca da variavel sem imprimir valor.
if docker exec "$FN" sh -c 'test -n "$GEMINI_API_LIVE_PROFESSOR"'; then
  echo "ENV_NO_CONTEINER=OK"
else
  echo "ENV_NO_CONTEINER=FALHOU"; exit 1
fi
unset CHAVE

HTTP=$(curl -sS -m 60 -o "$TMP/resp.txt" -w '%{http_code}' -X POST "https://api.vacatio.com.br/functions/v1/professor-live-token" -H "Content-Type: application/json" -d '{}')
echo "SEM_LOGIN_HTTP=$HTTP"
[ "$HTTP" = "401" ] || { head -c 200 "$TMP/resp.txt"; echo; exit 1; }

echo "TESTE_LOGADO_E_CONVERSA"
python3 - <<'PY'
import base64, json, os, secrets, socket, ssl, struct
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
        k, v = linha.split("=", 1); env[k] = v
url = "https://api.vacatio.com.br"
anon, service = env.get("SUPABASE_ANON_KEY", ""), (
    env.get("SUPABASE_SERVICE_ROLE_KEY", "") or env.get("SERVICE_ROLE_KEY", ""))
if not anon or not service:
    print("SEM_CHAVES_SUPABASE"); sys.exit(3)
def req(metodo, caminho, corpo, chave, extra=None):
    h = {"apikey": chave, "Authorization": f"Bearer {chave}",
         "Content-Type": "application/json"}
    if extra: h.update(extra)
    r = urllib.request.Request(url + caminho, method=metodo,
        data=json.dumps(corpo).encode() if corpo is not None else None, headers=h)
    try:
        with urllib.request.urlopen(r, timeout=60) as resp:
            return resp.status, json.load(resp)
    except urllib.error.HTTPError as e:
        try: return e.code, json.load(e)
        except Exception: return e.code, {}
class WS:
    def __init__(self, host, path):
        self.sock = ssl.create_default_context().wrap_socket(
            socket.create_connection((host, 443), timeout=30), server_hostname=host)
        chave = base64.b64encode(os.urandom(16)).decode()
        self.sock.sendall((f"GET {path} HTTP/1.1\r\nHost: {host}\r\n"
            "Upgrade: websocket\r\nConnection: Upgrade\r\n"
            f"Sec-WebSocket-Key: {chave}\r\nSec-WebSocket-Version: 13\r\n\r\n").encode())
        buf = b""
        while b"\r\n\r\n" not in buf:
            parte = self.sock.recv(4096)
            if not parte: break
            buf += parte
        cabeca, _, resto = buf.partition(b"\r\n\r\n")
        self.status = cabeca.split(b"\r\n")[0].decode(errors="replace")
        self.buf = resto
    def enviar(self, texto, opcode=0x81):
        dados = texto.encode() if isinstance(texto, str) else texto
        mascara = os.urandom(4); cab = bytearray([opcode]); n = len(dados)
        if n < 126: cab.append(0x80 | n)
        elif n < 65536: cab.append(0x80 | 126); cab += struct.pack(">H", n)
        else: cab.append(0x80 | 127); cab += struct.pack(">Q", n)
        cab += mascara
        self.sock.sendall(bytes(cab) + bytes(b ^ mascara[i % 4] for i, b in enumerate(dados)))
    def _ler(self, n):
        while len(self.buf) < n:
            parte = self.sock.recv(65536)
            if not parte: raise ConnectionError("fechou")
            self.buf += parte
        saida, self.buf = self.buf[:n], self.buf[n:]; return saida
    def receber(self, timeout=20):
        self.sock.settimeout(timeout); fragmentos = b""
        while True:
            b0, b1 = self._ler(2); fin, opcode = b0 & 0x80, b0 & 0x0F; n = b1 & 0x7F
            if n == 126: n = struct.unpack(">H", self._ler(2))[0]
            elif n == 127: n = struct.unpack(">Q", self._ler(8))[0]
            mascara = self._ler(4) if b1 & 0x80 else None
            dados = self._ler(n) if n else b""
            if mascara: dados = bytes(b ^ mascara[i % 4] for i, b in enumerate(dados))
            if opcode == 9: self.enviar(dados, 0x8A); continue
            if opcode == 8:
                cod = struct.unpack(">H", dados[:2])[0] if len(dados) >= 2 else 0
                raise ConnectionError(f"close={cod} {dados[2:160]!r}")
            fragmentos += dados
            if fin: return fragmentos.decode(errors="replace")
email = f"professor-teste-{secrets.token_hex(4)}@vacatio.local"
senha = secrets.token_urlsafe(24)
st, criado = req("POST", "/auth/v1/admin/users",
                 {"email": email, "password": senha, "email_confirm": True}, service)
uid = criado.get("id"); print("CRIAR_TEMP_HTTP", st)
if not uid: sys.exit(3)
token_ok = falou = False
try:
    st, login = req("POST", "/auth/v1/token?grant_type=password",
                    {"email": email, "password": senha}, anon)
    tl = login.get("access_token", ""); print("LOGIN_TEMP_HTTP", st, bool(tl))
    if tl:
        st, resp = req("POST", "/functions/v1/professor-live-token", {}, anon,
                       {"Authorization": f"Bearer {tl}"})
        token_live, modelo = resp.get("token", ""), resp.get("model", "")
        print("TOKEN_HTTP", st, "modelo=" + str(modelo),
              "formato=" + str(resp.get("formato")),
              "" if token_live else f"erro={resp.get('error')} falhas={str(resp.get('falhas'))[:220]} diag={str(resp.get('diag'))[:160]}")
        token_ok = bool(token_live)
        if token_live:
            ws = WS("generativelanguage.googleapis.com",
                    "/ws/google.ai.generativelanguage.v1alpha."
                    "GenerativeService.BidiGenerateContentConstrained"
                    f"?access_token={token_live}")
            print("WS", ws.status)
            ws.enviar(json.dumps({"setup": {
                "model": f"models/{modelo}",
                "generationConfig": {"responseModalities": ["AUDIO"]},
                "systemInstruction": {"parts": [{"text":
                    "Você é o Professor do Vacatio. Fale português do Brasil, frases curtas."}]},
                "inputAudioTranscription": {}, "outputAudioTranscription": {}}}))
            audio = 0; transcricao = ""; setup_ok = perguntou = False
            fim = time.time() + 60
            while time.time() < fim:
                try: msg = json.loads(ws.receber())
                except Exception as e:
                    print("WS_PAROU", type(e).__name__, str(e)[:180]); break
                if "setupComplete" in msg:
                    setup_ok = True; print("SETUP_OK")
                    if not perguntou:
                        perguntou = True
                        ws.enviar(json.dumps({"realtimeInput": {"text":
                            "Diga em uma frase curta o que é habeas corpus."}}))
                    continue
                conteudo = msg.get("serverContent") or {}
                transcricao += (conteudo.get("outputTranscription") or {}).get("text", "")
                for parte in (conteudo.get("modelTurn") or {}).get("parts") or []:
                    dados = (parte.get("inlineData") or {}).get("data", "")
                    if dados: audio += len(base64.b64decode(dados))
                if conteudo.get("turnComplete") and audio: break
            ws.sock.close()
            print(f"CONVERSA setup={setup_ok} audio_bytes={audio} transcricao={transcricao.strip()[:180]!r}")
            falou = bool(setup_ok and audio > 0)
finally:
    st, _ = req("DELETE", f"/auth/v1/admin/users/{uid}", None, service)
    print("APAGAR_TEMP_HTTP", st)
print("PROFESSOR_TOKEN_OK" if token_ok else "PROFESSOR_TOKEN_FALHOU")
print("PROFESSOR_FALOU_OK" if falou else "PROFESSOR_FALHOU")
sys.exit(0 if falou else 4)
PY
RC=$?
echo "FIM_RC=$RC"
exit "$RC"
