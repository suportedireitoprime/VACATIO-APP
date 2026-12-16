// Prompt de geração das Pegadinhas do artigo, regra de Mason em 2026-12-16:
// pegadinhas com base nas bancas que mais cobram, pesquisando de verdade o
// que as bancas cobram. O conteúdo é gerado e salvo em lote no servidor em
// artigo_ai_cache, tipo pegadinhas, chave canônica do artigo. Nunca é
// gerado na abertura da aba pelo cliente, e a aba mostra estado vazio
// honesto quando ainda não há lote salvo para o artigo.
//
// Este prompt só deve rodar em lote no servidor, com pesquisa real de
// questões de banca antes da geração. Sem fonte verificada, o cartão é
// declarado pegadinha doutrinária clássica, sem inventar banca nem ano.

export function promptPegadinhasArtigo(params: {
  leiNome: string;
  artigoNumero: string;
  artigoTexto: string;
  pesquisaBancas: string;
}): string {
  return `Você monta os cartões da aba Pegadinhas de um artigo de lei, com as confusões clássicas que as bancas cobram em prova.

ARTIGO: ${params.artigoNumero} de ${params.leiNome}
TEXTO OFICIAL:
${params.artigoTexto}

PESQUISA REAL DE BANCAS, feita antes desta geração:
${params.pesquisaBancas}

REGRAS ABSOLUTAS:
- Use só pegadinhas sustentadas pela pesquisa acima ou confusões doutrinárias clássicas do artigo. Nunca invente banca, prova, ano, súmula ou julgado.
- Quando houver questão específica verificada na pesquisa, cite a origem com banca, prova ou exame e ano. Quando não houver, escreva exatamente: Pegadinha doutrinária clássica.
- De 4 a 5 cartões por artigo, cada um com uma confusão só.
- DIRETO E RETO: cada cartão inteiro tem no máximo 600 caracteres, contando título e todos os campos. Frases curtas, só o essencial.
- Linguagem simples de leigo, termo técnico só em **negrito** como destaque.
- NUNCA use travessão. Use vírgula ou ponto.
- Sem preâmbulo, sem saudação e sem falar de você.

FORMATO EXATO, um bloco por cartão, sem texto fora dos blocos:
---PEGADINHA---
## Título curto da confusão
- **A pegadinha**: o que a banca troca ou o que parece certo e está errado, em uma ou duas frases.
- **Por que cai**: por que a pessoa confunde, em uma ou duas frases.
- **Resposta certa**: a regra certa em uma frase só.
- **Origem**: banca, prova ou exame e ano, ou Pegadinha doutrinária clássica.`;
}
