import { PILULAS_100 } from './pilulas100';

export interface PilulaArtigo {
  id: string;
  artigo: string;
  titulo: string;
  disponivel: boolean;
  duracao?: string;
  audioUrl?: string;
  tituloId?: string;
  cornell?: { pergunta: string; resposta: string }[];
  resumo?: string;
}

export interface PilulaTitulo {
  id: string;
  rotulo: string;
  nome: string;
  faixa: string;
  inicio: number;
  fim: number;
}

export interface PilulaArea {
  id: string;
  nome: string;
  lei: string;
  cor: string;
  artigos: PilulaArtigo[];
  titulos: PilulaTitulo[];
}

const emBreve = (lei: string, numeros: string[]): PilulaArtigo[] =>
  numeros.map((n) => ({
    id: `${lei}-${n}`,
    artigo: `Art. ${n}º`,
    titulo: 'Pílula em produção',
    disponivel: false,
    tituloId: 'em-breve',
  }));

const titulosEmBreve: PilulaTitulo[] = [
  { id: 'em-breve', rotulo: 'Títulos', nome: 'Estrutura em breve', faixa: 'Artigos em produção', inicio: 1, fim: 1 },
];

const comPilulas100 = (area: string, atuais: PilulaArtigo[], titulos: PilulaTitulo[]): PilulaArtigo[] => {
  const mapa = new Map(atuais.map((a) => [a.artigo, a]));
  for (const nova of PILULAS_100[area] ?? []) {
    const numero = Number(nova.artigo.replace(/\D/g, ''));
    const titulo = titulos.find((t) => numero >= t.inicio && numero <= t.fim);
    mapa.set(nova.artigo, { ...nova, tituloId: titulo?.id ?? titulos[0]?.id });
  }
  return [...mapa.values()].sort((a,b)=>Number(a.artigo.replace(/\D/g,''))-Number(b.artigo.replace(/\D/g,'')));
};

const TITULOS_CODIGO_PENAL: PilulaTitulo[] = [
  { id: 'pg-i', rotulo: 'Título I', nome: 'Da aplicação da lei penal', faixa: 'Arts. 1º a 12' , inicio: 1, fim: 12 },
  { id: 'pg-ii', rotulo: 'Título II', nome: 'Do crime', faixa: 'Arts. 13 a 25' , inicio: 13, fim: 25 },
  { id: 'pg-iii', rotulo: 'Título III', nome: 'Da imputabilidade penal', faixa: 'Arts. 26 a 28' , inicio: 26, fim: 28 },
  { id: 'pg-iv', rotulo: 'Título IV', nome: 'Do concurso de pessoas', faixa: 'Arts. 29 a 31' , inicio: 29, fim: 31 },
  { id: 'pg-v', rotulo: 'Título V', nome: 'Das penas', faixa: 'Arts. 32 a 95' , inicio: 32, fim: 95 },
  { id: 'pg-vi', rotulo: 'Título VI', nome: 'Das medidas de segurança', faixa: 'Arts. 96 a 99' , inicio: 96, fim: 99 },
  { id: 'pg-vii', rotulo: 'Título VII', nome: 'Da ação penal', faixa: 'Arts. 100 a 106' , inicio: 100, fim: 106 },
  { id: 'pg-viii', rotulo: 'Título VIII', nome: 'Da extinção da punibilidade', faixa: 'Arts. 107 a 120' , inicio: 107, fim: 120 },
  { id: 'pe-i', rotulo: 'Título I', nome: 'Dos crimes contra a pessoa', faixa: 'Arts. 121 a 154-B' , inicio: 121, fim: 154 },
  { id: 'pe-ii', rotulo: 'Título II', nome: 'Dos crimes contra o patrimônio', faixa: 'Arts. 155 a 183-A' , inicio: 155, fim: 183 },
  { id: 'pe-iii', rotulo: 'Título III', nome: 'Dos crimes contra a propriedade imaterial', faixa: 'Arts. 184 a 196' , inicio: 184, fim: 196 },
  { id: 'pe-iv', rotulo: 'Título IV', nome: 'Dos crimes contra a organização do trabalho', faixa: 'Arts. 197 a 207' , inicio: 197, fim: 207 },
  { id: 'pe-v', rotulo: 'Título V', nome: 'Dos crimes contra o sentimento religioso e contra o respeito aos mortos', faixa: 'Arts. 208 a 212' , inicio: 208, fim: 212 },
  { id: 'pe-vi', rotulo: 'Título VI', nome: 'Dos crimes contra a dignidade sexual', faixa: 'Arts. 213 a 234-C' , inicio: 213, fim: 234 },
  { id: 'pe-vii', rotulo: 'Título VII', nome: 'Dos crimes contra a família', faixa: 'Arts. 235 a 249' , inicio: 235, fim: 249 },
  { id: 'pe-viii', rotulo: 'Título VIII', nome: 'Dos crimes contra a incolumidade pública', faixa: 'Arts. 250 a 285' , inicio: 250, fim: 285 },
  { id: 'pe-ix', rotulo: 'Título IX', nome: 'Dos crimes contra a paz pública', faixa: 'Arts. 286 a 288-A' , inicio: 286, fim: 288 },
  { id: 'pe-x', rotulo: 'Título X', nome: 'Dos crimes contra a fé pública', faixa: 'Arts. 289 a 311-A' , inicio: 289, fim: 311 },
  { id: 'pe-xi', rotulo: 'Título XI', nome: 'Dos crimes contra a administração pública', faixa: 'Arts. 312 a 359-H' , inicio: 312, fim: 359 },
  { id: 'pe-xii', rotulo: 'Título XII', nome: 'Dos crimes contra o Estado Democrático de Direito', faixa: 'Arts. 359-I a 359-U' , inicio: 359, fim: 359 },
];

