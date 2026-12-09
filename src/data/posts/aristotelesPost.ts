export type NativePostSlide =
  | {
      kind: 'cover';
      tag: string;
      title: string;
      subtitle: string;
      hook: string;
      badge: string;
    }
  | {
      kind: 'concept';
      tag: string;
      title: string;
      body: string;
      bullets?: string[];
      highlight?: string;
    }
  | {
      kind: 'compare';
      tag: string;
      title: string;
      leftTitle: string;
      rightTitle: string;
      rows: Array<{ left: string; right: string }>;
    }
  | {
      kind: 'causes';
      tag: string;
      title: string;
      items: Array<{ name: string; desc: string; color: string }>;
    }
  | {
      kind: 'scale';
      tag: string;
      title: string;
      leftLabel: string;
      centerLabel: string;
      rightLabel: string;
      body: string;
    }
  | {
      kind: 'quiz';
      tag: string;
      question: string;
      options: Array<{ letter: string; text: string; correct: boolean }>;
      explanation: string;
    }
  | {
      kind: 'closing';
      tag: string;
      quote: string;
      summary: string;
    };

export const ARISTOTELES_SLIDES: NativePostSlide[] = [
  {
    kind: 'cover',
    tag: 'Filosofia do Direito',
    title: 'ARISTÓTELES',
    subtitle: 'O aluno de Platão que pôs os pés no chão.',
    hook: 'Onde fica a forma perfeita, no céu ou dentro das coisas?',
    badge: 'Cai em prova',
  },
  {
    kind: 'concept',
    tag: 'Realismo',
    title: 'A forma mora na coisa',
    body: 'Enquanto Platão dizia que a essência das coisas fica em um mundo ideal separado, Aristóteles afirmou que a forma está dentro da própria realidade concreta.',
    bullets: [
      'A justiça se realiza na prática da cidade (pólis)',
      'Não existe "justiça pura" desligada dos fatos',
      'O jurista precisa olhar para o caso concreto',
    ],
  },
  {
    kind: 'compare',
    tag: 'Comparação Clássica',
    title: 'Platão vs. Aristóteles',
    leftTitle: 'Platão',
    rightTitle: 'Aristóteles',
    rows: [
      { left: 'Mundo das Ideias separado', right: 'Essência dentro da matéria' },
      { left: 'Conhecimento vem da razão pura', right: 'Começa pelos sentidos e experiência' },
      { left: 'Rei-filósofo acima da lei', right: 'Império da lei sobre o governante' },
    ],
  },
  {
    kind: 'concept',
    tag: 'Política',
    title: 'O animal político',
    body: 'Para Aristóteles, o ser humano é um "zoon politikon": só realiza sua natureza vivendo em comunidade organizada por leis.',
    highlight: 'Quem vive fora da pólis ou é uma fera ou é um deus.',
  },
  {
    kind: 'causes',
    tag: 'Metafísica',
    title: 'As 4 Causas',
    items: [
      { name: 'Material', desc: 'Do que a coisa é feita (ex.: mármore)', color: '#F59E0B' },
      { name: 'Formal', desc: 'O modelo ou estrutura (ex.: estátua)', color: '#EA580C' },
      { name: 'Eficiente', desc: 'Quem a produziu (ex.: o escultor)', color: '#84CC16' },
      { name: 'Final', desc: 'Para que ela existe (ex.: homenagear)', color: '#EAB308' },
    ],
  },
  {
    kind: 'concept',
    tag: 'Ética a Nicômaco',
    title: 'Felicidade como fim (Eudaimonia)',
    body: 'Todo ato humano busca um bem. O bem supremo, desejado por si mesmo, é a eudaimonia — o florescimento humano através da virtude.',
    bullets: [
      'Não é prazer passageiro nem riqueza',
      'Exige hábito contínuo de agir bem',
      'A lei existe para educar o cidadão à virtude',
    ],
  },
  {
    kind: 'scale',
    tag: 'Virtude',
    title: 'A Justa Medida',
    leftLabel: 'Falta (Vício)',
    centerLabel: 'Meio-termo',
    rightLabel: 'Excesso (Vício)',
    body: 'A virtude está no equilíbrio racional entre dois extremos. Coragem é o meio-termo entre a covardia (falta) e a temeridade (excesso).',
  },
  {
    kind: 'concept',
    tag: 'Justiça Geral',
    title: 'Justiça é a virtude completa',
    body: 'No Livro V da Ética a Nicômaco, Aristóteles diferencia a justiça universal (cumprir a lei visando o bem comum) da justiça particular (dar a cada um o que é seu).',
    highlight: 'A justiça é a única virtude que se dirige diretamente ao outro.',
  },
  {
    kind: 'compare',
    tag: 'Justiça Particular',
    title: 'Distributiva vs. Corretiva',
    leftTitle: 'Distributiva',
    rightTitle: 'Corretiva',
    rows: [
      { left: 'Relação Estado → Cidadão', right: 'Relação entre particulares' },
      { left: 'Igualdade proporcional (mérito)', right: 'Igualdade aritmética (1 para 1)' },
      { left: 'Honras, cargos e tributos', right: 'Contratos, danos e crimes' },
    ],
  },
  {
    kind: 'concept',
    tag: 'Direito Aplicado',
    title: 'Equidade (Epieikeia)',
    body: 'A lei é geral e abstrata; por isso, às vezes sua aplicação rígida gera injustiça no caso concreto. A equidade corrige a lei onde ela falha por ser genérica.',
    highlight: 'A régua de Lesbos: flexível para medir a pedra irregular.',
  },
  {
    kind: 'concept',
    tag: 'Direito Natural',
    title: 'Natural vs. Legal',
    body: 'O justo político divide-se em justo natural (vale em todo lugar, independente de decreto) e justo legal (definido por convenção de cada cidade).',
    bullets: [
      'Natural: proibir homicídio injusto',
      'Legal: mão inglesa ou prazo processual',
    ],
  },
  {
    kind: 'concept',
    tag: 'Estado de Direito',
    title: 'Governo das Leis',
    body: 'É preferível que a lei governe do que qualquer cidadão isolado, pois a lei é "razão livre de paixão".',
    highlight: 'Base histórica do princípio da legalidade.',
  },
  {
    kind: 'quiz',
    tag: 'Questão Comentada',
    question: 'Na justiça corretiva (comutativa) de Aristóteles, qual critério de igualdade é aplicado?',
    options: [
      { letter: 'A', text: 'Igualdade proporcional ao mérito de cada parte', correct: false },
      { letter: 'B', text: 'Igualdade aritmética, reparando o dano sem olhar o mérito', correct: true },
      { letter: 'C', text: 'Privilégio absoluto ao mais forte na relação', correct: false },
    ],
    explanation: 'Correto! A justiça corretiva restaura o equilíbrio aritmético entre as partes (quem causou dano repara exatamente o prejuízo).',
  },
  {
    kind: 'quiz',
    tag: 'Cai em Prova',
    question: 'Para Aristóteles, qual é a função da equidade (epieikeia) diante da lei geral?',
    options: [
      { letter: 'A', text: 'Revogar permanentemente a Constituição', correct: false },
      { letter: 'B', text: 'Adaptar a lei geral às particularidades do caso concreto', correct: true },
      { letter: 'C', text: 'Substituir o juiz pelo poder militar', correct: false },
    ],
    explanation: 'Exato! Como a lei é universal, a equidade atua como "régua flexível" para fazer justiça no caso concreto.',
  },
  {
    kind: 'concept',
    tag: 'Resumo Express',
    title: '5 palavras-chave para lembrar',
    body: 'Se cair Aristóteles na sua prova, associe imediatamente:',
    bullets: [
      'Realismo: forma dentro da coisa',
      'Eudaimonia: felicidade pela virtude',
      'Justa Medida: equilíbrio entre extremos',
      'Distributiva (proporcional) x Corretiva (aritmética)',
      'Equidade: correção da lei no caso concreto',
    ],
  },
  {
    kind: 'closing',
    tag: 'Conclusão',
    quote: '“A justiça é a virtude inteira na relação com o outro.”',
    summary: 'Salve este carrossel para revisar Aristóteles antes da prova.',
  },
];
