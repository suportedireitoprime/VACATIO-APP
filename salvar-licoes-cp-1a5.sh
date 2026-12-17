#!/bin/bash
# Grava Licoes arts 1 a 5 CP em artigo_ai_cache tipo licoes, chave canonica,
# e apaga linhas genericas de questoes que poluiram a chave.
set -u
echo "== INICIO LICOES $(date -Is) usuario=$(whoami) =="
SQL_URL="https://raw.githubusercontent.com/suportedireitoprime/VACATIO-APP/30058b06480d024aa9cb2ad3a4b9928c46f5f194/salvar-licoes-cp-1a5.sql"
SQL_SHA="4cc6138bcb89704ce9252621f3bc1323ea79afe18bbf95fa1bbc554e91fba0f1"
curl -fsSL "$SQL_URL" -o /tmp/salvar-licoes-cp-1a5.sql || { echo "ERRO download SQL"; exit 1; }
CALC=$(sha256sum /tmp/salvar-licoes-cp-1a5.sql | awk '{print $1}')
echo "SQL_SHA_ESPERADO=$SQL_SHA CALCULADO=$CALC"
if [ "$CALC" != "$SQL_SHA" ]; then echo "ERRO sha SQL"; exit 1; fi
DB=""
CANDIDATOS=$(docker ps --format '{{.Names}} {{.Image}}' | awk '$1 == "supabase-db" || $2 ~ /^supabase\/postgres:/ {print $1}')
for C in $CANDIDATOS; do
  case "$C" in *meta*) continue;; esac
  if docker exec "$C" sh -c 'command -v psql >/dev/null 2>&1'; then DB="$C"; break; fi
done
if [ -z "$DB" ]; then echo "ERRO container db com psql nao achado"; exit 1; fi
echo "DB_CONTAINER=$DB"
contagens() {
  docker exec -i "$DB" psql -U postgres -d postgres -At -F'|' <<'SQL'
SELECT 'licoes', numero_artigo, length(conteudo::text) FROM public.artigo_ai_cache WHERE tabela_codigo='CP_CODIGO_PENAL' AND tipo='licoes' ORDER BY numero_artigo;
SELECT 'questoes', tabela_nome, artigo_numero, jsonb_array_length(questions::jsonb) FROM public.study_questions WHERE (tabela_nome IN ('Código Penal','CP_CODIGO_PENAL')) AND artigo_numero IN ('1','2','3','4','5','1º','2º','3º','4º','5º') ORDER BY tabela_nome, artigo_numero;
SELECT 'flashcards', tabela_nome, artigo_numero, jsonb_array_length(cards::jsonb) FROM public.study_flashcards WHERE tabela_nome='CP_CODIGO_PENAL' ORDER BY artigo_numero;
SQL
}
echo "== ANTES =="; contagens
docker exec -i "$DB" psql -U postgres -d postgres -v ON_ERROR_STOP=1 < /tmp/salvar-licoes-cp-1a5.sql
RC=$?
if [ $RC -ne 0 ]; then echo "ERRO psql rc=$RC"; exit $RC; fi
echo "== DEPOIS =="; contagens
rm -f /tmp/salvar-licoes-cp-1a5.sql
echo "LICOES_OK"
echo "== FIM $(date -Is) =="
