-- Todos os cron na VPS, nenhum Supabase Cloud antigo
create extension if not exists pg_cron;
create extension if not exists pg_net;
do $$ declare r record; n text; begin
  for r in select jobid from cron.job where command ilike '%supabase.co%' loop perform cron.unschedule(r.jobid); end loop;
  foreach n in array array['blog-push-manha','blog-push-tarde','blog-push-noite','recalcular-horarios-pico','article-reminders-tick-1min','personalizada-app','personalizada-app-hora','personalizada-horus-hora','trial-reminders-tick','sync-noticias-oficiais']
  loop begin perform cron.unschedule(n); exception when others then null; end; end loop;
end $$;
select cron.schedule('radar-leis-scrape-7h','0 10 * * *',$$select net.http_post(url:='https://api.vacatio.com.br/functions/v1/scrape-resenha-diaria',headers:='{"Content-Type":"application/json"}'::jsonb,body:='{"origem":"cron","notify":true}'::jsonb,timeout_milliseconds:=120000)$$);
select cron.schedule('radar-leis-scrape-11h','0 14 * * *',$$select net.http_post(url:='https://api.vacatio.com.br/functions/v1/scrape-resenha-diaria',headers:='{"Content-Type":"application/json"}'::jsonb,body:='{"origem":"cron","notify":true}'::jsonb,timeout_milliseconds:=120000)$$);
select cron.schedule('radar-leis-scrape-21h','0 0 * * *',$$select net.http_post(url:='https://api.vacatio.com.br/functions/v1/scrape-resenha-diaria',headers:='{"Content-Type":"application/json"}'::jsonb,body:='{"origem":"cron","notify":true}'::jsonb,timeout_milliseconds:=120000)$$);
select cron.schedule('popular-texto-resenha-3h','30 10,13,16,19,22,1 * * *',$$select net.http_post(url:='https://api.vacatio.com.br/functions/v1/popular-texto-resenha',headers:='{"Content-Type":"application/json"}'::jsonb,body:='{"limit":20}'::jsonb,timeout_milliseconds:=120000)$$);
select cron.schedule('sync-noticias-migalhas-10m','*/10 * * * *',$$select net.http_post(url:='https://api.vacatio.com.br/functions/v1/sync-noticias-migalhas',headers:='{"Content-Type":"application/json"}'::jsonb,body:='{}'::jsonb,timeout_milliseconds:=120000)$$);
select cron.schedule('boletim-leis-matinal-07brt','0 10 * * *',$$select net.http_post(url:='https://api.vacatio.com.br/functions/v1/boletim-leis-matinal',headers:='{"Content-Type":"application/json"}'::jsonb,body:='{}'::jsonb,timeout_milliseconds:=120000)$$);
select cron.schedule('push-grade-2h','0 10,12,14,16,18,20,22,0 * * *',$$select net.http_post(url:='https://api.vacatio.com.br/functions/v1/push-grade-2h',headers:='{"Content-Type":"application/json"}'::jsonb,body:='{}'::jsonb,timeout_milliseconds:=120000)$$);
