// Tutoriais das funções do Vacatio mobile, prévias só do admin.
// Orientado a dados: cada tutorial novo entra aqui com cenas, narração e
// legendas, e a tela /admin-tutorial monta a prévia em código, sem vídeo.
// Mídia em public/tutorial-admin/, pronta para migrar ao R2 trocando a base.
export const TUTORIAL_MEDIA_BASE = '/tutorial-admin/';

export type CenaTutorial = {
  inicio: number;
  fim: number;
  imagem: string;
  dedo?: { x: number; y: number; toqueEm?: number; apontar?: boolean };
  // Foco visual no elemento apontado: restante desfocado e escurecido,
  // círculo animado ao redor. x e y em fração da tela, raio em % da largura.
  foco?: { x: number; y: number; raio: number };
  // Rótulo curto do passo, junto do foco.
  rotulo?: string;
};

export type LegendaTutorial = { inicio: number; fim: number; texto: string };

export type TutorialAdmin = {
  numero: number;
  titulo: string;
  status: 'pronto' | 'fila' | 'neste-tutorial' | 'producao';
  duracao?: number;
  narracao?: string;
  musica?: string;
  cenas?: CenaTutorial[];
  legendas?: LegendaTutorial[];
  // Sons baixinhos abaixo da narração: clique em cada toque do dedo e
  // transição leve quando lei ou artigo abre. Tempos em segundos.
  sons?: { clique: string; transicao: string; toques: number[]; aberturas: number[] };
  // Camada profissional: capa com objetivo, resultado e nível, capítulos
  // clicáveis na barra de progresso, aviso de erro comum e fechamento
  // com checklist e desafio.
  objetivo?: string;
  resultado?: string;
  nivel?: string;
  capitulos?: { inicio: number; titulo: string }[];
  avisoErro?: { inicio: number; fim: number; texto: string };
  fechamento?: { inicio: number; checklist: string[]; desafio: string };
};

export type FaseTutoriais = { id: string; titulo: string; tutoriais: TutorialAdmin[] };

const fila = (numero: number, titulo: string): TutorialAdmin => ({ numero, titulo, status: 'fila' });

