import { useEffect, useRef, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { useReducedMotion } from 'framer-motion';

export interface HomeActiveState {
  /** True quando a rota atual é `/` e a aba/aplicativo está visível e sem preferência de movimento reduzido */
  shouldAnimate: boolean;
  /** True se o usuário ativou redução de movimento no sistema */
  prefersReducedMotion: boolean;
  /** Contador incrementado toda vez que o usuário abre ou retorna à tela inicial (`/`) */
  visitCount: number;
}

/**
 * Controla o ciclo de vida das animações da Home dentro do `PersistentHome`.
 * - Pausa loops infinitos quando o usuário navega para outra rota (`display: none`) ou minimiza o app.
 * - Incrementa `visitCount` a cada retorno para `/` ou retomada de visibilidade na Home,
 *   permitindo re-executar animações one-shot (como o reflexo da barra de busca).
 */
export function useHomeActive(): HomeActiveState {
  const { pathname } = useLocation();
  const reducedMotion = Boolean(useReducedMotion());
  const isHomeRoute = pathname === '/';

  const [isDocVisible, setIsDocVisible] = useState<boolean>(() =>
    typeof document === 'undefined' ? true : document.visibilityState === 'visible',
  );
  const [visitCount, setVisitCount] = useState(1);
  const wasActiveRef = useRef(isHomeRoute);

  useEffect(() => {
    const onVisibilityChange = () => {
      const visible = document.visibilityState === 'visible';
      setIsDocVisible(visible);
      if (visible && window.location.pathname === '/') {
        setVisitCount((c) => c + 1);
      }
    };
    document.addEventListener('visibilitychange', onVisibilityChange);
    return () => document.removeEventListener('visibilitychange', onVisibilityChange);
  }, []);

  useEffect(() => {
    if (isHomeRoute && !wasActiveRef.current) {
      setVisitCount((c) => c + 1);
    }
    wasActiveRef.current = isHomeRoute;
  }, [isHomeRoute]);

  return {
    shouldAnimate: isHomeRoute && isDocVisible && !reducedMotion,
    prefersReducedMotion: reducedMotion,
    visitCount,
  };
}
