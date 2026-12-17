# Fase 1 Vacatio estudo, pipeline de produção em lote

Data da auditoria: 2026-12-17. Escopo de Mason: 26 leis, 8.082 artigos,
10 questões comentadas com comentário até 280 caracteres, 8 flashcards
com verso até 220, 8 desafios de lição por artigo, direto e reto.
Regra reforçada por Mason: vai salvando no Supabase da VPS. Cada lote
produzido grava direto no Supabase self-hosted da VPS e confere
contagem de volta, nada só local.

## Veredito curto

1. O caminho provado existe: função `gerar-estudo` na VPS gravando com
   service role em `study_questions` e `study_flashcards`, e lições em
   `artigo_ai_cache` tipo `licoes`, provado no piloto CP arts. 1º a 5º.
2. Não disparar o lote de 8.082 com a função como está. Ela tem 6
   defeitos que poluem o banco em escala, listados abaixo.
3. Corrigir a função, rodar piloto de 5 artigos de uma lei pequena
   gravando na VPS, conferir contagem de volta, e só então escalar
   lei por lei com o script idempotente desta pasta.

## Números conferidos

Fonte local: `~/workspace/vacatio/analise-estudo-todas-leis/`
(`fases.json`, `leis-util.json`, `artigos-raw.json`), conferido nesta
auditoria.

| Lei, slug | Nome por extenso | Artigos úteis |
|---|---|---:|
| cf | Constituição Federal | 434 |
| cp | Código Penal | 429 |
| cpp | Código de Processo Penal | 846 |
| cc | Código Civil | 2.083 |
| cpc | Código de Processo Civil | 1.073 |
| clt | Consolidação das Leis do Trabalho | 1.009 |
| ctn | Código Tributário Nacional | 231 |
| cdc | Código de Defesa do Consumidor | 130 |
| estatuto-oab | Estatuto da OAB | 96 |
| codigo-etica-oab-2015 | Código de Ética e Disciplina da OAB (CED 2015) | 84 |
| lei-drogas | Lei de Drogas | 100 |
| lei-lep | Lei de Execução Penal | 219 |
| lei-maria-penha | Lei Maria da Penha | 57 |
| lei-improbidade | Lei de Improbidade Administrativa | 31 |
| lei-licitacoes | Lei de Licitações e Contratos | 208 |
| estatuto-eca | Estatuto da Criança e do Adolescente | 329 |
| ctb | Código de Trânsito Brasileiro | 391 |
| lei-lindb | Lei de Introdução às Normas do Direito Brasileiro | 30 |
| lje | Lei dos Juizados Especiais | 99 |
| lei-mandado-seguranca | Lei do Mandado de Segurança | 29 |
| lei-acao-civil-publica | Lei da Ação Civil Pública | 23 |
| lei-abuso-autoridade | Lei de Abuso de Autoridade | 48 |
| lei-crimes-hediondos | Lei de Crimes Hediondos | 19 |
| lei-lavagem-dinheiro | Lei de Lavagem de Dinheiro | 29 |
| estatuto-desarmamento | Estatuto do Desarmamento | 41 |
| lei-interceptacao-telefonica | Lei de Interceptação Telefônica | 14 |
| Total | 26 leis | 8.082 |

Volume de conteúdo no padrão: 80.820 questões, 64.656 flashcards e
64.656 desafios. Chamadas de IA: 3 por artigo, uma por modo, total
24.246 chamadas no teto, menos o que já estiver válido na VPS.

