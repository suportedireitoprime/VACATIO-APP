
-- Grade push 2h, historico sem repeticao, logs e metricas 14 dias
create table if not exists public.push_content_history (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null,
  content_type text not null,
  content_id text not null,
  content_title text,
  slot text,
  campaign_id uuid,
  status text not null default 'sent',
  sent_at timestamptz not null default now(),
  opened_at timestamptz,
  completed_at timestamptz,
  dwell_seconds int not null default 0,
  returned_at timestamptz,
  error_code text,
  error_message text,
  created_at timestamptz not null default now(),
  unique(user_id, content_type, content_id)
);
create index if not exists push_hist_user_type on public.push_content_history(user_id, content_type, sent_at desc);
create index if not exists push_hist_sent on public.push_content_history(sent_at desc);
create table if not exists public.push_delivery_log (
  id bigint generated always as identity primary key,
  user_id uuid, content_type text, content_id text, slot text, campaign_id uuid,
  status text not null, error_code text, error_message text,
  created_at timestamptz not null default now()
);
create index if not exists push_log_created on public.push_delivery_log(created_at desc);
create index if not exists push_log_status on public.push_delivery_log(status, created_at desc);
alter table public.push_content_history enable row level security;
alter table public.push_delivery_log enable row level security;
drop policy if exists push_hist_admin on public.push_content_history;
create policy push_hist_admin on public.push_content_history for select using (public.is_admin_user(auth.uid()));
drop policy if exists push_log_admin on public.push_delivery_log;
create policy push_log_admin on public.push_delivery_log for select using (public.is_admin_user(auth.uid()));

create or replace function public.admin_push_metricas_14d()
returns jsonb language plpgsql security definer set search_path=public as $$
declare r jsonb;
begin
  if not public.is_admin_user(auth.uid()) then raise exception 'sem acesso'; end if;
  select jsonb_build_object(
   'resumo', (select jsonb_build_object(
      'enviados', count(*) filter(where status='sent'),
      'erros', count(*) filter(where status='error'),
      'taxa_erro', case when count(*)=0 then 0 else round(100.0*count(*) filter(where status='error')/count(*),2) end,
      'clicaram', count(distinct user_id) filter(where opened_at is not null),
      'concluiram', count(*) filter(where completed_at is not null),
      'voltaram', count(*) filter(where returned_at is not null),
      'tempo_medio_seg', coalesce(round(avg(dwell_seconds) filter(where dwell_seconds>0)),0)
    ) from push_content_history where sent_at >= now()-interval '14 days'),
   'por_dia', coalesce((select jsonb_agg(x order by x.dia) from (
      select sent_at::date dia, count(*) filter(where status='sent') enviados,
        count(*) filter(where status='error') erros,
        case when count(*)=0 then 0 else round(100.0*count(*) filter(where status='error')/count(*),2) end taxa_erro,
        count(*) filter(where opened_at is not null) abertos,
        count(*) filter(where completed_at is not null) concluidos,
        coalesce(round(avg(dwell_seconds) filter(where dwell_seconds>0)),0) tempo_medio_seg
      from push_content_history where sent_at >= now()-interval '14 days' group by 1) x),'[]'::jsonb),
   'por_tipo', coalesce((select jsonb_agg(x) from (
      select content_type tipo, count(*) enviados, count(*) filter(where opened_at is not null) abertos,
        count(*) filter(where completed_at is not null) concluidos,
        count(*) filter(where status='error') erros,
        coalesce(round(avg(dwell_seconds) filter(where dwell_seconds>0)),0) tempo_medio_seg
      from push_content_history where sent_at >= now()-interval '14 days' group by 1 order by 2 desc) x),'[]'::jsonb),
   'por_horario', coalesce((select jsonb_agg(x order by x.slot) from (
      select slot, count(*) enviados, count(*) filter(where opened_at is not null) abertos,
        count(*) filter(where status='error') erros
      from push_content_history where sent_at >= now()-interval '14 days' group by 1) x),'[]'::jsonb),
   'quem_clicou', coalesce((select jsonb_agg(x) from (
      select h.user_id, p.display_name nome, h.content_type tipo, h.content_title titulo,
        h.opened_at, h.dwell_seconds tempo_seg, h.completed_at, h.returned_at
      from push_content_history h left join profiles p on p.id=h.user_id
      where h.opened_at >= now()-interval '14 days' order by h.opened_at desc limit 100) x),'[]'::jsonb),
   'logs', coalesce((select jsonb_agg(x) from (
      select created_at, status, slot, content_type tipo, content_id, error_code, error_message
      from push_delivery_log where created_at >= now()-interval '14 days'
      order by created_at desc limit 200) x),'[]'::jsonb),
   'erros_por_codigo', coalesce((select jsonb_agg(x) from (
      select coalesce(error_code,'sem_codigo') codigo, count(*) total
      from push_delivery_log where status='error' and created_at >= now()-interval '14 days'
      group by 1 order by 2 desc) x),'[]'::jsonb)
  ) into r;
  return r;
end $$;
grant execute on function public.admin_push_metricas_14d() to authenticated;

-- desliga quebrados/desnecessarios se existirem no pg_cron
do $$ declare n text; begin
  if exists(select 1 from pg_extension where extname='pg_cron') then
    foreach n in array array['blog-push-manha','blog-push-tarde','blog-push-noite','recalcular-horarios-pico','article-reminders-tick-1min','personalizada-app','trial-reminders-tick']
    loop begin perform cron.unschedule(n); exception when others then null; end; end loop;
    begin perform cron.unschedule('push-grade-2h'); exception when others then null; end;
    perform cron.schedule('push-grade-2h','0 10,12,14,16,18,20,22,0 * * *',
      $c$select net.http_post(url:='https://api.vacatio.com.br/functions/v1/push-grade-2h',
        headers:='{"Content-Type":"application/json"}'::jsonb, body:='{}'::jsonb)$c$);
  end if;
end $$;
