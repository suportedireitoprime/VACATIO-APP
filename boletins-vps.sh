#!/bin/bash
# Sobe boletim-juridico-gerar e boletim-noticias-gerar corrigidas na VPS,
# gera os boletins de hoje e confere contagem na tabela.
# Nao imprime chave nem segredo.
set -u
echo "== INICIO BOLETINS $(date -Is) usuario=$(whoami) =="

COMMIT="20434a1e542af15ad062f85733d1dc955973ad0d"
BASE="https://raw.githubusercontent.com/suportedireitoprime/VACATIO-APP/$COMMIT/supabase/functions"
mkdir -p /tmp/boletins-fn/boletim-juridico-gerar /tmp/boletins-fn/boletim-noticias-gerar

curl -fsSL "$BASE/boletim-juridico-gerar/index.ts" -o /tmp/boletins-fn/boletim-juridico-gerar/index.ts || { echo "ERRO download juridico"; exit 1; }
curl -fsSL "$BASE/boletim-noticias-gerar/index.ts" -o /tmp/boletins-fn/boletim-noticias-gerar/index.ts || { echo "ERRO download noticias"; exit 1; }

SHA_J_ESP="2f7cd94c795f687cc727a8f711e10b15de6a99acf2a52355ebddf9da1ddace30"
SHA_N_ESP="4066a8872a895652be6b2c67a38e2f67906c6c20af20aaa2a4027ecde91c0498"
SHA_J=$(sha256sum /tmp/boletins-fn/boletim-juridico-gerar/index.ts | awk '{print $1}')
SHA_N=$(sha256sum /tmp/boletins-fn/boletim-noticias-gerar/index.ts | awk '{print $1}')
echo "SHA_JURIDICO esperado=$SHA_J_ESP calculado=$SHA_J"
echo "SHA_NOTICIAS esperado=$SHA_N_ESP calculado=$SHA_N"
[ "$SHA_J" = "$SHA_J_ESP" ] || { echo "ERRO sha juridico divergiu, parando sem instalar"; exit 1; }
[ "$SHA_N" = "$SHA_N_ESP" ] || { echo "ERRO sha noticias divergiu, parando sem instalar"; exit 1; }
grep -q "tentarGeminiReserva" /tmp/boletins-fn/boletim-juridico-gerar/index.ts || { echo "ERRO fallback ausente no juridico"; exit 1; }
grep -q "tentarGeminiReserva" /tmp/boletins-fn/boletim-noticias-gerar/index.ts || { echo "ERRO fallback ausente nas noticias"; exit 1; }
if grep -q 'from "https://esm.sh' /tmp/boletins-fn/boletim-juridico-gerar/index.ts; then echo "ERRO esm.sh ainda no juridico"; exit 1; fi
echo "DOWNLOAD_OK fallback OmniRoute nas duas, sem esm.sh"
wc -c /tmp/boletins-fn/boletim-juridico-gerar/index.ts /tmp/boletins-fn/boletim-noticias-gerar/index.ts

FN=$(docker ps --format '{{.Names}} {{.Image}}' | awk '$1 ~ /edge-functions|functions/ || $2 ~ /edge-runtime/ {print $1; exit}')
echo "FN_CONTAINER=$FN"
[ -n "$FN" ] || { echo "ERRO conteiner functions nao achado"; docker ps --format '{{.Names}} {{.Image}}'; exit 1; }
DEST=$(docker inspect -f '{{range .Mounts}}{{.Destination}}{{"\n"}}{{end}}' "$FN" | grep -E 'functions$' | head -n 1)
echo "FN_DEST=$DEST"
[ -n "$DEST" ] || { echo "ERRO mount functions nao achado"; docker inspect -f '{{range .Mounts}}{{.Source}} -> {{.Destination}}{{"\n"}}{{end}}' "$FN"; exit 1; }

DB=$(docker ps --format '{{.Names}}' | grep -x 'supabase-db' | head -n 1)
echo "DB_CONTAINER=$DB"
echo "== ANTES =="
if [ -n "$DB" ]; then
  docker exec -i "$DB" psql -U postgres -d postgres -At -F'|' <<'SQL'
