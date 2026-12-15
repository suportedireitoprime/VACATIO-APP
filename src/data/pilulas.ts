export interface PilulaArtigo {
  id: string;
  artigo: string;
  titulo: string;
  disponivel: boolean;
  duracao?: string;
  audioUrl?: string;
}

export interface PilulaArea {
  id: string;
  nome: string;
  lei: string;
  cor: string;
  artigos: PilulaArtigo[];
}

const emBreve = (lei: string, numeros: string[]): PilulaArtigo[] =>
  numeros.map((n) => ({
    id: `${lei}-${n}`,
    artigo: `Art. ${n}º`,
    titulo: 'Pílula em produção',
    disponivel: false,
  }));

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
      },
      ...emBreve('cp', ['1', '14', '23', '121', '155']),
    ],
  },
  { id: 'civil', nome: 'Direito Civil', lei: 'Código Civil', cor: '#3B82F6', artigos: emBreve('cc', ['186', '421', '927', '1.829']) },
  { id: 'constitucional', nome: 'Direito Constitucional', lei: 'Constituição Federal', cor: '#22C55E', artigos: emBreve('cf', ['5', '37', '60', '102']) },
  { id: 'administrativo', nome: 'Direito Administrativo', lei: 'Lei 8.112 e licitações', cor: '#F59E0B', artigos: emBreve('adm', ['37', '41', '75', '117']) },
  { id: 'processo-civil', nome: 'Processo Civil', lei: 'Código de Processo Civil', cor: '#38BDF8', artigos: emBreve('cpc', ['1', '300', '485', '1.015']) },
  { id: 'processo-penal', nome: 'Processo Penal', lei: 'Código de Processo Penal', cor: '#F472B6', artigos: emBreve('cpp', ['157', '282', '312', '386']) },
  { id: 'trabalho', nome: 'Direito do Trabalho', lei: 'CLT', cor: '#2DD4BF', artigos: emBreve('clt', ['3', '59', '482', '487']) },
  { id: 'tributario', nome: 'Direito Tributário', lei: 'Código Tributário Nacional', cor: '#FBBF24', artigos: emBreve('ctn', ['3', '113', '142', '150']) },
  { id: 'consumidor', nome: 'Direito do Consumidor', lei: 'Código de Defesa do Consumidor', cor: '#60A5FA', artigos: emBreve('cdc', ['6', '12', '14', '39']) },
  { id: 'empresarial', nome: 'Direito Empresarial', lei: 'Código Civil e Lei das S.A.', cor: '#A78BFA', artigos: emBreve('emp', ['966', '981', '1.052', '1.101']) },
  { id: 'previdenciario', nome: 'Direito Previdenciário', lei: 'Lei 8.213', cor: '#34D399', artigos: emBreve('prev', ['18', '42', '57', '74']) },
  { id: 'ambiental', nome: 'Direito Ambiental', lei: 'Lei 6.938 e Lei 9.605', cor: '#4ADE80', artigos: emBreve('amb', ['3', '14', '29', '54']) },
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
