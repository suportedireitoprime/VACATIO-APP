/**
 * Categorias de concurso da Biblioteca.
 *
 * Critério: cada categoria reúne os livros reais das disciplinas daquela
 * prova que já existem na coleção Áreas do Direito. Nenhum livro é
 * reclassificado, a contagem é a soma real dos livros das áreas listadas e
 * o clique abre exatamente esses livros. As capas seguem o modelo das
 * capas de concurso da biblioteca, com imagem da prova e selo do órgão
 * ou da carreira, sem fingir vínculo oficial.
 */
import capaCaixa from '@/assets/biblioteca/concursos/capa-concurso-caixa.webp';
import capaInss from '@/assets/biblioteca/concursos/capa-concurso-inss.webp';
import capaDelegado from '@/assets/biblioteca/concursos/capa-concurso-delegado.webp';
import capaTjsp from '@/assets/biblioteca/concursos/capa-concurso-tjsp.webp';
import capaFiscal from '@/assets/biblioteca/concursos/capa-concurso-fiscal.webp';
import capaMagistratura from '@/assets/biblioteca/concursos/capa-concurso-magistratura.webp';
export interface ConcursoCategoria {
  id: string;
  nome: string;
  /** Chave do símbolo representativo, resolvida no cartão. */
  simbolo: 'caixa' | 'inss' | 'delegado' | 'tjsp' | 'fiscal' | 'magistratura';
  cor: string;
  /** Capa de concurso no modelo da biblioteca, com imagem e selo. */
  capa: string;
  /** Áreas reais da coleção Áreas do Direito que compõem a categoria. */
  areas: string[];
}

export const CONCURSOS: ConcursoCategoria[] = [
  {
    id: 'caixa',
    nome: 'Caixa Econômica Federal',
    simbolo: 'caixa',
    capa: capaCaixa,
    cor: '#38bdf8',
    areas: [
      'Direito Bancário',
      'Direito Financeiro',
      'Contabilidade',
      'Matemática',
      'Informática',
      'Português',
    ],
  },
  {
    id: 'inss',
    nome: 'INSS',
    simbolo: 'inss',
    capa: capaInss,
    cor: '#34d399',
    areas: ['Direito Previdenciario'],
  },
  {
    id: 'delegado',
    nome: 'Delegado de Polícia',
    simbolo: 'delegado',
    capa: capaDelegado,
    cor: '#fbbf24',
    areas: [
      'Direito Penal',
      'Direito Processual Penal',
      'Lei Penal Especial',
      'Criminalística',
      'Criminologia',
      'Medicina Legal',
    ],
  },
  {
    id: 'tjsp',
    nome: 'TJSP',
    simbolo: 'tjsp',
    capa: capaTjsp,
    cor: '#a5b4fc',
    areas: [
      'Legislação Interna do Tjsp',
      'Português',
      'Direito Constitucional',
      'Direito Administrativo',
      'Direito Processual Civil',
      'Direito Processual Penal',
    ],
  },
  {
    id: 'fiscal',
    nome: 'Área Fiscal',
    simbolo: 'fiscal',
    capa: capaFiscal,
    cor: '#bef264',
    areas: [
      'Direito Tributario',
      'Direito Financeiro',
      'Contabilidade',
      'Auditoria',
      'Direito Administrativo',
    ],
  },
  {
    id: 'magistratura',
    nome: 'Magistratura',
    simbolo: 'magistratura',
    capa: capaMagistratura,
    cor: '#fda4af',
    areas: [
      'Direito Constitucional',
      'Direito Civil',
      'Direito Penal',
      'Direito Processual Civil',
      'Direito Processual Penal',
      'Direito Administrativo',
      'Direito Tributario',
      'Direito Empresarial',
      'Direitos Humanos',
    ],
  },
];

export function findConcursoPorSlug(slug: string | null | undefined) {
  if (!slug || !slug.startsWith('concurso-')) return undefined;
  const id = slug.slice('concurso-'.length);
  return CONCURSOS.find((c) => c.id === id);
}
