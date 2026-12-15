import { useOverlayRegistration } from '@/lib/overlayStack';

/**
 * Fecha um overlay customizado com Escape, registrando-o na pilha central:
 * Escape e o voltar do Android fecham só o overlay do topo.
 * Use apenas em overlays customizados (Radix Dialog/Sheet e vaul já se
 * registram pelas primitivas ui/*).
 */
export function useEscapeKey(active: boolean, onEscape: () => void) {
  useOverlayRegistration(active, onEscape, { lockScroll: false, manageFocus: false });
}