const tituloFaixa = (id: string, rotulo: string, nome: string, inicio: number, fim: number): PilulaTitulo => ({
  id, rotulo, nome, inicio, fim, faixa: inicio === fim ? `Art. ${inicio}º` : `Arts. ${inicio}º a ${fim}`,
});

const TITULOS_CODIGO_CIVIL: PilulaTitulo[] = [
  tituloFaixa('cc-i','Título I','Das pessoas naturais',1,39), tituloFaixa('cc-ii','Título II','Das pessoas jurídicas',40,69),
  tituloFaixa('cc-iii','Título III','Do domicílio',70,78), tituloFaixa('cc-bens','Título único','Das diferentes classes de bens',79,103),
  tituloFaixa('cc-negocio','Título I','Do negócio jurídico',104,184), tituloFaixa('cc-licitos','Título II','Dos atos jurídicos lícitos',185,185),
  tituloFaixa('cc-ilicitos','Título III','Dos atos ilícitos',186,188), tituloFaixa('cc-prescricao','Título IV','Da prescrição e da decadência',189,211),
  tituloFaixa('cc-prova','Título V','Da prova',212,232), tituloFaixa('cc-obrigacoes','Título I','Das modalidades das obrigações',233,285),
  tituloFaixa('cc-transmissao','Título II','Da transmissão das obrigações',286,303), tituloFaixa('cc-adimplemento','Título III','Do adimplemento e extinção das obrigações',304,388),
  tituloFaixa('cc-inadimplemento','Título IV','Do inadimplemento das obrigações',389,420), tituloFaixa('cc-contratos-geral','Título V','Dos contratos em geral',421,480),
  tituloFaixa('cc-contratos','Título VI','Das várias espécies de contratos',481,853), tituloFaixa('cc-unilaterais','Título VII','Dos atos unilaterais',854,886),
  tituloFaixa('cc-credito','Título VIII','Dos títulos de crédito',887,926), tituloFaixa('cc-responsabilidade','Título IX','Da responsabilidade civil',927,954),
  tituloFaixa('cc-privilegios','Título X','Das preferências e privilégios creditórios',955,965), tituloFaixa('cc-empresario','Título I','Do empresário',966,980),
  tituloFaixa('cc-sociedade','Título II','Da sociedade',981,1141), tituloFaixa('cc-estabelecimento','Título III','Do estabelecimento',1142,1149),
  tituloFaixa('cc-complementares','Título IV','Dos institutos complementares',1150,1195), tituloFaixa('cc-posse','Título I','Da posse',1196,1224),
  tituloFaixa('cc-direitos-reais','Título II','Dos direitos reais',1225,1227), tituloFaixa('cc-propriedade','Título III','Da propriedade',1228,1360),
  tituloFaixa('cc-superficie','Título IV','Da superfície',1361,1377), tituloFaixa('cc-servidoes','Título V','Das servidões',1378,1389),
  tituloFaixa('cc-usufruto','Título VI','Do usufruto',1390,1411), tituloFaixa('cc-uso','Título VII','Do uso',1412,1416),
  tituloFaixa('cc-habitacao','Título VIII','Da habitação',1417,1418), tituloFaixa('cc-promitente','Título IX','Do direito do promitente comprador',1419,1422),
  tituloFaixa('cc-garantias','Título X','Do penhor, da hipoteca e da anticrese',1423,1510), tituloFaixa('cc-familia-pessoal','Título I','Do direito pessoal',1511,1638),
  tituloFaixa('cc-familia-patrimonial','Título II','Do direito patrimonial',1639,1722), tituloFaixa('cc-uniao','Título III','Da união estável',1723,1727),
  tituloFaixa('cc-tutela','Título IV','Da tutela',1728,1763), tituloFaixa('cc-curatela','Título V','Da curatela',1764,1783),
  tituloFaixa('cc-sucessao-geral','Título I','Da sucessão em geral',1784,1856), tituloFaixa('cc-sucessao-legitima','Título II','Da sucessão legítima',1857,1935),
  tituloFaixa('cc-sucessao-testamentaria','Título III','Da sucessão testamentária',1936,2027), tituloFaixa('cc-inventario','Título IV','Do inventário e da partilha',2028,2046),
];

