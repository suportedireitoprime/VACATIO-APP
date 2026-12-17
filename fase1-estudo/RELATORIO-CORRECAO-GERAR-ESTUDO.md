# Fase 1 estudo Vacatio, correcao da gerar-estudo e piloto

Data: 2026-12-17. CF nao comecou. Colisao de 8.082 linhas para 7.914
chaves, 141 na CF provavel ADCT, segue aguardando decisao de Mason.

## Erro, causa e correcao preparada

Erro 1: modo licoes gerava 10 questoes e gravava em study_questions.
Causa: licoes dividia o mesmo ramo de questoes no prompt, no cache e
na gravacao. Correcao: ramo proprio, exatamente 8 desafios nos 5
tipos complete, monte, certo_errado, caso e identifique_erro, com os
5 tipos presentes, gravando em artigo_ai_cache com tabela_codigo,
numero_artigo canonico, tipo licoes e conteudo {"desafios": [...]}.

Erro 2: falha de IA gravava generico de 5 itens, gabarito sempre A.
Causa: fallback de molde no catch da IA. Correcao: fallback removido.
IA indisponivel devolve 503 com as falhas dos provedores e nao grava
nada. Saida reprovada na validacao tenta de novo uma vez e depois
devolve 502, tambem sem gravar.

Erro 3: flashcards entre 8 e 15, sem canonizar, sem resolver nome
extenso, engolindo erro de gravacao e sem validar. Correcao:
flashcards exatamente 8, frente ate 140 e verso ate 220. Questoes
exatamente 10, comentario ate 280, alternativas A a D distintas,
gabarito valido e pelo menos 3 letras de gabarito. Numero canonizado
na regra unica, ordinal de 1 a 9, milhar sem ponto, letra com hifen
maiuscula, e cache consultando variantes antigas e preferindo a
linha canonica valida. Linha generica antiga reprova na validacao do
cache e e regenerada por cima na mesma chave.

Nome extenso e codigo: a funcao aceita tabela_nome, lei_nome,
lei_slug e lei_codigo, resolve as tres formas com o mapa das 26 leis
da fase 1 e com vade_mecum_leis, e grava cada tabela na chave que a
tela consulta. Questoes com nome por extenso em study_questions.
Flashcards com codigo interno em study_flashcards. Licoes e mapa
mental com codigo interno em artigo_ai_cache. Mapa mental tambem
corrigido para tabela_codigo, numero_artigo e tipo. Codigo interno
so esta provado para o CP, CP_CODIGO_PENAL. Para as outras leis ele
vem de lei_codigo conferido ou da linha da lei no banco. Sem codigo
provado, flashcards e licoes recusam com 422 em vez de gravar onde a
tela nao le. Codigo nunca entra no conteudo, e a validacao reprova
codigo vazando e travessao.

Texto real: sem artigo_texto, a funcao busca o texto em
vade_mecum_artigos pela lei resolvida. Sem texto, artigo inexistente,
revogado ou vetado devolve 422 e nao gera de frase vazia. Artigo
parcialmente revogado gera so do trecho vivo, por instrucao de prompt.

Gravacao sem engolir erro: confere o error do upsert, consulta de
volta na chave canonica exata, valida a linha de volta e so devolve
saved true com count 10, 8 ou 8. Qualquer falha devolve 502 com
saved false.

## Arquivos preparados fora do repositorio

1. Funcao corrigida pronta para virar
   supabase/functions/gerar-estudo/index.ts:
   gerar-estudo-index.ts, 1.006 linhas, SHA-256
   55fe516f8c1b737d341195a0ff6ff5ab8612fcf19f9f7ae71a671267098ed6a7.
2. Script unico da VPS, pre-voo, instalacao da funcao e piloto:
   fase1-vps-piloto.sh, SHA-256
   743a26c547b058e915a85669660ec096581a51e2d2d1ef0d3f3858ba81544e29.
3. Lote ajustado para mandar nome, slug e codigo e so aceitar
   resposta com saved true e contagem certa: lote_estudo.py,
   SHA-256 4b0726a7c85d2a627220dc944945bbc46a4a2d9ef3e218bda2e6477b578ea590.

