#!/bin/bash
# Professor Live, busca funda da chave Gemini Reserva ja existente.
# Mason confirmou: e a mesma chave que o Chat Juridico usa quando a
# cota principal esgota, conexao Gemini Reserva do OmniRoute, chamada
# pela funcao do Supabase. Nada de chave nova.
# A busca anterior achou zero. Esta procura onde ela pode ter passado
# batida: dentro do conteiner do OmniRoute, volumes nomeados, arquivos
# de banco dele e tabelas de configuracao do Supabase. Valor nunca
# impresso, so origem, status e nome de modelo.
set -u
umask 077
echo "== INICIO PROFESSOR_CHAVE_V3 $(date -Is) usuario=$(whoami) =="
docker ps --format 'conteiner {{.Names}} {{.Image}}'

python3 - <<'PY'
import json, os, re, subprocess, sys, urllib.request, urllib.error

def run(cmd, **kw):
    return subprocess.run(cmd, capture_output=True, text=True, **kw)

PADRAO = re.compile(r"(?:AIza[0-9A-Za-z_\-]{35}|AQ\.[0-9A-Za-z_\-]{40,80})")
candidatas = []
def add(origem, valor):
    for v in PADRAO.findall(valor or ""):
        if all(v != c[1] for c in candidatas):
            candidatas.append((origem, v))

ids = run(["docker", "ps", "-q"]).stdout.split()
info = {}
for cid in ids:
    nome = run(["docker", "inspect", "-f", "{{.Name}}", cid]).stdout.strip().strip("/")
    imagem = run(["docker", "inspect", "-f", "{{.Config.Image}}", cid]).stdout.strip()
    info[cid] = (nome, imagem)

omni = [cid for cid, (n, i) in info.items() if "omni" in (n + i).lower()]
fn = [cid for cid, (n, i) in info.items() if "edge-functions" in n or "edge-runtime" in i]
db = [cid for cid, (n, i) in info.items() if n == "supabase-db"]
print("omniroute conteineres:", [info[c][0] for c in omni])
print("functions conteineres:", [info[c][0] for c in fn])
print("banco conteineres:", [info[c][0] for c in db])

# 1. Ambiente de todos os conteineres, qualquer nome com GEMINI ou GOOGLE.
for cid, (nome, _) in info.items():
    out = run(["docker", "inspect", "-f", "{{range .Config.Env}}{{.}}\n{{end}}", cid]).stdout
    for linha in out.splitlines():
        if "=" in linha:
            k, v = linha.split("=", 1)
            if "GEMINI" in k or "GOOGLE" in k:
                antes = len(candidatas)
                add(f"ambiente {nome} {k}", v)
                print(f"ambiente {nome} {k}: presente, padrao de chave {'sim' if len(candidatas) > antes else 'nao'}")

# 2. Dentro do conteiner do OmniRoute, onde a conexao Gemini Reserva
#    vive. Lista mounts e arquivos de dados, procura o padrao sem
#    imprimir valor, contando ocorrencias por arquivo.
for cid in omni:
    nome = info[cid][0]
    mounts = run(["docker", "inspect", "-f",
                  "{{range .Mounts}}{{.Type}} {{.Source}} -> {{.Destination}}\n{{end}}", cid]).stdout
    print(f"mounts {nome}:")
    for linha in mounts.splitlines():
        print(" ", linha)
    busca = run(["docker", "exec", cid, "sh", "-c",
                 "grep -r -a -o -E 'AIza[0-9A-Za-z_-]{35}|AQ\\.[0-9A-Za-z_-]{40,80}' "
                 "/app /data /home /root /var/lib 2>/dev/null | head -50"], )
    achados = busca.stdout.splitlines()
    print(f"busca dentro de {nome}: {len(achados)} ocorrencias")
    for linha in achados:
        caminho, _, valor = linha.rpartition(":")
        add(f"dentro do OmniRoute {caminho}", valor)
    dados = run(["docker", "exec", cid, "sh", "-c",
                 "find /app /data /home /root -maxdepth 4 \\( -name '*.db' -o -name '*.sqlite*' "
                 "-o -name '*.json' \\) -size +1k 2>/dev/null | grep -v node_modules | head -30"])
    print(f"arquivos de dados em {nome}:")
    for linha in dados.stdout.splitlines():
        print(" ", linha)

# 3. Volumes nomeados do Docker, lidos pelo conteiner do OmniRoute
#    quando montados, e listados para diagnostico.
vols = run(["docker", "volume", "ls", "--format", "{{.Name}}"]).stdout.split()
print("volumes:", vols)

# 4. Supabase, tabelas de configuracao e colunas de chave, so nomes.
#    Se a chave estiver salva no banco, aparece aqui a tabela certa.
if db:
    sql = (
        "select table_schema||'.'||table_name||'.'||column_name "
        "from information_schema.columns "
        "where table_schema in ('public','vault') "
        "and (column_name ilike '%key%' or column_name ilike '%chave%' "
        "or column_name ilike '%secret%' or column_name ilike '%token%') "
        "order by 1;"
    )
    out = run(["docker", "exec", db[0], "psql", "-U", "postgres", "-d", "postgres",
               "-t", "-A", "-c", sql])
    linhas = [l for l in out.stdout.splitlines() if l.strip()]
    print(f"colunas de chave no Supabase: {len(linhas)}")
    for linha in linhas[:40]:
        print(" ", linha)
    if out.returncode != 0:
        print("psql erro:", out.stderr.strip()[:200])

print(f"CANDIDATAS={len(candidatas)}")
for origem, _ in candidatas:
    print("origem:", origem)

