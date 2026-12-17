-- Push blog, deduplicacao por tema e deep link do artigo, 2026-12-16.
-- Erro: grade mandava url /blog sem o id e escolhia o proximo artigo nao
-- visto da lista ordenada por data, todos da mesma categoria no topo,
-- entao 9h e 19h saiam do mesmo assunto e o clique caia na lista.
alter table public.push_content_history
  add column if not exists content_tema text,
  add column if not exists content_url text;
create index if not exists push_hist_user_tema_dia
  on public.push_content_history(user_id, content_type, content_tema, sent_at desc);

-- Preenche o tema e o link dos envios de blog ja gravados, para a janela
-- do dia e dos 7 dias valer tambem para o historico existente.
update public.push_content_history h
set content_tema = coalesce(h.content_tema, p.categoria),
    content_url = coalesce(h.content_url, '/blog?post=' || h.content_id)
from public.blog_edicao_posts p
where h.content_type = 'blog' and p.id = h.content_id
  and (h.content_tema is null or h.content_url is null);
