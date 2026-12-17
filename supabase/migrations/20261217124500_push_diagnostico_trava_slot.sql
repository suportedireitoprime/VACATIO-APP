-- Diagnostico do push so para admin e trava de um envio por pessoa
-- por slot no dia. Pedido de Mason em 2026-12-17 depois da
-- duplicidade do slot das 11h, dois chamadores da grade ativos.
-- A chave administradora continua so dentro da VPS. Com o login
-- admin da para consultar jobs, envios por slot e duplicidade
-- por API, sem entrar no Oracle.

create or replace function public.admin_push_diagnostico()
returns jsonb language plpgsql security definer set search_path=public as $$
declare r jsonb;
begin
  if not public.is_admin_user(auth.uid()) then raise exception 'sem acesso'; end if;
  select jsonb_build_object(
    'pg_cron_jobs', coalesce((select jsonb_agg(x order by x.jobid) from (
      select jobid, jobname, schedule, active from cron.job) x), '[]'::jsonb),
    'pg_cron_ultimas_execucoes', coalesce((select jsonb_agg(x) from (
      select jobid, status, start_time, end_time
      from cron.job_run_details order by start_time desc limit 30) x), '[]'::jsonb),
    'hoje_por_slot', coalesce((select jsonb_agg(x order by x.slot) from (
      select slot, count(*) envios, count(distinct user_id) pessoas
      from push_content_history
      where (sent_at at time zone 'America/Sao_Paulo')::date
            = (now() at time zone 'America/Sao_Paulo')::date
        and status = 'sent'
      group by slot) x), '[]'::jsonb),
    'duplicados_hoje', coalesce((select jsonb_agg(x) from (
      select slot, user_id, count(*) envios
      from push_content_history
      where (sent_at at time zone 'America/Sao_Paulo')::date
            = (now() at time zone 'America/Sao_Paulo')::date
        and status = 'sent'
      group by slot, user_id having count(*) > 1) x), '[]'::jsonb)
  ) into r;
  return r;
end $$;
grant execute on function public.admin_push_diagnostico() to authenticated;

create table if not exists public.push_slot_claims (
  user_id uuid not null,
  slot text not null,
  claim_date date not null,
  created_at timestamptz not null default now(),
  primary key (user_id, slot, claim_date)
);
alter table public.push_slot_claims enable row level security;

create or replace function public.claim_push_slot(p_user uuid, p_slot text)
returns boolean language plpgsql security definer set search_path=public as $$
begin
  insert into push_slot_claims(user_id, slot, claim_date)
  values (p_user, p_slot, (now() at time zone 'America/Sao_Paulo')::date)
  on conflict do nothing;
  return found;
end $$;
revoke execute on function public.claim_push_slot(uuid, text) from public, anon, authenticated;
