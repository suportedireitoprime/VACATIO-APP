#!/bin/bash
# Grava as Pegadinhas dos arts. 1 a 5 do CP, 22 cartoes pesquisados nas bancas.
# Tipo pegadinhas em artigo_ai_cache, chave canonica com ordinal.
# Nao imprime chave nem segredo.
set -u
echo "== INICIO PEGADINHAS $(date -Is) usuario=$(whoami) =="

SQL_URL="https://raw.githubusercontent.com/suportedireitoprime/VACATIO-APP/6441cb7a957649a13736ccfacfb46ae4c69c4db9/salvar-pegadinhas-cp-1a5.sql"
SQL_SHA="bd2102f96c911f06f8f9352beb7f595c654f23d1c6a56dee7f8743569c017484"
curl -fsSL "$SQL_URL" -o /tmp/salvar-pegadinhas-cp-1a5.sql || { echo "ERRO download SQL url=$SQL_URL"; exit 1; }
SQL_SHA_CALCULADO=$(sha256sum /tmp/salvar-pegadinhas-cp-1a5.sql | awk '{print $1}')
echo "SQL_SHA_ESPERADO=$SQL_SHA"
echo "SQL_SHA_CALCULADO=$SQL_SHA_CALCULADO"
if [ "$SQL_SHA_CALCULADO" != "$SQL_SHA" ]; then echo "ERRO sha SQL esperado=$SQL_SHA calculado=$SQL_SHA_CALCULADO"; exit 1; fi
echo "/tmp/salvar-pegadinhas-cp-1a5.sql: OK"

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
SELECT 'pegadinhas', numero_artigo, (length(conteudo::text) - length(replace(conteudo::text, '---PEGADINHA---', ''))) / length('---PEGADINHA---') FROM public.artigo_ai_cache WHERE tabela_codigo='CP_CODIGO_PENAL' AND tipo='pegadinhas' ORDER BY numero_artigo;
SELECT 'pegadinhas_total_linhas', count(*) FROM public.artigo_ai_cache WHERE tabela_codigo='CP_CODIGO_PENAL' AND tipo='pegadinhas';
SQL
}

echo "== ANTES =="
contagens

docker exec -i "$DB" psql -U postgres -d postgres -v ON_ERROR_STOP=1 < /tmp/salvar-pegadinhas-cp-1a5.sql > /tmp/pegadinhas-out.txt 2>&1
RC=$?
cat /tmp/pegadinhas-out.txt
if [ $RC -ne 0 ]; then echo "ERRO psql rc=$RC"; exit $RC; fi

echo "== DEPOIS =="
contagens

rm -f /tmp/salvar-pegadinhas-cp-1a5.sql
echo "PEGADINHAS_OK"
echo "== FIM $(date -Is) =="
