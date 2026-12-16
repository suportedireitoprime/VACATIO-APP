BEGIN;
UPDATE public.artigo_ai_cache SET conteudo = to_jsonb('Ninguém pode ser punido por algo que não era **crime** quando foi feito.'::text) WHERE tabela_codigo='CP_CODIGO_PENAL' AND numero_artigo='1º' AND tipo='ideia';
UPDATE public.artigo_ai_cache SET conteudo = to_jsonb('Lei nova que ajuda a pessoa **volta no tempo**, lei que prejudica não.'::text) WHERE tabela_codigo='CP_CODIGO_PENAL' AND numero_artigo='2º' AND tipo='ideia';
UPDATE public.artigo_ai_cache SET conteudo = to_jsonb('Lei temporária ou de emergência **continua valendo** para o fato cometido enquanto ela existia, mesmo depois que ela acaba.'::text) WHERE tabela_codigo='CP_CODIGO_PENAL' AND numero_artigo='3º' AND tipo='ideia';
UPDATE public.artigo_ai_cache SET conteudo = to_jsonb('O crime conta como feito no **momento da ação**, mesmo que o resultado venha depois.'::text) WHERE tabela_codigo='CP_CODIGO_PENAL' AND numero_artigo='4º' AND tipo='ideia';
UPDATE public.artigo_ai_cache SET conteudo = to_jsonb('Crime cometido no Brasil é julgado pela **lei brasileira**, respeitando tratados e imunidades.'::text) WHERE tabela_codigo='CP_CODIGO_PENAL' AND numero_artigo='5º' AND tipo='ideia';
COMMIT;
SELECT numero_artigo, length(conteudo::text) AS tamanho, conteudo FROM public.artigo_ai_cache WHERE tabela_codigo='CP_CODIGO_PENAL' AND tipo='ideia' ORDER BY numero_artigo;
SELECT count(*) AS ideias_longas_restantes FROM public.artigo_ai_cache WHERE tipo='ideia' AND length(conteudo::text) > 220;