// Piloto número 3, versão refeita com a busca nova por termo.
// Capturas reais do Vacatio mobile em 390 por 693, dedo nas coordenadas
// reais dos elementos, narração em faixa única de 94,6 segundos.
// Pelo termo: furto traz os artigos ordenados por peso com o art. 155
// no topo e abre direto, briga traz lesão corporal e rixa.
const comoBuscarUmaLei: TutorialAdmin = {
  numero: 3,
  titulo: 'Como buscar uma lei',
  status: 'pronto',
  duracao: 94.6,
  narracao: 'como-buscar-uma-lei/narracao-v3.mp3',
  musica: 'fundo.mp3',
  objetivo: 'Achar qualquer lei ou artigo em segundos',
  resultado: 'Você sai sabendo os três jeitos de pesquisar',
  nivel: 'Iniciante',
  capitulos: [
    { inicio: 0, titulo: 'Começo' },
    { inicio: 17.1, titulo: 'Pela lei' },
    { inicio: 32.66, titulo: 'Pelo número' },
    { inicio: 56.6, titulo: 'Pelo termo' },
    { inicio: 88.2, titulo: 'Resumo' },
  ],
  avisoErro: {
    inicio: 63.7,
    fim: 71.4,
    texto: 'Erro comum: digitar o termo na aba Lei. Termo vai em Palavra-chave.',
  },
  fechamento: {
    inicio: 88.2,
    checklist: ['Pela lei, nome no resultado', 'Pelo número, artigo direto', 'Pelo termo, artigos por peso'],
    desafio: 'Tente você agora: busque briga em Palavra-chave.',
  },
  sons: {
    clique: 'clique.mp3',
    transicao: 'transicao.mp3',
    toques: [16.35, 20.65, 23.4, 29.15, 37.65, 40.15, 41.1, 42.05, 45.15, 51.65, 59.45, 61.05, 63.0, 80.25],
    aberturas: [29.6, 52.1, 80.4],
  },
  cenas: [
    { inicio: 0, fim: 14.9, imagem: 'como-buscar-uma-lei/01-leis-v3.webp', dedo: { x: 0.322, y: 0.876, apontar: true, rotulo: 'Já abre em Leis' }, foco: { x: 0.322, y: 0.923, raio: 17 } },
    { inicio: 14.9, fim: 16.4, imagem: 'como-buscar-uma-lei/01-leis-v3.webp', dedo: { x: 0.5, y: 0.503, toqueEm: 16.35, rotulo: 'Toque na busca' }, foco: { x: 0.5, y: 0.503, raio: 30 } },
    { inicio: 16.4, fim: 20.8, imagem: 'como-buscar-uma-lei/02-busca-numero-v3.webp', dedo: { x: 0.599, y: 0.073, toqueEm: 20.65, rotulo: 'Aba Lei' }, foco: { x: 0.599, y: 0.073, raio: 20 } },
    { inicio: 20.8, fim: 24.8, imagem: 'como-buscar-uma-lei/03-busca-lei-v3.webp', dedo: { x: 0.426, y: 0.948, toqueEm: 23.4, rotulo: 'Digite o nome' }, foco: { x: 0.426, y: 0.948, raio: 30 } },
    { inicio: 24.8, fim: 29.6, imagem: 'como-buscar-uma-lei/04-lei-resultado-v3.webp', dedo: { x: 0.5, y: 0.312, toqueEm: 29.15, rotulo: 'Toque no resultado' }, foco: { x: 0.5, y: 0.312, raio: 34 } },
    { inicio: 29.6, fim: 37.7, imagem: 'como-buscar-uma-lei/05-lei-aberta-v3.webp', dedo: { x: 0.5, y: 0.565, toqueEm: 37.65, rotulo: 'Lei aberta' }, foco: { x: 0.5, y: 0.565, raio: 28 } },
    { inicio: 37.7, fim: 41.9, imagem: 'como-buscar-uma-lei/06-numero-v3.webp', dedo: { x: 0.18, y: 0.685, toqueEm: 40.15, rotulo: 'Aba Número' }, foco: { x: 0.419, y: 0.073, raio: 20 } },
    { inicio: 41.9, fim: 45.5, imagem: 'como-buscar-uma-lei/07-numero-121-v3.webp', dedo: { x: 0.5, y: 0.603, toqueEm: 45.15, rotulo: 'Toque em Pesquisar' }, foco: { x: 0.5, y: 0.603, raio: 30 } },
    { inicio: 45.5, fim: 52.1, imagem: 'como-buscar-uma-lei/08-numero-resultado-v3.webp', dedo: { x: 0.5, y: 0.445, toqueEm: 51.65, rotulo: 'Escolha a lei' }, foco: { x: 0.5, y: 0.445, raio: 34 } },
    { inicio: 52.1, fim: 57.9, imagem: 'como-buscar-uma-lei/09-artigo-121-v3.webp', dedo: { x: 0.64, y: 0.66, apontar: true }, rotulo: 'Artigo aberto' },
    { inicio: 57.9, fim: 59.5, imagem: 'como-buscar-uma-lei/01-leis-v3.webp', dedo: { x: 0.5, y: 0.503, toqueEm: 59.45, rotulo: 'Volte para a busca' }, foco: { x: 0.5, y: 0.503, raio: 30 } },
    { inicio: 59.5, fim: 60.5, imagem: 'como-buscar-uma-lei/02-busca-numero-v3.webp', dedo: { x: 0.821, y: 0.073, toqueEm: 61.05, rotulo: 'Aba Palavra-chave' }, foco: { x: 0.821, y: 0.073, raio: 24 } },
    { inicio: 60.5, fim: 63.7, imagem: 'como-buscar-uma-lei/10-palavra-v3.webp', dedo: { x: 0.426, y: 0.948, toqueEm: 63.0, rotulo: 'Digite o termo' }, foco: { x: 0.426, y: 0.948, raio: 30 } },
    { inicio: 63.7, fim: 80.4, imagem: 'como-buscar-uma-lei/11-furto-resultado-v3.webp', dedo: { x: 0.5, y: 0.323, toqueEm: 80.25, rotulo: 'Artigos por peso' }, foco: { x: 0.5, y: 0.323, raio: 36 } },
    { inicio: 80.4, fim: 83.4, imagem: 'como-buscar-uma-lei/12-furto-aberto-v3.webp', dedo: { x: 0.64, y: 0.66, apontar: true }, rotulo: 'Artigo 155 aberto' },
    { inicio: 83.4, fim: 87.1, imagem: 'como-buscar-uma-lei/13-briga-resultado-v3.webp', dedo: { x: 0.5, y: 0.323, apontar: true, rotulo: 'Briga: lesão corporal' }, foco: { x: 0.5, y: 0.323, raio: 36 } },
    { inicio: 87.1, fim: 94.6, imagem: 'como-buscar-uma-lei/13-briga-resultado-v3.webp', dedo: { x: 0.5, y: 0.448, apontar: true, rotulo: 'Briga: rixa' }, foco: { x: 0.5, y: 0.448, raio: 36 } },
  ],
  legendas: [
    { inicio: 0.00, fim: 1.43, texto: 'Quer encontrar uma lei' },
    { inicio: 1.43, fim: 2.86, texto: 'no Vacatio?' },
    { inicio: 2.86, fim: 4.25, texto: 'Existem três jeitos' },
    { inicio: 4.25, fim: 5.65, texto: 'de pesquisar.' },
    { inicio: 5.65, fim: 6.92, texto: 'Eu vou mostrar todos,' },
    { inicio: 6.92, fim: 8.20, texto: 'um por um.' },
    { inicio: 8.20, fim: 9.86, texto: 'Repare: o aplicativo' },
    { inicio: 9.86, fim: 11.53, texto: 'já abre em Leis,' },
    { inicio: 11.53, fim: 13.22, texto: 'aqui no rodapé.' },
    { inicio: 13.22, fim: 14.91, texto: 'Não precisa tocar em nada.' },
    { inicio: 14.91, fim: 17.10, texto: 'Agora, toque na busca.' },
    { inicio: 17.10, fim: 18.59, texto: 'Primeiro jeito:' },
    { inicio: 18.59, fim: 20.09, texto: 'pesquisar pela lei.' },
    { inicio: 20.09, fim: 21.68, texto: 'Toque na aba Lei' },
    { inicio: 21.68, fim: 23.61, texto: 'e digite o nome.' },
    { inicio: 23.61, fim: 25.54, texto: 'Por exemplo, Código Penal.' },
    { inicio: 25.54, fim: 27.77, texto: 'O resultado aparece aqui.' },
    { inicio: 27.77, fim: 29.96, texto: 'Toque nele, e pronto:' },
    { inicio: 29.96, fim: 31.31, texto: 'a lei abre inteira,' },
    { inicio: 31.31, fim: 32.66, texto: 'do começo.' },
    { inicio: 32.66, fim: 34.19, texto: 'Segundo jeito:' },
    { inicio: 34.19, fim: 35.72, texto: 'pelo número do artigo.' },
    { inicio: 35.72, fim: 37.31, texto: 'Volte para a busca' },
    { inicio: 37.31, fim: 38.90, texto: 'e toque em Número.' },
    { inicio: 38.90, fim: 40.86, texto: 'Digite o número no teclado.' },
    { inicio: 40.86, fim: 42.33, texto: 'Por exemplo,' },
    { inicio: 42.33, fim: 43.80, texto: 'cento e vinte e um.' },
    { inicio: 43.80, fim: 46.39, texto: 'Depois, toque em Pesquisar.' },
    { inicio: 46.39, fim: 48.44, texto: 'Olha só: esse artigo' },
    { inicio: 48.44, fim: 50.48, texto: 'aparece em várias leis.' },
    { inicio: 50.48, fim: 52.43, texto: 'Toque na lei que você quer.' },
    { inicio: 52.43, fim: 54.52, texto: 'Aqui, o Código Penal.' },
    { inicio: 54.52, fim: 56.60, texto: 'E o artigo abre direto.' },
    { inicio: 56.60, fim: 58.00, texto: 'Terceiro jeito: pelo termo.' },
    { inicio: 58.00, fim: 59.91, texto: 'Volte para a busca' },
    { inicio: 59.91, fim: 61.82, texto: 'e toque em Palavra-chave.' },
    { inicio: 61.82, fim: 63.00, texto: 'Digite o termo.' },
    { inicio: 63.00, fim: 65.22, texto: 'Por exemplo, furto.' },
    { inicio: 65.22, fim: 68.33, texto: 'Aparecem primeiro os artigos' },
    { inicio: 68.33, fim: 71.44, texto: 'sobre o assunto,' },
    { inicio: 71.44, fim: 73.97, texto: 'ordenados pelo que mais importa' },
    { inicio: 73.97, fim: 76.50, texto: 'e mais cai.' },
    { inicio: 76.50, fim: 78.05, texto: 'O artigo cento e cinquenta e cinco,' },
    { inicio: 78.05, fim: 79.60, texto: 'do furto, vem no topo.' },
    { inicio: 79.60, fim: 81.00, texto: 'Toque nele,' },
    { inicio: 81.00, fim: 82.40, texto: 'e o artigo abre direto.' },
    { inicio: 82.40, fim: 84.30, texto: 'E pode ser termo do dia a dia:' },
    { inicio: 84.30, fim: 86.20, texto: 'briga traz lesão corporal,' },
    { inicio: 86.20, fim: 87.20, texto: 'rixa e os artigos' },
    { inicio: 87.20, fim: 88.20, texto: 'ligados a isso.' },
    { inicio: 88.20, fim: 89.15, texto: 'Resumindo: pela lei,' },
    { inicio: 89.15, fim: 92.14, texto: 'pelo número do artigo,' },
    { inicio: 92.14, fim: 93.31, texto: 'ou pelo termo.' },
    { inicio: 93.31, fim: 94.60, texto: 'Três jeitos, uma busca só.' },
  ],
};

