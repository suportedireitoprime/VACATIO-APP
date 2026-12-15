import { useEffect, useRef, useSyncExternalStore, type RefObject } from 'react';

/**
 * Pilha central de overlays + escala de camadas nomeada.
 *
 * Antes cada sheet/modal resolvia sozinho: voltar do Android ignorava painel
 * aberto (ou fechava e navegava junto), Escape fechava vários de uma vez,
 * trava de rolagem era desligada pelo primeiro que fechasse e filho nascia
 * atrás do pai por z-index solto. Aqui:
 *
 * - Todo overlay aberto se registra (useOverlayRegistration). Voltar do
 *   Android (useNativePermissions) e Escape consultam a pilha e fecham SÓ o
 *   topo.
 * - Trava de rolagem do fundo com contagem única (acquireScrollLock), a mesma
 *   usada por useBodyScrollLock, então empilhar não destrava cedo.
 * - Foco entra no painel ao abrir, Tab fica preso nele enquanto ele é o topo
 *   e o foco volta para quem abriu ao fechar.
 * - Camadas têm nome (Z_LAYERS). Primitivas ui/* aceitam `level`/`zIndex` e
 *   aplicam no fundo E no conteúdo.
 *
 * Valores escolhidos para conviver com o legado: a barra inferior é z-50, o
 * artigo aberto é 9999 e PremiumGate/Grafo são 10050. Por isso overlayChild
 * (filho de outro overlay, ex.: Baixar/Grifar sobre o artigo) fica em 10000 e
 * critical (confirmação que precisa ficar acima de tudo) em 10100.
 */
export const Z_LAYERS = {
  /** Barra de navegação inferior. */
  nav: 50,
  /** Mini players flutuantes: acima da barra, abaixo de qualquer overlay. */
  miniPlayer: 55,
  /** Sheet/diálogo/drawer comum. Fundo neste valor, conteúdo em +1. */
  overlay: 100,
  /** Overlay aberto de dentro de outro overlay (acima do artigo, 9999). */
  overlayChild: 10000,
  /** Confirmação crítica (alert-dialog), acima de PremiumGate/Grafo (10050). */
  critical: 10100,
} as const;

export type OverlayLevel = keyof typeof Z_LAYERS;

/** zIndex explícito vence; senão resolve pelo nível nomeado. */
export function resolveZIndex(level?: OverlayLevel, zIndex?: number): number {
  return zIndex ?? Z_LAYERS[level ?? 'overlay'];
}

interface OverlayEntry {
  id: number;
  close: () => void;
  /** false = voltar/Escape não fecham (e não vazam para quem está embaixo). */
  dismissible: boolean;
  /**
   * false = quem trata Escape é a própria primitiva (Radix/vaul já fecham só
   * a camada do topo e disparam onEscapeKeyDown). A pilha deixa o evento
   * passar; o voltar do Android continua fechando pela pilha.
   */
  handleEscape: boolean;
}

const stack: OverlayEntry[] = [];
const listeners = new Set<() => void>();
let nextId = 1;
let escapeListenerInstalled = false;

function notify() {
  listeners.forEach((l) => l());
}

function onEscapeKeyDown(e: KeyboardEvent) {
  if (e.key !== 'Escape' || stack.length === 0) return;
  const top = stack[stack.length - 1];
  // Radix/vaul no topo: deixa o evento seguir para a primitiva fechar a
  // camada dela (só a do topo). Se há sheet customizado por cima, o topo é
  // ele e o evento é contido aqui, sem fechar o de baixo junto.
  if (top.handleEscape === false) return;
  e.preventDefault();
  e.stopPropagation();
  if (top.dismissible) top.close();
}

function ensureEscapeListener() {
  if (escapeListenerInstalled || typeof window === 'undefined') return;
  // Captura na window: roda antes dos listeners de document das primitivas,
  // então fechar o topo não dispara o Escape de quem está embaixo.
  window.addEventListener('keydown', onEscapeKeyDown, true);
  escapeListenerInstalled = true;
}

export interface RegisterOverlayOptions {
  dismissible?: boolean;
  handleEscape?: boolean;
}

/** Registra um overlay aberto. Retorna a função para desregistrar. */
export function registerOverlay(
  close: () => void,
  options: RegisterOverlayOptions = {},
): () => void {
  ensureEscapeListener();
  const entry: OverlayEntry = {
    id: nextId++,
    close,
    dismissible: options.dismissible ?? true,
    handleEscape: options.handleEscape ?? true,
  };
  stack.push(entry);
  notify();
  return () => {
    const i = stack.indexOf(entry);
    if (i >= 0) {
      stack.splice(i, 1);
      notify();
    }
  };
}

/**
 * Fecha só o overlay do topo. Retorna true se havia overlay (mesmo que ele
 * não seja dispensável: nesse caso o voltar é consumido e não navega).
 * É o que o voltar do Android consulta antes de navegar/sair.
 */
export function closeTopOverlay(): boolean {
  const top = stack[stack.length - 1];
  if (!top) return false;
  if (top.dismissible) top.close();
  return true;
}

export function getOverlayCount(): number {
  return stack.length;
}

