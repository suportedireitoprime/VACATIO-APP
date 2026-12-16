-- Busca por termo nos artigos, slugs e pesos por artigo.
-- Pedido de Mason em 2026-12-16: digitar furto traz os artigos que
-- tratam de furto ordenados por peso, nao so a lei. Briga, na linguagem
-- da pessoa, traz rixa, lesao corporal, vias de fato e ameaca.
-- Populacao: scripts/gerar-busca-artigos.mjs gera o indice do app e o
-- SQL de carga desta tabela a partir de vade_mecum_artigos.
begin;

create table if not exists public.artigo_busca_slugs (
  artigo_id uuid primary key,
  lei_id uuid not null,
  lei_slug text not null,
  numero text not null,
  tema text not null,
  trecho text,
  peso_base integer not null default 0,
  slugs jsonb not null default '[]'::jsonb,
  updated_at timestamptz not null default now()
);

create index if not exists artigo_busca_slugs_lei_idx
  on public.artigo_busca_slugs (lei_slug, numero);
create index if not exists artigo_busca_slugs_slugs_idx
  on public.artigo_busca_slugs using gin (slugs);

alter table public.artigo_busca_slugs enable row level security;

drop policy if exists artigo_busca_slugs_leitura_publica on public.artigo_busca_slugs;
create policy artigo_busca_slugs_leitura_publica
  on public.artigo_busca_slugs for select to anon, authenticated using (true);

grant select on public.artigo_busca_slugs to anon, authenticated;

-- Busca por termo ordenada por peso: slug exato vale o dobro, tema
-- igual ou contendo o termo soma, peso_base entra no fim.
create or replace function public.buscar_artigos_termo(_termo text, _limit integer default 30)
returns table (
  lei_slug text,
  lei_nome text,
  numero text,
  tema text,
  trecho text,
  score integer
)
language sql
stable
security definer
set search_path = public
as $$
  with q as (
    select
      lower(translate(trim(_termo),
        'áàâãäéèêëíìîïóòôõöúùûüçñÁÀÂÃÄÉÈÊËÍÌÎÏÓÒÔÕÖÚÙÛÜÇÑ',
        'aaaaaeeeeiiiiooooouuuucnAAAAAEEEEIIIIOOOOOUUUUCN')) as termo
  ),
  pontuado as (
    select
      a.lei_slug,
      l.nome as lei_nome,
      a.numero,
      a.tema,
      a.trecho,
      a.peso_base,
      (
        coalesce((
          select sum(case when s->>'slug' = replace(q.termo, ' ', '-')
                          then (s->>'peso')::integer * 2
                          else (s->>'peso')::integer end)
          from jsonb_array_elements(a.slugs) s
          where s->>'slug' = replace(q.termo, ' ', '-')
             or s->>'slug' = any (string_to_array(q.termo, ' '))
        ), 0)
        + case
            when lower(translate(a.tema,
              'áàâãäéèêëíìîïóòôõöúùûüçñÁÀÂÃÄÉÈÊËÍÌÎÏÓÒÔÕÖÚÙÛÜÇÑ',
              'aaaaaeeeeiiiiooooouuuucnAAAAAEEEEIIIIOOOOOUUUUCN')) = q.termo then 120
            when lower(translate(a.tema,
              'áàâãäéèêëíìîïóòôõöúùûüçñÁÀÂÃÄÉÈÊËÍÌÎÏÓÒÔÕÖÚÙÛÜÇÑ',
              'aaaaaeeeeiiiiooooouuuucnAAAAAEEEEIIIIOOOOOUUUUCN')) like '%' || q.termo || '%' then 70
            else 0
          end
        + a.peso_base
      ) as score
    from public.artigo_busca_slugs a
    join public.vade_mecum_leis l on l.id = a.lei_id
    cross join q
    where length(q.termo) >= 3
  )
  select lei_slug, lei_nome, numero, tema, trecho, score
  from pontuado
  where score > peso_base
  order by score desc
  limit greatest(1, least(coalesce(_limit, 30), 100));
$$;

grant execute on function public.buscar_artigos_termo(text, integer) to anon, authenticated;

commit;
