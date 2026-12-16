-- Pegadinhas dos arts. 1o a 5o do Codigo Penal, 22 cartoes pesquisados nas bancas.
-- Tipo pegadinhas em artigo_ai_cache, chave canonica com ordinal.
BEGIN;
INSERT INTO public.artigo_ai_cache (tabela_codigo, numero_artigo, tipo, conteudo) VALUES ('CP_CODIGO_PENAL', '1º', 'pegadinhas', to_jsonb($conteudo$---PEGADINHA---
## Medida provisória nunca trata de Direito Penal?
- **A pegadinha**: A prova afirma que **medida provisória** jamais pode tratar de matéria penal, porque a Constituição veda esse instrumento para Direito Penal.
- **Por que cai**: A alternativa mistura a regra constitucional com uma exceção reconhecida pelo STF. A banca testa se o candidato percebe a palavra absoluta, como nunca ou jamais.
- **Resposta certa**: **Medida provisória** não pode criar crime nem agravar pena, mas o STF admite norma penal exclusivamente benéfica ao agente, como descriminalizar conduta ou ampliar causa de **extinção da punibilidade**.
- **Origem**: Pegadinha doutrinária clássica, com jurisprudência do STF sobre norma penal benéfica em medida provisória

---PEGADINHA---
## Analogia que prejudica e interpretação analógica
- **A pegadinha**: A questão diz que, se o fato é parecido com um crime previsto em lei, o juiz pode punir por **analogia**, ainda que a conduta não esteja descrita no tipo penal.
- **Por que cai**: A banca troca **analogia** por **interpretação analógica**. Na primeira, existe lacuna da lei. Na segunda, a própria lei traz exemplos e depois uma fórmula genérica, como outro meio semelhante.
- **Resposta certa**: É proibida a **analogia in malam partem**, que cria crime ou agrava a situação do réu, mas é permitida a **interpretação analógica** quando a lei autoriza alcançar casos semelhantes aos exemplos que ela mesma apresentou.
- **Origem**: Pegadinha doutrinária clássica

---PEGADINHA---
## Portaria pode completar crime?
- **A pegadinha**: A alternativa afirma que toda **lei penal em branco heterogênea** é inconstitucional, porque o complemento vem de portaria ou de outro ato do Poder Executivo, e não de lei votada pelo Congresso.
- **Por que cai**: O candidato lembra da **reserva legal** e conclui rápido demais. O exemplo clássico é a Lei de Drogas, em que a lei define a conduta e a pena, mas a lista de substâncias proibidas depende de ato técnico.
- **Resposta certa**: A **lei penal em branco heterogênea** pode ser válida quando a lei penal define o núcleo essencial da proibição e a pena, cabendo ao ato complementar apenas especificar elemento técnico previsto pela própria lei.
- **Origem**: Pegadinha doutrinária clássica, com exemplo da Lei de Drogas e da Portaria SVS/MS nº 344/1998

---PEGADINHA---
## Costume e lei vaga criam crime?
- **A pegadinha**: A prova sugere que um comportamento muito reprovado pela sociedade pode ser punido com base no **costume**, ou que basta uma lei com palavras vagas para o juiz decidir depois o que é proibido.
- **Por que cai**: A banca testa os desdobramentos da **legalidade**. Não basta existir alguma norma. A lei penal precisa ser anterior, escrita, estrita e certa.
- **Resposta certa**: O **costume** não cria crime nem pena, e a **taxatividade** exige que a lei descreva a conduta proibida com clareza suficiente para a pessoa saber, antes de agir, o que pode gerar punição.
- **Origem**: Pegadinha doutrinária clássica$conteudo$::text)) ON CONFLICT (tabela_codigo, numero_artigo, tipo) DO UPDATE SET conteudo = EXCLUDED.conteudo;
INSERT INTO public.artigo_ai_cache (tabela_codigo, numero_artigo, tipo, conteudo) VALUES ('CP_CODIGO_PENAL', '2º', 'pegadinhas', to_jsonb($conteudo$---PEGADINHA---
## Abolitio criminis apaga tudo?
- **A pegadinha**: Depois que uma lei nova deixa de considerar crime uma conduta, a questão afirma que desaparecem também todos os efeitos civis, inclusive o dever de reparar o dano.
- **Por que cai**: A banca usa a força da expressão **abolitio criminis** para fazer o candidato apagar mais do que a lei manda apagar.
- **Resposta certa**: A **abolitio criminis** faz cessar a execução penal e os **efeitos penais** da condenação, mas os **efeitos civis**, como a obrigação de reparar o dano, podem permanecer.
- **Origem**: Pegadinha doutrinária clássica

---PEGADINHA---
## Lei mais benéfica depois do trânsito em julgado
- **A pegadinha**: A alternativa diz que, depois do **trânsito em julgado**, a lei penal mais benéfica não pode mais ser aplicada, porque a decisão já virou coisa julgada.
- **Por que cai**: A banca coloca a proteção da coisa julgada contra a regra constitucional de retroatividade benéfica. Também costuma trocar o juízo competente para aplicar a lei nova.
- **Resposta certa**: A **novatio legis in mellius** retroage mesmo após o **trânsito em julgado**, e compete ao **juízo das execuções** aplicar a lei mais benigna, conforme a Súmula 611 do STF.
- **Origem**: Pegadinha doutrinária clássica, com Súmula 611 do STF

---PEGADINHA---
## Lei nova mais dura alcança fato antigo?
- **A pegadinha**: Uma lei nova cria um crime ou aumenta a pena, e a questão pergunta se ela pode ser aplicada a fato praticado antes de sua vigência, sob o argumento de que o processo ainda não terminou.
- **Por que cai**: A banca mistura **novatio legis incriminadora** e **novatio legis in pejus** com a retroatividade da lei benéfica. O ponto decisivo é saber se a lei nova ajuda ou prejudica o agente.
- **Resposta certa**: Lei nova que cria crime ou agrava a situação do agente não retroage, valendo para o fato antigo a lei do tempo da conduta, por sua **ultratividade** mais benéfica.
- **Origem**: Pegadinha doutrinária clássica

---PEGADINHA---
## Pegar o melhor pedaço de cada lei
- **A pegadinha**: Diante de duas leis sucessivas, a questão permite que o juiz combine a parte mais favorável da lei antiga com a parte mais favorável da lei nova, formando um regime sob medida para o réu.
- **Por que cai**: A proposta parece beneficiar o acusado, mas a banca testa o limite dessa ideia. Se o juiz mistura pedaços, ele cria uma terceira lei que nenhum legislador aprovou.
- **Resposta certa**: É vedada a combinação de leis penais para formar **lex tertia**, devendo a lei mais favorável ser identificada pela comparação integral dos regimes, conforme a Súmula 501 do STJ no contexto da sucessão das leis de drogas.
- **Origem**: Pegadinha clássica com Súmula 501 do STJ

---PEGADINHA---
## Lei intermediária mais benéfica
- **A pegadinha**: O fato ocorre sob uma lei, depois surge uma lei intermediária mais benéfica e, antes do julgamento, ela é revogada por outra lei mais severa. A questão afirma que a lei intermediária não pode ser usada porque já não está em vigor.
- **Por que cai**: A banca testa a **extratividade** da lei penal benéfica. O candidato precisa comparar a lei do fato, a lei intermediária e a lei do julgamento.
- **Resposta certa**: A **lei intermediária** mais benéfica pode ser aplicada ao fato, mesmo que já tenha sido revogada antes do julgamento, ressalvada a hipótese especial da lei excepcional ou temporária do art. 3º do Código Penal.
- **Origem**: Pegadinha doutrinária clássica sobre sucessão de leis penais no tempo$conteudo$::text)) ON CONFLICT (tabela_codigo, numero_artigo, tipo) DO UPDATE SET conteudo = EXCLUDED.conteudo;
INSERT INTO public.artigo_ai_cache (tabela_codigo, numero_artigo, tipo, conteudo) VALUES ('CP_CODIGO_PENAL', '3º', 'pegadinhas', to_jsonb($conteudo$---PEGADINHA---
## Fim da lei temporária é abolitio criminis?
- **A pegadinha**: Uma lei temporária aumenta a pena durante certo período. Depois que o período termina, a questão afirma que houve **abolitio criminis** e que deve valer a pena menor da lei comum.
- **Por que cai**: A banca tenta aplicar a retroatividade benéfica a uma situação em que o Código Penal prevê regra própria. Sem essa regra, bastaria atrasar o processo para fugir da lei temporária.
- **Resposta certa**: O fim da **lei temporária** não equivale a **abolitio criminis**, pois ela tem **ultratividade gravosa** e continua aplicável ao fato praticado durante sua vigência, conforme o art. 3º do Código Penal.
- **Origem**: FGV, OAB, 19º Exame, 2016

---PEGADINHA---
## Temporária é a da calamidade?
- **A pegadinha**: A alternativa troca os conceitos e diz que **lei temporária** é a que dura enquanto houver guerra ou calamidade, e que **lei excepcional** é a que já nasce com data certa para terminar.
- **Por que cai**: Os nomes são parecidos e os efeitos são os mesmos. A banca ganha ponto só na troca da definição.
- **Resposta certa**: **Lei temporária** tem prazo de duração fixado no próprio texto, enquanto **lei excepcional** vigora durante uma situação anormal, como calamidade ou guerra.
- **Origem**: Pegadinha doutrinária clássica

---PEGADINHA---
## Crime descoberto depois do fim da lei
- **A pegadinha**: A conduta é praticada durante a vigência de uma lei temporária, mas só é descoberta meses depois, quando a lei já terminou. A questão afirma que não há punição porque a denúncia não foi oferecida durante a vigência.
- **Por que cai**: A banca desloca o foco da data do fato para a data da descoberta ou da denúncia. No art. 3º, o marco decisivo é o fato ter sido praticado durante a vigência da lei.
- **Resposta certa**: A **lei temporária** se aplica ao fato praticado durante sua vigência, ainda que a descoberta, a investigação ou a denúncia ocorram depois do fim do período.
- **Origem**: Vunesp, Prefeitura de São Paulo, Guarda Civil Metropolitano, 2026

---PEGADINHA---
## Abolitio criminis temporária da arma
- **A pegadinha**: A questão confunde a **abolitio criminis temporária** do Estatuto do Desarmamento com a **lei temporária** do art. 3º, e afirma que qualquer posse de arma com numeração raspada ficou descriminalizada para sempre.
- **Por que cai**: As expressões são parecidas, mas tratam de coisas diferentes. Aqui, a banca cobra o limite de data e o tipo de posse alcançado pela Súmula 513 do STJ.
- **Resposta certa**: Segundo a Súmula 513 do STJ, a **abolitio criminis temporária** da Lei nº 10.826/2003 alcança a posse de arma de fogo de uso permitido com numeração, marca ou sinal de identificação raspado, suprimido ou adulterado, praticada somente até 23/10/2005.
- **Origem**: Súmula 513 do STJ, Terceira Seção, julgada em 11/06/2014$conteudo$::text)) ON CONFLICT (tabela_codigo, numero_artigo, tipo) DO UPDATE SET conteudo = EXCLUDED.conteudo;
INSERT INTO public.artigo_ai_cache (tabela_codigo, numero_artigo, tipo, conteudo) VALUES ('CP_CODIGO_PENAL', '4º', 'pegadinhas', to_jsonb($conteudo$---PEGADINHA---
## Tempo do crime é ubiquidade?
- **A pegadinha**: A questão afirma que o Código Penal adota a **teoria da ubiquidade** para o tempo do crime, considerando tanto o momento da conduta quanto o momento do resultado.
- **Por que cai**: A banca troca tempo do crime com lugar do crime. A ubiquidade é a regra do lugar, no art. 6º. Para o tempo, no art. 4º, a regra é outra.
- **Resposta certa**: Para o **tempo do crime**, o Código Penal adota a **teoria da atividade**, considerando praticado o crime no momento da ação ou omissão, ainda que o resultado ocorra depois.
- **Origem**: Cebraspe, então Cespe, TRE-MT, Analista Judiciário, Área Judiciária, 2015

---PEGADINHA---
## Atirou aos 17 e a vítima morreu depois dos 18
- **A pegadinha**: Um adolescente de 17 anos atira na vítima, mas ela morre dias depois, quando ele já completou 18 anos. A questão afirma que ele deve responder como adulto porque o resultado morte ocorreu após a maioridade.
- **Por que cai**: A banca usa a data do resultado para deslocar a análise da **imputabilidade**. O ponto é a idade no momento da conduta.
- **Resposta certa**: A **imputabilidade** por idade é aferida no momento da ação, pela **teoria da atividade**, de modo que quem atirou aos 17 anos não vira penalmente imputável só porque a morte ocorreu depois dos 18.
- **Origem**: Pegadinha doutrinária clássica, com explicação do TJDFT sobre menoridade e tempo do crime

---PEGADINHA---
## Tempo do crime e começo da prescrição
- **A pegadinha**: A alternativa diz que, como o crime é considerado praticado no momento da conduta, o prazo de **prescrição** também sempre começa nesse mesmo momento.
- **Por que cai**: A banca mistura **tempo do crime** com **consumação**. São perguntas diferentes. Uma define a lei aplicável e a imputabilidade. A outra pode definir o início da prescrição.
- **Resposta certa**: O **tempo do crime** é o momento da conduta, mas a **prescrição** da pretensão punitiva, como regra, começa no dia da **consumação**, conforme o art. 111, I, do Código Penal.
- **Origem**: Pegadinha doutrinária clássica

---PEGADINHA---
## Lei mais grave no crime permanente
- **A pegadinha**: Durante um sequestro, entra em vigor uma lei que aumenta a pena. A questão afirma que ela nunca pode ser aplicada, porque lei penal mais grave não retroage.
- **Por que cai**: A frase geral está certa, mas o crime permanente continua acontecendo. Se a lei nova surge antes do fim da permanência, parte da conduta ocorre já sob a lei nova.
- **Resposta certa**: Pela Súmula 711 do STF, a lei penal mais grave se aplica ao **crime continuado** ou ao **crime permanente** se sua vigência é anterior à cessação da continuidade ou da permanência.
- **Origem**: Súmula 711 do STF$conteudo$::text)) ON CONFLICT (tabela_codigo, numero_artigo, tipo) DO UPDATE SET conteudo = EXCLUDED.conteudo;
INSERT INTO public.artigo_ai_cache (tabela_codigo, numero_artigo, tipo, conteudo) VALUES ('CP_CODIGO_PENAL', '5º', 'pegadinhas', to_jsonb($conteudo$---PEGADINHA---
## Territorialidade absoluta no Brasil?
- **A pegadinha**: A questão afirma que o Brasil adota a **territorialidade absoluta**, sem qualquer exceção, porque crime cometido no território nacional sempre é julgado só pela lei brasileira.
- **Por que cai**: A banca apaga a ressalva do próprio art. 5º. O texto legal manda aplicar a lei brasileira, mas sem prejuízo de convenções, tratados e regras de direito internacional.
- **Resposta certa**: O Brasil adota a **territorialidade temperada** ou **mitigada**, pois a lei brasileira se aplica ao crime cometido no território nacional com ressalva às convenções, tratados e regras de direito internacional.
- **Origem**: FCC, TRF da 5ª Região, Analista Judiciário, Área Judiciária, 2017

---PEGADINHA---
## Navio brasileiro privado em porto estrangeiro
- **A pegadinha**: A alternativa diz que qualquer navio ou aeronave brasileira, pública ou privada, é sempre extensão do território nacional, esteja onde estiver.
- **Por que cai**: A banca junta duas regras diferentes do art. 5º, § 1º. Para bem público ou a serviço do governo, vale onde quer que se encontre. Para bem privado ou mercante, a lei exige alto-mar ou espaço aéreo correspondente.
- **Resposta certa**: Embarcação e aeronave brasileiras públicas ou a serviço do governo são **extensão do território nacional** onde quer que estejam, mas as mercantes ou privadas só o são em alto-mar ou no espaço aéreo correspondente.
- **Origem**: Pegadinha doutrinária clássica sobre o art. 5º, § 1º, do Código Penal

---PEGADINHA---
## Navio estrangeiro no porto brasileiro
- **A pegadinha**: A questão afirma que crime a bordo de navio estrangeiro nunca é alcançado pela lei brasileira, porque vale apenas a lei da bandeira do navio.
- **Por que cai**: A banca ignora a diferença entre embarcação estrangeira privada e embarcação estrangeira pública. Também ignora o local onde ela se encontra.
- **Resposta certa**: A lei brasileira se aplica a crime praticado a bordo de aeronave ou embarcação estrangeira de propriedade privada em pouso, voo, porto ou mar territorial do Brasil, conforme o art. 5º, § 2º, do Código Penal, ressalvadas as regras de direito internacional.
- **Origem**: Pegadinha doutrinária clássica sobre o art. 5º, § 2º, do Código Penal

---PEGADINHA---
## Embaixada estrangeira é território estrangeiro?
- **A pegadinha**: A alternativa afirma que a embaixada de outro país em Brasília é território estrangeiro, por isso crime cometido dentro dela nunca pode ser julgado pela lei brasileira.
- **Por que cai**: A banca confunde **inviolabilidade** do local e **imunidade diplomática** da pessoa com mudança de território. A imunidade protege determinadas pessoas, e não transforma o solo em território de outro país.
- **Resposta certa**: Embaixada estrangeira no Brasil continua em território brasileiro, aplicando-se a lei brasileira ao crime ali praticado, salvo quando o autor tiver **imunidade diplomática** ou outra proteção de direito internacional.
- **Origem**: FGV, TJ-AM, Analista Judiciário, Direito, 2013

---PEGADINHA---
## Mar territorial não é todo o mar brasileiro
- **A pegadinha**: A questão trata **zona contígua** e **zona econômica exclusiva** como se fossem território nacional para fins penais, igual ao mar territorial.
- **Por que cai**: A banca usa expressões do Direito do Mar para ampliar o conceito penal de território. Para a prova, o número decisivo é o limite do mar territorial.
- **Resposta certa**: O **mar territorial** brasileiro tem 12 milhas marítimas, e a **zona contígua** e a **zona econômica exclusiva** não são território nacional para fins penais como o mar territorial.
- **Origem**: Pegadinha doutrinária clássica, com referência à Lei nº 8.617/1993$conteudo$::text)) ON CONFLICT (tabela_codigo, numero_artigo, tipo) DO UPDATE SET conteudo = EXCLUDED.conteudo;
SELECT 'pegadinhas', numero_artigo, (length(conteudo::text) - length(replace(conteudo::text, '---PEGADINHA---', ''))) / length('---PEGADINHA---') AS cartoes, length(conteudo::text) AS tamanho
FROM public.artigo_ai_cache
WHERE tabela_codigo = 'CP_CODIGO_PENAL' AND tipo = 'pegadinhas' AND numero_artigo IN ('1º','2º','3º','4º','5º')
ORDER BY numero_artigo;
COMMIT;