const TITULOS_CONSTITUICAO: PilulaTitulo[] = [
  tituloFaixa('cf-i','Título I','Dos princípios fundamentais',1,4), tituloFaixa('cf-ii','Título II','Dos direitos e garantias fundamentais',5,17),
  tituloFaixa('cf-iii','Título III','Da organização do Estado',18,43), tituloFaixa('cf-iv','Título IV','Da organização dos Poderes',44,135),
  tituloFaixa('cf-v','Título V','Da defesa do Estado e das instituições democráticas',136,144), tituloFaixa('cf-vi','Título VI','Da tributação e do orçamento',145,169),
  tituloFaixa('cf-vii','Título VII','Da ordem econômica e financeira',170,192), tituloFaixa('cf-viii','Título VIII','Da ordem social',193,232),
  tituloFaixa('cf-ix','Título IX','Das disposições constitucionais gerais',233,250),
];

const TITULOS_LEI_8112: PilulaTitulo[] = [
  tituloFaixa('adm-i','Título I','Disposições preliminares',1,4), tituloFaixa('adm-ii','Título II','Do regime jurídico',5,142),
  tituloFaixa('adm-iii','Título III','Do processo administrativo disciplinar',143,182), tituloFaixa('adm-iv','Título IV','Da seguridade social do servidor',183,230),
  tituloFaixa('adm-v','Título V','Das disposições gerais e finais',231,253),
];

const TITULOS_CLT: PilulaTitulo[] = [
  tituloFaixa('clt-i','Título I','Introdução',1,12), tituloFaixa('clt-ii','Título II','Das normas gerais de tutela do trabalho',13,223),
  tituloFaixa('clt-iii','Título III','Das normas especiais de tutela do trabalho',224,441), tituloFaixa('clt-iv','Título IV','Do contrato individual do trabalho',442,510),
  tituloFaixa('clt-v','Título V','Da organização sindical',511,610), tituloFaixa('clt-vi','Título VI','Das convenções coletivas de trabalho',611,625),
  tituloFaixa('clt-vii','Título VII','Do processo de multas administrativas',626,642), tituloFaixa('clt-viii','Título VIII','Da Justiça do Trabalho',643,735),
  tituloFaixa('clt-ix','Título IX','Do Ministério Público do Trabalho',736,762), tituloFaixa('clt-x','Título X','Do processo judiciário do trabalho',763,910),
  tituloFaixa('clt-xi','Título XI','Disposições finais e transitórias',911,922),
];