Alerta de contagem: os 8.082 são linhas úteis brutas. Por chave
canônica são 7.914 chaves únicas. A diferença de 168 é colisão de
número dentro da mesma lei: CF 141, CPP 6, CLT 4, Estatuto da OAB 4,
Lei de Lavagem de Dinheiro 3, CP 2, Lei de Abuso de Autoridade 2 e
1 em LEP, Improbidade, ECA, CTB, Desarmamento e Interceptação.
Causa provável: ADCT e anexos repetindo a numeração do corpo
principal, e artigos repetidos na base. Como a chave de estudo é lei
mais número, duas linhas com o mesmo número disputam a mesma linha de
estudo. Decisão necessária antes da CF: gerar estudo só da primeira
ocorrência de cada número, ou separar ADCT com chave própria e tela
consultando essa chave. Sem decisão, o lote gera 7.914 conjuntos e
reporta 168 artigos como colisão, nunca sobrescreve em silêncio.

Revogado e vetado: no recorte local da fase 1, o campo `revogado`
vem falso em todas as linhas úteis, ou seja, ele não prova nada.
O filtro tem que rodar no texto real do artigo na VPS: texto
começando com revogado ou vetado, ou texto curto demais, fica sem
estudo e entra no relatório como pulado. Artigo parcialmente
revogado, com caput vivo e parágrafo revogado, gera estudo só do
trecho vivo, com instrução no prompt.

## Como a tela lê hoje, chave exata

Conferido em `praticar-questoes-flash-licoes` e `prompts-direto-wt`.

1. Questões: `study_questions`, coluna `questions` em JSON,
   `tabela_nome` com nome da lei por extenso, por exemplo Código
   Penal, e `artigo_numero` canônico. A leitura aceita código e nome
   e variantes do número, e prefere nome extenso com número canônico.
   Escrita sempre no nome por extenso.
2. Flashcards: `study_flashcards`, coluna `cards` em JSON. A leitura
   aceita código e nome, com variantes do número. A escrita atual da
   tela passa o código interno, e o piloto do CP gravou assim e foi
   dado como certo. Manter o código na chave de flashcards para não
   orfanar o que já existe, conferindo o código de cada lei antes do
   lote dela. O código fica só na chave, nunca dentro do conteúdo.
3. Lições: `artigo_ai_cache`, `tabela_codigo` com código interno,
   por exemplo CP_CODIGO_PENAL, `numero_artigo` canônico, `tipo`
   igual a `licoes`, `conteudo` em JSON no formato
   `{"desafios": [...]}`. Cada desafio tem `tipo` entre complete,
   monte, certo_errado, caso e identifique_erro, mais `titulo`,
   `enunciado`, `opcoes` e `correta`, ou `fragmentos` e `ordem` no
   monte, e `comentario`. Piloto provado: CP arts. 1º a 5º, 8
   desafios cada, em `salvar-licoes-cp-1a5.sql`.
   Limite atual: lição salva só aparece pelo caminho do artigo
   aberto, que passa o código. O overlay de lições da lei não passa
   código e cai nas etapas antigas. Corrigir isso é ajuste de tela,
   fora deste lote, mas sem ele parte do conteúdo fica invisível.
4. Chave canônica do número, regra única em `src/lib/chaveArtigo.ts`:
   ordinal só de 1 a 9, 1º a 9º e 1º-A, de 10 em diante sem ordinal,
   milhar sem ponto, 1000 e nunca 1.000 na chave, letra com hífen e
   maiúscula, 121-A. Leitura aceita variantes antigas. Escrita só na
   forma canônica.

## Auditoria da função gerar-estudo

Arquivo auditado:
`prompts-direto-wt/supabase/functions/gerar-estudo/index.ts`, a mesma
versão que `gerar-estudo-vps.sh` instala na VPS com tetos de 280 e
220, conferida por hash e por chamada de conferência com HTTP 400.

O que está certo:

1. Roda no servidor e grava com service role no Supabase da VPS.
   É o caminho de gravação certo, sem depender de escrita do cliente.
2. Prompt de questões pede exatamente 10, comentário direto e reto
   até 280. Prompt de flashcards pede frente até 140 e verso até 220.
3. IA com reserva: Gemini principal, Gemini reserva pelo helper
   `_shared/geminiFetch.ts`, que cai para o OmniRoute com cota
   esgotada, e Lovable Gateway como última tentativa.
