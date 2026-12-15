// Defesa contra artigo embutido em linha estrutural.
//
// Causa conhecida: no Planalto, algumas leis trazem cabeçalho e artigo no
// mesmo parágrafo, por exemplo "TÍTULO I DISPOSIÇÕES PRELIMINARES Art. 1º.
// Esta Lei...". Extratores antigos gravavam a linha inteira como cabeçalho
// e o artigo sumia da lei, caso da Lei de Drogas com 11 artigos escondidos.
//
// Esta função separa, na leitura, qualquer linha estrutural que carregue um
// "Art. N" embutido em cabeçalho próprio mais artigo próprio. Referência
// interna em minúscula, como "art. 159 da Constituição" em nome de título,
// não corta. Se a linha seguinte já for o artigo N, não duplica.

type LinhaGenerica = {
  id?: string;
  numero?: string | null;
  texto?: string | null;
  caput?: string | null;
  ordem?: number | null;
  narracao_url?: string | null;
  titulo?: string | null;
  epigrafe?: string | null;
  [chave: string]: unknown;
};

const MARCADOR =
  '(?:PARTE|LIVRO|T[ÍI]TULO|CAP[ÍI]TULO|SE[ÇC][ÃA]O|SUBSE[ÇC][ÃA]O)';
const ROTULO = '(?:[IVXLCDM]+|[ÚU]NICO|[ÚU]NICA|PRELIMINAR|GERAL|ESPECIAL|\\d+[ºª°]?)';

// Cabeçalho estrutural seguido, na mesma linha, de artigo com A maiúsculo.
// O trecho do cabeçalho é curto, nome de título ou capítulo, sem frase longa.
const EMBUTIDO_RE = new RegExp(
  `(${MARCADOR}\\s+${ROTULO}\\b[\\s\\S]{0,160}?)\\s+((?:Art(?:igo)?|ART(?:IGO)?)\\.?\\s*(\\d+(?:\\.\\d+)*)[º°]?(?:-([A-Z0-9]+))?(?=[\\s.:])[\\s\\S]*)$`,
);

function numeroArtigo(base: string, sufixo?: string): string {
  return sufixo ? `${base}-${sufixo.toUpperCase()}` : base;
}

function partirCabecalho(trecho: string): { numero: string; texto: string } {
  const limpo = trecho.replace(/\s+/g, ' ').trim();
  const m = limpo.match(new RegExp(`^(${MARCADOR}\\s+${ROTULO})\\b\\s*[-–—:]?\\s*([\\s\\S]*)$`, 'i'));
  if (!m) return { numero: limpo.toLocaleUpperCase('pt-BR'), texto: limpo };
  const sigla = m[1].replace(/\s+/g, ' ').trim().toLocaleUpperCase('pt-BR');
  const nome = (m[2] || '').trim();
  return { numero: sigla, texto: nome ? `${sigla}\n${nome}` : sigla };
}

function campoTexto<T extends LinhaGenerica>(linha: T): 'texto' | 'caput' {
  return typeof linha.texto === 'string' && linha.texto.trim() ? 'texto' : 'caput';
}

export function splitArtigosEmbutidos<T extends LinhaGenerica>(rows: T[]): T[] {
  if (!Array.isArray(rows) || rows.length === 0) return rows;
  const out: T[] = [];

  for (let i = 0; i < rows.length; i++) {
    const linha = rows[i];
    const campo = campoTexto(linha);
    const texto = String(linha[campo] ?? '');
    const numeroLinha = String(linha.numero ?? '').trim();

    const m = texto.match(EMBUTIDO_RE);
    if (!m) {
      out.push(linha);
      continue;
    }

    const antes = texto.slice(0, m.index).trim();
    const cabecalhoBruto = m[1];
    const artigoTexto = m[2].trim();
    const numero = numeroArtigo(m[3], m[4]);

    // Guarda anti duplicação: a próxima linha já é este artigo.
    const proxima = rows[i + 1];
    const proximoNumero = String(proxima?.numero ?? '').trim().replace(/[º°]$/, '');
    if (proximoNumero === numero) {
      out.push(linha);
      continue;
    }

    // Só corta quando a linha é estrutural ou quando o cabeçalho vem depois
    // de um artigo na mesma linha, caso do art. 65-A seguido de Título VI e
    // art. 66 na Lei de Drogas. Linha comum citando capítulo não corta.
    const linhaEstrutural = new RegExp(`^${MARCADOR}\\b`, 'i').test(numeroLinha)
      || new RegExp(`^${MARCADOR}\\b`, 'i').test(texto.trim());
    const artigoComCabecalhoDepois = /^\d/.test(numeroLinha) && antes.length > 0;
    if (!linhaEstrutural && !artigoComCabecalhoDepois) {
      out.push(linha);
      continue;
    }

    if (antes) {
      out.push({ ...linha, [campo]: antes });
    }

    const cabecalho = partirCabecalho(cabecalhoBruto);
    const ordemBase = typeof linha.ordem === 'number' ? linha.ordem : null;
    out.push({
      ...linha,
      numero: cabecalho.numero,
      [campo]: cabecalho.texto,
      narracao_url: undefined,
      titulo: undefined,
      epigrafe: undefined,
      ...(ordemBase !== null && antes ? { ordem: ordemBase + 0.4 } : {}),
    } as T);

    out.push({
      ...linha,
      id: linha.id ? `${linha.id}-art${numero}` : linha.id,
      numero,
      [campo]: artigoTexto,
      narracao_url: undefined,
      titulo: undefined,
      epigrafe: undefined,
      ...(ordemBase !== null ? { ordem: ordemBase + 0.5 } : {}),
    } as T);
  }

  return out;
}
