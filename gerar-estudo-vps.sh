#!/bin/bash
# Sobe a funcao gerar-estudo nova na VPS, prompts direto e reto.
# Baixa por URL imutavel de commit, confere hash, backup da atual,
# instala no mount de functions, reinicia so o conteiner de functions,
# confere resposta e imprime GERAR_ESTUDO_OK.
# Nao imprime chave nem segredo.
set -u
echo "== INICIO GERAR_ESTUDO $(date -Is) usuario=$(whoami) =="

COMMIT="48dfc3ece4030a12f6b13ee881bad376328b3a20"
BASE="https://raw.githubusercontent.com/suportedireitoprime/VACATIO-APP/$COMMIT/supabase/functions"
mkdir -p /tmp/gerar-estudo-fn/gerar-estudo /tmp/gerar-estudo-fn/_shared

curl -fsSL "$BASE/gerar-estudo/index.ts" -o /tmp/gerar-estudo-fn/gerar-estudo/index.ts || { echo "ERRO download gerar-estudo/index.ts"; exit 1; }
curl -fsSL "$BASE/_shared/geminiFetch.ts" -o /tmp/gerar-estudo-fn/_shared/geminiFetch.ts || { echo "ERRO download _shared/geminiFetch.ts"; exit 1; }

SHA_INDEX_ESPERADO="3e689751ac63249d16d71ae5892cb60ced87541709625f15bc4c2cc21d2f64bd"
SHA_SHARED_ESPERADO="e4ba2e13859407824d57bae8d53cd26bdebc023935e992ce4bbaa81a0c04e3f4"
SHA_INDEX=$(sha256sum /tmp/gerar-estudo-fn/gerar-estudo/index.ts | awk '{print $1}')
SHA_SHARED=$(sha256sum /tmp/gerar-estudo-fn/_shared/geminiFetch.ts | awk '{print $1}')
echo "SHA_INDEX esperado=$SHA_INDEX_ESPERADO calculado=$SHA_INDEX"
echo "SHA_SHARED esperado=$SHA_SHARED_ESPERADO calculado=$SHA_SHARED"
if [ "$SHA_INDEX" != "$SHA_INDEX_ESPERADO" ]; then echo "ERRO sha gerar-estudo/index.ts divergiu, parando sem instalar"; exit 1; fi
if [ "$SHA_SHARED" != "$SHA_SHARED_ESPERADO" ]; then echo "ERRO sha _shared/geminiFetch.ts divergiu, parando sem instalar"; exit 1; fi
grep -q "no máximo 280 caracteres" /tmp/gerar-estudo-fn/gerar-estudo/index.ts || { echo "ERRO teto de 280 nao achado no arquivo baixado"; exit 1; }
grep -q "no máximo 220 caracteres" /tmp/gerar-estudo-fn/gerar-estudo/index.ts || { echo "ERRO teto de 220 nao achado no arquivo baixado"; exit 1; }
echo "DOWNLOAD_OK tetos 280 e 220 presentes"
wc -c /tmp/gerar-estudo-fn/gerar-estudo/index.ts /tmp/gerar-estudo-fn/_shared/geminiFetch.ts

FN=$(docker ps --format '{{.Names}} {{.Image}}' | awk '$1 ~ /edge-functions|functions/ || $2 ~ /edge-runtime/ {print $1; exit}')
echo "FN_CONTAINER=$FN"
if [ -z "$FN" ]; then echo "ERRO conteiner functions nao achado"; docker ps --format '{{.Names}} {{.Image}}'; exit 1; fi

DEST=$(docker inspect -f '{{range .Mounts}}{{.Destination}}{{"\n"}}{{end}}' "$FN" | grep -E 'functions$' | head -n 1)
echo "FN_DEST=$DEST"
if [ -z "$DEST" ]; then echo "ERRO mount functions nao achado"; docker inspect -f '{{range .Mounts}}{{.Source}} -> {{.Destination}}{{"\n"}}{{end}}' "$FN"; exit 1; fi

echo "== ANTES =="
docker exec "$FN" sh -c "ls -la $DEST/gerar-estudo/ 2>/dev/null; grep -c '280 caracteres' $DEST/gerar-estudo/index.ts 2>/dev/null || echo teto_280_ausente_na_atual"

TS=$(date +%Y%m%d%H%M%S)
docker exec "$FN" sh -c "mkdir -p $DEST/gerar-estudo $DEST/_shared && cp -a $DEST/gerar-estudo/index.ts $DEST/gerar-estudo/index.ts.bak-$TS 2>/dev/null; cp -a $DEST/_shared/geminiFetch.ts $DEST/_shared/geminiFetch.ts.bak-$TS 2>/dev/null; true" || true
echo "BACKUP_TS=$TS"

docker cp /tmp/gerar-estudo-fn/gerar-estudo/index.ts "$FN:$DEST/gerar-estudo/index.ts" || { echo "ERRO docker cp gerar-estudo"; exit 1; }
docker cp /tmp/gerar-estudo-fn/_shared/geminiFetch.ts "$FN:$DEST/_shared/geminiFetch.ts" || { echo "ERRO docker cp _shared"; exit 1; }
echo "INSTALADO_OK"

echo "== DEPOIS =="
docker exec "$FN" sh -c "ls -la $DEST/gerar-estudo/; grep -n '280 caracteres' $DEST/gerar-estudo/index.ts; grep -n '220 caracteres' $DEST/gerar-estudo/index.ts"

docker restart "$FN" >/dev/null && echo "FN_RESTART_OK" || { echo "ERRO restart functions"; exit 1; }
sleep 8
docker ps --filter "name=$FN" --format '{{.Names}} {{.Status}}'

echo "== CHAMADA DE CONFERENCIA =="
HTTP=$(curl -sS -m 60 -o /tmp/gerar-estudo-resp.txt -w '%{http_code}' -X POST "https://api.vacatio.com.br/functions/v1/gerar-estudo" -H "Content-Type: application/json" -d '{}')
echo "HTTP=$HTTP"
head -c 500 /tmp/gerar-estudo-resp.txt; echo
if [ "$HTTP" = "400" ] && grep -q "Parâmetros obrigatórios" /tmp/gerar-estudo-resp.txt; then
  echo "GERAR_ESTUDO_OK"
else
  echo "ERRO resposta inesperada, esperado HTTP 400 de parametros obrigatorios"
  exit 1
fi
echo "== FIM $(date -Is) =="
