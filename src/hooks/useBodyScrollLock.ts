import { useEffect } from 'react';
import { acquireScrollLock } from '@/lib/overlayStack';

/**
 * Impede que o conteúdo por trás role enquanto uma folha/overlay estiver
 * aberta. A contagem é única no app (overlayStack): empilhar overlays não
 * destrava o fundo quando o primeiro fecha.
 */
export function useBodyScrollLock(locked: boolean) {
  useEffect(() => {
    if (!locked) return;
    return acquireScrollLock();
  }, [locked]);
}

export default useBodyScrollLock;