const TITULOS_CTN: PilulaTitulo[] = [
  tituloFaixa('ctn-sistema','Título I','Do sistema tributário nacional',1,95), tituloFaixa('ctn-legislacao','Título I','Da legislação tributária',96,112),
  tituloFaixa('ctn-obrigacao','Título II','Da obrigação tributária',113,138), tituloFaixa('ctn-credito','Título III','Do crédito tributário',139,193),
  tituloFaixa('ctn-administracao','Título IV','Da administração tributária',194,208), tituloFaixa('ctn-finais','Disposições finais','Disposições finais e transitórias',209,218),
];

const TITULOS_CDC: PilulaTitulo[] = [
  tituloFaixa('cdc-i','Título I','Dos direitos do consumidor',1,60), tituloFaixa('cdc-ii','Título II','Das infrações penais',61,80),
  tituloFaixa('cdc-iii','Título III','Da defesa do consumidor em juízo',81,104), tituloFaixa('cdc-iv','Título IV','Do Sistema Nacional de Defesa do Consumidor',105,108),
  tituloFaixa('cdc-v','Título V','Da convenção coletiva de consumo',109,112), tituloFaixa('cdc-vi','Título VI','Disposições finais',113,119),
];

const TITULOS_EMPRESARIAL: PilulaTitulo[] = [
  tituloFaixa('emp-i','Título I','Do empresário',966,980), tituloFaixa('emp-ii','Título II','Da sociedade',981,1141),
  tituloFaixa('emp-iii','Título III','Do estabelecimento',1142,1149), tituloFaixa('emp-iv','Título IV','Dos institutos complementares',1150,1195),
];

const TITULOS_PREVIDENCIARIO: PilulaTitulo[] = [
  tituloFaixa('prev-i','Título I','Da finalidade e dos princípios básicos da previdência social',1,5),
  tituloFaixa('prev-ii','Título II','Do plano de benefícios da previdência social',6,103),
  tituloFaixa('prev-iii','Título III','Da organização da previdência social',104,124),
  tituloFaixa('prev-iv','Título IV','Das disposições gerais e transitórias',125,156),
];

const tituloUnico = (id: string, nome: string, inicio: number, fim: number): PilulaTitulo[] => [
  tituloFaixa(id, 'Título único', nome, inicio, fim),
];

const TITULOS_ECA: PilulaTitulo[] = [
  tituloFaixa('eca-i','Livro I, Título I','Disposições preliminares',1,6),
  tituloFaixa('eca-ii','Livro I, Título II','Dos direitos fundamentais',7,69),
  tituloFaixa('eca-iii','Livro I, Título III','Da prevenção',70,85),
  tituloFaixa('eca-iv','Livro II','Parte especial',86,267),
];

