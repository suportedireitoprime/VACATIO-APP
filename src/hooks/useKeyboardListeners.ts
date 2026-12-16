import { useCallback, useEffect, useState } from 'react';
import { Capacitor } from '@capacitor/core';

/**
 * Altura do teclado (px) para sheets/modais com campo não ficarem cobertos.
 *
 * Fontes, sem somar (somar dobraria o afastamento):
 * - Nativo: evento do @capacitor/keyboard (keyboardWillShow/Hide).
 * - Web/PWA/iOS Safari: `visualViewport` — a diferença entre innerHeight e a
 *   altura visível é o espaço ocupado pelo teclado.
 * Vale o maior dos dois sinais. Retorna 0 com teclado fechado ou inativo.
 *
 * Uso típico num sheet ancorado embaixo:
 *   const kb = useKeyboardHeight(open);
 *   <div style={{ paddingBottom: kb }}> ...campo... </div>
 * ou `maxHeight: calc(92dvh - ${kb}px)`.
 */
export function useKeyboardHeight(active = true): number {
  const [nativeHeight, setNativeHeight] = useState(0);
  const [viewportGap, setViewportGap] = useState(0);

  useEffect(() => {
    if (!active || !Capacitor.isNativePlatform()) return;

    let showL: { remove: () => void } | undefined;
    let hideL: { remove: () => void } | undefined;
    let cancelled = false;

    (async () => {
      try {
        const { Keyboard } = await import('@capacitor/keyboard');
        if (cancelled) return;
        showL = await Keyboard.addListener('keyboardWillShow', (info) => {
          setNativeHeight(info.keyboardHeight || 0);
        });
        hideL = await Keyboard.addListener('keyboardWillHide', () => {
          setNativeHeight(0);
        });
      } catch (e) {
        console.warn('Keyboard listeners falharam', e);
      }
    })();

    return () => {
      cancelled = true;
      showL?.remove();
      hideL?.remove();
      setNativeHeight(0);
    };
  }, [active]);

  useEffect(() => {
    if (!active || typeof window === 'undefined' || !window.visualViewport) return;
    const vv = window.visualViewport;
    const update = () => {
      const gap = Math.max(0, window.innerHeight - vv.height - vv.offsetTop);
      // Abaixo de ~80px é barra do navegador/zoom, não teclado.
      setViewportGap(gap > 80 ? gap : 0);
    };
    update();
    vv.addEventListener('resize', update);
    vv.addEventListener('scroll', update);
    return () => {
      vv.removeEventListener('resize', update);
      vv.removeEventListener('scroll', update);
      setViewportGap(0);
    };
  }, [active]);

  return active ? Math.max(nativeHeight, viewportGap) : 0;
}

/**
 * Rola o campo focado para dentro da área visível depois que o teclado abre.
 * Ligar no onFocus de inputs/textareas de sheets:
 *   onFocus={scrollCampoParaVisivel}
 */
export function scrollCampoParaVisivel(e: React.FocusEvent<HTMLElement>) {
  const el = e.currentTarget;
  // Espera o teclado assentar (visualViewport resize) antes de rolar.
  window.setTimeout(() => {
    el.scrollIntoView({ block: 'center', behavior: 'smooth' });
  }, 300);
}

/** Versão estável para passar como prop sem recriar a função a cada render. */
export function useScrollCampoParaVisivel() {
  return useCallback(scrollCampoParaVisivel, []);
}
