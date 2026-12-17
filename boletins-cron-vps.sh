#!/bin/bash
# Conferencia e instalacao idempotente do agendamento dos Boletins na VPS.
# Rodar dentro da VPS pelo Oracle Run Command. Nao contem segredo.
# Erro: boletim-juridico-gerar e boletim-noticias-gerar nao aparecem em
# nenhuma migration de cron. A migration 20261215193000 apagou jobs que
# apontavam para o Supabase Cloud antigo e recriou os conhecidos, mas os
# boletins ficaram de fora. Causa provavel: job criado a mao no Cloud,
# nunca versionado, perdido na migracao para a VPS.
# Este roteiro imprime crontab e pg_cron antes, instala os dois jobs no
# pg_cron apontando para api.vacatio.com.br, imprime depois e o marcador.
# Horarios: juridico 9h e noticias 21h America/Sao_Paulo.
# pg_cron roda em UTC: 9h BRT = 12h UTC, 21h BRT = 0h UTC do dia seguinte.
set -u
echo "== INICIO BOLETINS-CRON $(date -Is) usuario=$(whoami) fuso=$(cat /etc/timezone 2>/dev/null || echo '?') =="
date
TZ=America/Sao_Paulo date

DB=$(docker ps --format '{{.Names}}' | grep -x 'supabase-db' | head -n 1)
echo "DB_CONTAINER=$DB"
[ -n "$DB" ] || { echo "ERRO conteiner supabase-db nao achado"; docker ps --format '{{.Names}} {{.Image}}'; exit 1; }
docker exec "$DB" sh -c 'command -v psql' >/dev/null || { echo "ERRO psql nao existe no conteiner"; exit 1; }

psql_vps() { docker exec -i "$DB" psql -U postgres -d postgres -v ON_ERROR_STOP=1 "$@"; }

echo "== CRONTAB DO SERVIDOR ANTES =="
crontab -l 2>&1 || echo "(sem crontab do usuario)"
sudo -n crontab -l 2>&1 || echo "(sem crontab root ou sem sudo sem senha)"
ls -la /etc/cron.d/ 2>/dev/null | head -20
grep -ri "boletim" /etc/cron.d/ /etc/crontab 2>/dev/null || echo "(nenhum boletim no crontab do servidor)"

echo "== PG_CRON ANTES, TODOS OS JOBS =="
psql_vps -At -F'|' <<'SQL'
SELECT 'job', jobid, jobname, schedule, active, left(command, 160) FROM cron.job ORDER BY jobname;
SQL

echo "== CONFIG E ULTIMOS BOLETINS ANTES =="
psql_vps -At -F'|' <<'SQL'
SELECT 'config', ativo, horario_geracao, noticias_ativo, noticias_horario, noticias_max_itens FROM public.boletim_config;
SELECT 'boletim', data_ref, tipo, status, created_at FROM public.boletins_juridicos ORDER BY created_at DESC LIMIT 8;
SELECT 'ultima_execucao_cron', j.jobname, d.status, d.start_time, left(coalesce(d.return_message,''), 120)
FROM cron.job_run_details d JOIN cron.job j ON j.jobid = d.jobid
WHERE j.jobname ILIKE '%boletim%' ORDER BY d.start_time DESC LIMIT 10;
SQL

echo "== INSTALANDO JOBS, IDEMPOTENTE =="
psql_vps <<'SQL'
CREATE EXTENSION IF NOT EXISTS pg_cron;
CREATE EXTENSION IF NOT EXISTS pg_net;
DO $$ DECLARE n text; BEGIN
  FOREACH n IN ARRAY ARRAY['boletim-juridico-09brt','boletim-noticias-21brt']
  LOOP BEGIN PERFORM cron.unschedule(n); EXCEPTION WHEN OTHERS THEN NULL; END; END LOOP;
END $$;
SELECT cron.schedule('boletim-juridico-09brt','0 12 * * *',$$SELECT net.http_post(url:='https://api.vacatio.com.br/functions/v1/boletim-juridico-gerar',headers:='{"Content-Type":"application/json"}'::jsonb,body:='{"origem":"cron"}'::jsonb,timeout_milliseconds:=540000)$$);
SELECT cron.schedule('boletim-noticias-21brt','0 0 * * *',$$SELECT net.http_post(url:='https://api.vacatio.com.br/functions/v1/boletim-noticias-gerar',headers:='{"Content-Type":"application/json"}'::jsonb,body:='{"origem":"cron"}'::jsonb,timeout_milliseconds:=540000)$$);
SQL
[ $? -eq 0 ] || { echo "ERRO instalacao dos jobs falhou"; exit 1; }

echo "== PG_CRON DEPOIS, SO BOLETINS =="
psql_vps -At -F'|' <<'SQL'
SELECT 'job', jobid, jobname, schedule, active, command FROM cron.job WHERE jobname ILIKE '%boletim%' ORDER BY jobname;
SQL

echo "== CRONTAB DO SERVIDOR DEPOIS =="
crontab -l 2>&1 || echo "(sem crontab do usuario)"

QTD=$(psql_vps -At <<'SQL'
SELECT count(*) FROM cron.job WHERE active AND jobname IN ('boletim-juridico-09brt','boletim-noticias-21brt') AND command ILIKE '%api.vacatio.com.br%';
SQL
)
echo "JOBS_BOLETINS_ATIVOS_VPS=$QTD"
if [ "$QTD" = "2" ]; then
  echo "BOLETINS_CRON_OK juridico 12h UTC = 9h BRT, noticias 0h UTC = 21h BRT, destino api.vacatio.com.br"
else
  echo "ERRO jobs dos boletins nao fecharam em 2 ativos na VPS"
  exit 1
fi
echo "== FIM $(date -Is) =="
