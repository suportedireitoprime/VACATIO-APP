-- Favoritos e recentes de Pílulas, guardados por pessoa.
-- Pedido de Mason em 2026-12-16: seções Favoritos e Recentes na página
-- Pílulas, com tabelas no Supabase para guardar para a pessoa.
-- Cada linha guarda o retrato mínimo da pílula para montar o card direto,
-- sem depender de catálogo. RLS: cada pessoa só lê e escreve o que é dela,
-- nada de escrita anônima. Idempotente, pode rodar de novo sem quebrar.

create table if not exists public.pilulas_favoritos (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  pilula_id text not null check (char_length(pilula_id) between 1 and 120),
  lei_id text not null check (char_length(lei_id) between 1 and 60),
  lei_nome text not null check (char_length(lei_nome) between 1 and 160),
  artigo_numero text not null check (char_length(artigo_numero) between 1 and 30),
  artigo_rotulo text not null check (char_length(artigo_rotulo) between 1 and 60),
  titulo text not null check (char_length(titulo) between 1 and 200),
  cor text not null default '#5B3DF0' check (char_length(cor) between 1 and 30),
  duracao text check (duracao is null or char_length(duracao) <= 40),
  audio_url text check (audio_url is null or char_length(audio_url) <= 600),
  created_at timestamptz not null default now(),
  unique (user_id, pilula_id)
);

create table if not exists public.pilulas_recentes (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  pilula_id text not null check (char_length(pilula_id) between 1 and 120),
  lei_id text not null check (char_length(lei_id) between 1 and 60),
  lei_nome text not null check (char_length(lei_nome) between 1 and 160),
  artigo_numero text not null check (char_length(artigo_numero) between 1 and 30),
  artigo_rotulo text not null check (char_length(artigo_rotulo) between 1 and 60),
  titulo text not null check (char_length(titulo) between 1 and 200),
  cor text not null default '#5B3DF0' check (char_length(cor) between 1 and 30),
  duracao text check (duracao is null or char_length(duracao) <= 40),
  audio_url text check (audio_url is null or char_length(audio_url) <= 600),
  created_at timestamptz not null default now(),
  ultimo_acesso_em timestamptz not null default now(),
  unique (user_id, pilula_id)
);

create index if not exists pilulas_favoritos_user_created_idx
  on public.pilulas_favoritos (user_id, created_at desc);
create index if not exists pilulas_recentes_user_acesso_idx
  on public.pilulas_recentes (user_id, ultimo_acesso_em desc);

alter table public.pilulas_favoritos enable row level security;
alter table public.pilulas_recentes enable row level security;

revoke all on public.pilulas_favoritos from anon;
revoke all on public.pilulas_recentes from anon;
grant select, insert, update, delete on public.pilulas_favoritos to authenticated;
grant select, insert, update, delete on public.pilulas_recentes to authenticated;

drop policy if exists pilulas_favoritos_select_own on public.pilulas_favoritos;
create policy pilulas_favoritos_select_own on public.pilulas_favoritos
  for select to authenticated using (auth.uid() = user_id);
drop policy if exists pilulas_favoritos_insert_own on public.pilulas_favoritos;
create policy pilulas_favoritos_insert_own on public.pilulas_favoritos
  for insert to authenticated with check (auth.uid() = user_id);
drop policy if exists pilulas_favoritos_update_own on public.pilulas_favoritos;
create policy pilulas_favoritos_update_own on public.pilulas_favoritos
  for update to authenticated using (auth.uid() = user_id) with check (auth.uid() = user_id);
drop policy if exists pilulas_favoritos_delete_own on public.pilulas_favoritos;
create policy pilulas_favoritos_delete_own on public.pilulas_favoritos
  for delete to authenticated using (auth.uid() = user_id);

drop policy if exists pilulas_recentes_select_own on public.pilulas_recentes;
create policy pilulas_recentes_select_own on public.pilulas_recentes
  for select to authenticated using (auth.uid() = user_id);
drop policy if exists pilulas_recentes_insert_own on public.pilulas_recentes;
create policy pilulas_recentes_insert_own on public.pilulas_recentes
  for insert to authenticated with check (auth.uid() = user_id);
drop policy if exists pilulas_recentes_update_own on public.pilulas_recentes;
create policy pilulas_recentes_update_own on public.pilulas_recentes
  for update to authenticated using (auth.uid() = user_id) with check (auth.uid() = user_id);
drop policy if exists pilulas_recentes_delete_own on public.pilulas_recentes;
create policy pilulas_recentes_delete_own on public.pilulas_recentes
  for delete to authenticated using (auth.uid() = user_id);

comment on table public.pilulas_favoritos is 'Pílulas favoritas de cada pessoa, seção Favoritos da página Pílulas.';
comment on table public.pilulas_recentes is 'Últimas pílulas ouvidas de cada pessoa, seção Recentes da página Pílulas.';
