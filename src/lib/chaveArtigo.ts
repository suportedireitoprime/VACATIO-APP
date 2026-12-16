// Chave canônica de artigo, regra única para todo o Vacatio.
//
// Erro que motivou, 2026-12-16: conteúdo gravado com numero_artigo "3"
// não era achado pela tela, que consulta "3º", e gerava com IA por cima.
// Cada tela limpava o número de um jeito: uma mantinha o ordinal, outra
// cortava tudo depois do primeiro caractere não numérico, o que fazia
// artigo 1.000 virar artigo 1 e 121-A virar 121.
//
// Regra canônica de escrita:
// - artigos de 1 a 9 com ordinal: "1º" a "9º", com letra "1º-A"
// - de 10 em diante sem ordinal: "10", "121", "1000", "1001"
// - milhar sem ponto na chave: "1000", nunca "1.000"
// - letra com hífen e maiúscula: "121-A"
// Leitura aceita as formas antigas já gravadas, ver variantesChaveArtigo.

export function chaveArtigoCanonica(
  entrada: string | number | null | undefined,
): string {
  if (entrada === null || entrada === undefined) return '';
  const bruto = String(entrada).trim();
  if (!bruto) return '';
  const semPrefixo = bruto.replace(/^art(?:igo)?\s*\.?\s*/i, '').trim();
  const m = semPrefixo.match(
    /^(\d[\d.]*\d|\d)\s*[º°o]?\s*(?:[-–—]\s*([A-Za-z]{1,3})|([A-Za-z]{1,3}))?\s*\.?$/,
  );
  if (!m) return semPrefixo;
  const numero = String(parseInt(m[1].replace(/\./g, ''), 10));
  const letra = (m[2] || m[3] || '').toUpperCase();
  const base = Number(numero) >= 1 && Number(numero) <= 9 ? `${numero}º` : numero;
  return letra ? `${base}-${letra}` : base;
}

function comPontoMilhar(numeroSemPonto: string): string {
  return numeroSemPonto.replace(/\B(?=(\d{3})+(?!\d))/g, '.');
}

/**
 * Formas já gravadas no banco e no aparelho para o mesmo artigo.
 * A primeira é sempre a canônica. Leitura consulta todas e prefere a
 * canônica, para conteúdo salvo em qualquer forma antiga ser achado.
 */
export function variantesChaveArtigo(
  entrada: string | number | null | undefined,
): string[] {
  const canonica = chaveArtigoCanonica(entrada);
  if (!canonica) return [];
  const variantes = new Set<string>([canonica]);
  const m = canonica.match(/^(\d+)(º)?(?:-([A-Z]{1,3}))?$/);
  if (m) {
    const [, numero, , letra] = m;
    const ordinal = Number(numero) >= 1 && Number(numero) <= 9;
    const bases = [
      numero,
      ordinal ? `${numero}º` : numero,
      ordinal ? `${numero}°` : numero,
      comPontoMilhar(numero),
    ];
    for (const base of bases) {
      variantes.add(base);
      if (letra) {
        variantes.add(`${base}-${letra}`);
        variantes.add(`${base} ${letra}`);
        variantes.add(`${base}${letra}`);
        variantes.add(`${base}-${letra.toLowerCase()}`);
      }
    }
  }
  const original = String(entrada ?? '').trim();
  if (original) variantes.add(original);
  return [...variantes];
}

export function mesmaChaveArtigo(
  a: string | number | null | undefined,
  b: string | number | null | undefined,
): boolean {
  const ca = chaveArtigoCanonica(a);
  return ca !== '' && ca === chaveArtigoCanonica(b);
}

/** Escolhe, entre linhas lidas com variantes, a da chave canônica. */
export function preferirLinhaCanonica<T extends { numero_artigo?: unknown; artigo_numero?: unknown }>(
  linhas: T[] | null | undefined,
  entrada: string | number | null | undefined,
): T | null {
  if (!linhas?.length) return null;
  const canonica = chaveArtigoCanonica(entrada);
  return (
    linhas.find(
      (l) => String(l.numero_artigo ?? l.artigo_numero ?? '') === canonica,
    ) || linhas[0]
  );
}

/**
 * Nome da lei em study_questions: escrita sempre no nome por extenso,
 * que é a forma que a tela de questões do painel da lei consulta.
 * Leitura aceita código e nome, porque já há linhas nas duas formas.
 */
export function tabelaQuestoesCanonica(
  codigo: string | null | undefined,
  nome: string | null | undefined,
): string {
  return (nome || '').trim() || (codigo || '').trim();
}

export function variantesTabelaLei(
  codigo: string | null | undefined,
  nome: string | null | undefined,
): string[] {
  const variantes = new Set<string>();
  const canonica = tabelaQuestoesCanonica(codigo, nome);
  if (canonica) variantes.add(canonica);
  if (codigo?.trim()) variantes.add(codigo.trim());
  if (nome?.trim()) variantes.add(nome.trim());
  return [...variantes];
}
