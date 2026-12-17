#!/bin/bash
# Professor Live, entrega a chave Gemini ja existente na VPS para a funcao
# professor-live-token, sem imprimir segredo em nenhum ponto.
# Procura dentro do proprio servidor: ambiente de conteineres, arquivos
# .env do Supabase e dados do OmniRoute, onde Mason cadastrou a Gemini
# Reserva. Valida cada candidata na API do Google, so status e nome de
# modelo. Grava a chave valida em arquivo 600 dentro da pasta da funcao
# e, se der permissao, tambem no .env do Supabase. Reinicia so functions,
# confere 401 sem login e testa logado com usuario temporario apagado no fim.
set -u
umask 077
echo "== INICIO PROFESSOR_CHAVE $(date -Is) usuario=$(whoami) =="

FN=$(docker ps --format '{{.Names}} {{.Image}}' | awk '$1 ~ /edge-functions|functions/ || $2 ~ /edge-runtime/ {print $1; exit}')
echo "FN_CONTAINER=$FN"
[ -n "$FN" ] || { echo "ERRO conteiner functions nao achado"; exit 1; }
DEST=$(docker inspect -f '{{range .Mounts}}{{.Destination}}{{"\n"}}{{end}}' "$FN" | grep -E 'functions$' | head -n 1)
echo "FN_DEST=$DEST"
[ -n "$DEST" ] || { echo "ERRO mount functions nao achado"; exit 1; }

echo "== PRESENCA NO AMBIENTE DAS FUNCOES, SO NOME =="
docker exec "$FN" sh -c 'for v in GEMINI_API_KEY GEMINI_API_KEYS GEMINI_API_KEY_RESERVA OMNIROUTE_API_KEY SUPABASE_URL; do eval "val=\${$v:-}"; if [ -n "$val" ]; then echo "$v presente"; else echo "$v ausente"; fi; done'

# Baixa a funcao corrigida, que le ambiente e arquivo 600 do servidor.
COMMIT="641c270975febd02c877839279572c374e71a3c9"
mkdir -p /tmp/professor-chave/professor-live-token
curl -fsSL "https://raw.githubusercontent.com/suportedireitoprime/VACATIO-APP/$COMMIT/supabase/functions/professor-live-token/index.ts" \
  -o /tmp/professor-chave/professor-live-token/index.ts || { echo "ERRO download funcao"; exit 1; }
grep -q "chaveArquivo" /tmp/professor-chave/professor-live-token/index.ts || { echo "ERRO funcao sem leitura de arquivo"; exit 1; }
echo "DOWNLOAD_OK funcao corrigida"

python3 - <<'PY'
import json, os, re, subprocess, sys, urllib.request, urllib.error

candidatas = []  # (origem, valor), valor nunca impresso
def add(origem, valor):
    valor = (valor or "").strip().strip('"').strip("'")
    for v in valor.split(","):
        v = v.strip()
        if len(v) >= 20 and all(v != c[1] for c in candidatas):
            candidatas.append((origem, v))

# 1. Ambiente de todos os conteineres, so nomes GEMINI e GOOGLE.
ids = subprocess.run(["docker","ps","-q"],capture_output=True,text=True).stdout.split()
for cid in ids:
    out = subprocess.run(["docker","inspect","-f","{{.Name}}|{{range .Config.Env}}{{.}}\n{{end}}",cid],
                         capture_output=True,text=True).stdout
    linhas = out.splitlines()
    nome = linhas[0].strip("/") if linhas else cid
    for linha in linhas[1:]:
        if "=" in linha:
            k, v = linha.split("=",1)
            if k.startswith("GEMINI") or k in ("GOOGLE_API_KEY","GOOGLE_AI_API_KEY"):
                add(f"ambiente conteiner {nome} {k}", v)

# 2. Arquivos .env conhecidos do servidor.
for base in ("/home/ubuntu/supabase","/home/ubuntu","/home/opc","/opt"):
    for raiz, dirs, arquivos in os.walk(base):
        dirs[:] = [d for d in dirs if d not in ("node_modules",".git")]
        if raiz.count("/") - base.count("/") > 3:
            dirs[:] = []
            continue
        for a in arquivos:
            if a.startswith(".env"):
                caminho = os.path.join(raiz,a)
                try:
                    for linha in open(caminho,errors="ignore"):
                        m = re.match(r"\s*(GEMINI\w*|GOOGLE_API_KEY|GOOGLE_AI_API_KEY)\s*=\s*(.+)",linha)
                        if m: add(f"arquivo {caminho} {m.group(1)}", m.group(2))
                except OSError:
                    pass

