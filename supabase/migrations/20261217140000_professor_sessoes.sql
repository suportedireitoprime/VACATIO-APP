-- Controle das sessoes do Professor: trava de 5 minutos por conversa.
create table if not exists public.professor_sessoes (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  iniciado_em timestamptz not null default now(),
  encerrado_em timestamptz,
  segundos integer not null default 0 check (segundos >= 0 and segundos <= 300),
  motivo text
);
create index if not exists professor_sessoes_user_data_idx
  on public.professor_sessoes (user_id, iniciado_em desc);
alter table public.professor_sessoes enable row level security;
drop policy if exists professor_sessoes_propria on public.professor_sessoes;
create policy professor_sessoes_propria on public.professor_sessoes
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