escolhida = None
for origem, chave in candidatas:
    req = urllib.request.Request(
        "https://generativelanguage.googleapis.com/v1beta/models?pageSize=200",
        headers={"x-goog-api-key": chave})
    try:
        with urllib.request.urlopen(req, timeout=30) as r:
            modelos = [m.get("name", "").replace("models/", "")
                       for m in json.load(r).get("models", [])]
        live = [m for m in modelos if "live" in m or "native-audio" in m]
        print(f"validacao {origem}: HTTP 200, modelos live={live[:6]}")
        if live and escolhida is None:
            escolhida = (origem, chave, live[0])
    except urllib.error.HTTPError as e:
        print(f"validacao {origem}: HTTP {e.code}")
    except Exception as e:
        print(f"validacao {origem}: erro {type(e).__name__}")

if not escolhida:
    print("PROFESSOR_CHAVE_NAO_ACHADA_V3")
    sys.exit(2)

origem, chave, modelo = escolhida
print(f"ESCOLHIDA origem={origem} modelo_live={modelo}")
os.makedirs("/tmp/professor-v3", exist_ok=True)
with open("/tmp/professor-v3/.gemini-key", "w") as f:
    f.write(chave + "\n")
with open("/tmp/professor-v3/.gemini-model", "w") as f:
    f.write(modelo + "\n")
os.chmod("/tmp/professor-v3/.gemini-key", 0o600)
with open("/tmp/professor-v3/fn.txt", "w") as f:
    f.write(info[fn[0]][0] if fn else "")
PY
RC=$?
[ "$RC" = "2" ] && exit 2
[ "$RC" = "0" ] || { echo "ERRO busca rc=$RC"; exit 1; }

FN=$(cat /tmp/professor-v3/fn.txt)
[ -n "$FN" ] || { echo "ERRO conteiner functions nao achado"; exit 1; }
DEST=$(docker inspect -f '{{range .Mounts}}{{.Destination}}{{"\n"}}{{end}}' "$FN" | grep -E 'functions$' | head -n 1)
echo "FN_CONTAINER=$FN FN_DEST=$DEST"
docker exec "$FN" sh -c "mkdir -p $DEST/professor-live-token"
docker cp /tmp/professor-v3/.gemini-key "$FN:$DEST/professor-live-token/.gemini-key" || exit 1
docker cp /tmp/professor-v3/.gemini-model "$FN:$DEST/professor-live-token/.gemini-model" || exit 1
docker exec "$FN" sh -c "chmod 600 $DEST/professor-live-token/.gemini-key"
rm -f /tmp/professor-v3/.gemini-key
echo "CHAVE_ENTREGUE_A_FUNCAO arquivo 600, valor nao impresso"
docker restart "$FN" >/dev/null && echo "FN_RESTART_OK" || exit 1
sleep 8

echo "== SEM LOGIN, ESPERADO 401 =="
HTTP=$(curl -sS -m 60 -o /tmp/professor-v3/resp.txt -w '%{http_code}' -X POST \
  "https://api.vacatio.com.br/functions/v1/professor-live-token" \
  -H "Content-Type: application/json" -d '{}')
echo "HTTP=$HTTP"; head -c 200 /tmp/professor-v3/resp.txt; echo

echo "== TESTE LOGADO, USUARIO TEMPORARIO APAGADO NO FIM =="
python3 - <<'PY'
import json, secrets, subprocess, urllib.request, urllib.error
fn = open("/tmp/professor-v3/fn.txt").read().strip()
env = {}
out = subprocess.run(["docker", "inspect", "-f", "{{range .Config.Env}}{{.}}\n{{end}}", fn],
                     capture_output=True, text=True).stdout
for linha in out.splitlines():
    if "=" in linha:
        k, v = linha.split("=", 1)
        env[k] = v
url = "https://api.vacatio.com.br"
anon = env.get("SUPABASE_ANON_KEY", "")
service = env.get("SUPABASE_SERVICE_ROLE_KEY", "")
print("anon", "presente" if anon else "ausente", "| service", "presente" if service else "ausente")
if not anon or not service:
    print("TESTE_LOGADO_PULADO")
    raise SystemExit(0)
def req(metodo, caminho, corpo, chave, extra=None):
    h = {"apikey": chave, "Authorization": f"Bearer {chave}", "Content-Type": "application/json"}
    if extra:
        h.update(extra)
    r = urllib.request.Request(url + caminho, method=metodo,
        data=json.dumps(corpo).encode() if corpo is not None else None, headers=h)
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
                 {"email": email, "password": senha, "email_confirm": True}, service)
uid = criado.get("id")
print("criar usuario temporario HTTP", st)
if not uid:
    raise SystemExit(0)
try:
    st, login = req("POST", "/auth/v1/token?grant_type=password",
                    {"email": email, "password": senha}, anon)
    token = login.get("access_token")
    print("login temporario HTTP", st, "token presente" if token else "sem token")
    if token:
        st, resp = req("POST", "/functions/v1/professor-live-token", {}, anon,
                       {"Authorization": f"Bearer {token}"})
        print("professor-live-token HTTP", st,
              "token temporario presente" if resp.get("token") else f"erro {resp.get('error')}",
              "modelo", resp.get("model"))
        if resp.get("token"):
            print("PROFESSOR_TOKEN_OK")
finally:
    st, _ = req("DELETE", f"/auth/v1/admin/users/{uid}", None, service)
    print("apagar usuario temporario HTTP", st)
PY
echo "== FIM PROFESSOR_CHAVE_V3 =="