4. Cache antes de gerar: se já existe linha na chave recebida,
   devolve sem gastar IA.

Defeitos que bloqueiam o lote em escala:

1. Lição errada. O modo `licoes` gera 10 questões de múltipla
   escolha e grava em `study_questions`, igual ao modo `questoes`.
   Não gera os 8 desafios e não grava em `artigo_ai_cache`. Usar a
   função hoje para lições sobrescreve questões e deixa a lição
   vazia.
2. Genérico salvo como se fosse real. Se a IA falha, a função gera
   5 questões ou 5 flashcards de molde, gabarito sempre A, e grava
   no banco. Em lote, cota esgotada viraria milhares de linhas
   genéricas com cara de prontas. No lote, falha de IA tem que
   falhar, nunca gravar molde.
3. Flashcard sem contagem fixa. O prompt pede entre 8 e 15. O
   padrão é exatamente 8.
4. Chave sem canonizar. A função só tira prefixo do número. Recebe
   1 e grava 1, recebe 1.000 e grava 1.000. O cache dela também
   consulta a forma recebida, então duplica linha e não acha a linha
   canônica que a tela prefere. Canonizar dentro da função, igual a
   `chaveArtigo.ts`, e consultar variantes antes de gerar.
5. Nome extenso não resolve a lei. A busca do texto do artigo tenta
   achar o slug a partir de `tabela_nome`. Com nome por extenso,
   Código Penal, ela não acha o slug cp e o texto vem vazio. Aí a
   função gera a partir de uma frase vazia, sem avisar. No lote,
   mandar sempre `artigo_texto` e `lei_nome`, e a função deve
   recusar gerar sem texto real do artigo.
6. Erro de gravação engolido. Se o upsert falha, a função devolve
   sucesso do mesmo jeito. Também não confere o `error` que o
   cliente do Supabase devolve. No lote, gravação só conta com
   consulta de volta provando.
7. Mapa mental grava em colunas que não existem em
   `artigo_ai_cache`: a função usa `tabela_nome`, `artigo_numero` e
   `modo`, e a tabela usa `tabela_codigo`, `numero_artigo` e `tipo`.
   Fora do escopo da fase 1, mas prova que o esquema real da VPS
   precisa ser conferido antes de gravar, como manda a lição
   registrada em `LICOES-VPS-SUPABASE.md`. Tipos gerados divergem:
   mostram `updated_at` em `study_questions` e na VPS a coluna não
   existe.
8. Sem validação de saída. Nada confere contagem, teto de 280 e
   220, gabarito válido, alternativas distintas, código interno
   vazando no conteúdo ou travessão. Prompt pede, ninguém prova.
9. Sem tratamento de cota. Não distingue erro 429 de outros erros,
   não tem espera progressiva nem pausa entre chamadas. Em lote,
   isso queima as chaves em sequência e cai no genérico do item 2.
10. Revogado e vetado não são filtrados. A função gera estudo para
    qualquer número que receber.

Correções mínimas na função antes do primeiro lote:

1. Modo `licoes` novo: gera exatamente 8 desafios nos 5 tipos da
   tela, grava em `artigo_ai_cache` com `tabela_codigo`,
   `numero_artigo` canônico e `tipo` igual a `licoes`, conteúdo
   `{"desafios": [...]}`.
2. Remover o genérico. IA indisponível devolve erro 503 e não grava
   nada.
3. Flashcards exatamente 8.
4. Canonizar número na entrada e consultar variantes no cache.
5. Recusar sem `artigo_texto` real e recusar texto revogado ou
   vetado, com erro claro.
6. Validar a saída dentro da função antes de gravar: contagem 10, 8
   e 8, comentário até 280, verso até 220, gabarito entre A e D,
   alternativas distintas, sem código interno no conteúdo, sem
   travessão. Reprovou, tenta de novo uma vez e depois devolve erro
   sem gravar.
