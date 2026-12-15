import {
  BookMarked,
  BookOpen,
  FileCheck,
  FileText,
  Gavel,
  GraduationCap,
  Landmark,
  Scale,
  ScrollText,
  Sparkles,
  Stamp,
  type LucideIcon,
} from 'lucide-react';

export interface MaisAcessadoItem {
  leiId: string;
  sigla: string;
  area: string;
  cor: string;
  to: string;
}

export interface CatalogoItem {
  nome: string;
  to: string;
  icon: LucideIcon;
  color: string;
}

export const MAIS_ACESSADOS_ITEMS: readonly MaisAcessadoItem[] = [
  { leiId: 'cf88', sigla: 'CF/88', area: 'Constituição', cor: '#10B981', to: '/legislacao/constituicao/constituicao-federal' },
  { leiId: 'cpc', sigla: 'CPC', area: 'Proc. Civil', cor: '#2563EB', to: '/legislacao/codigo/codigo-de-processo-civil' },
  { leiId: 'cc', sigla: 'CC', area: 'Civil', cor: '#3B82F6', to: '/legislacao/codigo/codigo-civil' },
  { leiId: 'clt', sigla: 'CLT', area: 'Trabalho', cor: '#0D9488', to: '/legislacao/codigo/clt' },
  { leiId: 'cp', sigla: 'CP', area: 'Penal', cor: '#DC2626', to: '/legislacao/codigo/codigo-penal' },
  { leiId: 'cpp', sigla: 'CPP', area: 'Proc. Penal', cor: '#E11D48', to: '/legislacao/codigo/codigo-de-processo-penal' },
  { leiId: 'ctn', sigla: 'CTN', area: 'Tributário', cor: '#D97706', to: '/legislacao/codigo/codigo-tributario-nacional' },
  { leiId: 'cdc', sigla: 'CDC', area: 'Consumidor', cor: '#0284C7', to: '/legislacao/codigo/codigo-de-defesa-do-consumidor' },
] as const;

export const CATALOGO_ITEMS: readonly CatalogoItem[] = [
  { nome: 'Constituições', to: '/legislacao/constituicao', icon: Landmark, color: '#10B981' },
  { nome: 'Códigos', to: '/legislacao/codigo', icon: BookOpen, color: '#3B82F6' },
  { nome: 'Estatutos', to: '/legislacao/estatuto', icon: ScrollText, color: '#F59E0B' },
  { nome: 'Leis Penais', to: '/legislacao/lei-penal-especial', icon: Gavel, color: '#EF4444' },
  { nome: 'Súmulas', to: '/jurisprudencia', icon: Scale, color: '#8B5CF6' },
  { nome: 'OAB', to: '/legislacao/oab', icon: GraduationCap, color: '#EC4899' },
  { nome: 'Ordinárias', to: '/legislacao/lei-ordinaria', icon: FileText, color: '#06B6D4' },
  { nome: 'Complementares', to: '/legislacao/lei-complementar', icon: BookMarked, color: '#6366F1' },
  { nome: 'Decretos', to: '/legislacao/decreto', icon: Stamp, color: '#14B8A6' },
  { nome: 'Decretos-Leis', to: '/legislacao/decreto-lei', icon: FileCheck, color: '#F97316' },
  // Medidas Provisórias saiu do grid: nenhuma lei do catálogo é MP hoje.
  // Volta quando entrar a primeira, a classificação já reconhece o instrumento.
  { nome: 'Leis Especiais', to: '/legislacao/lei-especial', icon: Sparkles, color: '#E11D48' },
] as const;

export const CATALOGO_PAGES: readonly [readonly CatalogoItem[], readonly CatalogoItem[]] = [
  CATALOGO_ITEMS.slice(0, 6),
  CATALOGO_ITEMS.slice(6),
];

/** 20 títulos do bloco de busca da Home — um diferente a cada abertura do app */
export const HOME_SEARCH_TITLES: readonly string[] = [
  'Tudo do Direito, em segundos',
  'Encontre suas leis em segundos',
  'A lei certa, na hora certa',
  'Sua biblioteca jurídica, sempre à mão',
  'Do artigo ao precedente, sem rodeios',
  'Pesquise leis, artigos e temas',
  'O que você precisa saber hoje?',
  'Direito ao alcance de um toque',
  'Busque, leia, domine',
  'Todo o ordenamento em um só lugar',
  'Qual lei você procura agora?',
  'Do código à súmula, rapidinho',
  'Estude e consulte sem perder tempo',
  'Seu atalho para qualquer norma',
  'Conhecimento jurídico em segundos',
  'Pergunte à lei, encontre a resposta',
  'Leis atualizadas, busca instantânea',
  'Aprofunde-se no que importa',
  'Consulta rápida para quem vive o Direito',
  'Digite e encontre: simples assim',
];
