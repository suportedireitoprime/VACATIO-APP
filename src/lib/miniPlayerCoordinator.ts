import { useEffect, useState, useSyncExternalStore } from 'react';

/**
 * Coordenador global de mini players flutuantes (narração, áudio aulas e
 * Spotify). Antes os dois principais ficavam fixos na mesma camada e na
 * mesma altura, um cobrindo o outro, e mediam a barra inferior mesmo
 * escondida/fora da rota, ignorando o afastamento dela da base.
 *
 * Agora: quem está ativo entra numa fila ordenada; o índice na fila vira
 * deslocamento vertical (empilha em vez de sobrepor). A variável CSS
 * `--active-mini-player-offset` acompanha a altura total da pilha para as
 * páginas expandirem o respiro inferior.
 */

/** Altura aproximada de um mini player + folga, para empilhar o próximo. */
export const MINI_PLAYER_STACK_STEP_PX = 84;

const activePlayers: string[] = [];
const listeners = new Set<() => void>();

function notify() {
  listeners.forEach((l) => l());
  if (typeof document !== 'undefined') {
    document.documentElement.style.setProperty(
      '--active-mini-player-offset',
      activePlayers.length > 0 ? `${activePlayers.length * 4.75}rem` : '0px',
    );
  }
}

export function registerMiniPlayer(id: string, active: boolean) {
  const i = activePlayers.indexOf(id);
  if (active && i < 0) {
    activePlayers.push(id);
    notify();
  } else if (!active && i >= 0) {
    activePlayers.splice(i, 1);
    notify();
  }
}

function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

/**
 * Registra o mini player enquanto ativo e devolve o deslocamento vertical
 * (px) dele na pilha: 0 para o primeiro, um degrau para cada um abaixo.
 */
export function useMiniPlayerStackOffset(id: string, active: boolean): number {
  useEffect(() => {
    registerMiniPlayer(id, active);
    return () => registerMiniPlayer(id, false);
  }, [id, active]);

  const index = useSyncExternalStore(
    subscribe,
    () => activePlayers.indexOf(id),
    () => -1,
  );
  return Math.max(0, index) * MINI_PLAYER_STACK_STEP_PX;
}

/**
 * Distância da base da janela até o topo da barra inferior VISÍVEL
 * (altura + afastamento da base + safe area, tudo medido no retângulo),
 * mais uma folga. Barra escondida (translate/opacity/pointer-events),
 * fora da viewport ou display:none não conta. 0 se não há barra visível.
 */
export function measureVisibleBottomNavOffset(gapPx = 12): number {
  if (typeof document === 'undefined') return 0;
  let offset = 0;
  document.querySelectorAll<HTMLElement>('[data-bottom-nav]').forEach((nav) => {
    const rect = nav.getBoundingClientRect();
    if (rect.height === 0 || rect.width === 0) return;
    if (rect.bottom <= 0 || rect.top >= window.innerHeight) return;
    const style = window.getComputedStyle(nav);
    if (
      style.display === 'none' ||
      style.visibility === 'hidden' ||
      style.pointerEvents === 'none' ||
      Number(style.opacity) < 0.05
    ) {
      return;
    }
    offset = Math.max(offset, window.innerHeight - rect.top);
  });
  return offset > 0 ? offset + gapPx : 0;
}

/**
 * Mede a barra inferior visível e remede em resize, rolagem (a barra some
 * ao rolar), mudança de classe/estilo da barra e troca de rota (deps).
 */
export function useBottomNavOffset(deps: unknown[] = []): number {
  const [offset, setOffset] = useState(0);

  useEffect(() => {
    let raf = 0;
    const medir = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => setOffset(measureVisibleBottomNavOffset()));
    };
    medir();
    const t1 = window.setTimeout(medir, 300);
    const t2 = window.setTimeout(medir, 700);

    const navs = Array.from(document.querySelectorAll<HTMLElement>('[data-bottom-nav]'));
    let ro: ResizeObserver | undefined;
    if ('ResizeObserver' in window) {
      ro = new ResizeObserver(medir);
      navs.forEach((n) => ro!.observe(n));
    }
    let mo: MutationObserver | undefined;
    if ('MutationObserver' in window) {
      mo = new MutationObserver(medir);
      navs.forEach((n) => mo!.observe(n, { attributes: true, attributeFilter: ['class', 'style'] }));
    }
    window.addEventListener('resize', medir);
    window.addEventListener('scroll', medir, { passive: true });
    return () => {
      cancelAnimationFrame(raf);
      window.clearTimeout(t1);
      window.clearTimeout(t2);
      ro?.disconnect();
      mo?.disconnect();
      window.removeEventListener('resize', medir);
      window.removeEventListener('scroll', medir);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);

  return offset;
}
