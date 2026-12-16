// Corrige texto que chegou com encoding quebrado (ex.: página do Planalto em
// windows-1252 lida como UTF-8 vira "Lei n� 15.588"). Aplica na exibição para
// registros antigos já gravados quebrados e mojibake clássico (Ã§, Ã£...).
export function limparTextoEncoding(texto?: string | null): string {
  if (!texto) return '';
  let t = String(texto);

  // Mojibake: bytes UTF-8 interpretados como latin1. Só tenta desfazer
  // quando há sinal claro (Ã seguido de outro caractere alto).
  if (/Ã[\u0080-\u00ff]/.test(t)) {
    try {
      const bytes = Uint8Array.from(t, (c) => c.charCodeAt(0) & 0xff);
      const decodificado = new TextDecoder('utf-8', { fatal: true }).decode(bytes);
      if (!decodificado.includes('\uFFFD')) t = decodificado;
    } catch { /* mantém original */ }
  }

  // Caractere de substituição: o caso real é "nº" quebrado ("n�").
  t = t
    .replace(/\bn\uFFFD(?=\s*\d)/gi, 'nº')
    .replace(/(\d)\uFFFD(?=\s|$|[.,;:)\]])/g, '$1º')
    .replace(/\uFFFD/g, '');

  return t.replace(/\s+/g, ' ').trim();
}