export const PILULAS_AREAS: PilulaArea[] = [
  {
    id: 'penal',
    nome: 'Direito Penal',
    lei: 'Código Penal',
    cor: '#FF2E55',
    artigos: [
      {
        id: 'cp-5',
        artigo: 'Art. 5º',
        titulo: 'Territorialidade',
        disponivel: true,
        duracao: '2 min 16 s',
        audioUrl:
          'https://pub-0c1a0e4ebbdd44dfa883dd36c269f19f.r2.dev/pilulas/codigo-penal/artigo-5.mp3',
        tituloId: 'pg-i',
        resumo: 'Resumo em uma frase: dentro da casa, regra da casa. Cômodo brasileiro passeando continua sendo casa. Visita estrangeira dentro da casa segue a regra da casa.',
      },
      {
        id: 'cp-1',
        artigo: 'Art. 1º',
        titulo: 'Legalidade',
        disponivel: true,
        duracao: '2 min 10 s',
        audioUrl: 'https://pub-0c1a0e4ebbdd44dfa883dd36c269f19f.r2.dev/pilulas/codigo-penal/artigo-1.mp3',
        tituloId: 'pg-i',
        cornell: [
          { pergunta: 'Quando uma conduta é crime?', resposta: 'Só quando lei anterior já definia aquela conduta como crime.' },
          { pergunta: 'E a pena, de onde vem?', resposta: 'Também precisa estar cominada em lei anterior ao fato.' },
          { pergunta: 'Lei nova pode punir fato antigo?', resposta: 'Não. Sem lei anterior, não há crime nem pena para aquele fato.' },
          { pergunta: 'Como eu lembro amanhã?', resposta: 'Primeiro a lei avisa, só depois o Estado pode punir.' },
        ],
        resumo: 'Resumo em uma frase: sem lei anterior definindo o crime e a pena, ninguém pode ser punido.',
      },
      {
        id: 'cp-2',
        artigo: 'Art. 2º',
        titulo: 'Lei penal no tempo',
        disponivel: true,
        duracao: '2 min 13 s',
        audioUrl: 'https://pub-0c1a0e4ebbdd44dfa883dd36c269f19f.r2.dev/pilulas/codigo-penal/artigo-2.mp3',
        tituloId: 'pg-i',
        cornell: [
          { pergunta: 'Lei nova deixou de ser crime, e agora?', resposta: 'Ninguém pode ser punido e apagam-se os efeitos penais da condenação.' },
          { pergunta: 'Lei nova diminuiu a pena?', resposta: 'Vale para fatos anteriores, mesmo com sentença transitada em julgado.' },
          { pergunta: 'Lei nova aumentou a pena?', resposta: 'Não volta para prejudicar. Só vale para fatos depois dela.' },
          { pergunta: 'Como eu lembro amanhã?', resposta: 'Lei que ajuda volta no tempo. Lei que prejudica, não.' },
        ],
        resumo: 'Resumo em uma frase: lei posterior mais leve beneficia a pessoa, lei mais grave não retroage.',
      },
      {
        id: 'cp-3',
        artigo: 'Art. 3º',
        titulo: 'Lei excepcional ou temporária',
        disponivel: true,
        duracao: '2 min 11 s',
        audioUrl: 'https://pub-0c1a0e4ebbdd44dfa883dd36c269f19f.r2.dev/pilulas/codigo-penal/artigo-3.mp3',
        tituloId: 'pg-i',
        cornell: [
          { pergunta: 'O que é lei temporária?', resposta: 'Lei com prazo certo para acabar, feita para um período determinado.' },
          { pergunta: 'E lei excepcional?', resposta: 'Lei para situação fora do normal, dura enquanto durar a emergência.' },
          { pergunta: 'Acabou a lei, escapa quem agiu nela?', resposta: 'Não. Aplica-se ao fato praticado durante a sua vigência.' },
          { pergunta: 'Como eu lembro amanhã?', resposta: 'Nasceu para acabar, mas quem agiu enquanto valia continua respondendo.' },
        ],
        resumo: 'Resumo em uma frase: o fim da lei temporária ou excepcional não apaga o fato cometido durante a vigência.',
      },
      { id: 'cp-14', artigo: 'Art. 14º', titulo: 'Pílula em produção', disponivel: false, tituloId: 'pg-ii' },
      { id: 'cp-23', artigo: 'Art. 23º', titulo: 'Pílula em produção', disponivel: false, tituloId: 'pg-ii' },
      { id: 'cp-121', artigo: 'Art. 121º', titulo: 'Pílula em produção', disponivel: false, tituloId: 'pe-i' },
      { id: 'cp-155', artigo: 'Art. 155º', titulo: 'Pílula em produção', disponivel: false, tituloId: 'pe-ii' },
    ],
    titulos: TITULOS_CODIGO_PENAL,
  },
  { id: 'civil', nome: 'Direito Civil', lei: 'Código Civil', cor: '#3B82F6', artigos: emBreve('cc', ['186', '421', '927', '1.829']), titulos: TITULOS_CODIGO_CIVIL },
  { id: 'constitucional', nome: 'Direito Constitucional', lei: 'Constituição Federal', cor: '#22C55E', artigos: emBreve('cf', ['5', '37', '60', '102']), titulos: TITULOS_CONSTITUICAO },
  { id: 'administrativo', nome: 'Direito Administrativo', lei: 'Lei 8.112 e licitações', cor: '#F59E0B', artigos: emBreve('adm', ['37', '41', '75', '117']), titulos: TITULOS_LEI_8112 },
  { id: 'processo-civil', nome: 'Processo Civil', lei: 'Código de Processo Civil', cor: '#38BDF8', artigos: emBreve('cpc', ['1', '300', '485', '1.015']), titulos: tituloUnico('cpc-todos','Código de Processo Civil',1,1095) },
  { id: 'processo-penal', nome: 'Processo Penal', lei: 'Código de Processo Penal', cor: '#F472B6', artigos: emBreve('cpp', ['157', '282', '312', '386']), titulos: tituloUnico('cpp-todos','Código de Processo Penal',1,811) },
  { id: 'trabalho', nome: 'Direito do Trabalho', lei: 'CLT', cor: '#2DD4BF', artigos: emBreve('clt', ['3', '59', '482', '487']), titulos: TITULOS_CLT },
  { id: 'tributario', nome: 'Direito Tributário', lei: 'Código Tributário Nacional', cor: '#FBBF24', artigos: emBreve('ctn', ['3', '113', '142', '150']), titulos: TITULOS_CTN },
  { id: 'consumidor', nome: 'Direito do Consumidor', lei: 'Código de Defesa do Consumidor', cor: '#60A5FA', artigos: emBreve('cdc', ['6', '12', '14', '39']), titulos: TITULOS_CDC },
  { id: 'empresarial', nome: 'Direito Empresarial', lei: 'Código Civil e Lei das S.A.', cor: '#A78BFA', artigos: emBreve('emp', ['966', '981', '1.052', '1.101']), titulos: TITULOS_EMPRESARIAL },
  { id: 'previdenciario', nome: 'Direito Previdenciário', lei: 'Lei 8.213', cor: '#34D399', artigos: emBreve('prev', ['18', '42', '57', '74']), titulos: TITULOS_PREVIDENCIARIO },
  { id: 'ambiental', nome: 'Direito Ambiental', lei: 'Lei 6.938 e Lei 9.605', cor: '#4ADE80', artigos: emBreve('amb', ['3', '14', '29', '54']), titulos: tituloUnico('amb-todos','Lei 6.938, Política Nacional do Meio Ambiente',1,21) },
];

