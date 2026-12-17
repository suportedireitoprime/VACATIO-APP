#!/bin/bash
# Sobe a funcao professor-live-token na VPS, Professor por voz em tempo real.
# Baixa por URL imutavel de commit, confere hash, backup se ja existir,
# instala no mount de functions, reinicia so o conteiner de functions,
# confere que sem login ela recusa com 401 e imprime PROFESSOR_LIVE_OK.
# Nao imprime chave nem segredo. A chave do Gemini fica no ambiente da VPS.
set -u
echo "== INICIO PROFESSOR_LIVE $(date -Is) usuario=$(whoami) =="

COMMIT="c0321cb4a43b23da7b45de47378ff5e42986a4cc"
URL="https://raw.githubusercontent.com/suportedireitoprime/VACATIO-APP/$COMMIT/supabase/functions/professor-live-token/index.ts"
mkdir -p /tmp/professor-live-fn/professor-live-token
curl -fsSL "$URL" -o /tmp/professor-live-fn/professor-live-token/index.ts || { echo "ERRO download professor-live-token/index.ts"; exit 1; }

SHA_ESPERADO="91563f48d6bd07e4b7154a7320de642549fab344172444a31a7514878953f978"
SHA=$(sha256sum /tmp/professor-live-fn/professor-live-token/index.ts | awk '{print $1}')
echo "SHA esperado=$SHA_ESPERADO calculado=$SHA"
if [ "$SHA" != "$SHA_ESPERADO" ]; then echo "ERRO sha divergiu, parando sem instalar"; exit 1; fi
grep -q "auth_tokens" /tmp/professor-live-fn/professor-live-token/index.ts || { echo "ERRO auth_tokens nao achado"; exit 1; }
echo "DOWNLOAD_OK token temporario presente"
wc -c /tmp/professor-live-fn/professor-live-token/index.ts

FN=$(docker ps --format '{{.Names}} {{.Image}}' | awk '$1 ~ /edge-functions|functions/ || $2 ~ /edge-runtime/ {print $1; exit}')
echo "FN_CONTAINER=$FN"
if [ -z "$FN" ]; then echo "ERRO conteiner functions nao achado"; docker ps --format '{{.Names}} {{.Image}}'; exit 1; fi

DEST=$(docker inspect -f '{{range .Mounts}}{{.Destination}}{{"\n"}}{{end}}' "$FN" | grep -E 'functions$' | head -n 1)
echo "FN_DEST=$DEST"
if [ -z "$DEST" ]; then echo "ERRO mount functions nao achado"; exit 1; fi

echo "== ANTES =="
docker exec "$FN" sh -c "ls -la $DEST/professor-live-token/ 2>/dev/null || echo professor-live-token-ainda-nao-existe"
echo "== AMBIENTE, SO PRESENCA =="
docker exec "$FN" sh -c 'for v in GEMINI_API_KEY GEMINI_API_KEYS SUPABASE_URL SUPABASE_ANON_KEY; do eval "val=\${$v:-}"; if [ -n "$val" ]; then echo "$v presente"; else echo "$v ausente"; fi; done'

TS=$(date +%Y%m%d%H%M%S)
docker exec "$FN" sh -c "mkdir -p $DEST/professor-live-token && cp -a $DEST/professor-live-token/index.ts $DEST/professor-live-token/index.ts.bak-$TS 2>/dev/null; true" || true
echo "BACKUP_TS=$TS"

docker cp /tmp/professor-live-fn/professor-live-token/index.ts "$FN:$DEST/professor-live-token/index.ts" || { echo "ERRO docker cp professor-live-token"; exit 1; }
echo "INSTALADO_OK"

echo "== DEPOIS =="
docker exec "$FN" sh -c "ls -la $DEST/professor-live-token/; grep -c auth_tokens $DEST/professor-live-token/index.ts"

docker restart "$FN" >/dev/null && echo "FN_RESTART_OK" || { echo "ERRO restart functions"; exit 1; }
sleep 8
docker ps --filter "name=$FN" --format '{{.Names}} {{.Status}}'

echo "== CHAMADA DE CONFERENCIA, SEM LOGIN =="
HTTP=$(curl -sS -m 60 -o /tmp/professor-live-resp.txt -w '%{http_code}' -X POST "https://api.vacatio.com.br/functions/v1/professor-live-token" -H "Content-Type: application/json" -d '{}')
echo "HTTP=$HTTP"
head -c 300 /tmp/professor-live-resp.txt; echo
if [ "$HTTP" = "401" ]; then
  echo "PROFESSOR_LIVE_OK"
else
  echo "ERRO resposta inesperada, esperado HTTP 401 sem login"
  exit 1
fi
echo "== FIM $(date -Is) =="