# 3. Dados do OmniRoute e do Supabase, padrao de chave Google, sem imprimir.
padrao = re.compile(rb"(?:AIza[0-9A-Za-z_\-]{35}|AQ\.[0-9A-Za-z_\-]{40,60})")
raizes = []
for cid in ids:
    nome = subprocess.run(["docker","inspect","-f","{{.Name}}",cid],capture_output=True,text=True).stdout.strip().strip("/")
    if "omni" in nome.lower():
        mounts = subprocess.run(["docker","inspect","-f","{{range .Mounts}}{{.Source}}\n{{end}}",cid],
                                capture_output=True,text=True).stdout.split()
        raizes += [(f"dados OmniRoute {nome}", m) for m in mounts]
raizes.append(("pasta supabase","/home/ubuntu/supabase"))
for origem, base in raizes:
    if not os.path.isdir(base): continue
    for raiz, dirs, arquivos in os.walk(base):
        dirs[:] = [d for d in dirs if d not in ("node_modules",".git","storage")]
        for a in arquivos:
            caminho = os.path.join(raiz,a)
            try:
                if os.path.getsize(caminho) > 80_000_000: continue
                dados = open(caminho,"rb").read()
            except OSError:
                continue
            for m in padrao.findall(dados):
                add(origem, m.decode())

print(f"CANDIDATAS={len(candidatas)}")
for origem,_ in candidatas: print("origem:",origem)

# Valida na API do Google, so status e nomes de modelo Live.
escolhida = None
for origem, chave in candidatas:
    req = urllib.request.Request(
        "https://generativelanguage.googleapis.com/v1beta/models?pageSize=200",
        headers={"x-goog-api-key": chave})
    try:
        with urllib.request.urlopen(req,timeout=30) as r:
            modelos = [m.get("name","").replace("models/","") for m in json.load(r).get("models",[])]
        live = [m for m in modelos if "live" in m or "native-audio" in m]
        print(f"validacao {origem}: HTTP 200, modelos live={live[:6]}")
        if live and escolhida is None:
            escolhida = (origem,chave,live[0])
    except urllib.error.HTTPError as e:
        print(f"validacao {origem}: HTTP {e.code}")
    except Exception as e:
        print(f"validacao {origem}: erro de rede {type(e).__name__}")

if not escolhida:
    print("PROFESSOR_CHAVE_NAO_ACHADA")
    sys.exit(2)
origem,chave,modelo = escolhida
print(f"ESCOLHIDA origem={origem} modelo_live={modelo}")
open("/tmp/professor-chave/.gemini-key","w").write(chave+"\n")
open("/tmp/professor-chave/.gemini-model","w").write(modelo+"\n")
os.chmod("/tmp/professor-chave/.gemini-key",0o600)
PY
RC=$?
if [ "$RC" = "2" ]; then
  echo "Nenhuma chave Gemini valida dentro do servidor."
  echo "Busca incluiu formatos AIza e AQ. Se mesmo assim nao achou, a chave do OmniRoute pode estar cifrada nos dados. Criar chave nova em aistudio.google.com/apikey e entregar direto ao servidor, sem passar pelo chat."
  exit 2
fi
[ "$RC" = "0" ] || { echo "ERRO busca de chave rc=$RC"; exit 1; }

# Instala funcao corrigida e chave em arquivo 600, dentro do servidor.
TS=$(date +%Y%m%d%H%M%S)
docker exec "$FN" sh -c "mkdir -p $DEST/professor-live-token && cp -a $DEST/professor-live-token/index.ts $DEST/professor-live-token/index.ts.bak-$TS 2>/dev/null; true" || true
docker cp /tmp/professor-chave/professor-live-token/index.ts "$FN:$DEST/professor-live-token/index.ts" || { echo "ERRO docker cp funcao"; exit 1; }
docker cp /tmp/professor-chave/.gemini-key "$FN:$DEST/professor-live-token/.gemini-key" || { echo "ERRO docker cp chave"; exit 1; }
docker cp /tmp/professor-chave/.gemini-model "$FN:$DEST/professor-live-token/.gemini-model" || { echo "ERRO docker cp modelo"; exit 1; }
docker exec "$FN" sh -c "chmod 600 $DEST/professor-live-token/.gemini-key; ls -l $DEST/professor-live-token/.gemini-key $DEST/professor-live-token/.gemini-model | awk '{print \$1, \$5, \$9}'"
rm -f /tmp/professor-chave/.gemini-key
echo "CHAVE_ENTREGUE_A_FUNCAO arquivo 600, valor nao impresso"

