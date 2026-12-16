BEGIN;
INSERT INTO public.artigo_ai_cache (tabela_codigo,numero_artigo,tipo,conteudo) VALUES ('CP_CODIGO_PENAL','1º','ideia',to_jsonb($c$Ninguém pode ser punido por algo que não era crime, com pena prevista, quando foi feito.$c$::text)) ON CONFLICT (tabela_codigo,numero_artigo,tipo) DO UPDATE SET conteudo=EXCLUDED.conteudo;
INSERT INTO public.artigo_ai_cache (tabela_codigo,numero_artigo,tipo,conteudo) VALUES ('CP_CODIGO_PENAL','1º','explicacao',to_jsonb($c$## Caput
O art. 1º diz: não há crime sem lei anterior que o defina, nem pena sem prévia cominação legal. É a legalidade penal, repetida no art. 5º, XXXIX, da Constituição. Para punir, o Estado precisa de lei formal já vigente descrevendo a conduta e prevendo a pena. Sem isso, o fato pode ser errado, mas não é crime.
---SECAO---
## Os quatro desdobramentos da legalidade
**Lex praevia**: lei antes do fato. **Lex scripta**: só lei formal cria crime e pena. **Lex stricta**: proibida a analogia contra o réu. **Lex certa**: tipo claro, sem vagueza. Lei nova que cria crime ou agrava pena só vale para o futuro. Lei nova mais benéfica retroage, pelo art. 2º.
---SECAO---
## O que o art. 1º proíbe na prática
Proíbe punir fato atípico, criar crime por costume, decreto, portaria ou medida provisória e aplicar pena não prevista. A Constituição veda medida provisória sobre direito penal, art. 62, § 1º, I, b. Pode haver consequência civil ou administrativa. Condenação penal, não.
---SECAO---
## Tipo penal, conduta e pena
Tipo penal é a descrição da conduta proibida. Tipicidade é o encaixe do fato nessa descrição. Faltou elemento do tipo, não há aquele crime, e o juiz não força o encaixe por semelhança. A pena também vem na lei, com espécie e limites. O juiz fixa dentro da moldura, não inventa sanção.
---SECAO---
## Relação com a Constituição e com o art. 2º do Código Penal
Legalidade é exigir lei formal. Anterioridade é exigir que ela já exista antes da conduta. O art. 1º junta as duas. O art. 2º completa: lei mais severa não retroage, lei mais benéfica retroage. Em prova, não confunda as duas garantias.$c$::text)) ON CONFLICT (tabela_codigo,numero_artigo,tipo) DO UPDATE SET conteudo=EXCLUDED.conteudo;
INSERT INTO public.artigo_ai_cache (tabela_codigo,numero_artigo,tipo,conteudo) VALUES ('CP_CODIGO_PENAL','1º','desdobramento',to_jsonb($c$---TRECHO---
## Caput
**Texto oficial**: Art. 1º. Não há crime sem lei anterior que o defina. Não há pena sem prévia cominação legal.
### Explicação do trecho
Duas travas contra o Estado. A conduta já precisa estar descrita como crime em lei formal anterior ao fato. A pena também já precisa estar prevista, com espécie e limites. Faltou uma das duas, não há condenação penal.
### Por que a lei fez assim?
Para dar previsibilidade e limitar o poder de punir. Quem define crime e pena é o Legislativo, por lei. Juiz e Executivo não criam proibição ao julgar ou governar.
### Palavra por palavra deste trecho
---PALAVRA---
**Palavra**: crime
- **O que significa aqui**: conduta descrita em tipo penal. Conduta imoral ou prejudicial, sem tipo, não é crime.
- **Por que a lei escolheu esta palavra**: para ligar a punição à definição legal, não à reprovação social.
- **E se fosse outra?**: "conduta proibida" abriria espaço para costume e ordem de autoridade criarem punição.
---PALAVRA---
**Palavra**: lei anterior
- **O que significa aqui**: lei formal já vigente antes da conduta. Não basta existir no julgamento.
- **Por que a lei escolheu esta palavra**: para impedir punição por lei criada depois do fato.
- **E se fosse outra?**: só "lei", sem "anterior", permitiria alcançar o passado e punir quem agiu sem proibição.
---PALAVRA---
**Palavra**: prévia cominação legal
- **O que significa aqui**: pena prevista antes, na lei, com espécie e limites. Cominar é prever a sanção.
- **Por que a lei escolheu esta palavra**: para barrar também pena nova ou mais grave criada depois do fato.
- **E se fosse outra?**: "pena justa" deixaria o juiz escolher a sanção livremente, sem moldura anterior.$c$::text)) ON CONFLICT (tabela_codigo,numero_artigo,tipo) DO UPDATE SET conteudo=EXCLUDED.conteudo;
INSERT INTO public.artigo_ai_cache (tabela_codigo,numero_artigo,tipo,conteudo) VALUES ('CP_CODIGO_PENAL','1º','exemplo',to_jsonb($c$---EXEMPLO---
## Exemplo 1: Conduta que só virou crime depois do fato
Em janeiro, Marina vendia um produto que nenhuma lei definia como crime. Em junho, lei nova criminalizou essa venda, com pena de detenção. O Ministério Público denunciou Marina também pelas vendas de janeiro a maio.

Não pode: antes da lei, o fato era atípico, e a lei nova só pune vendas feitas depois de entrar em vigor.
---EXEMPLO---
## Exemplo 2: Analogia prejudicial para ampliar o tipo penal
Carlos copiou dados sigilosos de clientes e vendeu a um concorrente. Sem tipo penal exato para a conduta, a acusação pediu condenação por furto, por semelhança com subtrair coisa alheia.

O juiz não pode condenar por furto sem os elementos do tipo, pois seria analogia contra o réu. Carlos só responde se outro tipo anterior descrever a conduta.
---EXEMPLO---
## Exemplo 3: Medida provisória e costume não criam crime
O Executivo editou medida provisória criando crime novo, com aplicação imediata. Na mesma cidade, moradores pediam a prisão de Rafael por conduta reprovada pelo costume local, sem lei que a definisse como crime.

Nenhuma punição vale: crime e pena exigem lei formal, medida provisória sobre direito penal é vedada e costume não cria crime.$c$::text)) ON CONFLICT (tabela_codigo,numero_artigo,tipo) DO UPDATE SET conteudo=EXCLUDED.conteudo;
INSERT INTO public.artigo_ai_cache (tabela_codigo,numero_artigo,tipo,conteudo) VALUES ('CP_CODIGO_PENAL','1º','termos',to_jsonb($c$---TERMO---
## Princípio da legalidade
- **Definição simples**: só é crime o que a lei formal define como crime, com a pena que ela prevê.
- **Definição técnica**: garantia do art. 1º do CP e do art. 5º, XXXIX, da Constituição. Exige lei formal, prévia, estrita e certa para crime e pena.
---TERMO---
## Anterioridade da lei penal
- **Definição simples**: a lei do crime e da pena precisa existir antes da conduta.
- **Definição técnica**: é a lex praevia. Lei que cria crime ou agrava pena só vale para fatos futuros, salvo retroatividade da lei mais benéfica.
---TERMO---
## Tipo penal
- **Definição simples**: descrição legal da conduta proibida, como um modelo para encaixar o fato.
- **Definição técnica**: descrição prévia dos elementos da conduta criminosa. O encaixe do fato no tipo é a tipicidade.
---TERMO---
## Analogia in malam partem
- **Definição simples**: estender a lei penal a caso parecido não descrito nela, contra o réu. É proibido.
- **Definição técnica**: aplicar norma incriminadora por semelhança para criar crime, ampliar tipo ou agravar pena, contra a lex stricta.
---TERMO---
## Cominação legal
- **Definição simples**: pena anunciada na lei antes, para quem praticar o crime.
- **Definição técnica**: previsão da espécie de pena e de seus limites na norma incriminadora, exigida previamente pelo art. 1º.
---TERMO---
## Lex certa
- **Definição simples**: a lei precisa dizer com clareza o que é proibido.
- **Definição técnica**: exigência de tipo penal determinado, que oriente o cidadão e limite o juiz. Tipo vago viola a legalidade.$c$::text)) ON CONFLICT (tabela_codigo,numero_artigo,tipo) DO UPDATE SET conteudo=EXCLUDED.conteudo;
INSERT INTO public.artigo_ai_cache (tabela_codigo,numero_artigo,tipo,conteudo) VALUES ('CP_CODIGO_PENAL','1º','jurisprudencia',to_jsonb($c$---JULGADO---
## STF - Súmula Vinculante 24 (2009)
- **O Caso**: crime material contra a ordem tributária, art. 1º, I a IV, da Lei nº 8.137/1990, antes do lançamento definitivo do tributo.
- **A Decisão**: não se tipifica esse crime antes do lançamento definitivo do tributo.
- **Por que importa para o artigo**: sem todos os elementos do tipo, não há crime. Nada de punir por presunção ou analogia.
- **Fonte oficial**: STF, Súmula Vinculante 24, portal.stf.jus.br.
---JULGADO---
## Constituição Federal - Art. 5º, XXXIX (1988)
- **O Caso**: garantia constitucional com o mesmo núcleo do art. 1º do CP.
- **A Decisão**: não há crime sem lei anterior que o defina, nem pena sem prévia cominação legal.
- **Por que importa para o artigo**: legalidade penal é direito fundamental. Crime por medida provisória, costume ou analogia viola também a Constituição.
- **Fonte oficial**: Constituição Federal de 1988, art. 5º, XXXIX, planalto.gov.br.$c$::text)) ON CONFLICT (tabela_codigo,numero_artigo,tipo) DO UPDATE SET conteudo=EXCLUDED.conteudo;
INSERT INTO public.study_questions (tabela_nome,artigo_numero,questions) VALUES ('Código Penal','1º',$q$[{"tipo": "multipla_escolha", "dispositivo": "Caput", "enunciado": "Uma lei nova, publicada em junho, cria crime para conduta que era atípica até maio. Lucas praticou essa conduta em abril. Pelo art. 1º do Código Penal, Lucas:", "alternativas": {"A": "Pode ser condenado, pois a lei nova apenas declara que a conduta sempre foi reprovável.", "B": "Não pode ser condenado por esse fato, porque em abril não havia lei anterior definindo a conduta como crime.", "C": "Pode ser condenado com pena menor, por aplicação analógica da lei nova.", "D": "Pode ser condenado se o costume local já reprovasse a conduta em abril."}, "gabarito": "B", "comentario": "Correta: B. Em abril não havia lei anterior definindo o crime, e a lei de junho não retroage contra Lucas. A erra ao tratar a lei nova como declaratória. C usa analogia para punir fato atípico. D invoca costume, que não cria crime.", "exemplo_pratico": "Se vender determinado produto só virou crime em junho, as vendas de abril não podem ser punidas pela lei nova."}, {"tipo": "multipla_escolha", "dispositivo": "Caput", "enunciado": "Sobre a lex scripta, desdobramento do art. 1º, assinale a alternativa correta:", "alternativas": {"A": "Crime e pena só podem ser criados por lei formal, vedada a criação por costume, decreto ou medida provisória.", "B": "Crime pode ser criado por decreto do Poder Executivo em caso de urgência, desde que depois seja confirmado pelo Congresso.", "C": "Costume antigo e consolidado pode criar crime quando a conduta for gravemente imoral.", "D": "Portaria de órgão de fiscalização pode cominar pena de detenção para conduta que a lei apenas menciona."}, "gabarito": "A", "comentario": "Correta: A. Lex scripta exige lei formal para crime e pena. B erra: urgência não autoriza decreto incriminador. C erra: costume não cria crime. D erra: portaria não comina pena de detenção.", "exemplo_pratico": "Uma portaria pode detalhar aspecto técnico autorizado por lei, mas não pode inventar crime novo com pena de prisão."}, {"tipo": "multipla_escolha", "dispositivo": "Caput", "enunciado": "O juiz considera a conduta do réu muito semelhante à descrita em um tipo penal, embora falte um elemento essencial do tipo, e o condena por analogia para não deixar o fato impune. Essa decisão:", "alternativas": {"A": "É válida, pois a analogia é método geral de integração do Direito.", "B": "É válida se a pena aplicada for a mínima prevista no tipo semelhante.", "C": "É válida apenas quando a conduta for considerada imoral pela comunidade.", "D": "Viola o art. 1º, pois é vedada a analogia in malam partem para ampliar tipo penal em prejuízo do réu."}, "gabarito": "D", "comentario": "Correta: D. Faltou elemento do tipo, e analogia contra o réu é proibida pela lex stricta. A erra: em norma incriminadora, analogia não supre lacuna contra o réu. B e C não sanam a falta de tipo.", "exemplo_pratico": "Copiar dados sigilosos não vira furto por semelhança se faltarem os elementos do tipo de furto."}, {"tipo": "multipla_escolha", "dispositivo": "Caput", "enunciado": "Uma lei define determinada conduta como crime, mas não prevê pena alguma para ela. Diante do art. 1º, o juiz:", "alternativas": {"A": "Pode aplicar pena de outro crime semelhante, por analogia.", "B": "Pode fixar livremente pena justa, conforme a gravidade do caso.", "C": "Não pode aplicar pena, porque não há pena sem prévia cominação legal.", "D": "Pode aplicar apenas multa, pois multa dispensa cominação prévia."}, "gabarito": "C", "comentario": "Correta: C. Sem pena cominada antes, não há pena aplicável. A usa analogia proibida. B deixa o juiz criar a sanção. D erra: multa também é pena e exige cominação prévia.", "exemplo_pratico": "Se a lei chama a conduta de crime mas silencia sobre a sanção, não há pena aplicável até que lei formal a comine."}, {"tipo": "multipla_escolha", "dispositivo": "Caput", "enunciado": "Qual alternativa expressa corretamente a diferença entre legalidade e anterioridade no art. 1º?", "alternativas": {"A": "Legalidade é a exigência de lei formal definindo crime e pena, e anterioridade é a exigência de que essa lei já exista antes da conduta.", "B": "Legalidade e anterioridade são sinônimos perfeitos, sem qualquer diferença de conteúdo.", "C": "Anterioridade significa que o julgamento precisa ocorrer antes da prescrição, e legalidade significa que o juiz deve citar a lei na sentença.", "D": "Legalidade vale apenas para a pena, e anterioridade vale apenas para o processo penal."}, "gabarito": "A", "comentario": "Correta: A. Legalidade exige lei formal definindo crime e pena. Anterioridade exige essa lei antes da conduta. B apaga a diferença. C confunde com prescrição. D restringe as garantias sem base.", "exemplo_pratico": "Lei formal criada depois do fato satisfaz a forma, mas falha na anterioridade para punir aquele fato passado."}, {"tipo": "multipla_escolha", "dispositivo": "Caput", "enunciado": "Um tipo penal pune quem praticar ato inconveniente contra a ordem pública, sem descrever qual ato é proibido nem permitir saber o limite da proibição. O principal problema, à luz do art. 1º, é a violação da:", "alternativas": {"A": "Lex praevia, porque a lei foi publicada depois do fato.", "B": "Lex certa, porque o tipo penal precisa ser claro e determinado o bastante para o cidadão saber o que é proibido.", "C": "Anterioridade da pena apenas, porque a conduta está bem definida.", "D": "Reserva legal apenas quanto à pena, pois a descrição da conduta pode ser vaga."}, "gabarito": "B", "comentario": "Correta: B. O defeito é a vagueza do tipo, violação da lex certa. A trata de lei posterior, que não é o caso. C e D erram: a clareza é exigida na descrição da conduta, não só na pena.", "exemplo_pratico": "Tipo que pune comportamento inadequado, sem dizer qual, deixa a proibição ao arbítrio de quem julga."}, {"tipo": "multipla_escolha", "dispositivo": "Caput", "enunciado": "Beatriz praticou fato definido como crime por lei anterior, com pena de 1 a 4 anos. Depois do fato, lei nova elevou a pena para 2 a 8 anos. Para o fato de Beatriz, pelo art. 1º e pela regra da irretroatividade prejudicial:", "alternativas": {"A": "Aplica-se a pena nova, pois a lei vigente no julgamento é a que vale.", "B": "Aplica-se a média entre as duas penas, por equidade.", "C": "O juiz escolhe a pena que considerar mais justa entre a antiga e a nova.", "D": "Não se aplica a pena nova mais grave, porque não há pena sem prévia cominação legal ao tempo do fato."}, "gabarito": "D", "comentario": "Correta: D. Vale a pena cominada ao tempo do fato, de 1 a 4 anos. Lei posterior mais grave não retroage. A aplica a lei do julgamento contra a ré. B inventa média. C deixa a escolha ao juiz.", "exemplo_pratico": "Quem praticou o fato quando a pena máxima era de 4 anos não pode receber até 8 anos por lei posterior."}, {"tipo": "multipla_escolha", "dispositivo": "Caput", "enunciado": "Assinale a situação em que há violação direta do art. 1º:", "alternativas": {"A": "Condenação por fato descrito em lei formal anterior, com pena cominada na mesma lei.", "B": "Absolvição porque a conduta, embora imoral, não estava descrita em nenhum tipo penal.", "C": "Condenação fundada em costume incriminador, sem lei formal definindo a conduta como crime.", "D": "Aplicação de lei posterior mais benéfica ao réu, nos termos do art. 2º do Código Penal."}, "gabarito": "C", "comentario": "Correta: C. Costume não cria crime, pela lex scripta. A é punição válida, com lei anterior e pena prevista. B é a atipicidade correta. D é retroatividade benéfica permitida pelo art. 2º.", "exemplo_pratico": "Reprovação antiga da comunidade não autoriza prisão se nenhuma lei define a conduta como crime."}, {"tipo": "multipla_escolha", "dispositivo": "Caput", "enunciado": "Sobre medida provisória e Direito Penal, à luz do art. 1º e da Constituição Federal, é correto afirmar:", "alternativas": {"A": "Medida provisória pode criar crime em caso de relevância e urgência, desde que fixe pena mínima.", "B": "Medida provisória não pode criar crime nem cominar pena, porque a matéria penal exige lei formal e a Constituição veda esse instrumento para direito penal.", "C": "Medida provisória pode criar crime, mas não pode prever pena privativa de liberdade.", "D": "Medida provisória pode agravar pena de crime já existente, desde que não crie crime novo."}, "gabarito": "B", "comentario": "Correta: B. A Constituição veda medida provisória sobre direito penal, art. 62, § 1º, I, b. A, C e D erram: a vedação alcança criar crime, cominar pena e agravar pena existente.", "exemplo_pratico": "O Executivo não pode, por medida provisória, transformar conduta atípica em crime com aplicação imediata."}, {"tipo": "multipla_escolha", "dispositivo": "Caput", "enunciado": "O art. 1º do Código Penal e o art. 5º, XXXIX, da Constituição Federal relacionam-se porque:", "alternativas": {"A": "Ambos consagram que não há crime sem lei anterior que o defina, nem pena sem prévia cominação legal, sendo a norma constitucional direito fundamental.", "B": "A Constituição trata apenas do processo penal, e o Código Penal trata apenas da pena.", "C": "O Código Penal pode afastar a garantia constitucional quando o crime for grave.", "D": "A garantia constitucional vale só para crimes políticos, e a do Código Penal vale para os demais."}, "gabarito": "A", "comentario": "Correta: A. Os dois textos dizem o mesmo, e na Constituição é direito fundamental. B separa os temas sem base. C erra: lei ordinária não afasta a Constituição. D inventa restrição inexistente.", "exemplo_pratico": "Lei que crie crime retroativo viola ao mesmo tempo o art. 1º do Código Penal e o art. 5º, XXXIX, da Constituição."}]$q$::jsonb) ON CONFLICT (tabela_nome,artigo_numero) DO UPDATE SET questions=EXCLUDED.questions;
INSERT INTO public.study_flashcards (tabela_nome,artigo_numero,cards) VALUES ('CP_CODIGO_PENAL','1º',$f$[{"frente": "O que diz o art. 1º do Código Penal?", "verso": "Não há crime sem lei anterior que o defina. Não há pena sem prévia cominação legal. É legalidade e anterioridade, também no art. 5º, XXXIX, da Constituição.", "exemplo_pratico": "Conduta atípica em abril não vira crime punível por lei criada em junho."}, {"frente": "O que é a lex praevia?", "verso": "Lei prévia: crime e pena definidos antes da conduta. Lei nova que cria crime ou agrava pena só vale para o futuro, salvo se for mais benéfica.", "exemplo_pratico": "Pena aumentada depois do fato não se aplica a quem praticou a conduta antes do aumento."}, {"frente": "O que é a lex scripta?", "verso": "Lei escrita e formal para criar crime e pena. Costume, decreto, portaria e medida provisória não criam crime nem cominam pena.", "exemplo_pratico": "Portaria de fiscalização não pode inventar crime novo com pena de detenção."}, {"frente": "O que é a lex stricta e qual analogia ela proíbe?", "verso": "Interpretação estrita da lei incriminadora. Proíbe analogia contra o réu: ampliar tipo por semelhança para punir o que a lei não descreveu.", "exemplo_pratico": "Copiar dados sigilosos não é furto por semelhança se faltarem os elementos do tipo de furto."}, {"frente": "O que é a lex certa?", "verso": "Lei certa e determinada: tipo claro o bastante para o cidadão saber o que é proibido e para o juiz não decidir de forma arbitrária.", "exemplo_pratico": "Punir ato inconveniente, sem definir o ato, viola a lex certa por vagueza do tipo."}, {"frente": "Costume pode criar crime no Brasil?", "verso": "Não. Costume incriminador é vedado. O costume pode ajudar a interpretar o tipo, mas não define crime nem comina pena.", "exemplo_pratico": "Conduta reprovada há décadas pela comunidade continua atípica se nenhuma lei a define como crime."}, {"frente": "Medida provisória pode criar crime ou agravar pena?", "verso": "Não. A Constituição veda medida provisória sobre direito penal, art. 62, § 1º, I, b. Vale para criar crime, cominar e agravar pena.", "exemplo_pratico": "Medida provisória que cria crime com aplicação imediata é inconstitucional e não fundamenta condenação."}, {"frente": "Por que o art. 1º fala de crime e de pena em frases separadas?", "verso": "A garantia protege duas vezes: conduta definida como crime em lei anterior e pena previamente cominada, com espécie e limites. Faltou uma, não há condenação.", "exemplo_pratico": "Lei que chama a conduta de crime mas não prevê pena não permite ao juiz inventar a sanção."}]$f$::jsonb) ON CONFLICT (tabela_nome,artigo_numero) DO UPDATE SET cards=EXCLUDED.cards;
DELETE FROM public.study_flashcards WHERE tabela_nome='CP_CODIGO_PENAL' AND artigo_numero='1';
INSERT INTO public.artigo_ai_cache (tabela_codigo,numero_artigo,tipo,conteudo) VALUES ('CP_CODIGO_PENAL','2º','ideia',to_jsonb($c$Lei nova que ajuda a pessoa volta no tempo, lei que prejudica, não.$c$::text)) ON CONFLICT (tabela_codigo,numero_artigo,tipo) DO UPDATE SET conteudo=EXCLUDED.conteudo;
INSERT INTO public.artigo_ai_cache (tabela_codigo,numero_artigo,tipo,conteudo) VALUES ('CP_CODIGO_PENAL','2º','explicacao',to_jsonb($c$## Caput
O caput trata da **abolitio criminis**: "ninguém pode ser punido por fato que lei posterior deixa de considerar crime".

Se a lei nova descriminaliza a conduta, acaba o fundamento da punição. Processo em curso não pode terminar em condenação por esse fato. Pena em execução cessa. Efeitos penais da condenação também cessam, como reincidência e maus antecedentes fundados nela.

Vale mesmo com condenação definitiva. O caput não abre exceção para sentença transitada em julgado.

Só há abolitio criminis se a conduta sai do campo penal. Pena menor, benefício novo ou mudança de nome com crime mantido não são abolitio criminis. Nesses casos, pode valer o parágrafo único.

O caput fala em efeitos **penais**. Dano concreto a outra pessoa pode gerar indenização na esfera civil.
---SECAO---
## Parágrafo único
O parágrafo único trata da **retroatividade da lei penal mais benéfica**, ou **novatio legis in mellius**: "A lei posterior, que de qualquer modo favorecer o agente, aplica-se aos fatos anteriores, ainda que decididos por sentença condenatória transitada em julgado."

Aqui o fato continua crime. A lei nova só melhora a situação da pessoa: pena menor, causa de diminuição nova, qualificadora afastada ou outro benefício penal. Essa melhora volta no tempo e alcança fato anterior à lei nova, mesmo com condenação definitiva.

Lei nova que prejudica não volta. Pena maior, qualificadora nova ou benefício retirado só valem para fato praticado depois da vigência dela. É a **irretroatividade da lei penal mais grave**, prevista no artigo 5º, inciso XL, da Constituição Federal.

Antes do trânsito em julgado, aplica a lei benéfica quem julga o caso. Depois, em regra, o juízo da execução, conforme a Súmula 611 do STF. Compara-se a lei antiga com a nova no caso concreto, sem montar uma terceira lei com pedaços das duas.$c$::text)) ON CONFLICT (tabela_codigo,numero_artigo,tipo) DO UPDATE SET conteudo=EXCLUDED.conteudo;
INSERT INTO public.artigo_ai_cache (tabela_codigo,numero_artigo,tipo,conteudo) VALUES ('CP_CODIGO_PENAL','2º','desdobramento',to_jsonb($c$---TRECHO---
## Caput
**Texto oficial**: Ninguém pode ser punido por fato que lei posterior deixa de considerar crime, cessando em virtude dela a execução e os efeitos penais da sentença condenatória.
### Explicação do trecho
Lei posterior descriminalizou a conduta, a punição acaba. Processo não condena, execução cessa e efeitos penais da condenação cessam. Indenização civil por dano concreto pode continuar.
### Por que a lei fez assim?
Se o legislador retirou a conduta do campo penal, manter prisão, processo ou marca penal é punir sem crime vigente.
### Palavra por palavra deste trecho
---PALAVRA---
**Palavra**: Ninguém
- **O que significa aqui**: qualquer pessoa, mesmo já condenada definitivamente.
- **Por que a lei escolheu esta palavra**: para alcançar todas as fases do caso.
- **E se fosse outra?**: "réu ainda não condenado" excluiria quem já cumpre pena.
---PALAVRA---
**Palavra**: deixa de considerar crime
- **O que significa aqui**: a conduta sai do campo penal, não é só pena menor.
- **Por que a lei escolheu esta palavra**: para separar o caput do parágrafo único.
- **E se fosse outra?**: "reduz a pena" confundiria descriminalização com benefício.
---PALAVRA---
**Palavra**: efeitos penais
- **O que significa aqui**: pena, reincidência e maus antecedentes da condenação.
- **Por que a lei escolheu esta palavra**: para apagar a marca penal, não todo efeito.
- **E se fosse outra?**: "todos os efeitos" poderia apagar indenização civil.
---TRECHO---
## Parágrafo único
**Texto oficial**: A lei posterior, que de qualquer modo favorecer o agente, aplica-se aos fatos anteriores, ainda que decididos por sentença condenatória transitada em julgado.
### Explicação do trecho
O fato continua crime, mas a lei nova melhora a situação da pessoa e volta no tempo. Alcança até condenação definitiva. Lei mais grave não retroage.
### Por que a lei fez assim?
Se a resposta penal mais leve basta para o legislador, manter pena maior só pela data do fato é desproporcional.
### Palavra por palavra deste trecho
---PALAVRA---
**Palavra**: de qualquer modo favorecer
- **O que significa aqui**: qualquer melhora penal concreta, como pena menor ou qualificadora afastada.
- **Por que a lei escolheu esta palavra**: para não fechar o benefício em lista curta.
- **E se fosse outra?**: "reduzir a pena" excluiria outros benefícios.
---PALAVRA---
**Palavra**: fatos anteriores
- **O que significa aqui**: condutas praticadas antes da lei nova entrar em vigor.
- **Por que a lei escolheu esta palavra**: para deixar clara a retroatividade benéfica.
- **E se fosse outra?**: "fatos futuros" seria a regra comum, sem volta no tempo.
---PALAVRA---
**Palavra**: transitada em julgado
- **O que significa aqui**: condenação definitiva, sem recurso cabível.
- **Por que a lei escolheu esta palavra**: para dizer que nem a coisa julgada bloqueia o benefício.
- **E se fosse outra?**: só "decididos" deixaria dúvida sobre condenação definitiva.$c$::text)) ON CONFLICT (tabela_codigo,numero_artigo,tipo) DO UPDATE SET conteudo=EXCLUDED.conteudo;
INSERT INTO public.artigo_ai_cache (tabela_codigo,numero_artigo,tipo,conteudo) VALUES ('CP_CODIGO_PENAL','2º','exemplo',to_jsonb($c$---EXEMPLO---
## Exemplo 1: Conduta descriminalizada
Marina cumpre pena por conduta que lei posterior deixou de considerar crime, sem criar outro crime para o mesmo fato. É abolitio criminis pelo caput. A execução cessa e os efeitos penais da condenação também. Dano patrimonial concreto pode ser cobrado na esfera civil.
---EXEMPLO---
## Exemplo 2: Pena reduzida após condenação definitiva
Rafael foi condenado definitivamente a 6 anos. Lei posterior reduziu a pena do mesmo crime e o cálculo novo fica menor. O fato continua crime, então vale o parágrafo único. A lei benéfica retroage e o pedido vai, em regra, ao juízo da execução.
---EXEMPLO---
## Exemplo 3: Lei nova mais grave
Beatriz praticou o fato em 2022, com pena de 1 a 3 anos. Em 2025, lei nova elevou a pena para 2 a 5 anos. Essa piora não volta ao passado. Beatriz responde pela lei da época do fato, salvo lei posterior mais benéfica.$c$::text)) ON CONFLICT (tabela_codigo,numero_artigo,tipo) DO UPDATE SET conteudo=EXCLUDED.conteudo;
INSERT INTO public.artigo_ai_cache (tabela_codigo,numero_artigo,tipo,conteudo) VALUES ('CP_CODIGO_PENAL','2º','termos',to_jsonb($c$---TERMO---
## Abolitio criminis
- **Definição simples**: lei nova deixa de considerar crime uma conduta que antes era crime.
- **Definição técnica**: hipótese do caput do artigo 2º. Extingue a punibilidade e faz cessar execução e efeitos penais da condenação.
---TERMO---
## Novatio legis in mellius
- **Definição simples**: lei nova mais favorável que volta no tempo para ajudar a pessoa.
- **Definição técnica**: lei posterior que favorece o agente sem descriminalizar a conduta. Retroage pelo parágrafo único do artigo 2º.
---TERMO---
## Irretroatividade da lei penal mais grave
- **Definição simples**: lei nova que piora a situação só vale para fato posterior a ela.
- **Definição técnica**: vedação de aplicar lei mais severa a fato anterior. Decorre do artigo 5º, inciso XL, da Constituição Federal.
---TERMO---
## Coisa julgada penal
- **Definição simples**: condenação definitiva, quando já não cabe recurso.
- **Definição técnica**: imutabilidade da sentença transitada em julgado. Cede diante de abolitio criminis e de lei mais benéfica.
---TERMO---
## Efeitos penais da condenação
- **Definição simples**: marcas penais da condenação, como pena e reincidência.
- **Definição técnica**: consequências penais da sentença condenatória. Cessam no caput do artigo 2º após a descriminalização.
---TERMO---
## Juízo da execução
- **Definição simples**: juiz que acompanha o cumprimento da pena definitiva.
- **Definição técnica**: órgão competente para aplicar lei mais benigna após o trânsito em julgado, conforme a Súmula 611 do STF.$c$::text)) ON CONFLICT (tabela_codigo,numero_artigo,tipo) DO UPDATE SET conteudo=EXCLUDED.conteudo;
INSERT INTO public.artigo_ai_cache (tabela_codigo,numero_artigo,tipo,conteudo) VALUES ('CP_CODIGO_PENAL','2º','jurisprudencia',to_jsonb($c$---JULGADO---
## STF - Súmula 611 (1984)
- **O Caso**: quem aplica a lei mais benigna após condenação definitiva.
- **A Decisão**: transitada em julgado a sentença condenatória, compete ao juízo das execuções a aplicação de lei mais benigna.
- **Por que importa para o artigo**: dá o caminho do parágrafo único após o trânsito em julgado.
- **Fonte oficial**: Supremo Tribunal Federal, Súmula 611.
---JULGADO---
## STJ - Súmula 513 (2014)
- **O Caso**: alcance da abolitio criminis temporária do Estatuto do Desarmamento, Lei nº 10.826/2003.
- **A Decisão**: aplica-se à posse de arma de fogo com numeração raspada praticada até 23/10/2005, com ressalva do crime de porte.
- **Por que importa para o artigo**: mostra o caput em caso concreto, sem estender o benefício ao porte.
- **Fonte oficial**: Superior Tribunal de Justiça, Súmula 513.$c$::text)) ON CONFLICT (tabela_codigo,numero_artigo,tipo) DO UPDATE SET conteudo=EXCLUDED.conteudo;
INSERT INTO public.study_questions (tabela_nome,artigo_numero,questions) VALUES ('Código Penal','2º',$q$[{"tipo": "multipla_escolha", "dispositivo": "Caput", "enunciado": "Após condenação definitiva e durante o cumprimento da pena, lei posterior deixa de considerar crime a conduta praticada pelo condenado, sem criar outro tipo penal para o mesmo fato. Qual é a consequência prevista no caput do artigo 2º do Código Penal?", "alternativas": {"A": "A execução continua até o fim, mas a condenação deixa de gerar reincidência.", "B": "Cessam a execução e os efeitos penais da sentença condenatória.", "C": "A pena é apenas reduzida pela metade, por se tratar de lei mais benéfica.", "D": "Nada muda, porque a coisa julgada impede qualquer efeito da lei posterior."}, "gabarito": "B", "comentario": "Caput, abolitio criminis. Lei posterior descriminalizou o fato, cessam execução e efeitos penais, mesmo com condenação definitiva.", "exemplo_pratico": "Carlos cumpria pena por conduta depois descriminalizada. A execução deve cessar e a condenação não deve gerar efeito penal como reincidência."}, {"tipo": "multipla_escolha", "dispositivo": "Parágrafo único", "enunciado": "Lei posterior reduz a pena de um crime que continua existindo. O agente já foi condenado por sentença transitada em julgado. Segundo o parágrafo único do artigo 2º, a lei nova:", "alternativas": {"A": "Não se aplica, porque sentença definitiva nunca pode ser alcançada por lei posterior.", "B": "Só se aplica se o agente ainda não tiver começado a cumprir a pena.", "C": "Aplica-se aos fatos anteriores, ainda que decididos por sentença condenatória transitada em julgado.", "D": "Só se aplica a fatos praticados depois de sua entrada em vigor."}, "gabarito": "C", "comentario": "Parágrafo único, novatio legis in mellius. Lei posterior favorável retroage e alcança até sentença transitada em julgado.", "exemplo_pratico": "Ana foi condenada definitivamente a 5 anos. Lei posterior reduz a pena do crime. Ela pode pedir a adequação ao juízo da execução."}, {"tipo": "multipla_escolha", "dispositivo": "Parágrafo único", "enunciado": "Depois da prática do fato, lei posterior aumenta a pena do crime e cria uma qualificadora nova. Essa lei mais grave:", "alternativas": {"A": "Retroage, porque toda lei posterior se aplica aos fatos anteriores.", "B": "Retroage apenas se o processo ainda não tiver transitado em julgado.", "C": "Aplica-se se o juiz considerar a nova pena mais proporcional.", "D": "Não retroage para prejudicar o agente, pois a retroatividade penal só ocorre em seu favor."}, "gabarito": "D", "comentario": "Lei mais grave não retroage. O artigo 2º só faz voltar lei que descriminaliza ou favorece, conforme o artigo 5º, inciso XL, da Constituição Federal.", "exemplo_pratico": "Bruno praticou o fato quando a pena era menor. Lei posterior mais severa não pode elevar sua pena."}, {"tipo": "multipla_escolha", "dispositivo": "Caput", "enunciado": "Na abolitio criminis, o caput do artigo 2º determina a cessação da execução e dos efeitos penais. Isso significa que, automaticamente:", "alternativas": {"A": "Também desaparece qualquer dever civil de indenizar dano comprovado a terceiro.", "B": "Cessa a punição penal, mas eventual reparação civil pode ser discutida na esfera própria.", "C": "A vítima fica proibida de buscar qualquer reparação.", "D": "A sentença condenatória passa a valer como título executivo civil em todos os casos."}, "gabarito": "B", "comentario": "O caput cessa execução e efeitos penais. Indenização civil por dano concreto pode ser discutida na esfera própria.", "exemplo_pratico": "A conduta de Paula deixou de ser crime, mas causou prejuízo patrimonial. A punição cessa, e a indenização pode ser debatida civilmente."}, {"tipo": "multipla_escolha", "dispositivo": "Parágrafo único", "enunciado": "Transitada em julgado a sentença condenatória, a quem compete, em regra, aplicar lei posterior mais benigna, segundo a Súmula 611 do STF?", "alternativas": {"A": "Ao juízo das execuções.", "B": "Ao tribunal do júri, em novo julgamento.", "C": "À autoridade policial que investigou o fato.", "D": "Somente ao legislador, por meio de anistia."}, "gabarito": "A", "comentario": "Súmula 611 do STF. Após o trânsito em julgado, quem aplica a lei mais benigna é, em regra, o juízo das execuções.", "exemplo_pratico": "Diego já cumpre pena definitiva e surge lei que reduz a pena do crime. O pedido é levado ao juízo da execução."}, {"tipo": "multipla_escolha", "dispositivo": "Caput", "enunciado": "Qual situação caracteriza abolitio criminis pelo caput do artigo 2º?", "alternativas": {"A": "Lei posterior reduz a pena máxima, mas mantém a conduta como crime.", "B": "Lei posterior cria causa de diminuição de pena para o mesmo crime.", "C": "Lei posterior deixa de considerar crime a conduta antes punida.", "D": "Lei posterior muda apenas o nome do crime, mantendo a incriminação."}, "gabarito": "C", "comentario": "Abolitio criminis exige descriminalização. Pena menor ou causa de diminuição, com crime mantido, é lei mais benéfica do parágrafo único.", "exemplo_pratico": "Se a conduta sai do Código Penal e não é punida por outro tipo, há abolitio criminis. Se só a pena cai, há novatio legis in mellius."}, {"tipo": "multipla_escolha", "dispositivo": "Parágrafo único", "enunciado": "A expressão 'de qualquer modo favorecer o agente', no parágrafo único, indica que a retroatividade benéfica:", "alternativas": {"A": "Vale apenas para redução direta da pena privativa de liberdade.", "B": "Vale apenas para extinção completa do crime.", "C": "Depende de perdão expresso da vítima.", "D": "Alcança diferentes formas de melhora penal concreta, como pena menor, benefício novo ou afastamento de qualificadora."}, "gabarito": "D", "comentario": "A fórmula é ampla. Vale pena menor, benefício novo, qualificadora afastada ou outra melhora penal concreta para o agente.", "exemplo_pratico": "Lei nova afasta uma qualificadora aplicável ao fato antigo. Se isso favorece o agente, retroage pelo parágrafo único."}, {"tipo": "multipla_escolha", "dispositivo": "Caput", "enunciado": "Durante investigação em curso, entra em vigor lei posterior que deixa de considerar crime a conduta investigada. Pelo caput do artigo 2º:", "alternativas": {"A": "A investigação deve continuar até a condenação, para depois aplicar a lei nova.", "B": "Ninguém pode ser punido por esse fato, pois houve abolitio criminis.", "C": "O fato passa a ser punido apenas com pena civil automática.", "D": "A lei nova só vale para quem ainda não foi identificado."}, "gabarito": "B", "comentario": "Descriminalizou, acabou o fundamento da punição em qualquer fase. Ninguém pode ser punido por fato que já não é crime.", "exemplo_pratico": "Fernanda era investigada por conduta depois descriminalizada. O caso penal não pode seguir para puni-la por esse fato."}, {"tipo": "multipla_escolha", "dispositivo": "Parágrafo único", "enunciado": "Sobre a coisa julgada penal diante do artigo 2º, é correto afirmar que ela:", "alternativas": {"A": "Impede sempre a aplicação de lei posterior, benéfica ou não.", "B": "Só cede se houver anistia concedida pelo Congresso Nacional.", "C": "Cede diante de abolitio criminis e de lei posterior mais benéfica ao agente.", "D": "Cede diante de lei posterior mais grave, para atualizar a pena."}, "gabarito": "C", "comentario": "A coisa julgada cede diante de abolitio criminis e de lei mais benéfica. Lei posterior mais grave não retroage.", "exemplo_pratico": "Gustavo tem condenação definitiva. Lei posterior mais benéfica pode reduzir sua pena, apesar do trânsito em julgado."}, {"tipo": "multipla_escolha", "dispositivo": "Caput", "enunciado": "Segundo a Súmula 513 do STJ, a abolitio criminis temporária do Estatuto do Desarmamento:", "alternativas": {"A": "Aplica-se à posse de arma de fogo com numeração raspada praticada até 23/10/2005, com ressalva do crime de porte.", "B": "Aplica-se a qualquer porte de arma, sem limite de data.", "C": "Nunca se aplica a arma com numeração raspada.", "D": "Vale apenas para fatos posteriores a 23/10/2005."}, "gabarito": "A", "comentario": "Súmula 513 do STJ. A abolitio criminis temporária alcança posse de arma com numeração raspada até 23/10/2005, ressalvado o porte.", "exemplo_pratico": "Heitor possuía arma com numeração raspada no período abrangido pela súmula. A posse recebe o tratamento da abolitio criminis temporária, sem extensão automática ao porte."}]$q$::jsonb) ON CONFLICT (tabela_nome,artigo_numero) DO UPDATE SET questions=EXCLUDED.questions;
INSERT INTO public.study_flashcards (tabela_nome,artigo_numero,cards) VALUES ('CP_CODIGO_PENAL','2º',$f$[{"frente": "O que é abolitio criminis no artigo 2º do Código Penal?", "verso": "Lei posterior deixa de considerar crime a conduta. Ninguém pode ser punido por esse fato, cessando execução e efeitos penais da condenação.", "exemplo_pratico": "Marina cumpria pena por conduta depois descriminalizada. A execução cessa e a condenação não gera efeito penal."}, {"frente": "O que é novatio legis in mellius?", "verso": "Lei posterior mais benéfica do parágrafo único. O fato continua crime, mas a melhora retroage, mesmo após condenação definitiva.", "exemplo_pratico": "Rafael foi condenado definitivamente e depois a pena do crime foi reduzida por lei. Ele pode obter a adequação da pena."}, {"frente": "Lei penal mais grave pode retroagir para prejudicar o agente?", "verso": "Não. Só volta lei que descriminaliza ou favorece. Lei mais grave é irretroativa, pelo artigo 5º, inciso XL, da Constituição Federal.", "exemplo_pratico": "Beatriz praticou o fato com pena menor. Lei posterior que aumenta a pena não se aplica a ela."}, {"frente": "A abolitio criminis apaga também o dever civil de indenizar?", "verso": "Não automaticamente. O caput cessa execução e efeitos penais. Dano concreto pode gerar indenização na esfera civil.", "exemplo_pratico": "A conduta deixou de ser crime, mas causou prejuízo patrimonial. A punição cessa e a indenização pode ser discutida civilmente."}, {"frente": "A coisa julgada penal impede a aplicação de lei mais benéfica?", "verso": "Não. A lei posterior favorável alcança fato anterior ainda que decidido por sentença transitada em julgado.", "exemplo_pratico": "Ana já tinha condenação definitiva quando surgiu lei que reduziu a pena. O benefício pode alcançá-la."}, {"frente": "Quem aplica a lei mais benigna depois do trânsito em julgado?", "verso": "Em regra, o juízo das execuções, conforme a Súmula 611 do STF.", "exemplo_pratico": "Diego cumpre pena definitiva e pede ao juízo da execução a redução fundada em lei posterior favorável."}, {"frente": "Qual é a diferença entre caput e parágrafo único do artigo 2º?", "verso": "Caput: conduta deixa de ser crime e a punição cessa. Parágrafo único: crime continua, mas lei nova favorece e retroage.", "exemplo_pratico": "Descriminalização é caput. Redução de pena com crime mantido é parágrafo único."}, {"frente": "O que decidiu a Súmula 513 do STJ sobre o Estatuto do Desarmamento?", "verso": "A abolitio criminis temporária da Lei nº 10.826/2003 alcança posse de arma com numeração raspada até 23/10/2005, ressalvado o porte.", "exemplo_pratico": "Posse de arma com numeração raspada no período da súmula recebe o benefício temporário. Porte não é abrangido da mesma forma."}]$f$::jsonb) ON CONFLICT (tabela_nome,artigo_numero) DO UPDATE SET cards=EXCLUDED.cards;
DELETE FROM public.study_flashcards WHERE tabela_nome='CP_CODIGO_PENAL' AND artigo_numero='2';
INSERT INTO public.artigo_ai_cache (tabela_codigo,numero_artigo,tipo,conteudo) VALUES ('CP_CODIGO_PENAL','3º','ideia',to_jsonb($c$Lei temporária ou de emergência continua valendo para o fato cometido enquanto ela existia, mesmo depois que ela acaba.$c$::text)) ON CONFLICT (tabela_codigo,numero_artigo,tipo) DO UPDATE SET conteudo=EXCLUDED.conteudo;
INSERT INTO public.artigo_ai_cache (tabela_codigo,numero_artigo,tipo,conteudo) VALUES ('CP_CODIGO_PENAL','3º','explicacao',to_jsonb($c$## Caput
O art. 3º do Código Penal diz: "A lei excepcional ou temporária, embora decorrido o período de sua duração ou cessadas as circunstâncias que a determinaram, aplica-se ao fato praticado durante sua vigência."

Direto: a lei acabou, mas o fato cometido enquanto ela valia continua punível. O julgamento pode ser depois. Isso se chama **ultratividade**. O que importa é a data do fato, não a do processo ou da sentença.
---SECAO---
## Temporária e excepcional
**Lei temporária** tem prazo certo escrito nela, como 90 dias ou até certa data. Vencido o prazo, ela se extingue sozinha.

**Lei excepcional** nasce de uma situação anormal, como guerra, calamidade ou epidemia grave. Ela dura enquanto durar essa situação. Sem emergência, ela perde a razão de existir.

Nos dois casos, o efeito é igual: fato praticado na vigência continua alcançado depois do fim da lei. Fato anterior ao início ou posterior ao fim não é alcançado.
---SECAO---
## Exceção ao art. 2º
No art. 2º, lei nova que descriminaliza a conduta gera **abolitio criminis** e beneficia quem praticou o fato antes. Lei nova mais benéfica também retroage.

O art. 3º é exceção. O fim da lei temporária ou excepcional já estava previsto desde o início. Não é mudança de entendimento sobre o crime, nem perdão geral.

O motivo é simples: sem ultratividade, bastaria desobedecer durante a emergência e esperar a lei acabar. Como o processo demora, a lei perderia a força justo quando mais precisava ser obedecida.$c$::text)) ON CONFLICT (tabela_codigo,numero_artigo,tipo) DO UPDATE SET conteudo=EXCLUDED.conteudo;
INSERT INTO public.artigo_ai_cache (tabela_codigo,numero_artigo,tipo,conteudo) VALUES ('CP_CODIGO_PENAL','3º','desdobramento',to_jsonb($c$---TRECHO---
## Caput
**Texto oficial**: Art. 3º. A lei excepcional ou temporária, embora decorrido o período de sua duração ou cessadas as circunstâncias que a determinaram, aplica-se ao fato praticado durante sua vigência.

### Explicação do trecho
A lei de prazo certo ou de emergência continua valendo para o fato praticado na sua vigência, mesmo após o prazo ou o fim da emergência. É a ultratividade, exceção à retroatividade benéfica do art. 2º.

### Por que a lei fez assim?
O fim já era conhecido desde o início. Se ele apagasse a punição, bastaria esperar para escapar da pena e a lei nasceria fraca.

### Palavra por palavra deste trecho
---PALAVRA---
**Palavra**: temporária
- **O que significa aqui**: lei com prazo certo, como 90 dias ou até certa data. Vencido o prazo, extingue-se sozinha.
- **Por que a lei escolheu esta palavra**: mostra que o fim é uma data conhecida desde o início.
- **E se fosse outra?**: provisória poderia confundir com medida provisória.
---PALAVRA---
**Palavra**: excepcional
- **O que significa aqui**: lei criada por situação anormal, como guerra ou calamidade. Dura enquanto durar a situação.
- **Por que a lei escolheu esta palavra**: aponta o motivo da lei, não um prazo no calendário.
- **E se fosse outra?**: especial confundiria com leis especiais feitas para durar, sem ultratividade automática.
---PALAVRA---
**Palavra**: fato praticado durante sua vigência
- **O que significa aqui**: só a conduta realizada enquanto a lei valia continua punível após o fim dela.
- **Por que a lei escolheu esta palavra**: fixa o limite da ultratividade e protege a legalidade.
- **E se fosse outra?**: fato julgado durante a vigência premiaria quem fosse julgado depois do fim da lei.$c$::text)) ON CONFLICT (tabela_codigo,numero_artigo,tipo) DO UPDATE SET conteudo=EXCLUDED.conteudo;
INSERT INTO public.artigo_ai_cache (tabela_codigo,numero_artigo,tipo,conteudo) VALUES ('CP_CODIGO_PENAL','3º','exemplo',to_jsonb($c$---EXEMPLO---
## Exemplo 1: Lei temporária de 90 dias
Lei para um grande evento proíbe certa conduta por 90 dias. Carlos pratica a conduta no dia 40 e só é julgado oito meses depois, com a lei já extinta.

Ele continua respondendo. O fato foi praticado durante a vigência, como manda o art. 3º. Se fosse no dia 100, a lei temporária não o alcançaria.
---EXEMPLO---
## Exemplo 2: Lei excepcional na calamidade
Durante enchentes, lei excepcional pune o desvio de cestas e medicamentos das vítimas enquanto durar a calamidade. Mariana desvia os mantimentos. Depois, a calamidade termina e o processo continua.

Mariana segue respondendo pela lei excepcional. Cessada a circunstância, a ultratividade mantém a punição do fato praticado na vigência.
---EXEMPLO---
## Exemplo 3: Lei comum descriminalizada
Lei comum, feita para durar, considera crime certa conduta. Anos depois, lei nova deixa de considerar essa conduta crime. João praticou o fato antes e ainda responde a processo.

Aqui vale o art. 2º, não o art. 3º. Houve abolitio criminis e João não pode mais ser punido. A lei comum não tinha fim programado. Houve mudança de entendimento do legislador.$c$::text)) ON CONFLICT (tabela_codigo,numero_artigo,tipo) DO UPDATE SET conteudo=EXCLUDED.conteudo;
INSERT INTO public.artigo_ai_cache (tabela_codigo,numero_artigo,tipo,conteudo) VALUES ('CP_CODIGO_PENAL','3º','termos',to_jsonb($c$---TERMO---
## Ultratividade
- **Definição simples**: a lei acabou, mas ainda alcança quem a desobedeceu enquanto ela existia.
- **Definição técnica**: aplicação da lei temporária ou excepcional extinta aos fatos praticados na sua vigência, pelo art. 3º do Código Penal.
---TERMO---
## Lei temporária
- **Definição simples**: lei com data para acabar, escrita nela mesma.
- **Definição técnica**: lei penal com prazo certo de vigência, extinta ao fim dele, mas ultrativa quanto aos fatos do período.
---TERMO---
## Lei excepcional
- **Definição simples**: lei criada por uma emergência, como guerra ou calamidade.
- **Definição técnica**: lei penal ligada a circunstância anormal e passageira, ultrativa após cessada essa circunstância.
---TERMO---
## Abolitio criminis
- **Definição simples**: lei nova diz que algo que era crime não é mais crime.
- **Definição técnica**: descriminalização por lei posterior, com fim da execução e dos efeitos penais da sentença, pelo art. 2º do Código Penal.
---TERMO---
## Retroatividade benéfica
- **Definição simples**: lei nova melhor para o réu volta no tempo e o beneficia.
- **Definição técnica**: aplicação da lei posterior mais favorável a fato anterior, pelo art. 2º, parágrafo único, do Código Penal. O art. 3º é exceção.
---TERMO---
## Vigência
- **Definição simples**: período em que a lei está valendo.
- **Definição técnica**: intervalo entre a entrada em vigor e a extinção da lei. No art. 3º, delimita os fatos alcançados.$c$::text)) ON CONFLICT (tabela_codigo,numero_artigo,tipo) DO UPDATE SET conteudo=EXCLUDED.conteudo;
INSERT INTO public.artigo_ai_cache (tabela_codigo,numero_artigo,tipo,conteudo) VALUES ('CP_CODIGO_PENAL','3º','jurisprudencia',to_jsonb($c$---JULGADO---
## STJ, Súmula 513
- **O Caso**: o Estatuto do Desarmamento, Lei n. 10.826/2003, criou período para regularizar e entregar armas. Discutia-se se esse benefício alcançava a posse de arma de uso permitido com identificação raspada, suprimida ou adulterada, praticada antes da Lei n. 11.706/2008.
- **A Decisão**: sim. A abolitio criminis temporária da Lei n. 10.826/2003 aplica-se a esse crime, praticado antes da Lei n. 11.706/2008.
- **Por que importa para o artigo**: é o contraste com o art. 3º. Ali, o benefício temporário servia para incentivar a regularização. No art. 3º, a lei temporária ou excepcional é punitiva, feita para ser obedecida no prazo ou na emergência. O fim dela não beneficia quem a violou na vigência.
- **Fonte oficial**: Superior Tribunal de Justiça, Súmula 513, no portal oficial do STJ, seção de súmulas.$c$::text)) ON CONFLICT (tabela_codigo,numero_artigo,tipo) DO UPDATE SET conteudo=EXCLUDED.conteudo;
INSERT INTO public.study_questions (tabela_nome,artigo_numero,questions) VALUES ('Código Penal','3º',$q$[{"tipo": "multipla_escolha", "dispositivo": "Caput", "enunciado": "Uma lei temporária pune certa conduta durante o período de um grande evento, com vigência de 60 dias. Paulo pratica a conduta no dia 20, mas só é julgado um ano depois, quando a lei já se extinguiu. Segundo o art. 3º do Código Penal, Paulo:", "alternativas": {"A": "continua respondendo pela lei temporária, porque o fato foi praticado durante sua vigência", "B": "não responde mais, porque o fim da lei temporária equivale a abolitio criminis", "C": "só responde se o processo tiver sido iniciado antes do fim dos 60 dias", "D": "responde apenas pela lei comum vigente na data do julgamento, ainda que mais grave"}, "gabarito": "A", "comentario": "Ultratividade: a lei temporária se aplica ao fato praticado na vigência, mesmo com julgamento depois do fim dela. O fim programado não é abolitio criminis.", "exemplo_pratico": "Lei de 60 dias para o evento, fato no dia 20 e julgamento um ano depois: a condenação pode se basear na lei temporária extinta."}, {"tipo": "multipla_escolha", "dispositivo": "Caput", "enunciado": "Assinale a alternativa que diferencia corretamente lei temporária e lei excepcional, para os fins do art. 3º do Código Penal.", "alternativas": {"A": "Lei temporária depende de calamidade, e lei excepcional tem prazo certo no calendário", "B": "Lei temporária tem prazo certo de duração, e lei excepcional dura enquanto persistir a circunstância anormal que a determinou", "C": "Lei temporária é ultrativa, e lei excepcional gera abolitio criminis ao cessar a circunstância", "D": "Lei temporária só pode ser federal, e lei excepcional só pode ser estadual"}, "gabarito": "B", "comentario": "Temporária tem prazo certo. Excepcional dura enquanto durar a circunstância anormal, como guerra ou calamidade. As duas são ultrativas pelo art. 3º.", "exemplo_pratico": "Lei válida por 90 dias durante um evento é temporária; lei válida enquanto durar a calamidade das enchentes é excepcional."}, {"tipo": "multipla_escolha", "dispositivo": "Caput", "enunciado": "Durante uma guerra, lei excepcional pune com rigor o desvio de suprimentos destinados às tropas. Encerrada a guerra e cessada a circunstância, descobre-se desvio praticado durante o conflito. A consequência correta é:", "alternativas": {"A": "extinção da punibilidade, porque a lei excepcional perdeu a razão de existir", "B": "aplicação da lei comum atual, se mais grave, por ser a lei do tempo do julgamento", "C": "aplicação da lei excepcional ao fato, por ultratividade prevista no art. 3º do Código Penal", "D": "arquivamento, porque lei excepcional só vale para fatos julgados durante a guerra"}, "gabarito": "C", "comentario": "Cessada a circunstância, a lei excepcional continua valendo para o fato praticado na vigência. É a ultratividade do art. 3º.", "exemplo_pratico": "Desvio de suprimentos durante a guerra, descoberto depois do armistício: o agente responde pela lei excepcional do período de guerra."}, {"tipo": "multipla_escolha", "dispositivo": "Caput", "enunciado": "A ultratividade do art. 3º do Código Penal é considerada exceção a qual regra geral?", "alternativas": {"A": "À irretroatividade da lei penal mais grave, prevista no art. 1º do Código Penal", "B": "Ao princípio da insignificância, aplicado aos crimes de menor potencial ofensivo", "C": "À prescrição da pretensão punitiva, que extingue a punibilidade pelo tempo", "D": "À retroatividade benéfica e à abolitio criminis do art. 2º do Código Penal"}, "gabarito": "D", "comentario": "O art. 2º traz abolitio criminis e retroatividade benéfica. O art. 3º excepciona: o fim programado da lei temporária ou excepcional não beneficia o infrator.", "exemplo_pratico": "Lei comum revogada com descriminalização gera abolitio criminis pelo art. 2º; lei temporária que vence o prazo continua punindo pelo art. 3º."}, {"tipo": "multipla_escolha", "dispositivo": "Caput", "enunciado": "Lei temporária com vigência de janeiro a março pune determinada conduta. Ana pratica a conduta em maio, depois do fim da lei. Nesse caso:", "alternativas": {"A": "a lei temporária não se aplica, porque o fato não foi praticado durante sua vigência", "B": "a lei temporária se aplica por ultratividade, pois ela alcança fatos futuros", "C": "a lei temporária se aplica se Ana conhecia a lei quando ela vigorava", "D": "aplica-se a lei temporária apenas se nenhuma lei comum punir a conduta em maio"}, "gabarito": "A", "comentario": "A ultratividade só alcança fato praticado durante a vigência. Fato de maio, após lei de janeiro a março, não é alcançado por ela.", "exemplo_pratico": "Lei temporária de janeiro a março e fato em maio: a conduta só será crime se outra lei vigente em maio a punir."}, {"tipo": "multipla_escolha", "dispositivo": "Caput", "enunciado": "Uma lei comum, feita para durar indefinidamente, criminaliza certa conduta. Anos depois, nova lei descriminaliza essa conduta. João praticou o fato antes da nova lei e ainda responde a processo. A solução correta é:", "alternativas": {"A": "aplicar o art. 3º, mantendo a punição por ultratividade da lei revogada", "B": "reconhecer a abolitio criminis do art. 2º, com extinção da punibilidade de João", "C": "manter o processo até a sentença e só então aplicar a lei nova", "D": "aplicar a lei antiga se João já tiver sido citado antes da lei nova"}, "gabarito": "B", "comentario": "Lei comum descriminalizada gera abolitio criminis pelo art. 2º. O art. 3º só vale para lei que nasceu temporária ou excepcional, com fim programado.", "exemplo_pratico": "Conduta descriminalizada por lei nova comum: processos em andamento por fatos anteriores perdem o objeto penal."}, {"tipo": "multipla_escolha", "dispositivo": "Caput", "enunciado": "Qual é a razão de ser central da ultratividade prevista no art. 3º do Código Penal?", "alternativas": {"A": "Permitir que o juiz escolha entre a lei antiga e a lei nova conforme o caso", "B": "Aumentar a pena de quem pratica crime durante calamidade pública", "C": "Evitar que a lei de emergência ou de prazo certo seja esvaziada pela espera do seu fim, gerando impunidade", "D": "Impedir a prescrição dos crimes praticados durante a vigência da lei temporária"}, "gabarito": "C", "comentario": "Sem ultratividade, bastaria desobedecer na emergência e esperar a lei acabar. O art. 3º evita essa impunidade programada.", "exemplo_pratico": "Sem o art. 3º, desviar mantimentos durante a calamidade e aguardar o fim dela poderia resultar em impunidade total."}, {"tipo": "multipla_escolha", "dispositivo": "Caput", "enunciado": "Sobre o alcance temporal do art. 3º do Código Penal, é correto afirmar que a lei excepcional ou temporária:", "alternativas": {"A": "alcança fatos anteriores ao início de sua vigência, por ser lei de emergência", "B": "alcança fatos posteriores ao seu fim, enquanto não houver lei comum sobre o tema", "C": "só alcança fatos julgados antes do fim de sua vigência", "D": "alcança somente o fato praticado durante sua vigência, mesmo que julgado depois do seu fim"}, "gabarito": "D", "comentario": "Só o fato praticado durante a vigência é alcançado, ainda que julgado depois do fim da lei. Fato anterior ou posterior fica fora.", "exemplo_pratico": "Fato durante a calamidade e sentença dois anos depois do fim dela: aplica-se a lei excepcional. Fato depois da calamidade: não se aplica."}, {"tipo": "multipla_escolha", "dispositivo": "Caput", "enunciado": "A Súmula 513 do STJ trata da abolitio criminis temporária do Estatuto do Desarmamento. A relação correta desse entendimento com o art. 3º do Código Penal é:", "alternativas": {"A": "a súmula revogou o art. 3º para todos os crimes de posse de arma de fogo", "B": "a súmula mostra hipótese diversa, de benefício temporário para regularização, enquanto o art. 3º mantém a punição da lei temporária ou excepcional punitiva", "C": "a súmula confirma que toda lei temporária gera abolitio criminis ao fim do prazo", "D": "a súmula impede a ultratividade de qualquer lei excepcional ligada a armas"}, "gabarito": "B", "comentario": "A Súmula 513 trata de benefício temporário para regularizar armas. No art. 3º, a lei é punitiva e o fim programado não beneficia quem a violou.", "exemplo_pratico": "Período de entrega de armas com benefício para regularizar não se confunde com lei de calamidade que pune desvio de mantimentos."}, {"tipo": "multipla_escolha", "dispositivo": "Caput", "enunciado": "Lei excepcional, durante epidemia grave, pune a venda de medicamento essencial acima de preço máximo fixado. Bruno vende acima do teto durante a epidemia. A epidemia termina e a lei excepcional perde a razão de existir antes do julgamento. A defesa pede a extinção da punibilidade por abolitio criminis. O pedido deve ser:", "alternativas": {"A": "acolhido, porque cessada a circunstância, a lei excepcional deixa de produzir qualquer efeito", "B": "acolhido apenas se Bruno não tiver antecedentes criminais", "C": "rejeitado, porque o art. 3º mantém a aplicação da lei excepcional ao fato praticado durante sua vigência", "D": "rejeitado apenas se o processo tiver começado durante a epidemia"}, "gabarito": "C", "comentario": "Cessada a epidemia, a lei excepcional continua valendo para o fato praticado na vigência, pelo art. 3º. Não há abolitio criminis.", "exemplo_pratico": "Venda acima do teto durante a epidemia, julgamento depois do fim dela: a punição se mantém pela lei excepcional ultrativa."}]$q$::jsonb) ON CONFLICT (tabela_nome,artigo_numero) DO UPDATE SET questions=EXCLUDED.questions;
INSERT INTO public.study_flashcards (tabela_nome,artigo_numero,cards) VALUES ('CP_CODIGO_PENAL','3º',$f$[{"frente": "O que é ultratividade no art. 3º do Código Penal?", "verso": "É a lei temporária ou excepcional continuar valendo para o fato praticado na vigência, mesmo após o prazo ou o fim da emergência.", "exemplo_pratico": "Lei temporária de 60 dias, fato no dia 20 e julgamento um ano depois: a lei extinta ainda fundamenta a punição."}, {"frente": "Qual a diferença entre lei temporária e lei excepcional?", "verso": "Temporária tem prazo certo. Excepcional nasce de situação anormal, como guerra ou calamidade, e dura enquanto ela persistir.", "exemplo_pratico": "Lei por 90 dias durante um evento é temporária; lei enquanto durar a calamidade das enchentes é excepcional."}, {"frente": "Por que o art. 3º é exceção ao art. 2º do Código Penal?", "verso": "O art. 2º beneficia o réu com lei nova melhor ou descriminalização. O art. 3º nega esse benefício se o fim da lei já estava programado.", "exemplo_pratico": "Lei comum descriminalizada gera abolitio criminis; lei temporária que vence o prazo continua punindo quem a violou na vigência."}, {"frente": "O fim da lei temporária equivale a abolitio criminis?", "verso": "Não. Fim programado não é mudança de entendimento do legislador. Quem violou a lei na vigência continua punível, pelo art. 3º.", "exemplo_pratico": "Quem desvia mantimentos durante a calamidade não fica livre só porque a calamidade acabou antes da sentença."}, {"frente": "Qual fato a lei temporária ou excepcional alcança depois de extinta?", "verso": "Só o fato praticado durante a vigência. Fato anterior ao início ou posterior ao fim da lei não é alcançado.", "exemplo_pratico": "Lei temporária de janeiro a março não pune fato de maio, ainda que a conduta seja idêntica à proibida no período."}, {"frente": "Qual é a razão de ser da ultratividade do art. 3º?", "verso": "Evitar impunidade programada. Sem ela, bastaria desobedecer na emergência e esperar a lei acabar para escapar da pena.", "exemplo_pratico": "Durante a guerra, desviar suprimentos e aguardar o fim do conflito não pode virar estratégia para escapar da pena."}, {"frente": "O que diz a Súmula 513 do STJ e como ela se relaciona com o art. 3º?", "verso": "A abolitio criminis temporária da Lei n. 10.826/2003 alcança posse de arma de uso permitido com identificação adulterada, antes da Lei n. 11.706/2008. É benefício para regularizar, diverso do art. 3º.", "exemplo_pratico": "Período de entrega de armas com incentivo à regularização não se confunde com lei de calamidade que pune desvio de doações."}, {"frente": "A data do julgamento importa para a aplicação do art. 3º?", "verso": "Não. Importa a data do fato. Se foi na vigência, a lei se aplica mesmo com processo e sentença depois do fim dela.", "exemplo_pratico": "Fato durante a epidemia sob lei excepcional e sentença dois anos após o fim da epidemia: aplica-se a lei excepcional."}]$f$::jsonb) ON CONFLICT (tabela_nome,artigo_numero) DO UPDATE SET cards=EXCLUDED.cards;
DELETE FROM public.study_flashcards WHERE tabela_nome='CP_CODIGO_PENAL' AND artigo_numero='3';
INSERT INTO public.artigo_ai_cache (tabela_codigo,numero_artigo,tipo,conteudo) VALUES ('CP_CODIGO_PENAL','4º','ideia',to_jsonb($c$O crime conta como feito no momento da ação, mesmo que o resultado venha depois.$c$::text)) ON CONFLICT (tabela_codigo,numero_artigo,tipo) DO UPDATE SET conteudo=EXCLUDED.conteudo;
INSERT INTO public.artigo_ai_cache (tabela_codigo,numero_artigo,tipo,conteudo) VALUES ('CP_CODIGO_PENAL','4º','explicacao',to_jsonb($c$## Caput
Considera-se praticado o crime no momento da ação ou omissão, ainda que outro seja o momento do resultado. É a teoria da atividade. Vale a data da conduta, não a do resultado.

Exemplo rápido: tiro em janeiro, morte em fevereiro. Tempo do crime: janeiro. A morte consuma o homicídio, mas não muda a data do crime.
---SECAO---
## Para que serve
1. Lei aplicável: lei mais grave que surge depois da conduta não se aplica, mesmo se o resultado vier depois dela. Lei mais benéfica retroage pelo art. 2º, parágrafo único.
2. Idade e imputabilidade: valem as do dia da conduta. Quem tinha 17 anos ao agir responde por ato infracional, mesmo se fizer 18 antes da morte.
---SECAO---
## Pegadinhas
Prescrição tem regra própria. Em regra, começa na consumação, art. 111, I. No homicídio, na morte. Decadência conta de quando a vítima sabe quem é o autor, art. 103.

Crime permanente ou continuado: se a conduta continua depois da lei mais grave, ela se aplica. É a Súmula 711 do STF. Se já tinha cessado, não se aplica.

Não confunda: art. 4º é tempo, só conduta. Art. 6º é lugar, conduta e resultado, teoria da ubiquidade.$c$::text)) ON CONFLICT (tabela_codigo,numero_artigo,tipo) DO UPDATE SET conteudo=EXCLUDED.conteudo;
INSERT INTO public.artigo_ai_cache (tabela_codigo,numero_artigo,tipo,conteudo) VALUES ('CP_CODIGO_PENAL','4º','desdobramento',to_jsonb($c$---TRECHO---
## Caput
**Texto oficial**: Art. 4º. Considera-se praticado o crime no momento da ação ou omissão, ainda que outro seja o momento do resultado.

### Explicação do trecho
Único dispositivo do artigo. Fixa o tempo do crime na conduta. Se conduta e resultado estão separados, vale a data da ação ou da omissão para lei aplicável e imputabilidade. Prescrição e decadência seguem regras próprias.

### Por que a lei fez assim?
É na conduta que a pessoa decide e pode conhecer a lei vigente. Punir por lei mais grave criada depois, só porque o resultado demorou, quebraria a previsibilidade. A idade e a capacidade também se medem nesse momento.

### Palavra por palavra deste trecho
---PALAVRA---
**Palavra**: ação ou omissão
- **O que significa aqui**: Agir, como disparar ou envenenar, ou deixar de agir quando devia e podia agir.
- **Por que a lei escolheu esta palavra**: Cobre crimes comissivos e omissivos. Nos dois, vale o momento da conduta.
- **E se fosse outra?**: Só ação deixaria dúvida nos crimes omissivos e poderia deslocar a data para o resultado.
---PALAVRA---
**Palavra**: ainda que
- **O que significa aqui**: Mesmo que o resultado venha em outro momento, a regra não muda.
- **Por que a lei escolheu esta palavra**: Resolve de vez o conflito entre data da conduta e data do resultado.
- **E se fosse outra?**: Sem essa parte, restaria dúvida quando o resultado é bem posterior.
---PALAVRA---
**Palavra**: resultado
- **O que significa aqui**: A consequência do tipo, como a morte no homicídio. Consuma o crime, mas não fixa seu tempo.
- **Por que a lei escolheu esta palavra**: Afasta a teoria do resultado de forma expressa.
- **E se fosse outra?**: Se valesse o resultado, lei mais grave posterior alcançaria conduta anterior.$c$::text)) ON CONFLICT (tabela_codigo,numero_artigo,tipo) DO UPDATE SET conteudo=EXCLUDED.conteudo;
INSERT INTO public.artigo_ai_cache (tabela_codigo,numero_artigo,tipo,conteudo) VALUES ('CP_CODIGO_PENAL','4º','exemplo',to_jsonb($c$---EXEMPLO---
## Exemplo 1: Lei mais grave entre tiro e morte
André atira em Bruno em 10 de janeiro. Lei que aumenta a pena entra em vigor em 15 de janeiro. Bruno morre em 20 de janeiro. Tempo do crime: 10 de janeiro. A lei mais grave não se aplica. Se fosse mais benéfica, retroagiria pelo art. 2º, parágrafo único.
---EXEMPLO---
## Exemplo 2: Faz 18 anos antes da morte
Carla, com 17 anos, envenena Daniel em março. Faz 18 em abril. Daniel morre em maio. Tempo do crime: março. Carla era menor ao agir, então é ato infracional, pelo ECA. Não vira homicídio de adulta por causa do aniversário.
---EXEMPLO---
## Exemplo 3: Cárcere que continua sob lei nova
Eduardo mantém Felipe em cárcere desde junho. Em julho, lei mais grave entra em vigor. Eduardo só liberta Felipe em agosto. Aplica-se a lei nova, Súmula 711 do STF, porque a conduta continuou depois dela. Se libertasse em junho, não se aplicaria.$c$::text)) ON CONFLICT (tabela_codigo,numero_artigo,tipo) DO UPDATE SET conteudo=EXCLUDED.conteudo;
INSERT INTO public.artigo_ai_cache (tabela_codigo,numero_artigo,tipo,conteudo) VALUES ('CP_CODIGO_PENAL','4º','termos',to_jsonb($c$---TERMO---
## Teoria da atividade
- **Definição simples**: Crime feito quando a pessoa age ou deixa de agir.
- **Definição técnica**: Teoria do art. 4º. Tempo do crime no momento da ação ou omissão, ainda que o resultado venha depois.
---TERMO---
## Teoria do resultado
- **Definição simples**: Seria contar o crime só no dia da consequência, como a morte.
- **Definição técnica**: Teoria não adotada para o tempo do crime. Permitiria aplicar lei mais grave posterior à conduta.
---TERMO---
## Imputabilidade
- **Definição simples**: Capacidade de entender o erro e se controlar, com idade penal.
- **Definição técnica**: Aferida na conduta. Maioridade aos 18 anos, art. 27, sem as causas do art. 26.
---TERMO---
## Crime permanente
- **Definição simples**: Crime que se prolonga, como cárcere privado por dias.
- **Definição técnica**: Consumação se prolonga enquanto dura a situação ilícita. Lei mais grave durante a permanência se aplica, Súmula 711 do STF.
---TERMO---
## Teoria da ubiquidade
- **Definição simples**: Para o lugar do crime, contam conduta e resultado.
- **Definição técnica**: Teoria do art. 6º, lugar do crime. Não confundir com o art. 4º, tempo do crime.$c$::text)) ON CONFLICT (tabela_codigo,numero_artigo,tipo) DO UPDATE SET conteudo=EXCLUDED.conteudo;
INSERT INTO public.artigo_ai_cache (tabela_codigo,numero_artigo,tipo,conteudo) VALUES ('CP_CODIGO_PENAL','4º','jurisprudencia',to_jsonb($c$---JULGADO---
## STF: Súmula 711
- **O Caso**: Lei mais grave entra em vigor durante crime permanente ou continuado. Ela se aplica?
- **A Decisão**: Sim, se a vigência é anterior à cessação da continuidade ou da permanência. Texto: "A lei penal mais grave aplica-se ao crime continuado ou ao crime permanente, se a sua vigência é anterior à cessação da continuidade ou da permanência".
- **Por que importa para o artigo**: É a ressalva prática do art. 4º. Há conduta também sob a lei nova. Se já cessou antes dela, não se aplica.
- **Fonte oficial**: Súmula 711 do Supremo Tribunal Federal.$c$::text)) ON CONFLICT (tabela_codigo,numero_artigo,tipo) DO UPDATE SET conteudo=EXCLUDED.conteudo;
INSERT INTO public.study_questions (tabela_nome,artigo_numero,questions) VALUES ('Código Penal','4º',$q$[{"alternativas": {"A": "no momento do resultado, ainda que a conduta tenha sido anterior", "B": "no momento da ação ou omissão, ainda que outro seja o momento do resultado", "C": "no momento da descoberta do fato pela autoridade policial", "D": "no momento do oferecimento da denúncia pelo Ministério Público"}, "comentario": "Art. 4º, teoria da atividade. Vale a conduta, ação ou omissão. O resultado posterior não muda a data.", "dispositivo": "Caput", "enunciado": "Segundo o artigo 4º do Código Penal, considera-se praticado o crime:", "exemplo_pratico": "Tiro em janeiro e morte em fevereiro: tempo do crime em janeiro.", "gabarito": "B", "tipo": "multipla_escolha"}, {"alternativas": {"A": "a lei nova mais grave, porque a morte ocorreu sob a sua vigência", "B": "a lei nova mais grave, porque o crime só se consuma com a morte", "C": "a lei do momento da conduta, porque a lei mais grave não retroage", "D": "a lei escolhida pelo juiz conforme a gravidade concreta do caso"}, "comentario": "Tempo do crime é o disparo. A morte consuma, mas não autoriza aplicar lei mais grave posterior à conduta.", "dispositivo": "Caput", "enunciado": "Agente dispara sob a lei antiga. Antes da morte, lei nova aumenta a pena do homicídio. A vítima morre depois. A lei aplicável é:", "exemplo_pratico": "Envenenamento antes do aumento e morte depois: vale a lei do envenenamento.", "gabarito": "C", "tipo": "multipla_escolha"}, {"alternativas": {"A": "responde como adulto, porque a morte ocorreu após os dezoito anos", "B": "responde como adulto, porque a consumação define a idade penal", "C": "responde conforme a idade na data da denúncia", "D": "pratica ato infracional, porque a idade é aferida no momento da conduta"}, "comentario": "Arts. 4º e 27 do CP: idade vale na conduta. Menor ao agir, ato infracional, mesmo com morte após os 18.", "dispositivo": "Caput", "enunciado": "Adolescente de 17 anos fere a vítima, faz 18 durante a internação e a vítima morre depois. Quanto à responsabilidade:", "exemplo_pratico": "Agressão aos 17 e morte após os 18: aplica-se o ECA.", "gabarito": "D", "tipo": "multipla_escolha"}, {"alternativas": {"A": "da atividade", "B": "do resultado", "C": "da ubiquidade", "D": "da prevenção geral"}, "comentario": "Art. 4º é atividade, data da conduta. Ubiquidade é lugar do crime, art. 6º.", "dispositivo": "Caput", "enunciado": "A teoria adotada pelo artigo 4º do Código Penal para o tempo do crime é a teoria:", "exemplo_pratico": "Conduta em um dia e resultado em outro: prevalece a conduta.", "gabarito": "A", "tipo": "multipla_escolha"}, {"alternativas": {"A": "ambos tratam do lugar do crime e adotam a teoria do resultado", "B": "o artigo 4º trata do tempo e adota a atividade, e o artigo 6º trata do lugar e adota a ubiquidade", "C": "o artigo 4º trata do lugar e o artigo 6º trata do tempo do crime", "D": "ambos consideram apenas o momento e o lugar do resultado"}, "comentario": "Art. 4º: tempo, só conduta. Art. 6º: lugar, conduta e resultado.", "dispositivo": "Caput", "enunciado": "Sobre a diferença entre os artigos 4º e 6º do Código Penal, é correto afirmar que:", "exemplo_pratico": "Disparo no Brasil e morte no exterior: tempo é o disparo, lugar pode ser também o resultado.", "gabarito": "B", "tipo": "multipla_escolha"}, {"alternativas": {"A": "a lei mais grave nunca se aplica, porque a conduta começou antes", "B": "aplica-se sempre a lei mais branda, mesmo com conduta posterior à lei nova", "C": "a lei mais grave se aplica, porque a conduta continua sob a sua vigência", "D": "a lei mais grave só se aplica se a vítima concordar"}, "comentario": "Súmula 711 do STF: lei mais grave vale se surge antes de cessar a permanência ou a continuidade.", "dispositivo": "Caput", "enunciado": "Em crime permanente, lei mais grave entra em vigor antes da cessação da permanência. Segundo a Súmula 711 do STF:", "exemplo_pratico": "Cárcere iniciado antes e mantido depois da lei nova: incide a lei mais grave.", "gabarito": "C", "tipo": "multipla_escolha"}, {"alternativas": {"A": "a lei mais grave retroage por força da Súmula 711 do STF", "B": "a lei mais grave se aplica porque o resultado é posterior", "C": "o juiz pode escolher a lei mais grave por equidade", "D": "a lei mais grave não se aplica, pois não houve conduta sob a sua vigência"}, "comentario": "Súmula 711 exige conduta depois da lei nova. Já cessou antes, vale a irretroatividade da lei mais grave.", "dispositivo": "Caput", "enunciado": "Se a permanência já cessou antes da lei penal mais grave:", "exemplo_pratico": "Vítima libertada em junho, lei mais grave em julho: pena nova não alcança o fato.", "gabarito": "D", "tipo": "multipla_escolha"}, {"alternativas": {"A": "do dia em que o crime se consumou, em regra a data da morte", "B": "sempre do dia do disparo, por força exclusiva do artigo 4º", "C": "do dia em que o autor é identificado pela polícia", "D": "do dia do trânsito em julgado da sentença condenatória"}, "comentario": "Prescrição tem regra própria, art. 111, I: em regra, da consumação. No homicídio, da morte.", "dispositivo": "Caput", "enunciado": "No homicídio com tiro e morte em datas diferentes, a prescrição, pelo art. 111, I, do CP, começa em regra:", "exemplo_pratico": "Tiro em janeiro, morte em março: tempo em janeiro, prescrição em regra de março.", "gabarito": "A", "tipo": "multipla_escolha"}, {"alternativas": {"A": "o momento do resultado, porque a omissão não conta para o artigo 4º", "B": "o momento da omissão penalmente relevante, quando devia e podia agir", "C": "o momento da instauração do inquérito policial", "D": "o momento em que a família toma conhecimento do fato"}, "comentario": "Art. 4º cita ação ou omissão. Vale quando o garante devia e podia agir e não agiu.", "dispositivo": "Caput", "enunciado": "Garante deixa de impedir o resultado, que ocorre dias depois. O tempo do crime é:", "exemplo_pratico": "Garante que não age quando devia: vale a omissão, não só o resultado.", "gabarito": "B", "tipo": "multipla_escolha"}, {"alternativas": {"A": "a teoria do resultado, adotada pelo artigo 4º", "B": "a Súmula 711 do STF, aplicável a qualquer crime", "C": "a retroatividade da lei penal mais benéfica, art. 2º, parágrafo único, do CP", "D": "a teoria da ubiquidade, prevista no artigo 6º do Código Penal"}, "comentario": "Art. 4º fixa a data na conduta. Lei benéfica posterior retroage pelo art. 2º, parágrafo único.", "dispositivo": "Caput", "enunciado": "Lei mais benéfica surge entre conduta e resultado. O fundamento para aplicá-la é:", "exemplo_pratico": "Pena reduzida depois da conduta: réu recebe o benefício.", "gabarito": "C", "tipo": "multipla_escolha"}]$q$::jsonb) ON CONFLICT (tabela_nome,artigo_numero) DO UPDATE SET questions=EXCLUDED.questions;
INSERT INTO public.study_flashcards (tabela_nome,artigo_numero,cards) VALUES ('CP_CODIGO_PENAL','4º',$f$[{"exemplo_pratico": "Tiro em janeiro, morte em fevereiro: tempo em janeiro.", "frente": "Qual é a teoria do tempo do crime no art. 4º do CP?", "verso": "Teoria da atividade: vale a ação ou omissão, ainda que o resultado venha depois."}, {"exemplo_pratico": "Disparo antes do aumento, morte depois: vale a lei do disparo.", "frente": "Lei mais grave entre tiro e morte se aplica?", "verso": "Não. Tempo do crime é a conduta. Lei mais grave posterior não retroage pelo resultado."}, {"exemplo_pratico": "Envenenamento aos 17, morte após os 18: ECA.", "frente": "Menor de 17 age e faz 18 antes da morte. Responde como adulto?", "verso": "Não. Idade vale na conduta, arts. 4º e 27 do CP. É ato infracional."}, {"exemplo_pratico": "Tempo: só conduta. Lugar: conduta e resultado.", "frente": "Diferença entre art. 4º e art. 6º do CP?", "verso": "Art. 4º: tempo, atividade. Art. 6º: lugar, ubiquidade, conduta e resultado."}, {"exemplo_pratico": "Cárcere mantido depois da lei nova: ela se aplica.", "frente": "O que diz a Súmula 711 do STF?", "verso": "Lei mais grave vale em crime permanente ou continuado se surge antes de cessar a conduta."}, {"exemplo_pratico": "Tiro em janeiro, morte em março: prescrição em regra de março.", "frente": "Prescrição começa sempre na conduta pelo art. 4º?", "verso": "Não. Regra própria, art. 111 do CP: em regra, da consumação. No homicídio, da morte."}, {"exemplo_pratico": "Garante não impede o resultado: vale a omissão devida.", "frente": "Em crime omissivo, qual é o tempo do crime?", "verso": "Momento da omissão, quando devia e podia agir e não agiu."}, {"exemplo_pratico": "Pena cai depois da conduta: réu é beneficiado.", "frente": "Lei benéfica entre conduta e resultado vale por quê?", "verso": "Retroatividade benéfica, art. 2º, parágrafo único, do CP. Art. 4º só fixa a data."}]$f$::jsonb) ON CONFLICT (tabela_nome,artigo_numero) DO UPDATE SET cards=EXCLUDED.cards;
DELETE FROM public.study_flashcards WHERE tabela_nome='CP_CODIGO_PENAL' AND artigo_numero='4';
INSERT INTO public.artigo_ai_cache (tabela_codigo,numero_artigo,tipo,conteudo) VALUES ('CP_CODIGO_PENAL','5º','ideia',to_jsonb($c$Crime cometido no Brasil é julgado pela lei brasileira, respeitando tratados e imunidades.$c$::text)) ON CONFLICT (tabela_codigo,numero_artigo,tipo) DO UPDATE SET conteudo=EXCLUDED.conteudo;
INSERT INTO public.artigo_ai_cache (tabela_codigo,numero_artigo,tipo,conteudo) VALUES ('CP_CODIGO_PENAL','5º','explicacao',to_jsonb($c$## Caput
Aplica-se a lei brasileira, sem prejuízo de convenções, tratados e regras de direito internacional, ao crime cometido no território nacional. É a **territorialidade temperada**.

Vale o lugar do crime, não a nacionalidade do autor ou da vítima. Turista que furta loja em São Paulo responde pelo Código Penal brasileiro. Brasileiro que comete crime fora do Brasil não é alcançado só pelo art. 5º. Lei brasileira fora do território é hipótese do art. 7º, a extraterritorialidade.

Temperada porque não é absoluta: tratados e imunidades limitam a jurisdição. Diplomata estrangeiro acreditado no Brasil, em regra, não é processado penalmente aqui, pela Convenção de Viena. Território nacional inclui terra, águas interiores, mar territorial e espaço aéreo correspondente.

Não confunda lei com competência: o art. 5º diz qual lei vale. Crime a bordo de navio ou aeronave é julgado, em regra, pela Justiça Federal, art. 109, IX, da Constituição, ressalvada a Militar.
---SECAO---
## § 1º
São **extensão do território nacional** as embarcações e aeronaves brasileiras públicas ou a serviço do governo, onde quer que estejam, e as aeronaves e embarcações brasileiras mercantes ou privadas que estejam, respectivamente, no espaço aéreo correspondente ou em alto-mar.

Público brasileiro vale em qualquer lugar: navio de guerra em porto estrangeiro ou avião da Força Aérea no exterior continuam território brasileiro para fins penais.

Privado ou mercante brasileiro é limitado. Embarcação, só em **alto-mar**, oceano sem dono estatal. Aeronave, só no **espaço aéreo correspondente**, céu sobre território e mar territorial brasileiro. Respectivamente liga aeronave ao espaço aéreo e embarcação ao alto-mar.

Navio privado brasileiro em porto estrangeiro não é extensão do Brasil pelo § 1º. Ali vale, em regra, a lei daquele Estado.

Memorize: público, em qualquer lugar. Privado, embarcação em alto-mar e aeronave no espaço aéreo correspondente.
---SECAO---
## § 2º
É também aplicável a lei brasileira aos crimes a bordo de aeronaves ou embarcações estrangeiras de propriedade privada, aquelas em pouso no território nacional ou em voo no espaço aéreo correspondente, e estas em porto ou mar territorial do Brasil.

Só entra estrangeiro **privado**: avião comercial e navio mercante. Navio de guerra ou aeronave pública estrangeira fica fora, por imunidade soberana. É o espelho do § 1º.

Avião estrangeiro privado pousado em Guarulhos ou sobrevoando o Brasil está sob soberania brasileira. Crime a bordo pode ter lei brasileira, respeitada a Convenção de Tóquio de 1963.

Navio estrangeiro privado em Santos ou no mar territorial brasileiro também. Em alto-mar, fora da soberania brasileira, o § 2º não se aplica.

Lógica: dentro do território real ou por extensão, lei brasileira, respeitando tratados e imunidades. Fora, só com regra expressa, como o art. 7º.$c$::text)) ON CONFLICT (tabela_codigo,numero_artigo,tipo) DO UPDATE SET conteudo=EXCLUDED.conteudo;
INSERT INTO public.artigo_ai_cache (tabela_codigo,numero_artigo,tipo,conteudo) VALUES ('CP_CODIGO_PENAL','5º','desdobramento',to_jsonb($c$---TRECHO---
## Caput
**Texto oficial**: Art. 5º Aplica-se a lei brasileira, sem prejuízo de convenções, tratados e regras de direito internacional, ao crime cometido no território nacional.
### Explicação do trecho
Crime no Brasil, lei brasileira. Tratados temperam.
### Por que a lei fez assim?
Soberania e prova estão aqui.
### Palavra por palavra deste trecho
---PALAVRA---
**Palavra**: Aplica-se a lei brasileira
- **O que significa aqui**: Punição pelo direito brasileiro.
- **Por que a lei escolheu esta palavra**: Lei aplicável, não juiz.
- **E se fosse outra?**: Estrangeiro aqui escaparia.
---PALAVRA---
**Palavra**: sem prejuízo de tratados e direito internacional
- **O que significa aqui**: Imunidades limitam a jurisdição.
- **Por que a lei escolheu esta palavra**: É a territorialidade temperada.
- **E se fosse outra?**: Conflito com imunidade.
---PALAVRA---
**Palavra**: crime cometido no território nacional
- **O que significa aqui**: Critério é o lugar do fato.
- **Por que a lei escolheu esta palavra**: Lugar é objetivo.
- **E se fosse outra?**: Critério da vítima abriria lacuna.
---TRECHO---
## § 1º
**Texto oficial**: § 1º Para os efeitos penais, consideram-se como extensão do território nacional as embarcações e aeronaves brasileiras, de natureza pública ou a serviço do governo brasileiro onde quer que se encontrem, bem como as aeronaves e as embarcações brasileiras, mercantes ou de propriedade privada, que se achem, respectivamente, no espaço aéreo correspondente ou em alto-mar.
### Explicação do trecho
Público, em qualquer lugar. Privado, aeronave no céu brasileiro e embarcação em alto-mar.
### Por que a lei fez assim?
Protege bem público, preenche alto-mar.
### Palavra por palavra deste trecho
---PALAVRA---
**Palavra**: extensão do território nacional
- **O que significa aqui**: Tratado como Brasil.
- **Por que a lei escolheu esta palavra**: Liga ao caput.
- **E se fosse outra?**: Perderia o território ficto.
---PALAVRA---
**Palavra**: pública, onde quer que se encontre
- **O que significa aqui**: Bem público é Brasil sempre.
- **Por que a lei escolheu esta palavra**: Representa o Estado.
- **E se fosse outra?**: Iria à lei estrangeira.
---PALAVRA---
**Palavra**: respectivamente
- **O que significa aqui**: Aeronave no céu brasileiro, embarcação em alto-mar.
- **Por que a lei escolheu esta palavra**: Condição de cada meio.
- **E se fosse outra?**: Ficaria confuso.
---TRECHO---
## § 2º
**Texto oficial**: § 2º É também aplicável a lei brasileira aos crimes praticados a bordo de aeronaves ou embarcações estrangeiras de propriedade privada, achando-se aquelas em pouso no território nacional ou em vôo no espaço aéreo correspondente, e estas em porto ou mar territorial do Brasil.
### Explicação do trecho
Estrangeiro privado aqui sob lei brasileira.
### Por que a lei fez assim?
Ordem e provas no Brasil.
### Palavra por palavra deste trecho
---PALAVRA---
**Palavra**: também aplicável
- **O que significa aqui**: Amplia o caput.
- **Por que a lei escolheu esta palavra**: Extensão, não exceção.
- **E se fosse outra?**: Pareceria escapar.
---PALAVRA---
**Palavra**: estrangeiras de propriedade privada
- **O que significa aqui**: Só privado. Fora navio de guerra.
- **Por que a lei escolheu esta palavra**: Respeita imunidade.
- **E se fosse outra?**: Abrangeria bem público.
---PALAVRA---
**Palavra**: pouso, voo, porto ou mar territorial
- **O que significa aqui**: Soberania brasileira.
- **Por que a lei escolheu esta palavra**: Delimita o § 2º.
- **E se fosse outra?**: Alcançaria fora do Brasil.$c$::text)) ON CONFLICT (tabela_codigo,numero_artigo,tipo) DO UPDATE SET conteudo=EXCLUDED.conteudo;
INSERT INTO public.artigo_ai_cache (tabela_codigo,numero_artigo,tipo,conteudo) VALUES ('CP_CODIGO_PENAL','5º','exemplo',to_jsonb($c$---EXEMPLO---
## Exemplo 1: Crime em navio de guerra brasileiro no exterior
Marinheiro agride colega em navio de guerra brasileiro ancorado em porto estrangeiro. É embarcação pública brasileira, extensão do território onde quer que esteja, pelo § 1º. Aplica-se a lei brasileira, com competência em regra da Justiça Federal, ressalvada a Militar.
---EXEMPLO---
## Exemplo 2: Crime em navio mercante brasileiro em alto-mar
Em alto-mar, tripulante furta equipamentos e agride o oficial em navio mercante brasileiro. Embarcação brasileira em alto-mar é extensão do território, pelo § 1º. Aplica-se a lei brasileira. Em porto estrangeiro, a conclusão pelo § 1º seria outra.
---EXEMPLO---
## Exemplo 3: Crime em navio estrangeiro privado em porto brasileiro
Passageiro rouba tripulante a bordo de navio mercante estrangeiro privado atracado em Santos. O navio está em porto brasileiro, espaço de soberania do Brasil. Pelo § 2º, aplica-se também a lei brasileira, apesar da bandeira estrangeira.
---EXEMPLO---
## Exemplo 4: Crime em avião estrangeiro privado em voo sobre o Brasil
Em voo comercial estrangeiro sobre o Brasil, passageiro agride comissário e danifica a cabine. Aeronave privada estrangeira em voo no espaço aéreo correspondente entra no § 2º. Aplica-se a lei brasileira, respeitada a Convenção de Tóquio de 1963.$c$::text)) ON CONFLICT (tabela_codigo,numero_artigo,tipo) DO UPDATE SET conteudo=EXCLUDED.conteudo;
INSERT INTO public.artigo_ai_cache (tabela_codigo,numero_artigo,tipo,conteudo) VALUES ('CP_CODIGO_PENAL','5º','termos',to_jsonb($c$---TERMO---
## Territorialidade temperada
- **Definição simples**: Crime no Brasil, lei brasileira, respeitando tratados e imunidades.
- **Definição técnica**: Lei brasileira ao crime no território nacional, sem prejuízo de convenções, tratados e regras de direito internacional, caput do art. 5º.
---TERMO---
## Território por extensão
- **Definição simples**: Navio ou aeronave brasileira tratada como pedaço do Brasil.
- **Definição técnica**: Ficção do § 1º: público brasileiro em qualquer lugar, privado brasileiro em alto-mar ou no espaço aéreo correspondente.
---TERMO---
## Alto-mar
- **Definição simples**: Oceano que não pertence a nenhum país.
- **Definição técnica**: Espaço além da soberania territorial costeira, onde embarcação brasileira privada é extensão do território, § 1º.
---TERMO---
## Mar territorial
- **Definição simples**: Faixa de mar junto à costa sob soberania brasileira.
- **Definição técnica**: Zona adjacente à costa sob soberania do Brasil, onde embarcação estrangeira privada entra no § 2º.
---TERMO---
## Espaço aéreo correspondente
- **Definição simples**: Céu sobre o território e o mar territorial brasileiro.
- **Definição técnica**: Espaço aéreo sob soberania brasileira, relevante nos §§ 1º e 2º para aeronaves.
---TERMO---
## Imunidade diplomática
- **Definição simples**: Proteção que impede, em regra, processar diplomata estrangeiro no Brasil.
- **Definição técnica**: Limite à jurisdição penal fundado em tratados, na ressalva do caput do art. 5º.$c$::text)) ON CONFLICT (tabela_codigo,numero_artigo,tipo) DO UPDATE SET conteudo=EXCLUDED.conteudo;
INSERT INTO public.artigo_ai_cache (tabela_codigo,numero_artigo,tipo,conteudo) VALUES ('CP_CODIGO_PENAL','5º','jurisprudencia',to_jsonb($c$---JULGADO---
## Constituição Federal, art. 109, IX, competência da Justiça Federal
- **O Caso**: Norma constitucional real que completa o art. 5º. Este diz qual lei vale, falta saber quem julga crime a bordo de navio ou aeronave.
- **A Decisão**: Justiça Federal processa e julga crimes a bordo de navios ou aeronaves, ressalvada a Justiça Militar.
- **Por que importa para o artigo**: Separa lei aplicável, art. 5º do Código Penal, de competência, art. 109, IX, da Constituição.
- **Fonte oficial**: Constituição da República Federativa do Brasil de 1988, art. 109, IX.
---JULGADO---
## Convenção de Tóquio de 1963, infrações a bordo de aeronaves
- **O Caso**: Tratado real sobre crime e indisciplina em avião em voo internacional, sobrevoando vários países.
- **A Decisão**: Reconhece papel central ao Estado de registro da aeronave, sem excluir Estado sobrevoado ou de pouso nas hipóteses previstas, e regula poderes do comandante.
- **Por que importa para o artigo**: Mostra a territorialidade temperada: § 2º afirma a lei brasileira, caput manda respeitar tratados.
- **Fonte oficial**: Convenção sobre Infrações e Certos Outros Atos Cometidos a Bordo de Aeronaves, Tóquio, 1963.$c$::text)) ON CONFLICT (tabela_codigo,numero_artigo,tipo) DO UPDATE SET conteudo=EXCLUDED.conteudo;
INSERT INTO public.study_questions (tabela_nome,artigo_numero,questions) VALUES ('Código Penal','5º',$q$[{"tipo": "multipla_escolha", "dispositivo": "Caput", "enunciado": "Um turista estrangeiro, em visita ao Rio de Janeiro, furta uma loja no centro da cidade. Pela regra do caput do art. 5º do Código Penal, qual lei se aplica ao fato?", "alternativas": {"A": "A lei do país de nacionalidade do turista, porque o autor é estrangeiro.", "B": "A lei brasileira, porque o crime foi cometido no território nacional.", "C": "Nenhuma lei, porque turista tem imunidade automática no Brasil.", "D": "A lei do país da vítima, ainda que a vítima também seja estrangeira."}, "gabarito": "B", "comentario": "Territorialidade: lei brasileira ao crime no território nacional, sem prejuízo de tratados. Critério é o lugar do crime, não a nacionalidade. Turista comum não tem imunidade diplomática.", "exemplo_pratico": "Estrangeiro que furta loja em São Paulo responde pelo Código Penal brasileiro."}, {"tipo": "multipla_escolha", "dispositivo": "Caput", "enunciado": "A expressão territorialidade temperada, usada para o art. 5º, decorre principalmente de qual elemento do caput?", "alternativas": {"A": "Da ressalva às convenções, tratados e regras de direito internacional.", "B": "Da exigência de que o autor seja brasileiro nato.", "C": "Da previsão de pena mais grave para crime em navio público.", "D": "Da competência exclusiva da Justiça Militar para todo crime no território."}, "gabarito": "A", "comentario": "É temperada porque o caput afirma a lei brasileira, mas ressalva convenções, tratados e regras de direito internacional. Daí limites como a imunidade diplomática.", "exemplo_pratico": "Diplomata estrangeiro acreditado no Brasil pode ter imunidade penal, apesar de o fato ocorrer aqui."}, {"tipo": "multipla_escolha", "dispositivo": "§ 1º", "enunciado": "Crime é cometido a bordo de navio de guerra brasileiro ancorado em porto estrangeiro. Segundo o § 1º do art. 5º, o navio é considerado:", "alternativas": {"A": "Território do país do porto, sem qualquer vínculo penal com o Brasil.", "B": "Extensão do território nacional apenas se estiver em alto-mar.", "C": "Extensão do território nacional onde quer que se encontre, por ser embarcação brasileira de natureza pública.", "D": "Território neutro, sem lei penal aplicável."}, "gabarito": "C", "comentario": "Pelo § 1º, embarcação brasileira pública ou a serviço do governo é extensão do território onde quer que esteja. Alto-mar é limite só para mercante ou privada.", "exemplo_pratico": "Agressão em navio da Marinha brasileira em porto estrangeiro é tratada pela lei brasileira."}, {"tipo": "multipla_escolha", "dispositivo": "§ 1º", "enunciado": "Um crime ocorre em navio mercante brasileiro que navega em alto-mar. Pelo § 1º do art. 5º:", "alternativas": {"A": "Não se aplica lei alguma, porque alto-mar não pertence a nenhum Estado.", "B": "Aplica-se a lei do porto de destino, ainda que estrangeiro.", "C": "Aplica-se apenas a lei do país de nacionalidade da vítima.", "D": "O navio é extensão do território nacional, e aplica-se a lei brasileira."}, "gabarito": "D", "comentario": "Embarcação brasileira mercante ou privada em alto-mar é extensão do território nacional, § 1º. Sem soberania de outro Estado, vale a lei da bandeira brasileira.", "exemplo_pratico": "Furto em cargueiro brasileiro em alto-mar é alcançado pela lei penal brasileira."}, {"tipo": "multipla_escolha", "dispositivo": "§ 1º", "enunciado": "Navio privado brasileiro está atracado em porto estrangeiro, onde um tripulante comete crime a bordo. Apenas com base no § 1º do art. 5º, é correto afirmar que:", "alternativas": {"A": "O navio não é, nessa situação, extensão do território nacional, pois embarcação privada brasileira só o é em alto-mar.", "B": "O navio é extensão do território brasileiro em qualquer porto do mundo.", "C": "A lei brasileira se aplica porque todo bem privado brasileiro carrega o território nacional.", "D": "O fato fica sem lei aplicável até o navio voltar ao Brasil."}, "gabarito": "A", "comentario": "Embarcação brasileira privada só é extensão em alto-mar, § 1º. Em porto estrangeiro está sob soberania alheia. Outra hipótese dependeria do art. 7º, não do § 1º.", "exemplo_pratico": "Crime em iate privado brasileiro atracado no exterior não entra no § 1º apenas por ser brasileiro."}, {"tipo": "multipla_escolha", "dispositivo": "§ 1º", "enunciado": "No § 1º, a palavra respectivamente indica que a aeronave brasileira mercante ou privada é extensão do território nacional quando está:", "alternativas": {"A": "Em alto-mar, e a embarcação quando está no espaço aéreo correspondente.", "B": "No espaço aéreo correspondente, enquanto a embarcação mercante ou privada o é em alto-mar.", "C": "Em qualquer aeroporto estrangeiro, sem condição espacial.", "D": "Apenas quando pousada em território estrangeiro a serviço de empresa privada."}, "gabarito": "B", "comentario": "Ordem do texto: aeronaves e embarcações, respectivamente no espaço aéreo correspondente ou em alto-mar. Aeronave liga ao céu brasileiro, embarcação ao alto-mar.", "exemplo_pratico": "Avião privado brasileiro voando sobre o Brasil é extensão do território nacional."}, {"tipo": "multipla_escolha", "dispositivo": "§ 2º", "enunciado": "Crime é praticado a bordo de navio mercante estrangeiro de propriedade privada, atracado em porto brasileiro. Pelo § 2º do art. 5º:", "alternativas": {"A": "Aplica-se somente a lei da bandeira estrangeira, porque o navio não é brasileiro.", "B": "Não se aplica lei penal enquanto o navio estiver atracado.", "C": "É também aplicável a lei brasileira, pois a embarcação estrangeira privada está em porto do Brasil.", "D": "Aplica-se a lei brasileira apenas se autor e vítima forem brasileiros."}, "gabarito": "C", "comentario": "Pelo § 2º, lei brasileira também vale para embarcação estrangeira privada em porto ou mar territorial do Brasil. Fundamento é a soberania sobre o porto.", "exemplo_pratico": "Roubo em navio cargueiro estrangeiro atracado em Santos entra no § 2º."}, {"tipo": "multipla_escolha", "dispositivo": "§ 2º", "enunciado": "Em avião comercial estrangeiro de propriedade privada, em voo sobre o território brasileiro, um passageiro agride um comissário. Segundo o § 2º, sem prejuízo de tratados aplicáveis:", "alternativas": {"A": "A lei brasileira é inaplicável porque a aeronave é estrangeira.", "B": "Só haveria lei brasileira se o avião já tivesse pousado e o autor desembarcado.", "C": "Aplica-se apenas a lei do país de destino final do voo.", "D": "É também aplicável a lei brasileira, pois a aeronave estrangeira privada está em voo no espaço aéreo correspondente."}, "gabarito": "D", "comentario": "O § 2º alcança aeronave estrangeira privada em pouso no Brasil ou em voo no espaço aéreo correspondente, respeitada a Convenção de Tóquio de 1963.", "exemplo_pratico": "Agressão em voo estrangeiro sobrevoando o Brasil pode ser alcançada pela lei brasileira."}, {"tipo": "multipla_escolha", "dispositivo": "§ 2º", "enunciado": "Qual situação está fora da literalidade do § 2º do art. 5º?", "alternativas": {"A": "Aeronave estrangeira privada em pouso no território nacional.", "B": "Navio de guerra estrangeiro em visita oficial a porto brasileiro, tratado como bem público de outro Estado.", "C": "Embarcação estrangeira privada em mar territorial do Brasil.", "D": "Aeronave estrangeira privada em voo no espaço aéreo correspondente ao Brasil."}, "gabarito": "B", "comentario": "O § 2º só fala em aeronave ou embarcação estrangeira de propriedade privada. Navio de guerra estrangeiro é bem público soberano, com imunidade internacional.", "exemplo_pratico": "Navio militar estrangeiro em visita oficial não é equiparado a navio mercante estrangeiro em porto brasileiro."}, {"tipo": "multipla_escolha", "dispositivo": "Caput", "enunciado": "Crime a bordo de navio, alcançado pela lei brasileira pelo art. 5º, será julgado, em regra, por qual Justiça, segundo o art. 109, IX, da Constituição Federal?", "alternativas": {"A": "Justiça Federal, ressalvada a competência da Justiça Militar.", "B": "Justiça do Trabalho, por envolver tripulação embarcada.", "C": "Justiça Eleitoral, por envolver território nacional.", "D": "Tribunal do país da bandeira, sempre e sem exceção."}, "gabarito": "A", "comentario": "Art. 5º define a lei aplicável. Art. 109, IX, da Constituição dá à Justiça Federal crimes a bordo de navios ou aeronaves, ressalvada a Justiça Militar.", "exemplo_pratico": "Crime em navio mercante brasileiro em alto-mar tem lei brasileira e, em regra, julgamento na Justiça Federal."}]$q$::jsonb) ON CONFLICT (tabela_nome,artigo_numero) DO UPDATE SET questions=EXCLUDED.questions;
INSERT INTO public.study_flashcards (tabela_nome,artigo_numero,cards) VALUES ('CP_CODIGO_PENAL','5º',$f$[{"frente": "Qual é a regra do caput do art. 5º do Código Penal?", "verso": "Lei brasileira ao crime no território nacional, sem prejuízo de tratados e regras de direito internacional. Territorialidade temperada, critério no lugar do crime.", "exemplo_pratico": "Turista que furta loja no Brasil responde pela lei brasileira."}, {"frente": "Por que a territorialidade do art. 5º é chamada de temperada?", "verso": "Não é absoluta. O caput ressalva tratados e regras de direito internacional, que limitam a jurisdição, como a imunidade diplomática.", "exemplo_pratico": "Diplomata estrangeiro acreditado no Brasil, em regra, não é processado penalmente aqui."}, {"frente": "Navio de guerra brasileiro em porto estrangeiro é território brasileiro para fins penais?", "verso": "Sim. Pelo § 1º, embarcação brasileira pública ou a serviço do governo é extensão do território nacional onde quer que esteja.", "exemplo_pratico": "Crime em navio da Marinha brasileira ancorado no exterior é alcançado pela lei brasileira."}, {"frente": "Quando navio mercante ou privado brasileiro é extensão do território nacional?", "verso": "Em alto-mar, pelo § 1º. Em porto estrangeiro ou mar territorial alheio, não é extensão por essa regra.", "exemplo_pratico": "Furto em cargueiro brasileiro em alto-mar entra na lei brasileira."}, {"frente": "Quando aeronave brasileira privada é extensão do território nacional pelo § 1º?", "verso": "No espaço aéreo correspondente, céu sobre território e mar territorial brasileiro. É o respectivamente do § 1º.", "exemplo_pratico": "Avião privado brasileiro sobrevoando o Brasil é tratado como extensão do território nacional."}, {"frente": "Crime em navio estrangeiro privado em porto brasileiro é alcançado pela lei brasileira?", "verso": "Sim, pelo § 2º. Lei brasileira também vale para embarcação estrangeira privada em porto ou mar territorial do Brasil.", "exemplo_pratico": "Roubo em navio mercante estrangeiro atracado em Santos entra no § 2º."}, {"frente": "Crime em avião estrangeiro privado sobrevoando o Brasil é alcançado pela lei brasileira?", "verso": "Sim, pelo § 2º, respeitada a Convenção de Tóquio de 1963. Vale para pouso no Brasil ou voo no espaço aéreo correspondente.", "exemplo_pratico": "Agressão a comissário em voo estrangeiro sobre o Brasil pode ter lei brasileira."}, {"frente": "Quem julga, em regra, crime cometido a bordo de navio ou aeronave alcançado pelo art. 5º?", "verso": "Justiça Federal, art. 109, IX, da Constituição, ressalvada a Justiça Militar. Art. 5º diz a lei, Constituição diz a competência.", "exemplo_pratico": "Crime em navio mercante brasileiro em alto-mar vai, em regra, à Justiça Federal."}]$f$::jsonb) ON CONFLICT (tabela_nome,artigo_numero) DO UPDATE SET cards=EXCLUDED.cards;
DELETE FROM public.study_flashcards WHERE tabela_nome='CP_CODIGO_PENAL' AND artigo_numero='5';
COMMIT;
SELECT 'depois',numero_artigo,tipo,length(conteudo::text) FROM public.artigo_ai_cache WHERE tabela_codigo='CP_CODIGO_PENAL' AND numero_artigo IN ('1º','2º','3º','4º','5º') ORDER BY numero_artigo,tipo;