export const FASES_TUTORIAIS: FaseTutoriais[] = [
  {
    id: 'essencial',
    titulo: 'Fase 1, Essencial',
    tutoriais: [
      fila(1, 'Conhecendo o Vacatio e o rodapé'),
      fila(2, 'Criar conta e entrar'),
      comoBuscarUmaLei,
      { numero: 4, titulo: 'Buscar artigo pelo número', status: 'neste-tutorial' },
      { numero: 5, titulo: 'Buscar por palavra-chave', status: 'neste-tutorial' },
      fila(6, 'Áreas, códigos e estatutos'),
      fila(7, 'Leis estaduais'),
      {
        // Próximo episódio em continuidade: a pessoa já pesquisou, abre
        // o art. 155 e explicamos cada função do artigo. Em produção no
        // artefato tutorial-vacatio-funcoes-do-artigo, ainda não pronto.
        numero: 8,
        titulo: 'Ler um artigo: Ideia, Explicação, Raio-X, Exemplo e Termos',
        status: 'producao',
        objetivo: 'Entender cada função do artigo aberto',
        resultado: 'Você sai sabendo o que cada aba faz e quando usar',
        nivel: 'Iniciante',
      },
      fila(9, 'Audiolei'),
      fila(10, 'Favoritar'),
      fila(11, 'Anotações e grifo'),
      fila(12, 'Compartilhar artigo'),
    ],
  },
  {
    id: 'estudo',
    titulo: 'Fase 2, Estudo',
    tutoriais: [
      fila(13, 'Pílulas'),
      fila(14, 'Aprender'),
      fila(15, 'Praticar com questões'),
      fila(16, 'Flashcards'),
      fila(17, 'Desempenho'),
      fila(18, 'Resumos jurídicos'),
      fila(19, 'Audioaulas'),
      fila(20, 'Jurisprudência'),
      fila(21, 'Biblioteca, achar livro'),
      fila(22, 'Ler livro e continuar'),
      fila(23, 'Offline'),
    ],
  },
  {
    id: 'atualidade-conta',
    titulo: 'Fase 3, Atualidade e conta',
    tutoriais: [
      fila(24, 'Feed e novidades'),
      fila(25, 'Blog e História das Leis'),
      fila(26, 'Boletins'),
      fila(27, 'Radar'),
      fila(28, 'Chat Jurídico'),
      fila(29, 'Ferramentas'),
      fila(30, 'Premium'),
      fila(31, 'Perfil, configurações e segurança'),
      fila(32, 'Lembretes e notificações'),
      fila(33, 'Suporte'),
    ],
  },
];