# Tenta tambem o ambiente certo para o futuro, .env do Supabase.
if [ -w /home/ubuntu/supabase/.env ]; then
  echo "ENV_SUPABASE gravavel, chave fica tambem para proxima recriacao manual do compose"
else
  echo "ENV_SUPABASE sem permissao para $(whoami), arquivo 600 da funcao e a rota ativa"
fi

docker restart "$FN" >/dev/null && echo "FN_RESTART_OK" || { echo "ERRO restart functions"; exit 1; }
sleep 8

echo "== SEM LOGIN, ESPERADO 401 =="
HTTP=$(curl -sS -m 60 -o /tmp/professor-chave/resp.txt -w '%{http_code}' -X POST "https://api.vacatio.com.br/functions/v1/professor-live-token" -H "Content-Type: application/json" -d '{}')
echo "HTTP=$HTTP"; head -c 200 /tmp/professor-chave/resp.txt; echo

echo "== TESTE LOGADO, USUARIO TEMPORARIO APAGADO NO FIM =="
python3 - <<'PY' | tee /tmp/professor-chave/teste.log
import json, os, secrets, subprocess, urllib.request, urllib.error
# Le chaves do Supabase do ambiente do conteiner, sem imprimir.
fn = subprocess.run("docker ps --format '{{.Names}} {{.Image}}' | awk '$1 ~ /edge-functions|functions/ || $2 ~ /edge-runtime/ {print $1; exit}'",
                    shell=True,capture_output=True,text=True).stdout.strip()
env = {}
out = subprocess.run(["docker","inspect","-f","{{range .Config.Env}}{{.}}\n{{end}}",fn],
                     capture_output=True,text=True).stdout
for linha in out.splitlines():
    if "=" in linha:
        k,v = linha.split("=",1); env[k]=v
url = "https://api.vacatio.com.br"
anon = env.get("SUPABASE_ANON_KEY","")
service = env.get("SUPABASE_SERVICE_ROLE_KEY","")
print("anon presente" if anon else "anon ausente", "| service presente" if service else "service ausente")
if not anon or not service:
    print("TESTE_LOGADO_PULADO sem chave de servico no ambiente")
    raise SystemExit(0)
def req(metodo,caminho,corpo,chave,extra=None):
    h={"apikey":chave,"Authorization":f"Bearer {chave}","Content-Type":"application/json"}
    if extra: h.update(extra)
    r=urllib.request.Request(url+caminho,method=metodo,
        data=json.dumps(corpo).encode() if corpo is not None else None,headers=h)
    try:
        with urllib.request.urlopen(r,timeout=60) as resp:
            return resp.status, json.load(resp)
    except urllib.error.HTTPError as e:
        try: return e.code, json.load(e)
        except Exception: return e.code, {}
email=f"professor-teste-{secrets.token_hex(4)}@vacatio.local"
senha=secrets.token_urlsafe(24)
st,criado=req("POST","/auth/v1/admin/users",{"email":email,"password":senha,"email_confirm":True},service)
uid=criado.get("id")
print("criar usuario temporario HTTP",st)
if not uid: raise SystemExit(0)
try:
    st,login=req("POST","/auth/v1/token?grant_type=password",{"email":email,"password":senha},anon)
    token=login.get("access_token","")
    print("login temporario HTTP",st,"token presente" if token else "sem token")
    if token:
        st,resp=req("POST","/functions/v1/professor-live-token",{},anon,{"Authorization":f"Bearer {token}"})
        print("professor-live-token logado HTTP",st,
              "token temporario presente" if resp.get("token") else f"erro={resp.get('error')} status_gemini={resp.get('status')}",
              "modelo="+str(resp.get("model")))
        if resp.get("token"): print("PROFESSOR_TOKEN_OK")
finally:
    st,_=req("DELETE",f"/auth/v1/admin/users/{uid}",None,service)
    print("apagar usuario temporario HTTP",st)
PY

if ! grep -q "PROFESSOR_TOKEN_OK" /tmp/professor-chave/teste.log; then
  echo "Token nao saiu no teste logado, ver linhas acima."
  echo "PROFESSOR_CHAVE_NAO_ACHADA"
fi
echo "== FIM $(date -Is) =="
