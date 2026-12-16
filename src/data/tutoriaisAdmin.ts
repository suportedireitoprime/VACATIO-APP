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
  status: 'pronto' | 'fila' | 'neste-tutorial';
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
  duracao: 79.4,
  narracao: 'como-buscar-uma-lei/narracao-v2.mp3',
  musica: 'fundo.mp3',
  cenas: [
    { inicio: 0, fim: 12.6, imagem: 'como-buscar-uma-lei/01-inicio.webp', dedo: { x: 125 / 390, y: 640 / 693, apontar: true } },
    { inicio: 12.6, fim: 14.6, imagem: 'como-buscar-uma-lei/01-inicio.webp', dedo: { x: 195 / 390, y: 348 / 693, toqueEm: 14 } },
    { inicio: 14.6, fim: 18.5, imagem: 'como-buscar-uma-lei/02-busca.webp', dedo: { x: 225 / 390, y: 50 / 693, toqueEm: 17.9 } },
    { inicio: 18.5, fim: 21.5, imagem: 'como-buscar-uma-lei/02b-aba-lei.webp', dedo: { x: 166 / 390, y: 657 / 693, toqueEm: 19.6 } },
    { inicio: 21.5, fim: 25.8, imagem: 'como-buscar-uma-lei/03-digitando.webp', dedo: { x: 167 / 390, y: 224 / 693, toqueEm: 25 } },
    { inicio: 25.8, fim: 29.5, imagem: 'como-buscar-uma-lei/04-lei-aberta.webp', dedo: { x: 195 / 390, y: 520 / 693, apontar: true } },
    { inicio: 29.5, fim: 34.5, imagem: 'como-buscar-uma-lei/06-numero-teclado.webp', dedo: { x: 155 / 390, y: 50 / 693, apontar: true } },
    { inicio: 34.5, fim: 39.2, imagem: 'como-buscar-uma-lei/07-numero-121.webp', dedo: { x: 195 / 390, y: 415 / 693, toqueEm: 38.4 } },
    { inicio: 39.2, fim: 44.8, imagem: 'como-buscar-uma-lei/08-numero-resultado.webp', dedo: { x: 195 / 390, y: 308 / 693, toqueEm: 44 } },
    { inicio: 44.8, fim: 50.8, imagem: 'como-buscar-uma-lei/09-artigo-121.webp', dedo: { x: 195 / 390, y: 500 / 693, apontar: true } },
    { inicio: 50.8, fim: 54.5, imagem: 'como-buscar-uma-lei/10-aba-palavra.webp', dedo: { x: 311 / 390, y: 50 / 693, toqueEm: 52 } },
    { inicio: 54.5, fim: 62.5, imagem: 'como-buscar-uma-lei/11-termo-furto.webp', dedo: { x: 167 / 390, y: 224 / 693, toqueEm: 61.5 } },
    { inicio: 62.5, fim: 71, imagem: 'como-buscar-uma-lei/12-termo-aberto.webp', dedo: { x: 195 / 390, y: 520 / 693, apontar: true } },
    { inicio: 71, fim: 79.4, imagem: 'como-buscar-uma-lei/05-artigos.webp' },
  ],
  legendas: [
    { inicio: 0, fim: 2.6, texto: 'Quer encontrar uma lei no Vacatio?' },
    { inicio: 2.6, fim: 5.8, texto: 'É rapidinho, e tem três jeitos.' },
    { inicio: 5.8, fim: 8.6, texto: 'O aplicativo já abre em Leis,' },
    { inicio: 8.6, fim: 10.4, texto: 'aqui no rodapé.' },
    { inicio: 10.4, fim: 12.6, texto: 'Você não precisa tocar em nada.' },
    { inicio: 12.6, fim: 14.6, texto: 'Agora toque na busca.' },
    { inicio: 14.6, fim: 16.6, texto: 'Primeiro jeito, pela lei:' },
    { inicio: 16.6, fim: 19.4, texto: 'deixe na aba Lei e digite o nome,' },
    { inicio: 19.4, fim: 21.5, texto: 'por exemplo, Código Penal.' },
    { inicio: 21.5, fim: 23.6, texto: 'O resultado aparece aqui embaixo,' },
    { inicio: 23.6, fim: 25.8, texto: 'é só tocar nele e a lei abre.' },
    { inicio: 25.8, fim: 29.5, texto: 'Pronta para ler.' },
    { inicio: 29.5, fim: 32.4, texto: 'Segundo jeito, pelo número do artigo:' },
    { inicio: 32.4, fim: 34.8, texto: 'fique na aba Número' },
    { inicio: 34.8, fim: 37.4, texto: 'e digite o número, cento e vinte e um.' },
    { inicio: 37.4, fim: 39.2, texto: 'Toque em Pesquisar.' },
    { inicio: 39.2, fim: 42, texto: 'O artigo aparece em várias leis.' },
    { inicio: 42, fim: 44.8, texto: 'Toque no Código Penal' },
    { inicio: 44.8, fim: 47.6, texto: 'e o artigo abre direto,' },
    { inicio: 47.6, fim: 50.8, texto: 'sem rolar a lei inteira.' },
    { inicio: 50.8, fim: 53.2, texto: 'Terceiro jeito, pelo termo:' },
    { inicio: 53.2, fim: 56, texto: 'na aba Palavra-chave,' },
    { inicio: 56, fim: 58.6, texto: 'digite o tema, por exemplo, furto.' },
    { inicio: 58.6, fim: 61, texto: 'Essa aba encontra a lei do tema.' },
    { inicio: 61, fim: 63.6, texto: 'Toque no Código Penal e pronto.' },
    { inicio: 63.6, fim: 66.4, texto: 'Viu como é simples?' },
    { inicio: 66.4, fim: 71, texto: 'É só lembrar da busca.' },
    { inicio: 71, fim: 73.8, texto: 'Resumindo: já abre em Leis,' },
    { inicio: 73.8, fim: 76.8, texto: 'pela lei, pelo número ou pelo termo.' },
    { inicio: 76.8, fim: 79.4, texto: 'Achou, tocou, abriu.' },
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