7. Conferir `error` do upsert e devolver `saved: true` com a
   contagem gravada. Sem isso, o lote trata como não gravado.
8. Prompt reforçado: nome da lei por extenso no enunciado quando
   citar a lei, nunca código interno, nunca inventar parágrafo,
   inciso, pena ou prazo que não esteja no texto, direto e reto.

## Desenho do lote conferível por lei, com retomada

Princípio: a VPS é a fonte da verdade. Local só guarda manifesto de
entrada e diário de retomada. Cada artigo fecha em três tempos:
consulta de volta antes, geração gravando na VPS, consulta de volta
depois com contagem 10, 8 e 8.

Ordem das leis, da menor para a maior, para provar o caminho barato
antes dos códigos grandes: Interceptação 14, Hediondos 19, Ação
Civil Pública 23, Mandado de Segurança 29, Lavagem 29, LINDB 30,
Improbidade 31, Desarmamento 41, Abuso de Autoridade 48, Maria da
Penha 57, Ética OAB 84, Estatuto OAB 96, Juizados 99, Drogas 100,
CDC 130, LEP 219, CTN 231, Licitações 208, ECA 329, CTB 391, CP 429,
CF 434, CPP 846, CLT 1.009, CPC 1.073, CC 2.083. A CF entra depois
da decisão sobre colisão do ADCT.

Passo a passo por lei:

1. Pré-voo na VPS, uma vez por lei: conferir esquema real das três
   tabelas em `information_schema.columns`, conferir se existe
   índice único nas chaves de upsert, e conferir o código interno
   que a tela usa para flashcards e lições daquela lei. Sem índice
   único, upsert com `onConflict` falha. Nesse caso, criar o índice
   único antes do lote, com limpeza de duplicados na mesma chave.
2. Manifesto da lei gerado da VPS: slug, nome por extenso, código
   interno e artigos com número, texto e marca de revogado, lidos
   de `vade_mecum_leis` e `vade_mecum_artigos`. Manifesto é entrada,
   não é conteúdo produzido.
3. Contagem de partida na VPS: quantos artigos da lei já têm 10, 8
   e 8 válidos, quantos têm linha parcial ou genérica, quantos
   faltam. Linha genérica antiga, 5 itens ou gabarito concentrado,
   conta como faltando e é regenerada por cima na mesma chave.
4. Lote em blocos de 25 artigos, pausa entre chamadas de IA,
   concorrência baixa, 2 no máximo, para não estourar cota por
   minuto. Cada artigo: pula revogado e vetado, pula o que já está
   válido na consulta de volta, gera só o modo que falta, valida,
   grava na VPS pela função e confere a contagem de volta.
5. Fechamento do bloco: relatório com produzidos, gravados,
   conferidos de volta, pulados revogados, colisões e falhas, com
   a lista de artigos que falharam. Bloco só fecha com conferido
   igual a produzido.
6. Retomada: rodar o mesmo comando de novo. O script consulta a VPS
   antes de gerar, então artigo válido é pulado sem gastar IA e sem
   duplicar. Falha no meio não perde o que já gravou, porque cada
   artigo grava e confere na hora, nada fica só local esperando o
   fim do lote.
7. Amostra de qualidade por lei: ler 5 artigos gerados, um deles com
   letra no número ou milhar quando a lei tiver, conferindo
   fidelidade ao texto, tetos e ausência de código interno.

Como salvar sem duplicar:

1. Uma linha por artigo e modo, sempre na mesma chave: questões com
   nome extenso mais número canônico, flashcards com código mais
   número canônico, lições com código mais número canônico mais tipo
   licoes.
2. Upsert na chave, nunca insert solto. Regerar substitui a linha da
   mesma chave, não cria segunda linha.
3. Pré-checagem na VPS antes de gerar. Se já está válido, não gera.
   Isso torna a retomada idempotente mesmo se o diário local sumir.
