// Leis revogadas retiradas do Vacatio por decisao de Mason em 2026-12-15.
// Nao voltam para catalogo, busca, listas nem Em alta, mesmo se o registro
// ainda existir na base ate a limpeza fisica com chave de administrador.
export const LEIS_REMOVIDAS = new Set([
  'estatuto-seguranca-privada', // Lei 7.102/1983, revogada
  'estatuto-magisterio', // Lei 5.540/1968, revogada
  'lei-pregao', // Lei 10.520/2002, revogada pela Nova Lei de Licitacoes
]);

// Link antigo do Pregao cai na lei atual equivalente, ja existente.
export const LEI_REMOVIDA_EQUIVALENTE: Record<string, string> = {
  'lei-pregao': 'lei-licitacoes',
};

export function isLeiRemovida(chave?: string | null): boolean {
  if (!chave) return false;
  const c = chave.toLowerCase();
  // Registros temporarios de extracao assistida nunca sao lei do catalogo.
  return LEIS_REMOVIDAS.has(c) || c.startsWith('tmp-');
}