for (const area of PILULAS_AREAS) {
  if (PILULAS_100[area.id]) area.artigos = comPilulas100(area.id, area.artigos, area.titulos);
}
PILULAS_AREAS.push({
  id: 'crianca-adolescente', nome: 'Criança e Adolescente', lei: 'Estatuto da Criança e do Adolescente', cor: '#F43F5E',
  artigos: comPilulas100('crianca-adolescente', [], TITULOS_ECA), titulos: TITULOS_ECA,
});

/**
 * Leis do catálogo que já têm área de pílulas com títulos próprios.
 * As demais abrem a área dedicada em breve.
 */
export const PILULAS_LEI_AREA: Record<string, string> = {
  cp: 'penal',
  cc: 'civil',
  cf88: 'constitucional',
  l8112: 'administrativo',
  cpc: 'processo-civil',
  cpp: 'processo-penal',
  clt: 'trabalho',
  ctn: 'tributario',
  cdc: 'consumidor',
  eca: 'crianca-adolescente',
  lbps: 'previdenciario',
  'lei-meio-ambiente': 'ambiental',
};

export const PILULA_CP5_CORNELL = [
  {
    pergunta: 'Qual é a regra principal do artigo 5º?',
    resposta: 'Crime cometido no território brasileiro segue a lei brasileira. Isso é a territorialidade.',
  },
  {
    pergunta: 'E navio ou avião brasileiro lá fora?',
    resposta: 'Continua sendo pedaço do Brasil. Se for do governo, sempre. Se for particular, só em alto-mar ou no espaço aéreo correspondente.',
  },
  {
    pergunta: 'E navio ou avião estrangeiro particular aqui dentro?',
    resposta: 'Responde pela lei brasileira quando está em pouso no Brasil, em porto brasileiro ou no mar territorial.',
  },
  {
    pergunta: 'Como eu lembro disso amanhã?',
    resposta: 'Brasileiro lá fora carrega um pedaço do Brasil. Estrangeiro aqui dentro responde pela lei daqui.',
  },
];