4. Variantes antigas, número sem ordinal ou com ponto de milhar,
   são lidas para não gerar por cima de conteúdo bom, mas a escrita
   nova vai só na chave canônica. Limpeza das variantes é tarefa
   separada, com contagem antes e depois.

Consulta de volta, modelo por lei:

```sql
SELECT tabela_nome, count(*) AS linhas,
  sum(CASE WHEN jsonb_array_length(questions::jsonb) = 10 THEN 1 ELSE 0 END) AS com_10
FROM public.study_questions
WHERE tabela_nome = 'Código Penal'
GROUP BY tabela_nome;

SELECT tabela_nome, count(*) AS linhas,
  sum(CASE WHEN jsonb_array_length(cards::jsonb) = 8 THEN 1 ELSE 0 END) AS com_8
FROM public.study_flashcards
WHERE tabela_nome = 'CP_CODIGO_PENAL'
GROUP BY tabela_nome;

SELECT tabela_codigo, count(*) AS linhas
FROM public.artigo_ai_cache
WHERE tabela_codigo = 'CP_CODIGO_PENAL' AND tipo = 'licoes'
GROUP BY tabela_codigo;
```

Trocar nome e código por lei. Conferir também tetos de volta:
nenhum comentário acima de 280, nenhum verso acima de 220, nenhuma
linha com código interno dentro do conteúdo. O script já valida a
resposta e a consulta de volta artigo a artigo. A consulta agrupada
é a prova de fechamento da lei.

## Limites de IA e cota

1. Modelo atual: `gemini-flash-latest` nas chaves principal e
   reserva, reserva OmniRoute pelo helper compartilhado e Lovable
   Gateway com `gemini-2.5-flash-lite` como última tentativa.
2. Não há número de cota provado nesta auditoria. Cota real depende
   do plano de cada chave e só aparece no erro 429 ou no painel do
   provedor. Não prometer prazo sem medir no piloto.
3. Medição no piloto de 5 artigos: tempo por chamada, tokens de
   entrada e saída quando a resposta trouxer, falhas e retentativas.
   Com isso, projetar as 24.246 chamadas e decidir pausa e
   concorrência.
4. Regras de proteção: pausa de 2 segundos entre chamadas como
   ponto de partida, concorrência máxima 2, espera progressiva em
   429, no máximo 3 tentativas por modo, e parada do bloco se três
   artigos seguidos falharem por cota. Parar é melhor que gravar
   genérico ou queimar a chave reserva que atende o aluno no
   aplicativo.
5. Risco de convivência: as mesmas chaves atendem aluno gerando na
   hora. Lote pesado em horário de pico pode deixar a tela sem IA.
   Rodar blocos grandes fora do pico e manter a reserva livre.

## Script de lote e teste seco

Arquivo: `lote_estudo.py` nesta pasta, só biblioteca padrão do
Python. Ele implementa chave canônica, filtro de revogado e vetado,
validação de 10, 8 e 8 com tetos de 280 e 220, reprovação de
genérico de 5 itens e de gabarito concentrado, consulta de volta
antes e depois, geração gravando na VPS pela função `gerar-estudo`,
diário de retomada em JSONL e limite por rodada.

Teste seco executado nesta auditoria, sem rede e sem gravar:

```text
DRY_RUN_OK canonica, revogado, vetado, 10, 8, 8, tetos 280 e 220, generico reprovado. Nada gravado.
Sem --apply: nenhuma chamada de rede, nenhuma gravacao.
```

Casos provados no teste seco: 1 vira 1º, 9 vira 9º, 10 fica 10,
121-A e 121a viram 121-A, 1.000 vira 1000, 1001 fica 1001, 1º-A
fica 1º-A, texto revogado e vetado é pulado, conjunto válido de 10,
8 e 8 passa, genérico de 5 reprova, comentário de 281 reprova.