SELECT 'boletins_total', count(*) FROM public.boletins_juridicos;
SELECT 'config_linhas', count(*) FROM public.boletim_config;
SELECT 'leitura_publica', has_table_privilege('anon','public.boletins_juridicos','SELECT');
SQL
fi
docker exec "$FN" sh -c "ls -la $DEST/boletim-juridico-gerar/ $DEST/boletim-noticias-gerar/ 2>/dev/null" || true

TS=$(date +%Y%m%d%H%M%S)
docker exec "$FN" sh -c "mkdir -p $DEST/boletim-juridico-gerar $DEST/boletim-noticias-gerar && cp -a $DEST/boletim-juridico-gerar/index.ts $DEST/boletim-juridico-gerar/index.ts.bak-$TS 2>/dev/null; cp -a $DEST/boletim-noticias-gerar/index.ts $DEST/boletim-noticias-gerar/index.ts.bak-$TS 2>/dev/null; true" || true
echo "BACKUP_TS=$TS"

docker cp /tmp/boletins-fn/boletim-juridico-gerar/index.ts "$FN:$DEST/boletim-juridico-gerar/index.ts" || { echo "ERRO docker cp juridico"; exit 1; }
docker cp /tmp/boletins-fn/boletim-noticias-gerar/index.ts "$FN:$DEST/boletim-noticias-gerar/index.ts" || { echo "ERRO docker cp noticias"; exit 1; }
echo "INSTALADO_OK"

docker restart "$FN" >/dev/null && echo "FN_RESTART_OK" || { echo "ERRO restart functions"; exit 1; }
sleep 10
docker ps --filter "name=$FN" --format '{{.Names}} {{.Status}}'

# Chave de servico lida dentro do conteiner, nunca impressa.
SERVICE_KEY=$(docker exec "$FN" sh -c 'printf %s "$SUPABASE_SERVICE_ROLE_KEY"')
if [ -z "$SERVICE_KEY" ]; then echo "ERRO chave de servico nao achada no conteiner"; exit 1; fi

gerar() {
  NOME="$1"; FNOME="$2"
  echo "== GERANDO $NOME =="
  HTTP=$(curl -sS -m 540 -o "/tmp/boletim-$NOME-resp.txt" -w '%{http_code}' -X POST "https://api.vacatio.com.br/functions/v1/$FNOME" -H "Content-Type: application/json" -H "apikey: $SERVICE_KEY" -H "Authorization: Bearer $SERVICE_KEY" -d '{}')
  echo "HTTP_$NOME=$HTTP"
  head -c 600 "/tmp/boletim-$NOME-resp.txt"; echo
}
gerar juridico boletim-juridico-gerar
gerar noticias boletim-noticias-gerar
unset SERVICE_KEY

echo "== DEPOIS =="
OK=0
if [ -n "$DB" ]; then
  docker exec -i "$DB" psql -U postgres -d postgres -At -F'|' <<'SQL'
SELECT 'boletim', data_ref, tipo, status, duracao_s, jsonb_array_length(roteiro_json) FROM public.boletins_juridicos ORDER BY created_at DESC LIMIT 6;
SELECT 'prontos_hoje_ontem', tipo, count(*) FROM public.boletins_juridicos WHERE status IN ('pronto','sem_leis') AND data_ref >= CURRENT_DATE - 1 GROUP BY tipo ORDER BY tipo;
SQL
  PRONTOS=$(docker exec -i "$DB" psql -U postgres -d postgres -At <<'SQL'
SELECT count(DISTINCT tipo) FROM public.boletins_juridicos WHERE status IN ('pronto','sem_leis') AND data_ref >= CURRENT_DATE - 1 AND tipo IN ('juridico','noticias');
SQL
)
  echo "TIPOS_PRONTOS=$PRONTOS"
  [ "$PRONTOS" = "2" ] && OK=1
fi

if [ "$OK" = "1" ]; then
  echo "BOLETINS_OK"
else
  echo "ERRO boletins de hoje nao fecharam nos dois tipos, ver respostas acima"
  exit 1
fi
echo "== FIM $(date -Is) =="
