#!/bin/bash
# Encurta as Ideias dos arts. 1 a 5 do CP para uma frase curta de leigo.
# Nao imprime chave nem segredo.
set -u
echo "== INICIO $(date -Is) usuario=$(whoami) =="

SQL_URL="https://raw.githubusercontent.com/suportedireitoprime/VACATIO-APP/f07bbb4b1ae760a449925c2c0e4af20b760e5554/encurtar-ideias-cp-1a5.sql"
SQL_SHA="2f0761d6395c860122db187b9c818f40ae02aa46a0b064bf829ed187137ec77c"
curl -fsSL "$SQL_URL" -o /tmp/encurtar-ideias-cp-1a5.sql || { echo "ERRO download SQL url=$SQL_URL"; exit 1; }
SQL_SHA_CALCULADO=$(sha256sum /tmp/encurtar-ideias-cp-1a5.sql | awk '{print $1}')
echo "SQL_SHA_ESPERADO=$SQL_SHA"
echo "SQL_SHA_CALCULADO=$SQL_SHA_CALCULADO"
if [ "$SQL_SHA_CALCULADO" != "$SQL_SHA" ]; then echo "ERRO sha SQL esperado=$SQL_SHA calculado=$SQL_SHA_CALCULADO"; exit 1; fi
echo "/tmp/encurtar-ideias-cp-1a5.sql: OK"

DB=""
CANDIDATOS=$(docker ps --format '{{.Names}} {{.Image}}' | awk '$1 == "supabase-db" || $2 ~ /^supabase\/postgres:/ {print $1}')
for C in $CANDIDATOS; do
  case "$C" in *meta*) continue;; esac
  if docker exec "$C" sh -c 'command -v psql >/dev/null 2>&1'; then DB="$C"; break; fi
  echo "CANDIDATO_SEM_PSQL=$C"
done
if [ -z "$DB" ]; then echo "ERRO container db com psql nao achado"; echo "Candidatos: $CANDIDATOS"; docker ps --format '{{.Names}} {{.Image}}'; exit 1; fi
echo "DB_CONTAINER=$DB"
docker exec "$DB" psql --version

contagens() {
  docker exec -i "$DB" psql -U postgres -d postgres -At -F'|' <<'SQL'
SELECT 'ideia', numero_artigo, length(conteudo::text) FROM public.artigo_ai_cache WHERE tabela_codigo='CP_CODIGO_PENAL' AND tipo='ideia' ORDER BY numero_artigo;
SELECT 'ideias_longas', count(*) FROM public.artigo_ai_cache WHERE tipo='ideia' AND length(conteudo::text) > 220;
SQL
}

echo "== ANTES =="
contagens

docker exec -i "$DB" psql -U postgres -d postgres -v ON_ERROR_STOP=1 < /tmp/encurtar-ideias-cp-1a5.sql > /tmp/ideia-curta-out.txt 2>&1
RC=$?
cat /tmp/ideia-curta-out.txt
if [ $RC -ne 0 ]; then echo "ERRO psql rc=$RC"; exit $RC; fi

echo "== DEPOIS =="
contagens

rm -f /tmp/encurtar-ideias-cp-1a5.sql
echo "IDEIA_CURTA_OK"
echo "== FIM $(date -Is) =="