Primeiro lote real, depois das correções da função: Lei de
Interceptação Telefônica, 5 artigos, gravando na VPS e conferindo
contagem de volta de cada um. Se os 5 fecharem com 10, 8 e 8, seguir
para o restante da lei e depois para a próxima da fila.

Comando do primeiro lote, com manifesto gerado da VPS e chave
pública do aplicativo no ambiente, nunca no arquivo:

```bash
VACATIO_ANON_KEY="$CHAVE_PUBLICA_DO_APP" python3 lote_estudo.py \
  --manifest manifesto-fase1.json \
  --lei lei-interceptacao-telefonica --limit 5 --apply
```

Retomada é o mesmo comando com limite maior. O que já estiver
válido na VPS é pulado pela consulta de volta.

## Curl único para a VPS, se precisar

Sem operar navegador Oracle nesta auditoria. Quando o script estiver
commitado, a execução dentro da VPS é um curl único baixando por URL
imutável do commit, nunca pela branch, como manda a lição de cache
do raw. Trocar `<sha-do-commit>` pelo commit real e conferir o hash
antes de rodar:

```bash
curl -fsSL "https://raw.githubusercontent.com/suportedireitoprime/VACATIO-APP/<sha-do-commit>/fase1-estudo/lote_estudo.py" -o /tmp/lote_estudo.py && sha256sum /tmp/lote_estudo.py
```

A gravação em si não depende de SSH: a função `gerar-estudo` grava
no Supabase da VPS com service role, e a consulta de volta lê as
três tabelas. O que precisa estar dentro da VPS é só o pré-voo de
esquema e índice único, e a instalação da função corrigida, que já
tem script próprio no padrão de URL imutável e hash.

## Riscos, em ordem

1. Genérico em escala: sem remover o molde de 5 itens, qualquer
   queda de cota polui o banco com conteúdo falso com cara de
   pronto. É o risco número um.
2. Lição sobrescrevendo questão: o modo `licoes` atual grava em
   `study_questions`. Rodar lote de lições hoje destrói questão boa.
3. Colisão de número: 168 linhas disputando 7.914 chaves, 141 só na
   CF. Sem decisão sobre ADCT, a CF fecha com artigo errado por
   cima de outro.
4. Código interno por lei desconhecido: só o CP está provado,
   CP_CODIGO_PENAL. As outras 25 leis precisam do código que a tela
   usa, conferido lei a lei no pré-voo. Código errado grava onde a
   tela não lê.
5. Esquema real divergente: tipos gerados não provam a VPS.
   `updated_at` já quebrou gravação antes. Conferir colunas e índice
   único no banco real antes de cada lei.
6. Cota desconhecida: 24.246 chamadas sem medição de piloto não têm
   prazo honesto. Medir em 5 artigos antes de prometer data.
7. Fidelidade jurídica: IA pode inventar prazo, pena ou exceção.
   Validação automática prova formato, não prova verdade. Amostra
   lida por lei e prompt preso ao texto reduzem, não eliminam.
8. Escrita anônima aberta: auditoria anterior provou insert anônimo
   com chave pública em `study_questions` e `study_flashcards`.
   Fechar escrita para só service role é correção de segurança
   pendente e fica mais urgente com o banco cheio de conteúdo.
9. Lição invisível num caminho: overlay de lições da lei não passa
   código, então lição salva não aparece ali. Conteúdo gravado e
   conferido pode parecer ausente para Mason nesse caminho.

## O que falta para disparar

1. Corrigir a função `gerar-estudo` nos 8 itens listados e instalar
   na VPS pelo script de URL imutável com hash, com chamada de
   conferência.
2. Pré-voo na VPS: esquema, índice único e código interno das 26
   leis, começando pela Interceptação.
3. Manifesto da primeira lei gerado da VPS.
4. Piloto de 5 artigos gravando na VPS, contagem de volta 10, 8 e 8
   em cada um, amostra lida.
5. Decisão de Mason sobre a colisão da CF e do ADCT antes de chegar
   nela. As leis pequenas não dependem disso.