export function subscribeOverlayStack(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

/** Quantos overlays registrados estão abertos (reativo). */
export function useOverlayCount(): number {
  return useSyncExternalStore(subscribeOverlayStack, getOverlayCount, () => 0);
}

/** true se há qualquer overlay registrado aberto (mini players se escondem). */
export function useHasOpenOverlay(): boolean {
  return useOverlayCount() > 0;
}

// ---------------------------------------------------------------------------
// Trava de rolagem do fundo, com contagem única para o app inteiro.
// ---------------------------------------------------------------------------

let lockCount = 0;
let savedScrollStyles: { overflow: string; touchAction: string; overscroll: string } | null = null;

export function acquireScrollLock(): () => void {
  if (typeof document === 'undefined') return () => {};
  lockCount += 1;
  if (lockCount === 1) {
    const b = document.body;
    savedScrollStyles = {
      overflow: b.style.overflow,
      touchAction: b.style.touchAction,
      overscroll: b.style.overscrollBehavior,
    };
    b.style.overflow = 'hidden';
    b.style.touchAction = 'none';
    b.style.overscrollBehavior = 'none';
    document.documentElement.style.overflow = 'hidden';
  }
  let released = false;
  return () => {
    if (released) return;
    released = true;
    lockCount = Math.max(0, lockCount - 1);
    if (lockCount === 0 && savedScrollStyles) {
      const b = document.body;
      b.style.overflow = savedScrollStyles.overflow === 'hidden' ? '' : savedScrollStyles.overflow;
      b.style.touchAction = savedScrollStyles.touchAction === 'none' ? '' : savedScrollStyles.touchAction;
      b.style.overscrollBehavior =
        savedScrollStyles.overscroll === 'none' ? '' : savedScrollStyles.overscroll;
      document.documentElement.style.overflow = '';
      savedScrollStyles = null;
    }
  };
}

// ---------------------------------------------------------------------------
// Hook de registro para sheets/modais customizados (e primitivas ui/*).
// ---------------------------------------------------------------------------

const FOCUSABLE_SELECTOR = [
  'a[href]',
  'button:not([disabled])',
  'input:not([disabled])',
  'select:not([disabled])',
  'textarea:not([disabled])',
  '[tabindex]:not([tabindex="-1"])',
].join(',');

export interface UseOverlayRegistrationOptions extends RegisterOverlayOptions {
  /** Painel do overlay: recebe foco ao abrir e prende o Tab enquanto é o topo. */
  containerRef?: RefObject<HTMLElement | null>;
  /** Travar a rolagem do fundo (contagem). Default true; primitivas Radix/vaul já travam. */
  lockScroll?: boolean;
  /** Mover/prender/retornar foco. Default: true quando há containerRef. */
  manageFocus?: boolean;
}

/**
 * Registra o overlay na pilha enquanto `open`. Com containerRef, também
 * trava rolagem, foca o painel (ou [data-autofocus]/primeiro focável),
 * prende o Tab e devolve o foco a quem abriu ao fechar.
 */
export function useOverlayRegistration(
  open: boolean,
  onClose: () => void,
  options: UseOverlayRegistrationOptions = {},
) {
  const { containerRef, dismissible, handleEscape } = options;
  const lockScroll = options.lockScroll ?? true;
  const manageFocus = options.manageFocus ?? !!containerRef;

  // onClose sempre atual sem re-registrar (re-registrar mudaria a ordem da pilha).
  const closeRef = useRef(onClose);
  closeRef.current = onClose;
  const entryIdRef = useRef<number | null>(null);

  useEffect(() => {
    // === true de propósito: há chamada legada com argumentos invertidos
    // (useEscapeKey(onClose, open)) que não pode registrar overlay fantasma.
    if (open !== true) return;
    const before = stack.length;
    const unregister = registerOverlay(
      () => { if (typeof closeRef.current === 'function') closeRef.current(); },
      { dismissible, handleEscape },
    );
    entryIdRef.current = stack[before]?.id ?? null;
    const releaseScroll = lockScroll ? acquireScrollLock() : null;
    return () => {
      unregister();
      entryIdRef.current = null;
      releaseScroll?.();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, lockScroll, dismissible, handleEscape]);

  useEffect(() => {
    if (open !== true || !manageFocus || !containerRef) return;
    const container = containerRef.current;
    const previouslyFocused =
      document.activeElement instanceof HTMLElement &&
      !(container && container.contains(document.activeElement))
        ? document.activeElement
        : null;

    const focusTimer = window.setTimeout(() => {
      const el = containerRef.current;
      if (!el || el.contains(document.activeElement)) return;
      const target =
        el.querySelector<HTMLElement>('[data-autofocus]') ??
        el.querySelector<HTMLElement>(FOCUSABLE_SELECTOR) ??
        el;
      target.focus({ preventScroll: true });
    }, 60);

    const onTab = (e: KeyboardEvent) => {
      if (e.key !== 'Tab') return;
      // Só o topo prende o foco; overlay de baixo não disputa o Tab.
      if (stack[stack.length - 1]?.id !== entryIdRef.current) return;
      const el = containerRef.current;
      if (!el) return;
      const focusables = Array.from(el.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR)).filter(
        (n) => n.offsetParent !== null || n === document.activeElement,
      );
      if (focusables.length === 0) {
        e.preventDefault();
        el.focus({ preventScroll: true });
        return;
      }
      const first = focusables[0];
      const last = focusables[focusables.length - 1];
      if (e.shiftKey && (document.activeElement === first || !el.contains(document.activeElement))) {
        e.preventDefault();
        last.focus({ preventScroll: true });
      } else if (!e.shiftKey && (document.activeElement === last || !el.contains(document.activeElement))) {
        e.preventDefault();
        first.focus({ preventScroll: true });
      }
    };
    window.addEventListener('keydown', onTab, true);

    return () => {
      window.clearTimeout(focusTimer);
      window.removeEventListener('keydown', onTab, true);
      if (previouslyFocused && document.contains(previouslyFocused)) {
        previouslyFocused.focus({ preventScroll: true });
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, manageFocus]);
}