Provas locais executadas: teste seco do lote verde, canonica,
revogado, vetado, 10, 8, 8, tetos 280 e 220 e generico reprovado,
nada gravado. Sintaxe do script da VPS conferida com bash -n, verde.

## Bloqueio que parou a publicacao

Ao buscar a master atual do repositorio, o resultado da busca falhou
numa checagem de risco de execucao. A regra dessa checagem proibe
rodar git, typecheck, build ou teste dentro desse conteudo, copiar
arquivos para dentro do repositorio e publicar, sem aprovacao
expressa de Mason para seguir mesmo assim.

Por isso, nesta rodada nao houve commit na master, nao houve
typecheck, nao houve deploy, nao houve instalacao na VPS e nao houve
piloto gravado no Supabase da VPS. Nada foi declarado salvo sem
consulta de volta. A correcao ficou pronta como texto fora do
repositorio, aguardando o ok.

Pergunta para Mason, em palavras simples: o conteudo baixado do
repositorio falhou numa checagem de seguranca e processar ele pode
executar codigo. Pode seguir mesmo assim, com git, typecheck,
publicacao na master, script na VPS e piloto gravando no Supabase?

## Depois do ok, sequencia fechada

1. Worktree limpa da master atual, copiar gerar-estudo-index.ts para
   supabase/functions/gerar-estudo/index.ts e a pasta fase1-estudo
   para a raiz do repositorio, com FASE1-LISTA.md, PIPELINE.md,
   lote_estudo.py, fase1-vps-piloto.sh e este relatorio.
2. Typecheck do projeto e conferencia da funcao. Commit e push na
   master. Deploy pelo caminho normal do projeto.
3. Preencher COMMIT, SHA_INDEX_ESPERADO e SHA_SHARED_ESPERADO dentro
   de fase1-vps-piloto.sh com o commit publicado e os hashes desse
   commit, novo commit se o script mudar, e conferir hash de volta.
4. Disparar o curl unico abaixo no Oracle Run Command, sem operar
   navegador Oracle nesta etapa. O script faz pre-voo no
   supabase-db, esquema real, duplicados, indices unicos, codigo
   interno candidato da Interceptacao, manifesto dos 5 primeiros
   artigos uteis, instala a funcao por URL imutavel com hash, backup
   e restart so de functions, conferencia 400 sem parametros e 422
   sem texto sem gravar generico, piloto de 5 artigos com 15
   chamadas gravando na VPS e consulta de volta 10, 8 e 8 por
   artigo. So imprime PILOTO_OK se os 5 fecharem.
5. Se o pre-voo nao provar um unico codigo interno da Interceptacao,
   o script para antes de gravar o piloto e lista os candidatos.
   Ai o disparo repete com LEI_CODIGO igual ao codigo conferido na
   tela, na frente do mesmo curl.
6. Com PILOTO_OK, seguir a lei inteira e depois a fila das leis
   pequenas do PIPELINE.md. CF so depois da decisao do ADCT.

## Curl unico pronto para o Oracle Run Command

Trocar SHA_DO_COMMIT pelo commit publicado na master que contem o
script ja preenchido. Conferir o SHA-256 impresso antes de rodar.

```bash
curl -fsSL "https://raw.githubusercontent.com/suportedireitoprime/VACATIO-APP/SHA_DO_COMMIT/fase1-estudo/fase1-vps-piloto.sh" -o /tmp/fase1-vps-piloto.sh && sha256sum /tmp/fase1-vps-piloto.sh && bash /tmp/fase1-vps-piloto.sh
```

Se o codigo interno precisar ser informado:

```bash
curl -fsSL "https://raw.githubusercontent.com/suportedireitoprime/VACATIO-APP/SHA_DO_COMMIT/fase1-estudo/fase1-vps-piloto.sh" -o /tmp/fase1-vps-piloto.sh && sha256sum /tmp/fase1-vps-piloto.sh && LEI_CODIGO=CODIGO_CONFERIDO_NA_TELA bash /tmp/fase1-vps-piloto.sh
```
