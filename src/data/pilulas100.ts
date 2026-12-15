import type { PilulaArtigo } from './pilulas';

export const PILULAS_100: Record<string, PilulaArtigo[]> = {
  "penal": [
    {
      "id": "penal-4",
      "artigo": "Art. 4º",
      "titulo": "Tempo do crime",
      "disponivel": true,
      "duracao": "2 min 21 s",
      "audioUrl": "https://pub-0c1a0e4ebbdd44dfa883dd36c269f19f.r2.dev/pilulas/codigo-penal/artigo-4.mp3",
      "cornell": [
        {
          "pergunta": "Qual momento conta como tempo do crime?",
          "resposta": "O momento da ação ou da omissão."
        },
        {
          "pergunta": "O resultado posterior muda a data do crime?",
          "resposta": "Não, ainda que o resultado ocorra em outro momento."
        },
        {
          "pergunta": "Por que a regra importa?",
          "resposta": "Ela ajuda a definir a lei aplicável e circunstâncias ligadas à data da conduta."
        },
        {
          "pergunta": "No envenenamento com morte dias depois, qual data vale?",
          "resposta": "A data em que a pessoa envenenou, pois foi o momento da ação."
        }
      ],
      "resumo": "O crime é considerado praticado no momento da ação ou da omissão, mesmo que o resultado aconteça depois."
    },
    {
      "id": "penal-6",
      "artigo": "Art. 6º",
      "titulo": "Lugar do crime",
      "disponivel": true,
      "duracao": "2 min 18 s",
      "audioUrl": "https://pub-0c1a0e4ebbdd44dfa883dd36c269f19f.r2.dev/pilulas/codigo-penal/artigo-6.mp3",
      "cornell": [
        {
          "pergunta": "Onde o crime é considerado praticado?",
          "resposta": "Onde ocorreu a ação ou omissão, no todo ou em parte, e onde se produziu ou deveria produzir-se o resultado."
        },
        {
          "pergunta": "Pode haver mais de um lugar do crime?",
          "resposta": "Sim, o lugar da conduta e o lugar do resultado podem contar."
        },
        {
          "pergunta": "E se o resultado não acontecer?",
          "resposta": "Conta o lugar onde ele deveria produzir-se."
        },
        {
          "pergunta": "No envio de explosivo entre cidades, quais lugares contam?",
          "resposta": "A cidade do envio e a cidade do resultado."
        }
      ],
      "resumo": "O lugar do crime é onde ocorreu a conduta, no todo ou em parte, e onde se produziu ou deveria produzir-se o resultado."
    },
    {
      "id": "penal-7",
      "artigo": "Art. 7º",
      "titulo": "Extraterritorialidade",
      "disponivel": true,
      "duracao": "2 min 26 s",
      "audioUrl": "https://pub-0c1a0e4ebbdd44dfa883dd36c269f19f.r2.dev/pilulas/codigo-penal/artigo-7.mp3",
      "cornell": [
        {
          "pergunta": "O que é extraterritorialidade?",
          "resposta": "É a aplicação da lei brasileira a crime cometido fora do território nacional, nos casos previstos."
        },
        {
          "pergunta": "Cite um caso em que a lei brasileira sempre se aplica.",
          "resposta": "Crime contra a vida ou a liberdade do Presidente da República, ou contra o patrimônio público brasileiro."
        },
        {
          "pergunta": "Quais condições existem nos outros casos?",
          "resposta": "Entre elas, entrar no Brasil, o fato ser crime no país de origem e não ter havido absolvição ou pena cumprida no exterior."
        },
        {
          "pergunta": "Crime de brasileiro no exterior pode ser julgado aqui?",
          "resposta": "Sim, se as condições do artigo sétimo forem atendidas."
        }
      ],
      "resumo": "A lei brasileira alcança certos crimes cometidos no exterior, sempre em casos graves contra o Brasil e, em outros, mediante condições."
    },
    {
      "id": "penal-8",
      "artigo": "Art. 8º",
      "titulo": "Pena cumprida no estrangeiro",
      "disponivel": true,
      "duracao": "2 min 30 s",
      "audioUrl": "https://pub-0c1a0e4ebbdd44dfa883dd36c269f19f.r2.dev/pilulas/codigo-penal/artigo-8.mp3",
      "cornell": [
        {
          "pergunta": "A pena cumprida no estrangeiro conta no Brasil?",
          "resposta": "Sim, ela atenua ou é computada na pena brasileira."
        },
        {
          "pergunta": "Quando ela é computada?",
          "resposta": "Quando a pena estrangeira e a brasileira são idênticas."
        },
        {
          "pergunta": "Quando ela apenas atenua?",
          "resposta": "Quando as penas são diversas, de naturezas diferentes."
        },
        {
          "pergunta": "Se cumpriu dois anos fora e foi condenado a três aqui, o que ocorre?",
          "resposta": "Os dois anos são computados, restando em regra um ano."
        }
      ],
      "resumo": "A pena cumprida no estrangeiro pelo mesmo fato é computada na pena brasileira idêntica ou a atenua quando diversa."
    },
    {
      "id": "penal-9",
      "artigo": "Art. 9º",
      "titulo": "Eficácia de sentença estrangeira",
      "disponivel": true,
      "duracao": "2 min 26 s",
      "audioUrl": "https://pub-0c1a0e4ebbdd44dfa883dd36c269f19f.r2.dev/pilulas/codigo-penal/artigo-9.mp3",
      "cornell": [
        {
          "pergunta": "Sentença estrangeira vale automaticamente no Brasil?",
          "resposta": "Não, ela precisa ser homologada para produzir os efeitos previstos."
        },
        {
          "pergunta": "Para que serve a homologação?",
          "resposta": "Para obrigar à reparação do dano, restituições, outros efeitos civis e sujeitar a medida de segurança."
        },
        {
          "pergunta": "O que significa homologar?",
          "resposta": "Reconhecer oficialmente a decisão estrangeira para valer no Brasil."
        },
        {
          "pergunta": "Qual condição pode ser exigida?",
          "resposta": "Tratado ou requisição do Ministro da Justiça, quando a lei brasileira produz os mesmos efeitos."
        }
      ],
      "resumo": "A sentença estrangeira homologada no Brasil pode obrigar à reparação, restituições e efeitos civis, e sujeitar o condenado a medida de segurança."
    },
    {
      "id": "penal-10",
      "artigo": "Art. 10º",
      "titulo": "Contagem de prazo",
      "disponivel": true,
      "duracao": "2 min 20 s",
      "audioUrl": "https://pub-0c1a0e4ebbdd44dfa883dd36c269f19f.r2.dev/pilulas/codigo-penal/artigo-10.mp3",
      "cornell": [
        {
          "pergunta": "Como se conta o prazo penal?",
          "resposta": "O dia do começo é incluído no cômputo."
        },
        {
          "pergunta": "Como contam dias, meses e anos?",
          "resposta": "Pelo calendário comum."
        },
        {
          "pergunta": "Prazo de cinco dias começando no dia dez termina quando?",
          "resposta": "No dia quatorze, pois o dia dez já conta como primeiro."
        },
        {
          "pergunta": "Essa regra é igual à de outras áreas?",
          "resposta": "Não, no Direito Penal o dia do começo conta."
        }
      ],
      "resumo": "No prazo penal, o dia do começo é incluído e dias, meses e anos seguem o calendário comum."
    }
  ],
  "civil": [
    {
      "id": "civil-1",
      "artigo": "Art. 1º",
      "titulo": "Capacidade de direitos e deveres",
      "disponivel": true,
      "duracao": "2 min 27 s",
      "audioUrl": "https://pub-0c1a0e4ebbdd44dfa883dd36c269f19f.r2.dev/pilulas/codigo-civil/artigo-1.mp3",
      "cornell": [
        {
          "pergunta": "Quem é capaz de direitos e deveres na ordem civil?",
          "resposta": "Toda pessoa."
        },
        {
          "pergunta": "Uma criança pode ter direitos?",
          "resposta": "Sim, pode ser titular de direitos, embora seja representada nos atos."
        },
        {
          "pergunta": "Ter direitos é o mesmo que exercer atos sozinho?",
          "resposta": "Não, são ideias diferentes tratadas nos artigos seguintes."
        },
        {
          "pergunta": "Um bebê pode receber herança?",
          "resposta": "Sim, pois toda pessoa é capaz de direitos."
        }
      ],
      "resumo": "Toda pessoa é capaz de direitos e deveres na ordem civil."
    },
    {
      "id": "civil-2",
      "artigo": "Art. 2º",
      "titulo": "Começo da personalidade civil",
      "disponivel": true,
      "duracao": "2 min 26 s",
      "audioUrl": "https://pub-0c1a0e4ebbdd44dfa883dd36c269f19f.r2.dev/pilulas/codigo-civil/artigo-2.mp3",
      "cornell": [
        {
          "pergunta": "Quando começa a personalidade civil?",
          "resposta": "Do nascimento com vida."
        },
        {
          "pergunta": "Quem é o nascituro?",
          "resposta": "A criança concebida e ainda não nascida."
        },
        {
          "pergunta": "Os direitos do nascituro são protegidos desde quando?",
          "resposta": "Desde a concepção, a lei os põe a salvo."
        },
        {
          "pergunta": "Herança pode ficar reservada para bebê não nascido?",
          "resposta": "Sim, aguardando o nascimento com vida."
        }
      ],
      "resumo": "A personalidade civil começa do nascimento com vida, e os direitos do nascituro são protegidos desde a concepção."
    },
    {
      "id": "civil-3",
      "artigo": "Art. 3º",
      "titulo": "Absolutamente incapazes",
      "disponivel": true,
      "duracao": "2 min 28 s",
      "audioUrl": "https://pub-0c1a0e4ebbdd44dfa883dd36c269f19f.r2.dev/pilulas/codigo-civil/artigo-3.mp3",
      "cornell": [
        {
          "pergunta": "Quem é absolutamente incapaz hoje?",
          "resposta": "Os menores de dezesseis anos."
        },
        {
          "pergunta": "Isso significa que a criança não tem direitos?",
          "resposta": "Não, ela tem direitos, mas é representada nos atos."
        },
        {
          "pergunta": "Quem age pelo menor de dezesseis anos?",
          "resposta": "O representante legal, em regra os pais ou o tutor."
        },
        {
          "pergunta": "Contrato assinado sozinho por criança de dez anos é válido?",
          "resposta": "Em regra não, pode ser nulo por falta de capacidade."
        }
      ],
      "resumo": "Os menores de dezesseis anos são absolutamente incapazes de exercer pessoalmente os atos da vida civil e são representados."
    },
    {
      "id": "civil-4",
      "artigo": "Art. 4º",
      "titulo": "Relativamente incapazes",
      "disponivel": true,
      "duracao": "2 min 29 s",
      "audioUrl": "https://pub-0c1a0e4ebbdd44dfa883dd36c269f19f.r2.dev/pilulas/codigo-civil/artigo-4.mp3",
      "cornell": [
        {
          "pergunta": "Quem são os relativamente incapazes?",
          "resposta": "Maiores de dezesseis e menores de dezoito anos, ébrios habituais e viciados em tóxico, quem não pode exprimir vontade e os pródigos."
        },
        {
          "pergunta": "Qual a diferença para o absolutamente incapaz?",
          "resposta": "O relativamente incapaz é assistido e participa do ato; o absolutamente é representado."
        },
        {
          "pergunta": "Quem é o pródigo?",
          "resposta": "Quem gasta os bens de forma descontrolada, pondo em risco o patrimônio."
        },
        {
          "pergunta": "Adolescente de dezessete anos precisa de assistência?",
          "resposta": "Sim, para certos atos da vida civil."
        }
      ],
      "resumo": "Relativamente incapazes participam dos atos da vida civil com assistência, como adolescentes de dezesseis a dezoito anos e pródigos."
    },
    {
      "id": "civil-5",
      "artigo": "Art. 5º",
      "titulo": "Fim da menoridade e emancipação",
      "disponivel": true,
      "duracao": "2 min 25 s",
      "audioUrl": "https://pub-0c1a0e4ebbdd44dfa883dd36c269f19f.r2.dev/pilulas/codigo-civil/artigo-5.mp3",
      "cornell": [
        {
          "pergunta": "Quando cessa a menoridade?",
          "resposta": "Aos dezoito anos completos."
        },
        {
          "pergunta": "O que é emancipação?",
          "resposta": "É a cessação antecipada da incapacidade do menor, nos casos da lei."
        },
        {
          "pergunta": "Cite um caso de emancipação.",
          "resposta": "Casamento, concessão dos pais, emprego público efetivo, formatura superior ou economia própria."
        },
        {
          "pergunta": "Emancipação vale para tudo?",
          "resposta": "Ela trata da capacidade civil; outras leis podem manter idades mínimas próprias."
        }
      ],
      "resumo": "A menoridade cessa aos dezoito anos, e antes disso a incapacidade pode cessar pela emancipação nos casos previstos em lei."
    },
    {
      "id": "civil-6",
      "artigo": "Art. 6º",
      "titulo": "Fim da existência da pessoa natural",
      "disponivel": true,
      "duracao": "2 min 24 s",
      "audioUrl": "https://pub-0c1a0e4ebbdd44dfa883dd36c269f19f.r2.dev/pilulas/codigo-civil/artigo-6.mp3",
      "cornell": [
        {
          "pergunta": "Quando termina a existência da pessoa natural?",
          "resposta": "Com a morte."
        },
        {
          "pergunta": "Quem é o ausente?",
          "resposta": "Quem desaparece do domicílio sem notícias nem representante."
        },
        {
          "pergunta": "Quando se presume a morte do ausente?",
          "resposta": "Nos casos em que a lei autoriza a abertura de sucessão definitiva."
        },
        {
          "pergunta": "O que acontece com os bens após a morte?",
          "resposta": "Abre se a sucessão para transmissão aos herdeiros, conforme a lei."
        }
      ],
      "resumo": "A existência da pessoa natural termina com a morte, presumida quanto ao ausente nos casos de sucessão definitiva."
    },
    {
      "id": "civil-7",
      "artigo": "Art. 7º",
      "titulo": "Morte presumida",
      "disponivel": true,
      "duracao": "2 min 25 s",
      "audioUrl": "https://pub-0c1a0e4ebbdd44dfa883dd36c269f19f.r2.dev/pilulas/codigo-civil/artigo-7.mp3",
      "cornell": [
        {
          "pergunta": "Quando cabe morte presumida sem ausência?",
          "resposta": "Quando é extremamente provável a morte de quem estava em perigo de vida, ou desaparecido em guerra não encontrado até dois anos após seu término."
        },
        {
          "pergunta": "É preciso fazer buscas antes?",
          "resposta": "Sim, a declaração só pode ser requerida depois de esgotadas buscas e investigações."
        },
        {
          "pergunta": "O que a sentença deve fixar?",
          "resposta": "A data provável do falecimento."
        },
        {
          "pergunta": "Qual a diferença para o ausente do artigo sexto?",
          "resposta": "Aqui a declaração é direta, sem decretação de ausência, pelas circunstâncias do caso."
        }
      ],
      "resumo": "A morte presumida sem ausência cabe em perigo de vida com morte extremamente provável ou desaparecimento em guerra, após buscas esgotadas."
    },
    {
      "id": "civil-8",
      "artigo": "Art. 8º",
      "titulo": "Morte simultânea",
      "disponivel": true,
      "duracao": "2 min 26 s",
      "audioUrl": "https://pub-0c1a0e4ebbdd44dfa883dd36c269f19f.r2.dev/pilulas/codigo-civil/artigo-8.mp3",
      "cornell": [
        {
          "pergunta": "O que presume o artigo oitavo?",
          "resposta": "Que morreram simultaneamente, se não for possível saber quem morreu primeiro."
        },
        {
          "pergunta": "Como isso se chama?",
          "resposta": "Comoriência, ou morte simultânea presumida."
        },
        {
          "pergunta": "Um herda do outro na morte simultânea?",
          "resposta": "Não, os bens de cada um vão aos respectivos herdeiros."
        },
        {
          "pergunta": "E se houver prova da ordem das mortes?",
          "resposta": "Usa se a prova, e quem sobreviveu pode herdar de quem morreu antes."
        }
      ],
      "resumo": "Se pessoas morrem na mesma ocasião sem prova da ordem, presumem-se simultaneamente mortas e uma não herda da outra."
    },
    {
      "id": "civil-9",
      "artigo": "Art. 9º",
      "titulo": "Atos sujeitos a registro",
      "disponivel": true,
      "duracao": "2 min 17 s",
      "audioUrl": "https://pub-0c1a0e4ebbdd44dfa883dd36c269f19f.r2.dev/pilulas/codigo-civil/artigo-9.mp3",
      "cornell": [
        {
          "pergunta": "Quais atos serão registrados em registro público?",
          "resposta": "Nascimentos, casamentos, óbitos, emancipação, interdição e sentença declaratória de ausência e morte presumida."
        },
        {
          "pergunta": "Para que serve o registro público?",
          "resposta": "Para dar publicidade e prova segura dos fatos da vida civil."
        },
        {
          "pergunta": "Emancipação precisa de registro?",
          "resposta": "Sim, por outorga dos pais ou por sentença do juiz."
        },
        {
          "pergunta": "Por que registrar a interdição?",
          "resposta": "Para proteger a pessoa e informar terceiros de que ela precisa de curador para certos atos."
        }
      ],
      "resumo": "Nascimentos, casamentos, óbitos, emancipação, interdição e sentença de ausência ou morte presumida são registrados em registro público."
    },
    {
      "id": "civil-10",
      "artigo": "Art. 10º",
      "titulo": "Atos sujeitos a averbação",
      "disponivel": true,
      "duracao": "2 min 22 s",
      "audioUrl": "https://pub-0c1a0e4ebbdd44dfa883dd36c269f19f.r2.dev/pilulas/codigo-civil/artigo-10.mp3",
      "cornell": [
        {
          "pergunta": "O que é averbação?",
          "resposta": "É a anotação oficial de uma mudança em registro já existente."
        },
        {
          "pergunta": "Quais sentenças são averbadas?",
          "resposta": "As que decretam nulidade ou anulação de casamento, divórcio, separação judicial e restabelecimento da sociedade conjugal."
        },
        {
          "pergunta": "Reconhecimento de filiação é averbado?",
          "resposta": "Sim, atos judiciais ou extrajudiciais que declaram ou reconhecem a filiação."
        },
        {
          "pergunta": "Adoção é averbada?",
          "resposta": "Sim, os atos judiciais ou extrajudiciais de adoção."
        }
      ],
      "resumo": "São averbados divórcio e outras mudanças do casamento, reconhecimento de filiação e adoção, atualizando o registro público."
    }
  ],
  "constitucional": [
    {
      "id": "constitucional-1",
      "artigo": "Art. 1º",
      "titulo": "Fundamentos da República e poder do povo",
      "disponivel": true,
      "duracao": "2 min 29 s",
      "audioUrl": "https://pub-0c1a0e4ebbdd44dfa883dd36c269f19f.r2.dev/pilulas/constituicao-federal/artigo-1.mp3",
      "cornell": [
        {
          "pergunta": "Quais são os cinco fundamentos da República?",
          "resposta": "Soberania, cidadania, dignidade da pessoa humana, valores sociais do trabalho e da livre iniciativa, e pluralismo político."
        },
        {
          "pergunta": "O que significa soberania?",
          "resposta": "Que o Brasil manda em si mesmo, sem outro país dando ordens aqui dentro."
        },
        {
          "pergunta": "De quem emana todo o poder?",
          "resposta": "Do povo, que o exerce por representantes eleitos ou diretamente, nos termos da Constituição."
        },
        {
          "pergunta": "O que é pluralismo político?",
          "resposta": "A convivência de ideias, partidos e opiniões diferentes, sem uma única visão obrigatória."
        }
      ],
      "resumo": "O Brasil é Estado Democrático de Direito com cinco fundamentos, e todo o poder emana do povo."
    },
    {
      "id": "constitucional-2",
      "artigo": "Art. 2º",
      "titulo": "Separação dos Poderes",
      "disponivel": true,
      "duracao": "2 min 30 s",
      "audioUrl": "https://pub-0c1a0e4ebbdd44dfa883dd36c269f19f.r2.dev/pilulas/constituicao-federal/artigo-2.mp3",
      "cornell": [
        {
          "pergunta": "Quais são os três Poderes da União?",
          "resposta": "Legislativo, Executivo e Judiciário."
        },
        {
          "pergunta": "Qual é a função principal de cada Poder?",
          "resposta": "O Legislativo faz as leis, o Executivo administra e executa, e o Judiciário julga os conflitos."
        },
        {
          "pergunta": "O que significa Poderes independentes e harmônicos?",
          "resposta": "Nenhum é empregado do outro, mas todos devem conviver em equilíbrio."
        },
        {
          "pergunta": "O que são freios e contrapesos?",
          "resposta": "Mecanismos de controle mútuo, como o veto presidencial e o controle de constitucionalidade pelo Judiciário."
        }
      ],
      "resumo": "Legislativo, Executivo e Judiciário são independentes e harmônicos entre si."
    },
    {
      "id": "constitucional-3",
      "artigo": "Art. 3º",
      "titulo": "Objetivos fundamentais da República",
      "disponivel": true,
      "duracao": "2 min 28 s",
      "audioUrl": "https://pub-0c1a0e4ebbdd44dfa883dd36c269f19f.r2.dev/pilulas/constituicao-federal/artigo-3.mp3",
      "cornell": [
        {
          "pergunta": "Quais são os quatro objetivos fundamentais?",
          "resposta": "Construir sociedade livre, justa e solidária; garantir o desenvolvimento nacional; erradicar a pobreza e reduzir desigualdades; promover o bem de todos sem discriminação."
        },
        {
          "pergunta": "Erradicar e reduzir são a mesma coisa no artigo?",
          "resposta": "Não. A pobreza e a marginalização devem ser erradicadas, e as desigualdades sociais e regionais devem ser reduzidas."
        },
        {
          "pergunta": "O que significa sociedade solidária?",
          "resposta": "Aquela em que ninguém é abandonado à própria sorte."
        },
        {
          "pergunta": "A lista de preconceitos do artigo é fechada?",
          "resposta": "Não. Ele cita exemplos e proíbe quaisquer outras formas de discriminação."
        }
      ],
      "resumo": "Quatro objetivos: sociedade livre, justa e solidária, desenvolvimento, fim da pobreza e bem de todos sem discriminação."
    },
    {
      "id": "constitucional-4",
      "artigo": "Art. 4º",
      "titulo": "Princípios das relações internacionais",
      "disponivel": true,
      "duracao": "2 min 29 s",
      "audioUrl": "https://pub-0c1a0e4ebbdd44dfa883dd36c269f19f.r2.dev/pilulas/constituicao-federal/artigo-4.mp3",
      "cornell": [
        {
          "pergunta": "Quantos princípios regem as relações internacionais do Brasil?",
          "resposta": "Dez princípios, listados nos incisos do artigo quarto."
        },
        {
          "pergunta": "O que é não intervenção?",
          "resposta": "A regra de não se meter nos assuntos internos de outro Estado."
        },
        {
          "pergunta": "O que é autodeterminação dos povos?",
          "resposta": "O direito de cada povo escolher seu próprio destino político."
        },
        {
          "pergunta": "O que diz o parágrafo único?",
          "resposta": "Que o Brasil buscará a integração econômica, política, social e cultural dos povos da América Latina."
        }
      ],
      "resumo": "Nas relações internacionais valem paz, direitos humanos, não intervenção, igualdade entre Estados e asilo político."
    },
    {
      "id": "constitucional-5",
      "artigo": "Art. 5º",
      "titulo": "Direitos e garantias fundamentais",
      "disponivel": true,
      "duracao": "2 min 28 s",
      "audioUrl": "https://pub-0c1a0e4ebbdd44dfa883dd36c269f19f.r2.dev/pilulas/constituicao-federal/artigo-5.mp3",
      "cornell": [
        {
          "pergunta": "Quais são os cinco direitos do caput do artigo quinto?",
          "resposta": "Vida, liberdade, igualdade, segurança e propriedade."
        },
        {
          "pergunta": "Para quem o artigo quinto garante esses direitos?",
          "resposta": "Para brasileiros e estrangeiros residentes no país."
        },
        {
          "pergunta": "O que significa igualdade perante a lei?",
          "resposta": "Que a regra vale para todos, sem distinção de qualquer natureza."
        },
        {
          "pergunta": "Quando alguém pode entrar na casa de outra pessoa sem consentimento?",
          "resposta": "Nas hipóteses da Constituição, como flagrante delito, desastre, socorro ou ordem judicial durante o dia."
        }
      ],
      "resumo": "Todos são iguais perante a lei, com garantia de vida, liberdade, igualdade, segurança e propriedade."
    },
    {
      "id": "constitucional-6",
      "artigo": "Art. 6º",
      "titulo": "Direitos sociais",
      "disponivel": true,
      "duracao": "2 min 25 s",
      "audioUrl": "https://pub-0c1a0e4ebbdd44dfa883dd36c269f19f.r2.dev/pilulas/constituicao-federal/artigo-6.mp3",
      "cornell": [
        {
          "pergunta": "Quais são os direitos sociais do artigo sexto?",
          "resposta": "Educação, saúde, alimentação, trabalho, moradia, transporte, lazer, segurança, previdência social, proteção à maternidade e à infância e assistência aos desamparados."
        },
        {
          "pergunta": "Por que o transporte entrou na lista?",
          "resposta": "Porque sem se deslocar a pessoa não chega ao emprego, à escola nem ao hospital."
        },
        {
          "pergunta": "O que é assistência aos desamparados?",
          "resposta": "A rede de proteção para quem não consegue se manter sozinho e não tem quem o sustente."
        },
        {
          "pergunta": "Os direitos sociais dependem de quê para sair do papel?",
          "resposta": "De políticas públicas, orçamento e normas que detalham cada direito."
        }
      ],
      "resumo": "Educação, saúde, alimentação, trabalho, moradia, transporte, lazer e proteção social são direitos sociais."
    },
    {
      "id": "constitucional-7",
      "artigo": "Art. 7º",
      "titulo": "Direitos dos trabalhadores urbanos e rurais",
      "disponivel": true,
      "duracao": "2 min 21 s",
      "audioUrl": "https://pub-0c1a0e4ebbdd44dfa883dd36c269f19f.r2.dev/pilulas/constituicao-federal/artigo-7.mp3",
      "cornell": [
        {
          "pergunta": "Qual é a jornada normal máxima prevista?",
          "resposta": "Oito horas diárias e quarenta e quatro horas semanais."
        },
        {
          "pergunta": "Quanto a mais valem as férias?",
          "resposta": "Pelo menos um terço a mais do que o salário normal."
        },
        {
          "pergunta": "Quanto vale a hora extra, no mínimo?",
          "resposta": "Pelo menos cinquenta por cento a mais que a remuneração normal."
        },
        {
          "pergunta": "É permitido pagar menos por motivo de sexo ou cor?",
          "resposta": "Não. A Constituição proíbe diferença de salários por sexo, idade, cor ou estado civil."
        }
      ],
      "resumo": "Salário mínimo, jornada de oito horas, férias com um terço a mais, décimo terceiro e FGTS protegem o trabalhador."
    },
    {
      "id": "constitucional-8",
      "artigo": "Art. 8º",
      "titulo": "Liberdade de associação profissional e sindical",
      "disponivel": true,
      "duracao": "2 min 29 s",
      "audioUrl": "https://pub-0c1a0e4ebbdd44dfa883dd36c269f19f.r2.dev/pilulas/constituicao-federal/artigo-8.mp3",
      "cornell": [
        {
          "pergunta": "O Estado pode autorizar ou proibir a fundação de um sindicato?",
          "resposta": "Não pode exigir autorização nem interferir, ressalvado o registro no órgão competente."
        },
        {
          "pergunta": "O que é unicidade sindical?",
          "resposta": "Só pode existir um sindicato por categoria na mesma base territorial, que não pode ser menor que um município."
        },
        {
          "pergunta": "Alguém pode ser obrigado a se filiar a sindicato?",
          "resposta": "Não. Ninguém é obrigado a se filiar ou a se manter filiado."
        },
        {
          "pergunta": "O dirigente sindical tem alguma proteção?",
          "resposta": "Sim. Não pode ser dispensado do registro da candidatura até um ano após o mandato, salvo falta grave."
        }
      ],
      "resumo": "Associação sindical é livre, sem interferência do Estado, com unicidade por categoria e filiação voluntária."
    },
    {
      "id": "constitucional-9",
      "artigo": "Art. 9º",
      "titulo": "Direito de greve",
      "disponivel": true,
      "duracao": "2 min 30 s",
      "audioUrl": "https://pub-0c1a0e4ebbdd44dfa883dd36c269f19f.r2.dev/pilulas/constituicao-federal/artigo-9.mp3",
      "cornell": [
        {
          "pergunta": "Quem decide sobre a oportunidade e os interesses da greve?",
          "resposta": "Os próprios trabalhadores."
        },
        {
          "pergunta": "A greve é um direito absoluto?",
          "resposta": "Não. A lei define serviços essenciais e o atendimento das necessidades inadiáveis da comunidade."
        },
        {
          "pergunta": "O que acontece em caso de abuso na greve?",
          "resposta": "Os responsáveis ficam sujeitos às penas da lei."
        },
        {
          "pergunta": "Por que a greve existe como direito?",
          "resposta": "Para equilibrar a relação entre empregado e empregador na negociação coletiva."
        }
      ],
      "resumo": "Greve é direito dos trabalhadores, com atendimento mínimo nos serviços essenciais e punição para abusos."
    },
    {
      "id": "constitucional-10",
      "artigo": "Art. 10º",
      "titulo": "Participação nos colegiados de órgãos públicos",
      "disponivel": true,
      "duracao": "2 min 29 s",
      "audioUrl": "https://pub-0c1a0e4ebbdd44dfa883dd36c269f19f.r2.dev/pilulas/constituicao-federal/artigo-10.mp3",
      "cornell": [
        {
          "pergunta": "O que o artigo décimo assegura?",
          "resposta": "A participação de trabalhadores e empregadores nos colegiados de órgãos públicos que tratam de seus interesses profissionais ou previdenciários."
        },
        {
          "pergunta": "O que é um colegiado?",
          "resposta": "Um grupo de pessoas que discute e decide junto, como um conselho."
        },
        {
          "pergunta": "Quais interesses estão em jogo?",
          "resposta": "Interesses profissionais, ligados ao trabalho, e previdenciários, ligados à previdência social."
        },
        {
          "pergunta": "Por que essa participação importa?",
          "resposta": "Melhora a decisão e dá legitimidade, ouvindo quem vive o problema no dia a dia."
        }
      ],
      "resumo": "Trabalhadores e empregadores participam dos colegiados públicos sobre temas profissionais e previdenciários."
    }
  ],
  "administrativo": [
    {
      "id": "administrativo-1",
      "artigo": "Art. 1º",
      "titulo": "Regime jurídico dos servidores federais",
      "disponivel": true,
      "duracao": "2 min 29 s",
      "audioUrl": "https://pub-0c1a0e4ebbdd44dfa883dd36c269f19f.r2.dev/pilulas/lei-8112/artigo-1.mp3",
      "cornell": [
        {
          "pergunta": "Para quem vale a Lei 8.112?",
          "resposta": "Para os servidores públicos civis da União, das autarquias e das fundações públicas federais."
        },
        {
          "pergunta": "Como se chama esse regime?",
          "resposta": "Regime estatutário, porque as regras estão no estatuto, que é a própria lei."
        },
        {
          "pergunta": "Servidor estadual segue essa lei?",
          "resposta": "Não. Segue o estatuto do seu estado. O municipal segue o do município."
        },
        {
          "pergunta": "Empregado de empresa estatal segue esse estatuto?",
          "resposta": "Em regra não. Segue a Consolidação das Leis do Trabalho."
        }
      ],
      "resumo": "A Lei 8.112 rege os servidores civis da União, autarquias e fundações públicas federais."
    },
    {
      "id": "administrativo-2",
      "artigo": "Art. 2º",
      "titulo": "Quem é servidor público",
      "disponivel": true,
      "duracao": "2 min 27 s",
      "audioUrl": "https://pub-0c1a0e4ebbdd44dfa883dd36c269f19f.r2.dev/pilulas/lei-8112/artigo-2.mp3",
      "cornell": [
        {
          "pergunta": "Qual é a definição de servidor na Lei 8.112?",
          "resposta": "A pessoa legalmente investida em cargo público."
        },
        {
          "pergunta": "Terceirizado que trabalha em órgão público é servidor?",
          "resposta": "Não, porque não foi investido em cargo público."
        },
        {
          "pergunta": "Quando ocorre a investidura?",
          "resposta": "Com a posse, conforme o artigo sétimo da lei."
        },
        {
          "pergunta": "Estagiário é servidor?",
          "resposta": "Não. Estágio segue regras próprias e não é investidura em cargo público."
        }
      ],
      "resumo": "Servidor é a pessoa legalmente investida em cargo público."
    },
    {
      "id": "administrativo-3",
      "artigo": "Art. 3º",
      "titulo": "O que é cargo público",
      "disponivel": true,
      "duracao": "2 min 28 s",
      "audioUrl": "https://pub-0c1a0e4ebbdd44dfa883dd36c269f19f.r2.dev/pilulas/lei-8112/artigo-3.mp3",
      "cornell": [
        {
          "pergunta": "O que é cargo público?",
          "resposta": "O conjunto de atribuições e responsabilidades previstas na estrutura organizacional, cometidas a um servidor."
        },
        {
          "pergunta": "Como um cargo público é criado?",
          "resposta": "Por lei, com denominação própria e vencimento pago pelos cofres públicos."
        },
        {
          "pergunta": "Quem pode ocupar um cargo público?",
          "resposta": "Todos os brasileiros que preencham os requisitos estabelecidos em lei."
        },
        {
          "pergunta": "Cargo vago deixa de existir?",
          "resposta": "Não. Ele continua na estrutura até ser provido ou extinto por lei."
        }
      ],
      "resumo": "Cargo público é criado por lei, tem nome próprio e vencimento pago pelos cofres públicos."
    },
    {
      "id": "administrativo-4",
      "artigo": "Art. 4º",
      "titulo": "Proibição de serviço gratuito",
      "disponivel": true,
      "duracao": "2 min 29 s",
      "audioUrl": "https://pub-0c1a0e4ebbdd44dfa883dd36c269f19f.r2.dev/pilulas/lei-8112/artigo-4.mp3",
      "cornell": [
        {
          "pergunta": "Qual é a regra do artigo quarto?",
          "resposta": "É proibida a prestação de serviços gratuitos, salvo os casos previstos em lei."
        },
        {
          "pergunta": "Por que essa proibição existe?",
          "resposta": "Para proteger o trabalhador, o interesse público e evitar burla ao concurso público."
        },
        {
          "pergunta": "Existe serviço voluntário permitido?",
          "resposta": "Sim, nos casos previstos em lei, com regras próprias e sem vínculo empregatício."
        },
        {
          "pergunta": "Trabalhar de graça num órgão para ganhar experiência é permitido?",
          "resposta": "Não, fora das hipóteses previstas em lei."
        }
      ],
      "resumo": "Serviço gratuito à administração é proibido, salvo os casos previstos em lei."
    },
    {
      "id": "administrativo-5",
      "artigo": "Art. 5º",
      "titulo": "Requisitos para investidura em cargo público",
      "disponivel": true,
      "duracao": "2 min 28 s",
      "audioUrl": "https://pub-0c1a0e4ebbdd44dfa883dd36c269f19f.r2.dev/pilulas/lei-8112/artigo-5.mp3",
      "cornell": [
        {
          "pergunta": "Quais são os seis requisitos básicos de investidura?",
          "resposta": "Nacionalidade brasileira, gozo dos direitos políticos, quitação militar e eleitoral, escolaridade exigida, idade mínima de dezoito anos e aptidão física e mental."
        },
        {
          "pergunta": "Estrangeiro pode ocupar cargo público?",
          "resposta": "Nos casos previstos em lei, como professores e cientistas em universidades e instituições de pesquisa federais."
        },
        {
          "pergunta": "Como se comprova a aptidão física e mental?",
          "resposta": "Em inspeção médica oficial."
        },
        {
          "pergunta": "Outros requisitos podem ser exigidos?",
          "resposta": "Sim, quando as atribuições do cargo justificarem e a lei estabelecer."
        }
      ],
      "resumo": "Seis requisitos básicos: nacionalidade, direitos políticos, quitação, escolaridade, dezoito anos e aptidão."
    },
    {
      "id": "administrativo-6",
      "artigo": "Art. 6º",
      "titulo": "Provimento dos cargos públicos",
      "disponivel": true,
      "duracao": "2 min 29 s",
      "audioUrl": "https://pub-0c1a0e4ebbdd44dfa883dd36c269f19f.r2.dev/pilulas/lei-8112/artigo-6.mp3",
      "cornell": [
        {
          "pergunta": "O que é provimento?",
          "resposta": "O ato de preencher um cargo público vago, colocando uma pessoa nele."
        },
        {
          "pergunta": "Quem faz o provimento?",
          "resposta": "A autoridade competente de cada Poder, mediante ato formal."
        },
        {
          "pergunta": "Cada Poder provê os próprios cargos?",
          "resposta": "Sim, respeitando a independência entre os Poderes."
        },
        {
          "pergunta": "Onde estão as formas de provimento?",
          "resposta": "No artigo oitavo da lei, como nomeação, promoção e reintegração."
        }
      ],
      "resumo": "Provimento é ato da autoridade competente de cada Poder para preencher cargo vago."
    },
    {
      "id": "administrativo-7",
      "artigo": "Art. 7º",
      "titulo": "Investidura com a posse",
      "disponivel": true,
      "duracao": "2 min 19 s",
      "audioUrl": "https://pub-0c1a0e4ebbdd44dfa883dd36c269f19f.r2.dev/pilulas/lei-8112/artigo-7.mp3",
      "cornell": [
        {
          "pergunta": "Quando ocorre a investidura em cargo público?",
          "resposta": "Com a posse."
        },
        {
          "pergunta": "A aprovação no concurso já investe a pessoa no cargo?",
          "resposta": "Não. Nem a aprovação nem a nomeação. A investidura é com a posse."
        },
        {
          "pergunta": "O que acontece se o nomeado não tomar posse no prazo?",
          "resposta": "A nomeação pode ser tornada sem efeito."
        },
        {
          "pergunta": "Qual é a sequência até o exercício?",
          "resposta": "Aprovação, nomeação, posse com investidura e exercício."
        }
      ],
      "resumo": "A investidura em cargo público ocorre com a posse."
    },
    {
      "id": "administrativo-8",
      "artigo": "Art. 8º",
      "titulo": "Formas de provimento",
      "disponivel": true,
      "duracao": "2 min 29 s",
      "audioUrl": "https://pub-0c1a0e4ebbdd44dfa883dd36c269f19f.r2.dev/pilulas/lei-8112/artigo-8.mp3",
      "cornell": [
        {
          "pergunta": "Quais são as sete formas de provimento?",
          "resposta": "Nomeação, promoção, readaptação, reversão, aproveitamento, reintegração e recondução."
        },
        {
          "pergunta": "O que é reintegração?",
          "resposta": "O retorno do servidor demitido quando a demissão é anulada, com ressarcimento das vantagens."
        },
        {
          "pergunta": "O que é readaptação?",
          "resposta": "A colocação do servidor com limitação física ou mental em cargo compatível com sua condição."
        },
        {
          "pergunta": "O que é recondução?",
          "resposta": "O retorno do servidor estável ao cargo anteriormente ocupado, nas hipóteses da lei."
        }
      ],
      "resumo": "Sete formas de provimento: nomeação, promoção, readaptação, reversão, aproveitamento, reintegração e recondução."
    },
    {
      "id": "administrativo-9",
      "artigo": "Art. 9º",
      "titulo": "Nomeação para cargo efetivo e em comissão",
      "disponivel": true,
      "duracao": "2 min 29 s",
      "audioUrl": "https://pub-0c1a0e4ebbdd44dfa883dd36c269f19f.r2.dev/pilulas/lei-8112/artigo-9.mp3",
      "cornell": [
        {
          "pergunta": "Quais são os dois tipos de nomeação do artigo nono?",
          "resposta": "Em caráter efetivo e em comissão, inclusive na condição de interino."
        },
        {
          "pergunta": "Cargo efetivo exige o quê?",
          "resposta": "Concurso público de provas ou de provas e títulos."
        },
        {
          "pergunta": "Cargo em comissão é de que natureza?",
          "resposta": "De confiança, com livre nomeação e livre exoneração, para direção, chefia e assessoramento."
        },
        {
          "pergunta": "O que o servidor efetivo adquire após o estágio probatório?",
          "resposta": "Estabilidade, após avaliação de desempenho."
        }
      ],
      "resumo": "Nomeação efetiva vem de concurso; nomeação em comissão é cargo de confiança, livre nomeação e exoneração."
    },
    {
      "id": "administrativo-10",
      "artigo": "Art. 10º",
      "titulo": "Concurso público, validade e reserva de vagas",
      "disponivel": true,
      "duracao": "2 min 21 s",
      "audioUrl": "https://pub-0c1a0e4ebbdd44dfa883dd36c269f19f.r2.dev/pilulas/lei-8112/artigo-10.mp3",
      "cornell": [
        {
          "pergunta": "A nomeação para cargo efetivo depende de quê?",
          "resposta": "De prévia habilitação em concurso público de provas ou de provas e títulos."
        },
        {
          "pergunta": "Qual é a validade do concurso?",
          "resposta": "Até dois anos, prorrogável uma única vez por igual período."
        },
        {
          "pergunta": "Pode abrir novo concurso com aprovados aguardando?",
          "resposta": "Não, enquanto houver aprovado em concurso anterior com validade não expirada."
        },
        {
          "pergunta": "Qual é a reserva de vagas para pessoas com deficiência?",
          "resposta": "Até vinte por cento das vagas oferecidas no edital."
        }
      ],
      "resumo": "Cargo efetivo exige concurso, respeitando classificação, validade de até dois anos prorrogável uma vez e reserva de vagas."
    }
  ],
  "processo-civil": [
    {
      "id": "processo-civil-1",
      "artigo": "Art. 1º",
      "titulo": "A Constituição manda no processo civil",
      "disponivel": true,
      "duracao": "2 min 22 s",
      "audioUrl": "https://pub-0c1a0e4ebbdd44dfa883dd36c269f19f.r2.dev/pilulas/codigo-processo-civil/artigo-1.mp3",
      "cornell": [
        {
          "pergunta": "Qual é a regra central do artigo primeiro?",
          "resposta": "O processo civil segue a Constituição e o Código."
        },
        {
          "pergunta": "O que significa ordenar e disciplinar o processo?",
          "resposta": "As etapas e os atos do processo devem respeitar direitos fundamentais."
        },
        {
          "pergunta": "Como o juiz deve interpretar uma regra com mais de uma leitura possível?",
          "resposta": "Quando uma regra admite mais de uma leitura, vale a leitura compatível com a Constituição."
        },
        {
          "pergunta": "Qual exemplo mostra essa proteção na prática?",
          "resposta": "Uma cobrança não pode atropelar o direito de defesa de quem é cobrado."
        }
      ],
      "resumo": "O artigo primeiro manda organizar, disciplinar e interpretar o processo civil conforme os valores e as normas fundamentais da Constituição, sem abandonar as regras do próprio Código de Processo Civil."
    },
    {
      "id": "processo-civil-2",
      "artigo": "Art. 2º",
      "titulo": "Quem começa o processo e quem faz ele andar",
      "disponivel": true,
      "duracao": "2 min 23 s",
      "audioUrl": "https://pub-0c1a0e4ebbdd44dfa883dd36c269f19f.r2.dev/pilulas/codigo-processo-civil/artigo-2.mp3",
      "cornell": [
        {
          "pergunta": "Quem começa o processo civil?",
          "resposta": "Quem tem interesse provoca o Judiciário."
        },
        {
          "pergunta": "Quem faz o processo andar depois do início?",
          "resposta": "Depois do início, o juiz faz o processo caminhar."
        },
        {
          "pergunta": "Existem exceções a essa regra?",
          "resposta": "A lei pode prever situações diferentes."
        },
        {
          "pergunta": "Como isso aparece em uma cobrança de aluguel?",
          "resposta": "A pessoa entra com a ação e o juiz determina os atos seguintes."
        }
      ],
      "resumo": "O processo civil começa por iniciativa da parte interessada e depois se desenvolve por impulso oficial, salvo as exceções previstas em lei."
    },
    {
      "id": "processo-civil-3",
      "artigo": "Art. 3º",
      "titulo": "Nenhum direito fica sem porta no Judiciário",
      "disponivel": true,
      "duracao": "2 min 29 s",
      "audioUrl": "https://pub-0c1a0e4ebbdd44dfa883dd36c269f19f.r2.dev/pilulas/codigo-processo-civil/artigo-3.mp3",
      "cornell": [
        {
          "pergunta": "Ameaça ou lesão a direito pode ficar fora do Judiciário?",
          "resposta": "Ameaça ou lesão a direito pode ser levada ao juiz."
        },
        {
          "pergunta": "A arbitragem é permitida?",
          "resposta": "É permitida na forma da lei."
        },
        {
          "pergunta": "O Estado deve promover solução consensual?",
          "resposta": "O Estado deve promovê-la sempre que possível."
        },
        {
          "pergunta": "Quem deve estimular conciliação e mediação?",
          "resposta": "Juízes, advogados, defensores e Ministério Público."
        }
      ],
      "resumo": "Ameaça ou lesão a direito não pode ser excluída da apreciação do Judiciário, e o artigo também estimula arbitragem, conciliação, mediação e outros meios consensuais."
    },
    {
      "id": "processo-civil-4",
      "artigo": "Art. 4º",
      "titulo": "Decisão em prazo razoável e resultado de verdade",
      "disponivel": true,
      "duracao": "2 min 27 s",
      "audioUrl": "https://pub-0c1a0e4ebbdd44dfa883dd36c269f19f.r2.dev/pilulas/codigo-processo-civil/artigo-4.mp3",
      "cornell": [
        {
          "pergunta": "O que é prazo razoável no processo?",
          "resposta": "O processo não pode demorar sem justificativa."
        },
        {
          "pergunta": "O que significa solução integral do mérito?",
          "resposta": "O juiz deve enfrentar o mérito do conflito."
        },
        {
          "pergunta": "O que é atividade satisfativa?",
          "resposta": "O resultado precisa produzir efeito prático."
        },
        {
          "pergunta": "Qual exemplo mostra resultado de verdade?",
          "resposta": "Ganhar a cobrança e conseguir receber o valor."
        }
      ],
      "resumo": "As partes têm direito a obter, em prazo razoável, a solução integral do mérito, incluindo a atividade que torna o resultado efetivo na vida real."
    },
    {
      "id": "processo-civil-5",
      "artigo": "Art. 5º",
      "titulo": "Boa fé para todo mundo no processo",
      "disponivel": true,
      "duracao": "2 min 22 s",
      "audioUrl": "https://pub-0c1a0e4ebbdd44dfa883dd36c269f19f.r2.dev/pilulas/codigo-processo-civil/artigo-5.mp3",
      "cornell": [
        {
          "pergunta": "Quem deve agir com boa fé no processo?",
          "resposta": "Todos que participam do processo."
        },
        {
          "pergunta": "O que significa boa fé aqui?",
          "resposta": "Lealdade, honestidade e coerência."
        },
        {
          "pergunta": "O que a boa fé proíbe?",
          "resposta": "Mentira, manobra desleal e abuso de direito processual."
        },
        {
          "pergunta": "Qual exemplo fere a boa fé?",
          "resposta": "Não esconder documento decisivo nem inventar fato."
        }
      ],
      "resumo": "Toda pessoa que participa do processo, de qualquer forma, deve se comportar de acordo com a boa fé, com lealdade, honestidade e respeito às regras."
    },
    {
      "id": "processo-civil-6",
      "artigo": "Art. 6º",
      "titulo": "Cooperação para uma decisão justa e efetiva",
      "disponivel": true,
      "duracao": "2 min 24 s",
      "audioUrl": "https://pub-0c1a0e4ebbdd44dfa883dd36c269f19f.r2.dev/pilulas/codigo-processo-civil/artigo-6.mp3",
      "cornell": [
        {
          "pergunta": "Quem tem dever de cooperar no processo?",
          "resposta": "Vale para todos os sujeitos do processo."
        },
        {
          "pergunta": "Qual é o objetivo da cooperação?",
          "resposta": "Decisão de mérito justa e efetiva."
        },
        {
          "pergunta": "A cooperação ajuda no tempo do processo?",
          "resposta": "A cooperação também ajuda no prazo razoável."
        },
        {
          "pergunta": "Como cooperar na prática?",
          "resposta": "Entregar documentos e esclarecer pontos confusos."
        }
      ],
      "resumo": "Todos os sujeitos do processo devem cooperar entre si para obter, em tempo razoável, uma decisão de mérito justa e efetiva."
    },
    {
      "id": "processo-civil-7",
      "artigo": "Art. 7º",
      "titulo": "Tratamento igual para os dois lados",
      "disponivel": true,
      "duracao": "2 min 23 s",
      "audioUrl": "https://pub-0c1a0e4ebbdd44dfa883dd36c269f19f.r2.dev/pilulas/codigo-processo-civil/artigo-7.mp3",
      "cornell": [
        {
          "pergunta": "O que é paridade de tratamento?",
          "resposta": "Tratamento equilibrado entre as partes."
        },
        {
          "pergunta": "Em quais pontos a paridade deve valer?",
          "resposta": "Direitos, defesa, ônus, deveres e sanções."
        },
        {
          "pergunta": "O que é contraditório efetivo?",
          "resposta": "Chance real de falar e influenciar a decisão."
        },
        {
          "pergunta": "Qual é o papel do juiz nessa garantia?",
          "resposta": "Zelar para que o equilíbrio aconteça."
        }
      ],
      "resumo": "As partes têm paridade de tratamento em direitos, defesa, ônus, deveres e sanções, e o juiz deve zelar pelo contraditório efetivo."
    },
    {
      "id": "processo-civil-8",
      "artigo": "Art. 8º",
      "titulo": "O juiz decide olhando para a sociedade e para a dignidade",
      "disponivel": true,
      "duracao": "2 min 30 s",
      "audioUrl": "https://pub-0c1a0e4ebbdd44dfa883dd36c269f19f.r2.dev/pilulas/codigo-processo-civil/artigo-8.mp3",
      "cornell": [
        {
          "pergunta": "O que são fins sociais na decisão judicial?",
          "resposta": "A decisão deve servir à sociedade."
        },
        {
          "pergunta": "Por que o bem comum importa?",
          "resposta": "O interesse coletivo entra na aplicação da lei."
        },
        {
          "pergunta": "Como a dignidade humana deve ser tratada?",
          "resposta": "Deve ser resguardada e promovida."
        },
        {
          "pergunta": "Quais critérios o juiz deve observar?",
          "resposta": "Proporcionalidade, razoabilidade, legalidade, publicidade e eficiência."
        }
      ],
      "resumo": "Ao aplicar o ordenamento jurídico, o juiz deve atender aos fins sociais e ao bem comum, proteger a dignidade humana e observar proporcionalidade, razoabilidade, legalidade, publicidade e eficiência."
    },
    {
      "id": "processo-civil-9",
      "artigo": "Art. 9º",
      "titulo": "Ninguém perde sem ser ouvido antes",
      "disponivel": true,
      "duracao": "2 min 27 s",
      "audioUrl": "https://pub-0c1a0e4ebbdd44dfa883dd36c269f19f.r2.dev/pilulas/codigo-processo-civil/artigo-9.mp3",
      "cornell": [
        {
          "pergunta": "Qual é a regra geral sobre ouvir a parte?",
          "resposta": "Ouvir antes de decidir contra alguém."
        },
        {
          "pergunta": "Qual é a exceção de urgência?",
          "resposta": "Tutela provisória de urgência."
        },
        {
          "pergunta": "Quais hipóteses de tutela da evidência são exceção?",
          "resposta": "Hipóteses dos incisos dois e três do artigo trezentos e onze."
        },
        {
          "pergunta": "Qual é a outra exceção prevista?",
          "resposta": "Decisão prevista no artigo setecentos e um."
        }
      ],
      "resumo": "Em regra, não se profere decisão contra uma parte sem que ela seja previamente ouvida, com exceções legais para tutela de urgência, certas hipóteses de tutela da evidência e a decisão do artigo setecentos e um."
    },
    {
      "id": "processo-civil-10",
      "artigo": "Art. 10º",
      "titulo": "Nada de decisão surpresa sobre o fundamento",
      "disponivel": true,
      "duracao": "2 min 18 s",
      "audioUrl": "https://pub-0c1a0e4ebbdd44dfa883dd36c269f19f.r2.dev/pilulas/codigo-processo-civil/artigo-10.mp3",
      "cornell": [
        {
          "pergunta": "O que o artigo décimo proíbe?",
          "resposta": "Decisão surpresa sobre o fundamento."
        },
        {
          "pergunta": "A regra vale em quais graus de jurisdição?",
          "resposta": "Primeira instância e tribunais."
        },
        {
          "pergunta": "Vale mesmo em matéria de ofício?",
          "resposta": "A parte deve poder se manifestar."
        },
        {
          "pergunta": "Qual exemplo mostra a regra funcionando?",
          "resposta": "Juiz percebe prescrição e abre prazo para debate."
        }
      ],
      "resumo": "O juiz não pode decidir com base em fundamento sobre o qual as partes não tiveram oportunidade de se manifestar, mesmo em matéria que ele deva conhecer de ofício."
    }
  ],
  "processo-penal": [
    {
      "id": "processo-penal-1",
      "artigo": "Art. 1º",
      "titulo": "Onde vale o Código de Processo Penal",
      "disponivel": true,
      "duracao": "2 min 28 s",
      "audioUrl": "https://pub-0c1a0e4ebbdd44dfa883dd36c269f19f.r2.dev/pilulas/codigo-processo-penal/artigo-1.mp3",
      "cornell": [
        {
          "pergunta": "Qual é a regra geral do artigo primeiro?",
          "resposta": "O Código vale em todo o território brasileiro."
        },
        {
          "pergunta": "Quais tratados e regras são ressalvados?",
          "resposta": "Tratados e regras de direito internacional."
        },
        {
          "pergunta": "O que são as prerrogativas constitucionais citadas?",
          "resposta": "Presidente, ministros e ministros do Supremo em situações constitucionais."
        },
        {
          "pergunta": "Quais processos especiais o texto menciona?",
          "resposta": "Processos da Justiça Militar e hipóteses especiais do texto."
        }
      ],
      "resumo": "O processo penal é regido pelo Código de Processo Penal em todo o território brasileiro, com ressalvas para tratados, prerrogativas constitucionais, Justiça Militar e processos especiais indicados no texto."
    },
    {
      "id": "processo-penal-2",
      "artigo": "Art. 2º",
      "titulo": "Lei processual nova vale desde logo",
      "disponivel": true,
      "duracao": "2 min 29 s",
      "audioUrl": "https://pub-0c1a0e4ebbdd44dfa883dd36c269f19f.r2.dev/pilulas/codigo-processo-penal/artigo-2.mp3",
      "cornell": [
        {
          "pergunta": "Quando a lei processual penal nova começa a valer?",
          "resposta": "A lei processual nova vale desde logo."
        },
        {
          "pergunta": "Os atos feitos sob a lei anterior continuam válidos?",
          "resposta": "Continuam válidos se foram feitos sob a lei antiga."
        },
        {
          "pergunta": "Qual é a ideia central do artigo?",
          "resposta": "Não refazer o passado só porque a regra mudou."
        },
        {
          "pergunta": "Como isso aparece em uma audiência futura?",
          "resposta": "Nova regra de audiência vale para audiências futuras."
        }
      ],
      "resumo": "A lei processual penal se aplica desde logo aos atos futuros, sem prejudicar a validade dos atos já realizados sob a lei anterior."
    },
    {
      "id": "processo-penal-3",
      "artigo": "Art. 3º",
      "titulo": "Quando a lei processual não traz a resposta pronta",
      "disponivel": true,
      "duracao": "2 min 29 s",
      "audioUrl": "https://pub-0c1a0e4ebbdd44dfa883dd36c269f19f.r2.dev/pilulas/codigo-processo-penal/artigo-3.mp3",
      "cornell": [
        {
          "pergunta": "O que é interpretação extensiva?",
          "resposta": "Ampliar o alcance da regra dentro do seu sentido."
        },
        {
          "pergunta": "O que é aplicação analógica?",
          "resposta": "Aplicar solução de caso parecido a situação sem regra própria."
        },
        {
          "pergunta": "Para que servem os princípios gerais de direito?",
          "resposta": "Ajudam a completar o sistema jurídico."
        },
        {
          "pergunta": "Qual é o limite dessas ferramentas?",
          "resposta": "Não criar crime nem pena por analogia prejudicial."
        }
      ],
      "resumo": "A lei processual penal admite interpretação extensiva, aplicação analógica e suplemento dos princípios gerais de direito para preencher lacunas e resolver dúvidas."
    },
    {
      "id": "processo-penal-4",
      "artigo": "Art. 4º",
      "titulo": "Polícia judiciária apura o fato e a autoria",
      "disponivel": true,
      "duracao": "2 min 28 s",
      "audioUrl": "https://pub-0c1a0e4ebbdd44dfa883dd36c269f19f.r2.dev/pilulas/codigo-processo-penal/artigo-4.mp3",
      "cornell": [
        {
          "pergunta": "Quem exerce a polícia judiciária?",
          "resposta": "Autoridades policiais em suas circunscrições."
        },
        {
          "pergunta": "Qual é a finalidade da polícia judiciária?",
          "resposta": "Apurar infrações penais e autoria."
        },
        {
          "pergunta": "O que é circunscrição?",
          "resposta": "Área territorial de atuação da autoridade."
        },
        {
          "pergunta": "Autoridades administrativas podem ter função semelhante?",
          "resposta": "Autoridades administrativas podem ter função semelhante por lei."
        }
      ],
      "resumo": "A polícia judiciária é exercida pelas autoridades policiais em suas circunscrições e tem por fim apurar infrações penais e sua autoria, sem excluir autoridades administrativas com a mesma função por lei."
    },
    {
      "id": "processo-penal-5",
      "artigo": "Art. 5º",
      "titulo": "Como o inquérito policial começa",
      "disponivel": true,
      "duracao": "2 min 24 s",
      "audioUrl": "https://pub-0c1a0e4ebbdd44dfa883dd36c269f19f.r2.dev/pilulas/codigo-processo-penal/artigo-5.mp3",
      "cornell": [
        {
          "pergunta": "Quando o inquérito começa de ofício?",
          "resposta": "A própria autoridade policial inicia nos crimes de ação pública."
        },
        {
          "pergunta": "Quem pode requisitar ou requerer o inquérito?",
          "resposta": "Juiz, Ministério Público, ofendido ou representante."
        },
        {
          "pergunta": "Sem representação, o inquérito pode começar?",
          "resposta": "Sem ela, certos inquéritos não começam."
        },
        {
          "pergunta": "Como fica o crime de ação privada?",
          "resposta": "Só a requerimento de quem pode intentá-la."
        }
      ],
      "resumo": "Nos crimes de ação pública, o inquérito pode começar de ofício, por requisição judicial ou do Ministério Público, ou a requerimento do ofendido ou de seu representante, com regras especiais para representação e ação privada."
    },
    {
      "id": "processo-penal-6",
      "artigo": "Art. 6º",
      "titulo": "Primeiros cuidados da polícia ao saber do crime",
      "disponivel": true,
      "duracao": "2 min 24 s",
      "audioUrl": "https://pub-0c1a0e4ebbdd44dfa883dd36c269f19f.r2.dev/pilulas/codigo-processo-penal/artigo-6.mp3",
      "cornell": [
        {
          "pergunta": "O que fazer com o local do fato?",
          "resposta": "Preservar estado e conservação até os peritos."
        },
        {
          "pergunta": "Como tratar objetos e provas?",
          "resposta": "Apreender objetos e colher elementos de esclarecimento."
        },
        {
          "pergunta": "Quem deve ser ouvido no início?",
          "resposta": "Ouvir ofendido e indiciado com as garantias aplicáveis."
        },
        {
          "pergunta": "O que mais deve ser apurado sobre o indiciado e seus filhos?",
          "resposta": "Antecedentes, vida pregressa e informações sobre filhos da pessoa presa."
        }
      ],
      "resumo": "Ao saber da infração penal, a autoridade policial deve preservar o local, apreender objetos ligados ao fato após liberação pericial, colher provas, ouvir envolvidos e adotar as demais providências listadas no artigo."
    },
    {
      "id": "processo-penal-7",
      "artigo": "Art. 7º",
      "titulo": "Reprodução simulada dos fatos",
      "disponivel": true,
      "duracao": "2 min 25 s",
      "audioUrl": "https://pub-0c1a0e4ebbdd44dfa883dd36c269f19f.r2.dev/pilulas/codigo-processo-penal/artigo-7.mp3",
      "cornell": [
        {
          "pergunta": "Para que serve a reprodução simulada?",
          "resposta": "Testar se o fato poderia ocorrer daquele modo."
        },
        {
          "pergunta": "Quem pode realizá-la?",
          "resposta": "A autoridade policial."
        },
        {
          "pergunta": "Qual é o limite expresso no artigo?",
          "resposta": "Não contrariar moralidade nem ordem pública."
        },
        {
          "pergunta": "Qual exemplo mostra sua utilidade?",
          "resposta": "Simular trajeto, tempo e campo de visão."
        }
      ],
      "resumo": "Para verificar se a infração poderia ter sido praticada de determinado modo, a autoridade policial pode fazer a reprodução simulada dos fatos, desde que não contrarie a moralidade ou a ordem pública."
    },
    {
      "id": "processo-penal-8",
      "artigo": "Art. 8º",
      "titulo": "Prisão em flagrante segue regras próprias",
      "disponivel": true,
      "duracao": "2 min 29 s",
      "audioUrl": "https://pub-0c1a0e4ebbdd44dfa883dd36c269f19f.r2.dev/pilulas/codigo-processo-penal/artigo-8.mp3",
      "cornell": [
        {
          "pergunta": "Qual é a situação tratada no artigo oitavo?",
          "resposta": "Prisão em flagrante."
        },
        {
          "pergunta": "O que o artigo manda observar?",
          "resposta": "Observar o capítulo específico do Código."
        },
        {
          "pergunta": "Para que servem essas regras próprias?",
          "resposta": "Aplicar hipóteses, formalidades e garantias próprias."
        },
        {
          "pergunta": "Como isso aparece em uma detenção após furto?",
          "resposta": "Pessoa detida logo após o fato é levada à autoridade policial."
        }
      ],
      "resumo": "Havendo prisão em flagrante, deve ser observado o capítulo do Código que trata especificamente dessa prisão, com suas hipóteses, formalidades e garantias."
    },
    {
      "id": "processo-penal-9",
      "artigo": "Art. 9º",
      "titulo": "Inquérito organizado em um só processado",
      "disponivel": true,
      "duracao": "2 min 27 s",
      "audioUrl": "https://pub-0c1a0e4ebbdd44dfa883dd36c269f19f.r2.dev/pilulas/codigo-processo-penal/artigo-9.mp3",
      "cornell": [
        {
          "pergunta": "Como as peças do inquérito devem ficar?",
          "resposta": "As peças do inquérito ficam reunidas."
        },
        {
          "pergunta": "Por que reduzir os atos a escrito?",
          "resposta": "Registro formal dos atos."
        },
        {
          "pergunta": "Para que serve a rubrica da autoridade?",
          "resposta": "A autoridade rubrica as peças datilografadas."
        },
        {
          "pergunta": "Qual é a finalidade dessa organização?",
          "resposta": "Organização, controle e confiabilidade."
        }
      ],
      "resumo": "Todas as peças do inquérito policial devem ficar reunidas em um só processado, reduzidas a escrito ou datilografadas e, nesse caso, rubricadas pela autoridade."
    },
    {
      "id": "processo-penal-10",
      "artigo": "Art. 10º",
      "titulo": "Prazos para terminar o inquérito",
      "disponivel": true,
      "duracao": "2 min 27 s",
      "audioUrl": "https://pub-0c1a0e4ebbdd44dfa883dd36c269f19f.r2.dev/pilulas/codigo-processo-penal/artigo-10.mp3",
      "cornell": [
        {
          "pergunta": "Qual é o prazo do inquérito com indiciado preso?",
          "resposta": "Prazo de dez dias."
        },
        {
          "pergunta": "Qual é o prazo com indiciado solto?",
          "resposta": "Prazo de trinta dias, com ou sem fiança."
        },
        {
          "pergunta": "O que acontece no relatório final?",
          "resposta": "A autoridade relata o apurado e envia ao juiz."
        },
        {
          "pergunta": "E se o fato for difícil e o indiciado estiver solto?",
          "resposta": "Com indiciado solto, pode pedir devolução para novas diligências."
        }
      ],
      "resumo": "O inquérito deve terminar em dez dias se o indiciado estiver preso em flagrante ou preventivamente, e em trinta dias se estiver solto, com relatório final e possibilidade de novas diligências quando o fato for difícil e o indiciado estiver solto."
    }
  ],
  "trabalho": [
    {
      "id": "trabalho-1",
      "artigo": "Art. 1º",
      "titulo": "O que é a CLT",
      "disponivel": true,
      "duracao": "2 min 28 s",
      "audioUrl": "https://pub-0c1a0e4ebbdd44dfa883dd36c269f19f.r2.dev/pilulas/clt/artigo-1.mp3",
      "cornell": [
        {
          "pergunta": "Para que serve a CLT?",
          "resposta": "Reúne as regras das relações individuais e coletivas de trabalho."
        },
        {
          "pergunta": "Relações individuais são o quê?",
          "resposta": "As relações entre um empregado e o seu empregador."
        },
        {
          "pergunta": "Relações coletivas envolvem quem?",
          "resposta": "Grupos, como sindicatos e categorias de trabalhadores."
        },
        {
          "pergunta": "Onde procurar a regra do trabalho?",
          "resposta": "Primeiro na CLT, o conjunto central dessas normas."
        }
      ],
      "resumo": "A CLT concentra as regras do trabalho no Brasil, para o empregado sozinho e para os trabalhadores em grupo."
    },
    {
      "id": "trabalho-2",
      "artigo": "Art. 2º",
      "titulo": "Quem é o empregador",
      "disponivel": true,
      "duracao": "2 min 24 s",
      "audioUrl": "https://pub-0c1a0e4ebbdd44dfa883dd36c269f19f.r2.dev/pilulas/clt/artigo-2.mp3",
      "cornell": [
        {
          "pergunta": "Quem é empregador?",
          "resposta": "A empresa que assume os riscos, admite, assalaria e dirige o trabalho pessoal."
        },
        {
          "pergunta": "Quem arca com o prejuízo do negócio?",
          "resposta": "A empresa, nunca o empregado."
        },
        {
          "pergunta": "Quem se equipara a empregador?",
          "resposta": "Profissionais liberais e entidades sem fins lucrativos que contratam empregados."
        },
        {
          "pergunta": "Mesmos sócios formam grupo de empresas?",
          "resposta": "Não sozinho. É preciso interesse integrado, comunhão de interesses e atuação conjunta."
        }
      ],
      "resumo": "Empregador é quem assume o risco, contrata, paga e comanda o trabalho."
    },
    {
      "id": "trabalho-3",
      "artigo": "Art. 3º",
      "titulo": "Quem é o empregado",
      "disponivel": true,
      "duracao": "2 min 25 s",
      "audioUrl": "https://pub-0c1a0e4ebbdd44dfa883dd36c269f19f.r2.dev/pilulas/clt/artigo-3.mp3",
      "cornell": [
        {
          "pergunta": "Quem é empregado?",
          "resposta": "Pessoa física que presta serviço não eventual, sob dependência e mediante salário."
        },
        {
          "pergunta": "Empresa pode ser empregada?",
          "resposta": "Não. Empregado é sempre pessoa física."
        },
        {
          "pergunta": "O que é serviço não eventual?",
          "resposta": "Trabalho contínuo e regular, não um bico isolado."
        },
        {
          "pergunta": "Trabalho manual vale menos?",
          "resposta": "Não. Não há distinção entre trabalho intelectual, técnico ou manual."
        }
      ],
      "resumo": "Empregado é pessoa física, com trabalho contínuo, subordinação e salário."
    },
    {
      "id": "trabalho-4",
      "artigo": "Art. 4º",
      "titulo": "Tempo de serviço efetivo",
      "disponivel": true,
      "duracao": "2 min 19 s",
      "audioUrl": "https://pub-0c1a0e4ebbdd44dfa883dd36c269f19f.r2.dev/pilulas/clt/artigo-4.mp3",
      "cornell": [
        {
          "pergunta": "O que conta como serviço efetivo?",
          "resposta": "O período à disposição do empregador, executando ou aguardando ordens."
        },
        {
          "pergunta": "Esperar ordem conta?",
          "resposta": "Sim, porque o empregado não está livre nesse tempo."
        },
        {
          "pergunta": "Existe exceção?",
          "resposta": "Sim, quando regra especial disser expressamente o contrário."
        },
        {
          "pergunta": "A empresa pode decidir sozinha?",
          "resposta": "Não. É preciso disposição expressa na lei."
        }
      ],
      "resumo": "Tempo à disposição do empregador é tempo de serviço, mesmo aguardando ordens."
    },
    {
      "id": "trabalho-5",
      "artigo": "Art. 5º",
      "titulo": "Salário igual para trabalho igual",
      "disponivel": true,
      "duracao": "2 min 21 s",
      "audioUrl": "https://pub-0c1a0e4ebbdd44dfa883dd36c269f19f.r2.dev/pilulas/clt/artigo-5.mp3",
      "cornell": [
        {
          "pergunta": "Trabalho de igual valor pede o quê?",
          "resposta": "Salário igual, sem distinção de sexo."
        },
        {
          "pergunta": "O que define o salário?",
          "resposta": "O valor do trabalho, e não quem o realiza."
        },
        {
          "pergunta": "Igual valor é só cargo idêntico?",
          "resposta": "Não. Olha-se a realidade do trabalho, a responsabilidade e a entrega."
        },
        {
          "pergunta": "Diferença sem justificativa vale?",
          "resposta": "Não. Deve ser corrigida, com cobrança dos atrasados."
        }
      ],
      "resumo": "Salário se mede pelo valor do trabalho, nunca pelo sexo de quem trabalha."
    },
    {
      "id": "trabalho-6",
      "artigo": "Art. 6º",
      "titulo": "Trabalho em casa",
      "disponivel": true,
      "duracao": "2 min 26 s",
      "audioUrl": "https://pub-0c1a0e4ebbdd44dfa883dd36c269f19f.r2.dev/pilulas/clt/artigo-6.mp3",
      "cornell": [
        {
          "pergunta": "Trabalhar em casa muda os direitos?",
          "resposta": "Não, havendo relação de emprego os direitos são os mesmos."
        },
        {
          "pergunta": "O que define o emprego?",
          "resposta": "Trabalho contínuo, subordinação e salário, e não o endereço."
        },
        {
          "pergunta": "Ordem por aplicativo conta?",
          "resposta": "Sim. Meios telemáticos equivalem ao comando pessoal e direto."
        },
        {
          "pergunta": "Controle por sistema é subordinação?",
          "resposta": "Sim, do mesmo jeito que o chefe presente na sala."
        }
      ],
      "resumo": "O lugar do trabalho não muda o direito. Em casa ou na empresa, o vínculo é o mesmo."
    },
    {
      "id": "trabalho-7",
      "artigo": "Art. 7º",
      "titulo": "Quem fica fora da CLT",
      "disponivel": true,
      "duracao": "2 min 29 s",
      "audioUrl": "https://pub-0c1a0e4ebbdd44dfa883dd36c269f19f.r2.dev/pilulas/clt/artigo-7.mp3",
      "cornell": [
        {
          "pergunta": "A CLT vale para todos?",
          "resposta": "Não. Domésticos, rurais e funcionários públicos ficam fora, em regra."
        },
        {
          "pergunta": "Quem é empregado doméstico?",
          "resposta": "Quem presta serviço não econômico a pessoa ou família, na residência."
        },
        {
          "pergunta": "Quem é trabalhador rural?",
          "resposta": "Quem exerce função ligada à agricultura e à pecuária, sem caráter industrial ou comercial."
        },
        {
          "pergunta": "Esses grupos estão desprotegidos?",
          "resposta": "Não. Seguem leis e regimes próprios."
        }
      ],
      "resumo": "Domésticos, rurais e servidores públicos têm regimes próprios, fora da CLT."
    },
    {
      "id": "trabalho-8",
      "artigo": "Art. 8º",
      "titulo": "Quando falta regra na lei",
      "disponivel": true,
      "duracao": "2 min 30 s",
      "audioUrl": "https://pub-0c1a0e4ebbdd44dfa883dd36c269f19f.r2.dev/pilulas/clt/artigo-8.mp3",
      "cornell": [
        {
          "pergunta": "Sem regra para o caso, decide como?",
          "resposta": "Por jurisprudência, analogia, equidade, princípios, usos e costumes e direito comparado."
        },
        {
          "pergunta": "O que é jurisprudência?",
          "resposta": "O conjunto de decisões dos tribunais em casos parecidos."
        },
        {
          "pergunta": "O que é analogia?",
          "resposta": "Aplicar ao caso novo a solução de caso semelhante já regulado."
        },
        {
          "pergunta": "Qual é o limite da decisão?",
          "resposta": "Nenhum interesse particular ou de classe prevalece sobre o interesse público."
        }
      ],
      "resumo": "Faltando lei, o juiz usa decisões anteriores, semelhanças, equidade e princípios, protegendo o interesse público."
    },
    {
      "id": "trabalho-9",
      "artigo": "Art. 9º",
      "titulo": "Fraude à CLT é nula",
      "disponivel": true,
      "duracao": "2 min 28 s",
      "audioUrl": "https://pub-0c1a0e4ebbdd44dfa883dd36c269f19f.r2.dev/pilulas/clt/artigo-9.mp3",
      "cornell": [
        {
          "pergunta": "Acordo para fugir da CLT vale?",
          "resposta": "Não. É nulo de pleno direito."
        },
        {
          "pergunta": "Quais atos são nulos?",
          "resposta": "Os praticados para desvirtuar, impedir ou fraudar a CLT."
        },
        {
          "pergunta": "Nulo de pleno direito significa o quê?",
          "resposta": "Não vale, como se nunca tivesse existido, de forma automática."
        },
        {
          "pergunta": "O que vence, papel ou realidade?",
          "resposta": "A realidade dos fatos da relação de trabalho."
        }
      ],
      "resumo": "Truque para fugir da CLT não vale. A realidade do trabalho fala mais alto que o papel."
    },
    {
      "id": "trabalho-10",
      "artigo": "Art. 10º",
      "titulo": "Mudança na empresa",
      "disponivel": true,
      "duracao": "2 min 21 s",
      "audioUrl": "https://pub-0c1a0e4ebbdd44dfa883dd36c269f19f.r2.dev/pilulas/clt/artigo-10.mp3",
      "cornell": [
        {
          "pergunta": "Empresa mudou de dono, e os direitos?",
          "resposta": "Continuam. Alteração na estrutura jurídica não afeta direitos adquiridos."
        },
        {
          "pergunta": "O que é estrutura jurídica?",
          "resposta": "A forma legal da empresa, sócios, tipo de sociedade e nome registrado."
        },
        {
          "pergunta": "O tempo de serviço zera?",
          "resposta": "Não. O contrato continua e o tempo segue contando."
        },
        {
          "pergunta": "Quem assume as obrigações?",
          "resposta": "O novo responsável pela empresa."
        }
      ],
      "resumo": "A empresa pode mudar de dono e de forma. Os direitos já adquiridos não mudam junto."
    }
  ],
  "tributario": [
    {
      "id": "tributario-1",
      "artigo": "Art. 1º",
      "titulo": "Para que serve o CTN",
      "disponivel": true,
      "duracao": "2 min 23 s",
      "audioUrl": "https://pub-0c1a0e4ebbdd44dfa883dd36c269f19f.r2.dev/pilulas/codigo-tributario-nacional/artigo-1.mp3",
      "cornell": [
        {
          "pergunta": "Para que serve o CTN?",
          "resposta": "Regula o sistema tributário e traz as normas gerais do direito tributário."
        },
        {
          "pergunta": "Vale para quais entes?",
          "resposta": "União, estados, Distrito Federal e municípios."
        },
        {
          "pergunta": "O CTN cria cada imposto?",
          "resposta": "Não. Ele traz as regras gerais de funcionamento do sistema."
        },
        {
          "pergunta": "Qual é o fundamento dele?",
          "resposta": "A Constituição Federal."
        }
      ],
      "resumo": "O CTN é a lei geral que organiza o sistema tributário brasileiro para todos os entes."
    },
    {
      "id": "tributario-2",
      "artigo": "Art. 2º",
      "titulo": "As regras do sistema tributário",
      "disponivel": true,
      "duracao": "2 min 27 s",
      "audioUrl": "https://pub-0c1a0e4ebbdd44dfa883dd36c269f19f.r2.dev/pilulas/codigo-tributario-nacional/artigo-2.mp3",
      "cornell": [
        {
          "pergunta": "O que rege o sistema tributário?",
          "resposta": "Constituição, leis complementares, resoluções do Senado e leis de cada ente."
        },
        {
          "pergunta": "Quem desenha o mapa dos tributos?",
          "resposta": "A Constituição, definindo a competência de cada ente."
        },
        {
          "pergunta": "Cada ente legisla onde?",
          "resposta": "Só dentro dos limites da sua competência."
        },
        {
          "pergunta": "Município pode criar imposto estadual?",
          "resposta": "Não. Seria invasão de competência e cobrança inválida."
        }
      ],
      "resumo": "O sistema tributário é uma pirâmide de regras, com a Constituição no topo."
    },
    {
      "id": "tributario-3",
      "artigo": "Art. 3º",
      "titulo": "O que é tributo",
      "disponivel": true,
      "duracao": "2 min 25 s",
      "audioUrl": "https://pub-0c1a0e4ebbdd44dfa883dd36c269f19f.r2.dev/pilulas/codigo-tributario-nacional/artigo-3.mp3",
      "cornell": [
        {
          "pergunta": "O que é tributo?",
          "resposta": "Prestação pecuniária compulsória, criada por lei, que não é sanção de ato ilícito."
        },
        {
          "pergunta": "Compulsória significa o quê?",
          "resposta": "Obrigatória. Não é escolha nem doação."
        },
        {
          "pergunta": "Multa é tributo?",
          "resposta": "Não. Multa é punição por infração."
        },
        {
          "pergunta": "Como o tributo é cobrado?",
          "resposta": "Por atividade administrativa plenamente vinculada à lei."
        }
      ],
      "resumo": "Tributo é pagamento obrigatório em dinheiro, criado por lei, sem ser castigo."
    },
    {
      "id": "tributario-4",
      "artigo": "Art. 4º",
      "titulo": "Natureza do tributo e fato gerador",
      "disponivel": true,
      "duracao": "2 min 19 s",
      "audioUrl": "https://pub-0c1a0e4ebbdd44dfa883dd36c269f19f.r2.dev/pilulas/codigo-tributario-nacional/artigo-4.mp3",
      "cornell": [
        {
          "pergunta": "O que define a natureza do tributo?",
          "resposta": "O fato gerador da respectiva obrigação."
        },
        {
          "pergunta": "O nome dado pela lei importa?",
          "resposta": "Não. Denominação e características formais são irrelevantes."
        },
        {
          "pergunta": "O destino do dinheiro importa?",
          "resposta": "Não. A destinação da arrecadação também é irrelevante."
        },
        {
          "pergunta": "O que é fato gerador?",
          "resposta": "O acontecimento que faz nascer a obrigação de pagar."
        }
      ],
      "resumo": "Em tributo, o nome não manda. Quem revela a natureza da cobrança é o fato gerador."
    },
    {
      "id": "tributario-5",
      "artigo": "Art. 5º",
      "titulo": "Impostos, taxas e contribuições de melhoria",
      "disponivel": true,
      "duracao": "2 min 18 s",
      "audioUrl": "https://pub-0c1a0e4ebbdd44dfa883dd36c269f19f.r2.dev/pilulas/codigo-tributario-nacional/artigo-5.mp3",
      "cornell": [
        {
          "pergunta": "Quais são as espécies de tributo?",
          "resposta": "Impostos, taxas e contribuições de melhoria."
        },
        {
          "pergunta": "Imposto exige serviço em troca?",
          "resposta": "Não. Ele financia a máquina pública como um todo."
        },
        {
          "pergunta": "Taxa é cobrada por quê?",
          "resposta": "Por serviço público específico ou pelo exercício do poder de polícia."
        },
        {
          "pergunta": "Contribuição de melhoria cobra de quem?",
          "resposta": "De quem teve o imóvel valorizado por obra pública."
        }
      ],
      "resumo": "Imposto financia tudo, taxa paga serviço ou fiscalização e contribuição de melhoria cobra do valorizado pela obra."
    },
    {
      "id": "tributario-6",
      "artigo": "Art. 6º",
      "titulo": "Competência tributária plena",
      "disponivel": true,
      "duracao": "2 min 30 s",
      "audioUrl": "https://pub-0c1a0e4ebbdd44dfa883dd36c269f19f.r2.dev/pilulas/codigo-tributario-nacional/artigo-6.mp3",
      "cornell": [
        {
          "pergunta": "Competência tributária inclui o quê?",
          "resposta": "A competência legislativa plena sobre o tributo atribuído."
        },
        {
          "pergunta": "Plena significa ilimitada?",
          "resposta": "Não. Valem os limites da Constituição e das normas gerais."
        },
        {
          "pergunta": "O ente precisa de autorização de outro?",
          "resposta": "Não. Dentro do seu campo, legisla por inteiro."
        },
        {
          "pergunta": "Quais leis limitam estados e municípios?",
          "resposta": "Constituições estaduais, leis orgânicas e o próprio CTN."
        }
      ],
      "resumo": "Quem tem competência legisla por completo sobre o seu tributo, dentro da moldura constitucional."
    },
    {
      "id": "tributario-7",
      "artigo": "Art. 7º",
      "titulo": "Competência não se delega",
      "disponivel": true,
      "duracao": "2 min 25 s",
      "audioUrl": "https://pub-0c1a0e4ebbdd44dfa883dd36c269f19f.r2.dev/pilulas/codigo-tributario-nacional/artigo-7.mp3",
      "cornell": [
        {
          "pergunta": "Pode delegar o poder de criar tributo?",
          "resposta": "Não. A competência tributária é indelegável."
        },
        {
          "pergunta": "O que pode ser atribuído a outro ente?",
          "resposta": "Arrecadar, fiscalizar e executar atos em matéria tributária."
        },
        {
          "pergunta": "A atribuição pode ser revogada?",
          "resposta": "Sim, a qualquer tempo, por ato unilateral de quem a conferiu."
        },
        {
          "pergunta": "Banco que recebe guia é delegação?",
          "resposta": "Não. É só tarefa operacional de arrecadação."
        }
      ],
      "resumo": "O poder de criar tributo não se delega. Só o trabalho de arrecadar e fiscalizar muda de mãos."
    },
    {
      "id": "tributario-8",
      "artigo": "Art. 8º",
      "titulo": "Não usar a competência",
      "disponivel": true,
      "duracao": "2 min 29 s",
      "audioUrl": "https://pub-0c1a0e4ebbdd44dfa883dd36c269f19f.r2.dev/pilulas/codigo-tributario-nacional/artigo-8.mp3",
      "cornell": [
        {
          "pergunta": "Ente não criou o tributo, outro pode?",
          "resposta": "Não. O não exercício não transfere a competência."
        },
        {
          "pergunta": "A competência se perde com o tempo?",
          "resposta": "Não. Continua com o ente que a Constituição escolheu."
        },
        {
          "pergunta": "Por que essa regra existe?",
          "resposta": "Para manter o equilíbrio da federação e a segurança do contribuinte."
        },
        {
          "pergunta": "O ente pode criar depois?",
          "resposta": "Sim, pode exercer a competência quando resolver."
        }
      ],
      "resumo": "Competência tributária não se perde por falta de uso e não passa para outro ente."
    },
    {
      "id": "tributario-9",
      "artigo": "Art. 9º",
      "titulo": "Limites ao poder de tributar",
      "disponivel": true,
      "duracao": "2 min 20 s",
      "audioUrl": "https://pub-0c1a0e4ebbdd44dfa883dd36c269f19f.r2.dev/pilulas/codigo-tributario-nacional/artigo-9.mp3",
      "cornell": [
        {
          "pergunta": "Pode criar tributo sem lei?",
          "resposta": "Não. É vedado instituir ou majorar tributo sem lei."
        },
        {
          "pergunta": "Pode cobrar sobre fato passado?",
          "resposta": "Não. Fato anterior à lei não pode ser tributado por ela."
        },
        {
          "pergunta": "Um ente cobra imposto do outro?",
          "resposta": "Não. Vale a imunidade recíproca entre os entes."
        },
        {
          "pergunta": "Livro e templo pagam imposto?",
          "resposta": "Não. Há imunidade para templos, livros, jornais, periódicos e papel de impressão."
        }
      ],
      "resumo": "O artigo nove reúne as cercas do poder de tributar e protege contribuinte, entes, religião, educação e cultura."
    },
    {
      "id": "tributario-10",
      "artigo": "Art. 10º",
      "titulo": "Tributo não pode barrar a circulação",
      "disponivel": true,
      "duracao": "2 min 24 s",
      "audioUrl": "https://pub-0c1a0e4ebbdd44dfa883dd36c269f19f.r2.dev/pilulas/codigo-tributario-nacional/artigo-10.mp3",
      "cornell": [
        {
          "pergunta": "Pode tributar para barrar o tráfego?",
          "resposta": "Não. É vedado limitar o tráfego de pessoas ou bens por tributos."
        },
        {
          "pergunta": "Vale entre estados e municípios?",
          "resposta": "Sim, para tributos interestaduais e intermunicipais."
        },
        {
          "pergunta": "Qual é a exceção?",
          "resposta": "O pedágio pelo uso de vias conservadas pelo poder público."
        },
        {
          "pergunta": "Por que o pedágio é permitido?",
          "resposta": "Porque paga a conservação da via, e não é barreira de circulação."
        }
      ],
      "resumo": "Tributo não vira barreira entre estados e municípios. Só o pedágio pela via conservada fica fora da proibição."
    }
  ],
  "consumidor": [
    {
      "id": "consumidor-1",
      "artigo": "Art. 1º",
      "titulo": "Proteção do consumidor é assunto de todos",
      "disponivel": true,
      "duracao": "2 min 25 s",
      "audioUrl": "https://pub-0c1a0e4ebbdd44dfa883dd36c269f19f.r2.dev/pilulas/codigo-defesa-consumidor/artigo-1.mp3",
      "cornell": [
        {
          "pergunta": "O que o artigo primeiro estabelece?",
          "resposta": "Normas de proteção e defesa do consumidor."
        },
        {
          "pergunta": "Essas normas são de que natureza?",
          "resposta": "De ordem pública e de interesse social."
        },
        {
          "pergunta": "Um contrato pode afastar essa proteção?",
          "resposta": "Não, a cláusula que retira direito do código pode ser inválida."
        },
        {
          "pergunta": "Por que o interesse é social?",
          "resposta": "Porque o problema repetido de muitos consumidores vira problema coletivo."
        }
      ],
      "resumo": "O Código de Defesa do Consumidor protege quem compra por regra de ordem pública e de interesse social, que contrato nenhum pode afastar."
    },
    {
      "id": "consumidor-2",
      "artigo": "Art. 2º",
      "titulo": "Quem é consumidor",
      "disponivel": true,
      "duracao": "2 min 23 s",
      "audioUrl": "https://pub-0c1a0e4ebbdd44dfa883dd36c269f19f.r2.dev/pilulas/codigo-defesa-consumidor/artigo-2.mp3",
      "cornell": [
        {
          "pergunta": "Quem é consumidor?",
          "resposta": "Quem adquire ou utiliza produto ou serviço como destinatário final."
        },
        {
          "pergunta": "Empresa pode ser consumidora?",
          "resposta": "Sim, pessoa jurídica também pode ser consumidora."
        },
        {
          "pergunta": "Quem usa sem ter comprado é consumidor?",
          "resposta": "Sim, a lei fala em adquire ou utiliza."
        },
        {
          "pergunta": "A coletividade é protegida?",
          "resposta": "Sim, o parágrafo único equipara a coletividade a consumidor."
        }
      ],
      "resumo": "Consumidor é pessoa física, jurídica ou coletividade que adquire ou utiliza produto ou serviço como destinatário final."
    },
    {
      "id": "consumidor-3",
      "artigo": "Art. 3º",
      "titulo": "Quem é fornecedor, produto e serviço",
      "disponivel": true,
      "duracao": "2 min 28 s",
      "audioUrl": "https://pub-0c1a0e4ebbdd44dfa883dd36c269f19f.r2.dev/pilulas/codigo-defesa-consumidor/artigo-3.mp3",
      "cornell": [
        {
          "pergunta": "Quem é fornecedor?",
          "resposta": "Quem produz, distribui, comercializa produto ou presta serviço."
        },
        {
          "pergunta": "Órgão público pode ser fornecedor?",
          "resposta": "Sim, pessoa jurídica pública também entra na definição."
        },
        {
          "pergunta": "O que é produto?",
          "resposta": "Qualquer bem móvel ou imóvel, material ou imaterial."
        },
        {
          "pergunta": "Banco e seguro são serviço?",
          "resposta": "Sim, inclusive atividades bancárias, financeiras, de crédito e securitárias."
        }
      ],
      "resumo": "Fornecedor é toda a cadeia que produz, importa, distribui, vende ou presta serviço, e produto e serviço têm definição ampla."
    },
    {
      "id": "consumidor-4",
      "artigo": "Art. 4º",
      "titulo": "A política nacional das relações de consumo",
      "disponivel": true,
      "duracao": "2 min 28 s",
      "audioUrl": "https://pub-0c1a0e4ebbdd44dfa883dd36c269f19f.r2.dev/pilulas/codigo-defesa-consumidor/artigo-4.mp3",
      "cornell": [
        {
          "pergunta": "Qual é o objetivo da política nacional?",
          "resposta": "Atender necessidades do consumidor com dignidade, saúde, segurança e harmonia."
        },
        {
          "pergunta": "Qual é o primeiro princípio?",
          "resposta": "Reconhecer a vulnerabilidade do consumidor no mercado."
        },
        {
          "pergunta": "A lei quer guerra com as empresas?",
          "resposta": "Não, quer harmonização de interesses com proteção do lado mais fraco."
        },
        {
          "pergunta": "Educação do consumidor entra onde?",
          "resposta": "É princípio expresso, junto com informação sobre direitos e deveres."
        }
      ],
      "resumo": "A política nacional protege o consumidor vulnerável com educação, fiscalização e harmonia entre quem compra e quem vende."
    },
    {
      "id": "consumidor-5",
      "artigo": "Art. 5º",
      "titulo": "Os instrumentos de defesa do consumidor",
      "disponivel": true,
      "duracao": "2 min 28 s",
      "audioUrl": "https://pub-0c1a0e4ebbdd44dfa883dd36c269f19f.r2.dev/pilulas/codigo-defesa-consumidor/artigo-5.mp3",
      "cornell": [
        {
          "pergunta": "Quem ajuda o consumidor carente?",
          "resposta": "A assistência jurídica integral e gratuita."
        },
        {
          "pergunta": "Quem cuida dos casos coletivos?",
          "resposta": "As promotorias de justiça de defesa do consumidor."
        },
        {
          "pergunta": "Onde resolver conflito de menor valor?",
          "resposta": "Nos juizados especiais de pequenas causas."
        },
        {
          "pergunta": "Associações têm papel na lei?",
          "resposta": "Sim, o poder público deve estimular sua criação e desenvolvimento."
        }
      ],
      "resumo": "Assistência gratuita, promotorias, delegacias especializadas, juizados e associações executam a defesa do consumidor."
    },
    {
      "id": "consumidor-6",
      "artigo": "Art. 6º",
      "titulo": "Os direitos básicos do consumidor",
      "disponivel": true,
      "duracao": "2 min 28 s",
      "audioUrl": "https://pub-0c1a0e4ebbdd44dfa883dd36c269f19f.r2.dev/pilulas/codigo-defesa-consumidor/artigo-6.mp3",
      "cornell": [
        {
          "pergunta": "Qual é o primeiro direito básico?",
          "resposta": "Proteção da vida, da saúde e da segurança."
        },
        {
          "pergunta": "Informação clara é direito básico?",
          "resposta": "Sim, com quantidade, características, qualidade, preço e riscos."
        },
        {
          "pergunta": "Quando inverte o ônus da prova?",
          "resposta": "Quando a alegação é verossímil ou o consumidor é hipossuficiente."
        },
        {
          "pergunta": "Dano moral entra na lista?",
          "resposta": "Sim, prevenção e reparação de danos patrimoniais e morais."
        }
      ],
      "resumo": "O artigo sexto lista direitos básicos como segurança, informação clara, proteção contra abusos e reparação de danos."
    },
    {
      "id": "consumidor-7",
      "artigo": "Art. 7º",
      "titulo": "Outros direitos além do código",
      "disponivel": true,
      "duracao": "2 min 28 s",
      "audioUrl": "https://pub-0c1a0e4ebbdd44dfa883dd36c269f19f.r2.dev/pilulas/codigo-defesa-consumidor/artigo-7.mp3",
      "cornell": [
        {
          "pergunta": "O código exclui outros direitos?",
          "resposta": "Não, ele é piso de proteção, não teto."
        },
        {
          "pergunta": "Que outras fontes valem?",
          "resposta": "Tratados, outras leis, regulamentos, princípios, analogia, costumes e equidade."
        },
        {
          "pergunta": "O que é responder solidariamente?",
          "resposta": "Cada responsável pode ser cobrado pela reparação inteira."
        },
        {
          "pergunta": "Quem se acerta depois?",
          "resposta": "As empresas responsáveis se acertam entre si."
        }
      ],
      "resumo": "Direitos de outras leis, tratados e princípios somam ao código, e vários autores da ofensa respondem solidariamente."
    },
    {
      "id": "consumidor-8",
      "artigo": "Art. 8º",
      "titulo": "Produtos e serviços não podem oferecer risco escondido",
      "disponivel": true,
      "duracao": "2 min 25 s",
      "audioUrl": "https://pub-0c1a0e4ebbdd44dfa883dd36c269f19f.r2.dev/pilulas/codigo-defesa-consumidor/artigo-8.mp3",
      "cornell": [
        {
          "pergunta": "Produto pode oferecer risco?",
          "resposta": "Só o risco normal e previsível pela natureza e fruição."
        },
        {
          "pergunta": "Mesmo com risco normal, o que é obrigatório?",
          "resposta": "Dar informações necessárias e adequadas ao consumidor."
        },
        {
          "pergunta": "Produto industrial informa como?",
          "resposta": "Por impressos apropriados que acompanham o produto."
        },
        {
          "pergunta": "O que a lei proíbe de verdade?",
          "resposta": "O risco escondido, sem aviso ao consumidor."
        }
      ],
      "resumo": "Produtos e serviços não podem trazer risco escondido, e risco normal exige informação clara que acompanha o produto."
    },
    {
      "id": "consumidor-9",
      "artigo": "Art. 9º",
      "titulo": "Aviso ostensivo para produto perigoso",
      "disponivel": true,
      "duracao": "2 min 24 s",
      "audioUrl": "https://pub-0c1a0e4ebbdd44dfa883dd36c269f19f.r2.dev/pilulas/codigo-defesa-consumidor/artigo-9.mp3",
      "cornell": [
        {
          "pergunta": "Produto perigoso pode ser vendido?",
          "resposta": "Pode, mas com informação ostensiva e adequada sobre o perigo."
        },
        {
          "pergunta": "O que é informação ostensiva?",
          "resposta": "Aviso bem visível, que chama atenção de quem pega o produto."
        },
        {
          "pergunta": "Avisar é a única obrigação?",
          "resposta": "Não, outras medidas cabíveis podem ser exigidas em cada caso."
        },
        {
          "pergunta": "Letra miúda no verso basta?",
          "resposta": "Não, o aviso precisa ser ostensivo e compreensível."
        }
      ],
      "resumo": "Produto potencialmente nocivo ou perigoso exige aviso ostensivo e adequado, sem prejuízo de outras medidas de proteção."
    },
    {
      "id": "consumidor-10",
      "artigo": "Art. 10º",
      "titulo": "Produto de alto risco não pode ir ao mercado",
      "disponivel": true,
      "duracao": "2 min 27 s",
      "audioUrl": "https://pub-0c1a0e4ebbdd44dfa883dd36c269f19f.r2.dev/pilulas/codigo-defesa-consumidor/artigo-10.mp3",
      "cornell": [
        {
          "pergunta": "Produto de alto risco pode ser vendido?",
          "resposta": "Não, se o fornecedor sabe ou deveria saber do alto grau de perigo."
        },
        {
          "pergunta": "E se o perigo aparece depois da venda?",
          "resposta": "Comunicar imediatamente autoridades e consumidores por anúncios."
        },
        {
          "pergunta": "Quem paga os anúncios do chamamento?",
          "resposta": "O próprio fornecedor, às suas expensas."
        },
        {
          "pergunta": "O governo também alerta?",
          "resposta": "Sim, União, estados, Distrito Federal e municípios devem informar."
        }
      ],
      "resumo": "Produto de alto grau de perigo não vai ao mercado, e perigo descoberto depois exige aviso imediato e chamamento."
    }
  ],
  "crianca-adolescente": [
    {
      "id": "crianca-adolescente-1",
      "artigo": "Art. 1º",
      "titulo": "Proteção integral da criança e do adolescente",
      "disponivel": true,
      "duracao": "2 min 22 s",
      "audioUrl": "https://pub-0c1a0e4ebbdd44dfa883dd36c269f19f.r2.dev/pilulas/eca/artigo-1.mp3",
      "cornell": [
        {
          "pergunta": "Sobre o que dispõe o estatuto?",
          "resposta": "Sobre a proteção integral à criança e ao adolescente."
        },
        {
          "pergunta": "O que é proteção integral?",
          "resposta": "Garantir direitos em todas as áreas da vida, sem pedaços."
        },
        {
          "pergunta": "Criança é sujeito de direitos?",
          "resposta": "Sim, é pessoa completa, não apenas alguém sob ordens dos adultos."
        },
        {
          "pergunta": "Quem divide a responsabilidade?",
          "resposta": "Família, comunidade, sociedade e poder público."
        }
      ],
      "resumo": "O estatuto garante proteção integral à criança e ao adolescente, sujeitos de direitos em todas as áreas da vida."
    },
    {
      "id": "crianca-adolescente-2",
      "artigo": "Art. 2º",
      "titulo": "Quem é criança e quem é adolescente",
      "disponivel": true,
      "duracao": "2 min 22 s",
      "audioUrl": "https://pub-0c1a0e4ebbdd44dfa883dd36c269f19f.r2.dev/pilulas/eca/artigo-2.mp3",
      "cornell": [
        {
          "pergunta": "Quem é criança para o estatuto?",
          "resposta": "A pessoa até doze anos de idade incompletos."
        },
        {
          "pergunta": "Quem é adolescente?",
          "resposta": "A pessoa entre doze e dezoito anos de idade."
        },
        {
          "pergunta": "Criança responde como adolescente?",
          "resposta": "Não, para a criança aplicam se medidas de proteção."
        },
        {
          "pergunta": "O estatuto alcança maiores de dezoito?",
          "resposta": "Excepcionalmente, nos casos expressos, até vinte e um anos."
        }
      ],
      "resumo": "Criança tem até doze anos incompletos, adolescente vai dos doze aos dezoito, com exceção expressa até vinte e um."
    },
    {
      "id": "crianca-adolescente-3",
      "artigo": "Art. 3º",
      "titulo": "Todos os direitos fundamentais, sem prejuízo da proteção integral",
      "disponivel": true,
      "duracao": "2 min 27 s",
      "audioUrl": "https://pub-0c1a0e4ebbdd44dfa883dd36c269f19f.r2.dev/pilulas/eca/artigo-3.mp3",
      "cornell": [
        {
          "pergunta": "Criança tem direitos fundamentais?",
          "resposta": "Sim, todos os inerentes à pessoa humana."
        },
        {
          "pergunta": "A proteção integral substitui esses direitos?",
          "resposta": "Não, ela se soma, sem prejuízo dos direitos fundamentais."
        },
        {
          "pergunta": "Que desenvolvimento a lei garante?",
          "resposta": "Físico, mental, moral, espiritual e social."
        },
        {
          "pergunta": "Em que condições?",
          "resposta": "Em condições de liberdade e de dignidade."
        }
      ],
      "resumo": "Criança e adolescente têm todos os direitos fundamentais, somados à proteção integral para se desenvolver com liberdade e dignidade."
    },
    {
      "id": "crianca-adolescente-4",
      "artigo": "Art. 4º",
      "titulo": "Prioridade absoluta é dever de todos",
      "disponivel": true,
      "duracao": "2 min 28 s",
      "audioUrl": "https://pub-0c1a0e4ebbdd44dfa883dd36c269f19f.r2.dev/pilulas/eca/artigo-4.mp3",
      "cornell": [
        {
          "pergunta": "Quem tem o dever de assegurar os direitos?",
          "resposta": "Família, comunidade, sociedade em geral e poder público."
        },
        {
          "pergunta": "O que é prioridade absoluta?",
          "resposta": "Criança e adolescente vêm primeiro, com primazia e precedência."
        },
        {
          "pergunta": "A prioridade vale no orçamento?",
          "resposta": "Sim, destinação privilegiada de recursos públicos para infância e juventude."
        },
        {
          "pergunta": "Quais direitos entram na lista?",
          "resposta": "Vida, saúde, alimentação, educação, esporte, lazer, cultura, dignidade e convivência."
        }
      ],
      "resumo": "É dever de família, comunidade, sociedade e poder público assegurar direitos da criança e do adolescente com prioridade absoluta."
    },
    {
      "id": "crianca-adolescente-5",
      "artigo": "Art. 5º",
      "titulo": "Nenhuma criança pode ser vítima de violência ou negligência",
      "disponivel": true,
      "duracao": "2 min 28 s",
      "audioUrl": "https://pub-0c1a0e4ebbdd44dfa883dd36c269f19f.r2.dev/pilulas/eca/artigo-5.mp3",
      "cornell": [
        {
          "pergunta": "O que o artigo quinto proíbe?",
          "resposta": "Negligência, discriminação, exploração, violência, crueldade e opressão."
        },
        {
          "pergunta": "Omissão também é punida?",
          "resposta": "Sim, atentado por ação ou omissão aos direitos fundamentais."
        },
        {
          "pergunta": "O que é negligência?",
          "resposta": "Descuido, deixar de cuidar, alimentar, tratar e proteger."
        },
        {
          "pergunta": "Quem percebe sinais deve fazer o quê?",
          "resposta": "Comunicar ao conselho tutelar ou às autoridades."
        }
      ],
      "resumo": "Nenhuma criança ou adolescente pode sofrer negligência, discriminação, exploração ou violência, e a omissão também é punida."
    },
    {
      "id": "crianca-adolescente-6",
      "artigo": "Art. 6º",
      "titulo": "Como interpretar o estatuto",
      "disponivel": true,
      "duracao": "2 min 28 s",
      "audioUrl": "https://pub-0c1a0e4ebbdd44dfa883dd36c269f19f.r2.dev/pilulas/eca/artigo-6.mp3",
      "cornell": [
        {
          "pergunta": "O que considerar ao interpretar o estatuto?",
          "resposta": "Fins sociais, bem comum, direitos e deveres e a condição de pessoa em desenvolvimento."
        },
        {
          "pergunta": "Criança é adulto em miniatura?",
          "resposta": "Não, está em desenvolvimento e precisa de proteção por fase."
        },
        {
          "pergunta": "A voz do adolescente conta?",
          "resposta": "Sim, com autonomia crescente, sem decidir sozinha."
        },
        {
          "pergunta": "Qual é o coração do artigo sexto?",
          "resposta": "A condição peculiar de pessoa em desenvolvimento."
        }
      ],
      "resumo": "Interpretar o estatuto exige olhar fins sociais, bem comum e a condição peculiar de pessoa em desenvolvimento."
    },
    {
      "id": "crianca-adolescente-7",
      "artigo": "Art. 7º",
      "titulo": "Direito à vida e à saúde desde o nascimento",
      "disponivel": true,
      "duracao": "2 min 28 s",
      "audioUrl": "https://pub-0c1a0e4ebbdd44dfa883dd36c269f19f.r2.dev/pilulas/eca/artigo-7.mp3",
      "cornell": [
        {
          "pergunta": "Qual direito o artigo sétimo garante?",
          "resposta": "Proteção à vida e à saúde da criança e do adolescente."
        },
        {
          "pergunta": "Por qual meio?",
          "resposta": "Mediante políticas sociais públicas efetivas."
        },
        {
          "pergunta": "Saúde é só tratar doença?",
          "resposta": "Não, é nascimento e desenvolvimento sadio e harmonioso."
        },
        {
          "pergunta": "Depende só da família?",
          "resposta": "Não, o poder público deve organizar serviços para todos."
        }
      ],
      "resumo": "Vida e saúde são protegidas por políticas públicas que permitem nascer e crescer de forma sadia, harmoniosa e digna."
    },
    {
      "id": "crianca-adolescente-8",
      "artigo": "Art. 8º",
      "titulo": "Atendimento humanizado à gestante",
      "disponivel": true,
      "duracao": "2 min 27 s",
      "audioUrl": "https://pub-0c1a0e4ebbdd44dfa883dd36c269f19f.r2.dev/pilulas/eca/artigo-8.mp3",
      "cornell": [
        {
          "pergunta": "O que é assegurado à gestante?",
          "resposta": "Atendimento humanizado na gravidez, no parto e no pós parto pelo Sistema Único de Saúde."
        },
        {
          "pergunta": "Ela pode ter acompanhante?",
          "resposta": "Sim, acompanhante de sua preferência no acompanhamento, no parto e no pós parto imediato."
        },
        {
          "pergunta": "Existe apoio psicológico?",
          "resposta": "Sim, na gravidez e depois do parto, inclusive no estado emocional do pós parto."
        },
        {
          "pergunta": "E apoio alimentar?",
          "resposta": "Sim, à gestante e à mãe que amamenta, quando necessitarem."
        }
      ],
      "resumo": "A gestante tem atendimento humanizado no Sistema Único de Saúde, com acompanhante, vínculo ao local do parto e apoio psicológico."
    },
    {
      "id": "crianca-adolescente-9",
      "artigo": "Art. 9º",
      "titulo": "Condições para amamentar",
      "disponivel": true,
      "duracao": "2 min 28 s",
      "audioUrl": "https://pub-0c1a0e4ebbdd44dfa883dd36c269f19f.r2.dev/pilulas/eca/artigo-9.mp3",
      "cornell": [
        {
          "pergunta": "Quem deve propiciar condições ao aleitamento?",
          "resposta": "Poder público, instituições e empregadores."
        },
        {
          "pergunta": "Por que condições adequadas importam?",
          "resposta": "Sem tempo e lugar apropriados, a amamentação é interrompida cedo."
        },
        {
          "pergunta": "Filhos de mães presas estão incluídos?",
          "resposta": "Sim, inclusive aos filhos de mães em medida privativa de liberdade."
        },
        {
          "pergunta": "Aleitamento é o quê?",
          "resposta": "É a amamentação, que protege o bebê e fortalece o vínculo."
        }
      ],
      "resumo": "Poder público, instituições e empregadores devem garantir condições adequadas ao aleitamento materno, inclusive para mães presas."
    },
    {
      "id": "crianca-adolescente-10",
      "artigo": "Art. 10º",
      "titulo": "Obrigações dos hospitais com o recém nascido",
      "disponivel": true,
      "duracao": "2 min 25 s",
      "audioUrl": "https://pub-0c1a0e4ebbdd44dfa883dd36c269f19f.r2.dev/pilulas/eca/artigo-10.mp3",
      "cornell": [
        {
          "pergunta": "Como o recém nascido é identificado?",
          "resposta": "Pelo registro da impressão plantar e digital e da digital da mãe."
        },
        {
          "pergunta": "Por quanto tempo guardar o prontuário?",
          "resposta": "Pelo prazo de dezoito anos, em prontuários individuais."
        },
        {
          "pergunta": "Que documento o hospital fornece?",
          "resposta": "Declaração de nascimento com as intercorrências do parto e do desenvolvimento do bebê."
        },
        {
          "pergunta": "O hospital apoia a amamentação?",
          "resposta": "Sim, orientando sobre aleitamento, alojamento conjunto e bancos de leite."
        }
      ],
      "resumo": "Hospitais identificam o recém nascido, guardam prontuário por dezoito anos, dão declaração de nascimento e apoiam a amamentação."
    }
  ]
};
