#!/bin/bash
# Aplica a migration de favoritos e recentes de Pilulas no Postgres da VPS
# e confere tabelas, RLS e politicas. Nao imprime chave nem segredo.
# Uso no Oracle Run Command, depois do merge na master:
# curl -fsSL https://raw.githubusercontent.com/suportedireitoprime/VACATIO-APP/7f9ba04ae6a8b28da1a5ed1506e1c63483546bf4/supabase/migrations/20261216174200_pilulas_favoritos_recentes.sql -o /tmp/pilulas_fav_rec.sql
# e rodar este script, ou colar o conteudo dele no Run Command.
set -u
echo "== INICIO $(date -Is) usuario=$(whoami) =="
SQL_URL="https://raw.githubusercontent.com/suportedireitoprime/VACATIO-APP/7f9ba04ae6a8b28da1a5ed1506e1c63483546bf4/supabase/migrations/20261216174200_pilulas_favoritos_recentes.sql"
curl -fsSL "$SQL_URL" -o /tmp/pilulas_fav_rec.sql || { echo "ERRO download migration"; exit 1; }
echo "f40fdcb4172e868604032e96331a5b8d180f1a1495e34822c1ddd592af927de9  /tmp/pilulas_fav_rec.sql" | sha256sum -c - || { echo "ERRO sha migration"; exit 1; }

DB=""
for nome in $(docker ps --format '{{.Names}}'); do
  if [ "$nome" = "supabase-db" ]; then DB="$nome"; break; fi
done
if [ -z "$DB" ]; then
  for nome in $(docker ps --format '{{.Names}} {{.Image}}' | awk '$2 ~ /^supabase\/postgres:/ {print $1}'); do
    if docker exec "$nome" sh -c 'command -v psql' >/dev/null 2>&1; then DB="$nome"; break; fi
  done
fi
if [ -z "$DB" ]; then echo "ERRO container db com psql nao achado"; docker ps --format '{{.Names}} {{.Image}}'; exit 1; fi
echo "DB_CONTAINER=$DB"
docker exec "$DB" sh -c 'command -v psql' || { echo "ERRO psql ausente em $DB"; exit 1; }

docker exec -i "$DB" psql -U postgres -d postgres -v ON_ERROR_STOP=1 < /tmp/pilulas_fav_rec.sql
RC=$?
if [ $RC -ne 0 ]; then echo "ERRO migration rc=$RC"; exit $RC; fi
echo "PILULAS_MIGRATION_OK"

docker exec -i "$DB" psql -U postgres -d postgres -At -F'|' <<'SQL'
SELECT 'tabela', tablename, rowsecurity FROM pg_tables WHERE schemaname='public' AND tablename IN ('pilulas_favoritos','pilulas_recentes') ORDER BY tablename;
SELECT 'politica', tablename, policyname, cmd FROM pg_policies WHERE schemaname='public' AND tablename IN ('pilulas_favoritos','pilulas_recentes') ORDER BY tablename, policyname;
SELECT 'contagem_favoritos', count(*) FROM public.pilulas_favoritos;
SELECT 'contagem_recentes', count(*) FROM public.pilulas_recentes;
SQL
rm -f /tmp/pilulas_fav_rec.sql
echo "== FIM $(date -Is) =="
