#!/bin/bash
# Grava o conteudo direto e reto dos arts. 1 a 5 do CP.
# Nao imprime chave nem segredo.
set -u
echo "== INICIO $(date -Is) usuario=$(whoami) =="

SQL_URL="https://raw.githubusercontent.com/suportedireitoprime/VACATIO-APP/bd339ef355838997253b7d993f1010d7a67869c8/salvar-direto-cp-1a5.sql"
SQL_SHA="5088e3e573991c08f27bdd48a292fd548db05e3ee4be62f650c7e6f8e6881ca9"
curl -fsSL "$SQL_URL" -o /tmp/salvar-direto-cp-1a5.sql || { echo "ERRO download SQL url=$SQL_URL"; exit 1; }
SQL_SHA_CALCULADO=$(sha256sum /tmp/salvar-direto-cp-1a5.sql | awk '{print $1}')
echo "SQL_SHA_ESPERADO=$SQL_SHA"
echo "SQL_SHA_CALCULADO=$SQL_SHA_CALCULADO"
if [ "$SQL_SHA_CALCULADO" != "$SQL_SHA" ]; then echo "ERRO sha SQL esperado=$SQL_SHA calculado=$SQL_SHA_CALCULADO"; exit 1; fi
echo "/tmp/salvar-direto-cp-1a5.sql: OK"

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
SELECT 'cache', numero_artigo, tipo, length(conteudo::text) FROM public.artigo_ai_cache WHERE tabela_codigo='CP_CODIGO_PENAL' AND numero_artigo IN ('1º','2º','3º','4º','5º') ORDER BY numero_artigo, tipo;
SELECT 'cache_total', count(*) FROM public.artigo_ai_cache WHERE tabela_codigo='CP_CODIGO_PENAL' AND numero_artigo IN ('1º','2º','3º','4º','5º');
SELECT 'questoes', artigo_numero, jsonb_array_length(questions) FROM public.study_questions WHERE tabela_nome='Código Penal' AND artigo_numero IN ('1º','2º','3º','4º','5º') ORDER BY artigo_numero;
SELECT 'flashcards', artigo_numero, jsonb_array_length(cards) FROM public.study_flashcards WHERE tabela_nome='CP_CODIGO_PENAL' AND artigo_numero IN ('1º','2º','3º','4º','5º') ORDER BY artigo_numero;
SQL
}

echo "== ANTES =="
contagens

docker exec -i "$DB" psql -U postgres -d postgres -v ON_ERROR_STOP=1 < /tmp/salvar-direto-cp-1a5.sql > /tmp/direto-out.txt 2>&1
RC=$?
cat /tmp/direto-out.txt
if [ $RC -ne 0 ]; then echo "ERRO psql rc=$RC"; exit $RC; fi

echo "== DEPOIS =="
contagens

rm -f /tmp/salvar-direto-cp-1a5.sql
echo "DIRETO_OK"
echo "== FIM $(date -Is) =="
