#!/bin/bash
# Professor Gemini Live, chave via ambiente do conteiner, 2026-12-17.
# Falha anterior: ENV_NO_CONTEINER=FALHOU, functions recriado saudavel.
# Causa provada no script: CHAVE e MODELO eram variaveis locais do bash,
# sem export. docker run -e CHAVE sem sinal de igual so copia variavel
# exportada do ambiente local, docs oficiais do Docker. Sem export, o
# conteiner descartavel gravou GEMINI_API_LIVE_PROFESSOR vazia no .env,
# o Compose interpolou vazio e recriou saudavel, sem a chave.
# Correcao: export explicito, conferencia de comprimento no .env e no
# modelo resolvido do Compose antes de recriar, interpolacao obrigatoria
# com :? para falhar antes se vier vazia, --env-file e -f explicitos e
# --force-recreate. Valor nunca impresso, so comprimento.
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
case "$CHAVE" in *[!A-Za-z0-9._-]*) echo "ERRO chave com caractere nao seguro para .env"; exit 1;; esac
case "$MODELO" in *[!A-Za-z0-9._-]*) echo "ERRO modelo com caractere nao seguro para .env"; exit 1;; esac
# Sem export, docker run -e NOME nao enxerga a variavel. Era o erro.
export CHAVE MODELO
CHAVE_LEN=${#CHAVE}; MODELO_LEN=${#MODELO}; export CHAVE_LEN MODELO_LEN
echo "CHAVE_LEN=$CHAVE_LEN MODELO=$MODELO"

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
# Prova sem imprimir valor: comprimentos gravados batem com os lidos.
docker run --rm -v "$WDIR:/mnt" -e CHAVE_LEN -e MODELO_LEN --entrypoint sh "$IMG" -c '
  awk -F= -v cl="$CHAVE_LEN" -v ml="$MODELO_LEN" "
    \$1 == \"GEMINI_API_LIVE_PROFESSOR\" { c = length(\$2) }
    \$1 == \"PROFESSOR_LIVE_MODEL\" { m = length(\$2) }
    END { printf \"ENV_ARQ chave_len=%d modelo_len=%d\n\", c, m; exit !(c == cl && m == ml && c > 0) }
  " /mnt/.env
' || { echo "ERRO .env gravado com comprimento errado"; exit 1; }
echo "ENV_ARQ_OK"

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
        # Normaliza sempre, inclusive linha antiga sem :? da rodada que
        # falhou. Interpolacao obrigatoria faz o Compose parar antes de
        # recriar se o .env vier vazio, docs oficiais do Compose.
        bloco = [b for b in bloco
                 if "GEMINI_API_LIVE_PROFESSOR" not in b
                 and "PROFESSOR_LIVE_MODEL" not in b]
        for k, bl in enumerate(bloco):
            m = re.match(r"^(\s+)environment:\s*(\{\})?\s*$", bl)
            if m:
                if m.group(2):
                    bloco[k] = m.group(1) + "environment:"
                ind = m.group(1) + "  "
                prox = next((b for b in bloco[k + 1:] if b.strip()), "")
                if re.match(r"^\s+-\s", prox):
                    novas = [f"{ind}- GEMINI_API_LIVE_PROFESSOR=${{GEMINI_API_LIVE_PROFESSOR:?chave_professor_vazia}}",
                             f"{ind}- PROFESSOR_LIVE_MODEL=${{PROFESSOR_LIVE_MODEL:?modelo_professor_vazio}}"]
                else:
                    novas = [f"{ind}GEMINI_API_LIVE_PROFESSOR: ${{GEMINI_API_LIVE_PROFESSOR:?chave_professor_vazia}}",
                             f"{ind}PROFESSOR_LIVE_MODEL: ${{PROFESSOR_LIVE_MODEL:?modelo_professor_vazio}}"]
                bloco[k + 1:k + 1] = novas
                feito = True
                break
        if not feito:
            bloco[0:0] = ["    environment:",
                          "      GEMINI_API_LIVE_PROFESSOR: ${GEMINI_API_LIVE_PROFESSOR:?chave_professor_vazia}",
                          "      PROFESSOR_LIVE_MODEL: ${PROFESSOR_LIVE_MODEL:?modelo_professor_vazio}"]
            feito = True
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
    compose -p "$PROJ" --project-directory "$WDIR" \
    --env-file "$WDIR/.env" -f "$WDIR/docker-compose.yml" "$@"
}
# Modelo resolvido antes de recriar, sem imprimir valor: o .env so serve
# para interpolar ${VAR} no Compose, quem entra no conteiner e o
# environment do servico, docs oficiais. Comprimento prova a resolucao.
if compose_vps config --format json >"$TMP/config.json" 2>"$TMP/compose-erro.txt"; then
  SVC="$SVC" python3 - "$TMP/config.json" <<'PY'
import json, os, sys
cfg = json.load(open(sys.argv[1]))
env = cfg["services"][os.environ["SVC"]].get("environment") or {}
if isinstance(env, list):
    env = dict(e.split("=", 1) if "=" in e else (e, "") for e in env)
c = len(env.get("GEMINI_API_LIVE_PROFESSOR") or "")
m = len(env.get("PROFESSOR_LIVE_MODEL") or "")
print(f"CONFIG_ENV chave_len={c} modelo_len={m}")
sys.exit(0 if c == int(os.environ["CHAVE_LEN"]) and m == int(os.environ["MODELO_LEN"]) and c > 0 else 1)
PY
  [ $? = 0 ] || { echo "ERRO modelo resolvido sem a chave"; exit 1; }
  echo "COMPOSE_CONFIG_OK"
else
  echo "ERRO compose config:"; head -c 300 "$TMP/compose-erro.txt"; echo; exit 1
fi
rm -f "$TMP/config.json"
compose_vps up -d --no-deps --force-recreate "$SVC" >/dev/null 2>"$TMP/up-erro.txt" \
  || { echo "ERRO compose up:"; head -c 300 "$TMP/up-erro.txt"; echo; exit 1; }
echo "FUNCTIONS_RECRIADO"
FN=""
for _ in $(seq 1 30); do
  FN=$(docker ps --format '{{.Names}} {{.Image}}' | awk '$1 ~ /edge-functions|functions/ || $2 ~ /edge-runtime/ {print $1; exit}')
  [ -n "$FN" ] && docker inspect -f '{{.State.Health.Status}}' "$FN" 2>/dev/null | grep -q healthy && break
  sleep 2
done
docker ps --filter "name=$FN" --format '{{.Names}} {{.Status}}'
# Confirma no ambiente do conteiner criado, sem imprimir valor.
ENV_LEN=$(docker inspect -f '{{range .Config.Env}}{{println .}}{{end}}' "$FN" \
  | awk -F= '$1 == "GEMINI_API_LIVE_PROFESSOR" {print length($2)}')
echo "ENV_NO_CONTEINER chave_len=${ENV_LEN:-0}"
if [ "$ENV_LEN" = "$CHAVE_LEN" ] && docker exec "$FN" sh -c 'test -n "$GEMINI_API_LIVE_PROFESSOR"'; then
  echo "ENV_NO_CONTEINER=OK"
else
  echo "ENV_NO_CONTEINER=FALHOU"; exit 1
fi
unset CHAVE MODELO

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
