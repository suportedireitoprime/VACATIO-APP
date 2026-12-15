export interface PilulaArtigo {
  id: string;
  artigo: string;
  titulo: string;
  disponivel: boolean;
  duracao?: string;
  audioUrl?: string;
  tituloId?: string;
}

export interface PilulaTitulo {
  id: string;
  rotulo: string;
  nome: string;
  faixa: string;
  parte?: string;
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
  { id: 'em-breve', rotulo: 'Títulos', nome: 'Estrutura em breve', faixa: 'Artigos em produção' },
];

const TITULOS_CODIGO_PENAL: PilulaTitulo[] = [
  { id: 'pg-i', parte: 'Parte Geral', rotulo: 'Título I', nome: 'Da aplicação da lei penal', faixa: 'Arts. 1º a 12' },
  { id: 'pg-ii', parte: 'Parte Geral', rotulo: 'Título II', nome: 'Do crime', faixa: 'Arts. 13 a 25' },
  { id: 'pg-iii', parte: 'Parte Geral', rotulo: 'Título III', nome: 'Da imputabilidade penal', faixa: 'Arts. 26 a 28' },
  { id: 'pg-iv', parte: 'Parte Geral', rotulo: 'Título IV', nome: 'Do concurso de pessoas', faixa: 'Arts. 29 a 31' },
  { id: 'pg-v', parte: 'Parte Geral', rotulo: 'Título V', nome: 'Das penas', faixa: 'Arts. 32 a 95' },
  { id: 'pg-vi', parte: 'Parte Geral', rotulo: 'Título VI', nome: 'Das medidas de segurança', faixa: 'Arts. 96 a 99' },
  { id: 'pg-vii', parte: 'Parte Geral', rotulo: 'Título VII', nome: 'Da ação penal', faixa: 'Arts. 100 a 106' },
  { id: 'pg-viii', parte: 'Parte Geral', rotulo: 'Título VIII', nome: 'Da extinção da punibilidade', faixa: 'Arts. 107 a 120' },
  { id: 'pe-i', parte: 'Parte Especial', rotulo: 'Título I', nome: 'Dos crimes contra a pessoa', faixa: 'Arts. 121 a 154-B' },
  { id: 'pe-ii', parte: 'Parte Especial', rotulo: 'Título II', nome: 'Dos crimes contra o patrimônio', faixa: 'Arts. 155 a 183-A' },
  { id: 'pe-iii', parte: 'Parte Especial', rotulo: 'Título III', nome: 'Dos crimes contra a propriedade imaterial', faixa: 'Arts. 184 a 196' },
  { id: 'pe-iv', parte: 'Parte Especial', rotulo: 'Título IV', nome: 'Dos crimes contra a organização do trabalho', faixa: 'Arts. 197 a 207' },
  { id: 'pe-v', parte: 'Parte Especial', rotulo: 'Título V', nome: 'Dos crimes contra o sentimento religioso e contra o respeito aos mortos', faixa: 'Arts. 208 a 212' },
  { id: 'pe-vi', parte: 'Parte Especial', rotulo: 'Título VI', nome: 'Dos crimes contra a dignidade sexual', faixa: 'Arts. 213 a 234-C' },
  { id: 'pe-vii', parte: 'Parte Especial', rotulo: 'Título VII', nome: 'Dos crimes contra a família', faixa: 'Arts. 235 a 249' },
  { id: 'pe-viii', parte: 'Parte Especial', rotulo: 'Título VIII', nome: 'Dos crimes contra a incolumidade pública', faixa: 'Arts. 250 a 285' },
  { id: 'pe-ix', parte: 'Parte Especial', rotulo: 'Título IX', nome: 'Dos crimes contra a paz pública', faixa: 'Arts. 286 a 288-A' },
  { id: 'pe-x', parte: 'Parte Especial', rotulo: 'Título X', nome: 'Dos crimes contra a fé pública', faixa: 'Arts. 289 a 311-A' },
  { id: 'pe-xi', parte: 'Parte Especial', rotulo: 'Título XI', nome: 'Dos crimes contra a administração pública', faixa: 'Arts. 312 a 359-H' },
  { id: 'pe-xii', parte: 'Parte Especial', rotulo: 'Título XII', nome: 'Dos crimes contra o Estado Democrático de Direito', faixa: 'Arts. 359-I a 359-U' },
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
      },
      { id: 'cp-1', artigo: 'Art. 1º', titulo: 'Pílula em produção', disponivel: false, tituloId: 'pg-i' },
      { id: 'cp-14', artigo: 'Art. 14º', titulo: 'Pílula em produção', disponivel: false, tituloId: 'pg-ii' },
      { id: 'cp-23', artigo: 'Art. 23º', titulo: 'Pílula em produção', disponivel: false, tituloId: 'pg-ii' },
      { id: 'cp-121', artigo: 'Art. 121º', titulo: 'Pílula em produção', disponivel: false, tituloId: 'pe-i' },
      { id: 'cp-155', artigo: 'Art. 155º', titulo: 'Pílula em produção', disponivel: false, tituloId: 'pe-ii' },
    ],
    titulos: TITULOS_CODIGO_PENAL,
  },
  { id: 'civil', nome: 'Direito Civil', lei: 'Código Civil', cor: '#3B82F6', artigos: emBreve('cc', ['186', '421', '927', '1.829']), titulos: titulosEmBreve },
  { id: 'constitucional', nome: 'Direito Constitucional', lei: 'Constituição Federal', cor: '#22C55E', artigos: emBreve('cf', ['5', '37', '60', '102']), titulos: titulosEmBreve },
  { id: 'administrativo', nome: 'Direito Administrativo', lei: 'Lei 8.112 e licitações', cor: '#F59E0B', artigos: emBreve('adm', ['37', '41', '75', '117']), titulos: titulosEmBreve },
  { id: 'processo-civil', nome: 'Processo Civil', lei: 'Código de Processo Civil', cor: '#38BDF8', artigos: emBreve('cpc', ['1', '300', '485', '1.015']), titulos: titulosEmBreve },
  { id: 'processo-penal', nome: 'Processo Penal', lei: 'Código de Processo Penal', cor: '#F472B6', artigos: emBreve('cpp', ['157', '282', '312', '386']), titulos: titulosEmBreve },
  { id: 'trabalho', nome: 'Direito do Trabalho', lei: 'CLT', cor: '#2DD4BF', artigos: emBreve('clt', ['3', '59', '482', '487']), titulos: titulosEmBreve },
  { id: 'tributario', nome: 'Direito Tributário', lei: 'Código Tributário Nacional', cor: '#FBBF24', artigos: emBreve('ctn', ['3', '113', '142', '150']), titulos: titulosEmBreve },
  { id: 'consumidor', nome: 'Direito do Consumidor', lei: 'Código de Defesa do Consumidor', cor: '#60A5FA', artigos: emBreve('cdc', ['6', '12', '14', '39']), titulos: titulosEmBreve },
  { id: 'empresarial', nome: 'Direito Empresarial', lei: 'Código Civil e Lei das S.A.', cor: '#A78BFA', artigos: emBreve('emp', ['966', '981', '1.052', '1.101']), titulos: titulosEmBreve },
  { id: 'previdenciario', nome: 'Direito Previdenciário', lei: 'Lei 8.213', cor: '#34D399', artigos: emBreve('prev', ['18', '42', '57', '74']), titulos: titulosEmBreve },
  { id: 'ambiental', nome: 'Direito Ambiental', lei: 'Lei 6.938 e Lei 9.605', cor: '#4ADE80', artigos: emBreve('amb', ['3', '14', '29', '54']), titulos: titulosEmBreve },
];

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

export const PILULA_CP5_CAPITULOS = [
  { titulo: 'A pergunta', tempo: 0 },
  { titulo: 'Exemplo do Lucas', tempo: 10.7 },
  { titulo: 'Regra principal', tempo: 25 },
  { titulo: 'Brasileiro lá fora', tempo: 40.5 },
  { titulo: 'Estrangeiro aqui', tempo: 66.7 },
  { titulo: 'Testa de cabeça', tempo: 102.6 },
];
