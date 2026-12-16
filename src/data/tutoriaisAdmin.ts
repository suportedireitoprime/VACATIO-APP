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
};

export type LegendaTutorial = { inicio: number; fim: number; texto: string };

export type TutorialAdmin = {
  numero: number;
  titulo: string;
  status: 'pronto' | 'fila';
  duracao?: number;
  narracao?: string;
  musica?: string;
  cenas?: CenaTutorial[];
  legendas?: LegendaTutorial[];
};

export type FaseTutoriais = { id: string; titulo: string; tutoriais: TutorialAdmin[] };

const fila = (numero: number, titulo: string): TutorialAdmin => ({ numero, titulo, status: 'fila' });

// Piloto número 3, capturas reais do Vacatio mobile em 390 por 693,
// dedo nas coordenadas reais dos elementos, narração em faixa única.
const comoBuscarUmaLei: TutorialAdmin = {
  numero: 3,
  titulo: 'Como buscar uma lei',
  status: 'pronto',
  duracao: 37.5,
  narracao: 'como-buscar-uma-lei/narracao.mp3',
  musica: 'fundo.mp3',
  cenas: [
    { inicio: 0, fim: 8.2, imagem: 'como-buscar-uma-lei/01-inicio.webp', dedo: { x: 125 / 390, y: 640 / 693, apontar: true } },
    { inicio: 8.2, fim: 11.4, imagem: 'como-buscar-uma-lei/01-inicio.webp', dedo: { x: 195 / 390, y: 348 / 693, toqueEm: 10.8 } },
    { inicio: 11.4, fim: 17.8, imagem: 'como-buscar-uma-lei/02-busca.webp', dedo: { x: 225 / 390, y: 50 / 693, toqueEm: 17.2 } },
    { inicio: 17.8, fim: 22.6, imagem: 'como-buscar-uma-lei/02b-aba-lei.webp', dedo: { x: 166 / 390, y: 657 / 693, toqueEm: 19.2 } },
    { inicio: 22.6, fim: 27.4, imagem: 'como-buscar-uma-lei/03-digitando.webp', dedo: { x: 167 / 390, y: 224 / 693, toqueEm: 26.6 } },
    { inicio: 27.4, fim: 32.6, imagem: 'como-buscar-uma-lei/04-lei-aberta.webp', dedo: { x: 195 / 390, y: 520 / 693, apontar: true } },
    { inicio: 32.6, fim: 37.5, imagem: 'como-buscar-uma-lei/05-artigos.webp' },
  ],
  legendas: [
    { inicio: 0, fim: 2.6, texto: 'Quer encontrar uma lei no Vacatio?' },
    { inicio: 2.6, fim: 4.2, texto: 'É rapidinho.' },
    { inicio: 4.2, fim: 6.6, texto: 'O aplicativo já abre em Leis,' },
    { inicio: 6.6, fim: 8.2, texto: 'aqui no rodapé.' },
    { inicio: 8.2, fim: 9.8, texto: 'Você não precisa tocar em nada.' },
    { inicio: 9.8, fim: 11.4, texto: 'Agora toque na busca.' },
    { inicio: 11.4, fim: 13.4, texto: 'Existem três jeitos de procurar:' },
    { inicio: 13.4, fim: 15.2, texto: 'pelo nome da lei,' },
    { inicio: 15.2, fim: 16.8, texto: 'pelo número do artigo' },
    { inicio: 16.8, fim: 18.4, texto: 'ou por uma palavra-chave.' },
    { inicio: 18.4, fim: 20.4, texto: 'Para achar a lei inteira,' },
    { inicio: 20.4, fim: 22.6, texto: 'deixe na aba Lei e digite o nome,' },
    { inicio: 22.6, fim: 24.2, texto: 'por exemplo, Código Penal.' },
    { inicio: 24.2, fim: 25.8, texto: 'O resultado aparece aqui embaixo.' },
    { inicio: 25.8, fim: 27.4, texto: 'É só tocar nele e pronto,' },
    { inicio: 27.4, fim: 29.4, texto: 'a lei abre e você já pode' },
    { inicio: 29.4, fim: 30.8, texto: 'começar a ler.' },
    { inicio: 30.8, fim: 32.6, texto: 'Resumindo: já abre em Leis,' },
    { inicio: 32.6, fim: 34.4, texto: 'toque na busca, digite o nome' },
    { inicio: 34.4, fim: 37.5, texto: 'e toque no resultado.' },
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
      fila(4, 'Buscar artigo pelo número'),
      fila(5, 'Buscar por palavra-chave'),
      fila(6, 'Áreas, códigos e estatutos'),
      fila(7, 'Leis estaduais'),
      fila(8, 'Ler um artigo'),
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
