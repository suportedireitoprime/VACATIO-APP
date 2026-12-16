import { useEffect, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import { useLocation, useNavigate } from 'react-router-dom';
import RouteSkeleton from '@/components/ui/RouteSkeleton';
import { useIsDesktop } from '@/hooks/use-desktop';

/**
 * Feedback instantâneo de navegação, desktop e mobile.
 *
 * Erro anterior: o skeleton só existia no Suspense, enquanto o chunk da rota
 * baixava. Como as rotas principais já vêm pré-carregadas, clicar numa lei
 * não mostrava skeleton nenhum: a tela antiga ficava parada durante a
 * renderização pesada da tela nova e parecia travada.
 *
 * Ajuste: destino conhecido (link interno ou data-route) pinta o skeleton da
 * rota no pointerdown do mouse e, no clique/toque, o clique original só é
 * liberado depois de dois quadros, com o skeleton já pintado. Assim a
 * renderização pesada nunca bloqueia o primeiro feedback. Botão sem destino
 * conhecido ganha barra de progresso imediata no pointerdown.
 */
export default function InstantRouteFeedback() {
  const location = useLocation();
  const navigate = useNavigate();
  const isDesktop = useIsDesktop();
  const [pendingPath, setPendingPath] = useState<string | null>(null);
  const [pressed, setPressed] = useState(false);
  const bypassRef = useRef<HTMLElement | null>(null);
  const startRef = useRef<{ x: number; y: number; path: string | null } | null>(null);
  const clearTimerRef = useRef<number | null>(null);
  const locationRef = useRef(location.pathname + location.search);
  locationRef.current = location.pathname + location.search;

  const destinationOf = (target: EventTarget | null): { el: HTMLElement; path: string } | null => {
    const el = (target as HTMLElement)?.closest?.('a[href], [data-route]') as HTMLElement | null;
    if (!el || el.closest('[data-no-skeleton]')) return null;
    const raw = el.getAttribute('data-route') || el.getAttribute('href') || '';
    if (!raw || raw.startsWith('#') || raw.startsWith('mailto:') || raw.startsWith('tel:')) return null;
    if (el instanceof HTMLAnchorElement) {
      if (el.target && el.target !== '_self') return null;
      if (el.hasAttribute('download')) return null;
      if (el.origin !== window.location.origin) return null;
    }
    let path = raw;
    try {
      const url = new URL(raw, window.location.href);
      if (url.origin !== window.location.origin) return null;
      path = url.pathname + url.search;
    } catch { return null; }
    if (path === locationRef.current) return null;
    return { el, path };
  };

  const scheduleClear = (ms: number) => {
    if (clearTimerRef.current) window.clearTimeout(clearTimerRef.current);
    clearTimerRef.current = window.setTimeout(() => {
      setPendingPath(null);
      setPressed(false);
    }, ms);
  };

  useEffect(() => {
    const onPointerDown = (e: PointerEvent) => {
      if (e.button !== 0 && e.pointerType === 'mouse') return;
      const dest = destinationOf(e.target);
      startRef.current = { x: e.clientX, y: e.clientY, path: dest?.path ?? null };
      if (dest && e.pointerType !== 'touch') {
        // Mouse/caneta: skeleton já no apertar, antes do clique soltar.
        flushSync(() => setPendingPath(dest.path));
        scheduleClear(5000);
        return;
      }
      const interactive = (e.target as HTMLElement)?.closest?.(
        'button, a[href], [role="button"], [data-route]',
      ) as HTMLElement | null;
      if (!interactive || interactive.closest('[data-no-skeleton]')) return;
      if ((interactive as HTMLButtonElement).disabled) return;
      // Toque e botão sem destino: barra imediata, sem bloquear a rolagem.
      setPressed(true);
      scheduleClear(900);
    };

    const onPointerMove = (e: PointerEvent) => {
      const start = startRef.current;
      if (!start) return;
      if (Math.hypot(e.clientX - start.x, e.clientY - start.y) > 14) {
        // Virou rolagem/arrastar: não é clique, some o feedback.
        startRef.current = null;
        setPendingPath(null);
        setPressed(false);
      }
    };

    const onPointerCancel = () => {
      startRef.current = null;
      setPendingPath(null);
      setPressed(false);
    };

    const onClick = (e: MouseEvent) => {
      const target = e.target as HTMLElement;
      if (bypassRef.current && target.closest?.('a[href], [data-route]') === bypassRef.current) {
        bypassRef.current = null;
        return;
      }
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
      const dest = destinationOf(e.target);
      if (!dest) return;
      // Segura o clique, pinta o skeleton por dois quadros e só então libera
      // o clique original, preservando haptic, recente e demais efeitos.
      e.preventDefault();
      e.stopPropagation();
      flushSync(() => {
        setPendingPath(dest.path);
        setPressed(false);
      });
      scheduleClear(6000);
      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          bypassRef.current = dest.el;
          const replay = new MouseEvent('click', { bubbles: true, cancelable: true, view: window });
          dest.el.dispatchEvent(replay);
          bypassRef.current = null;
          if (!replay.defaultPrevented && dest.el instanceof HTMLAnchorElement) {
            replay.preventDefault();
            navigate(dest.path);
          }
        });
      });
    };

    document.addEventListener('pointerdown', onPointerDown, { capture: true, passive: true });
    document.addEventListener('pointermove', onPointerMove, { capture: true, passive: true });
    document.addEventListener('pointercancel', onPointerCancel, { capture: true, passive: true });
    document.addEventListener('click', onClick, { capture: true });
    return () => {
      document.removeEventListener('pointerdown', onPointerDown, { capture: true });
      document.removeEventListener('pointermove', onPointerMove, { capture: true });
      document.removeEventListener('pointercancel', onPointerCancel, { capture: true });
      document.removeEventListener('click', onClick, { capture: true });
      if (clearTimerRef.current) window.clearTimeout(clearTimerRef.current);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [navigate]);

  // Rota trocou e pintou: skeleton de transição sai, o da própria tela assume.
  useEffect(() => {
    if (!pendingPath) return;
    const id = requestAnimationFrame(() => {
      requestAnimationFrame(() => setPendingPath(null));
    });
    return () => cancelAnimationFrame(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [location.key]);

  return (
    <>
      {pressed && !pendingPath && (
        <div aria-hidden="true" className="pointer-events-none fixed inset-x-0 top-0 z-[200] h-[3px] overflow-hidden">
          <div className="h-full w-1/3 animate-[vacatio-route-progress_0.7s_ease-out_forwards] bg-primary" />
          <style>{'@keyframes vacatio-route-progress{from{transform:translateX(-100%)}to{transform:translateX(300%)}}'}</style>
        </div>
      )}
      {pendingPath && (
        <div className="pointer-events-none fixed inset-0 z-[190] overflow-hidden bg-background">
          <RouteSkeleton pathname={pendingPath} desktop={isDesktop} />
        </div>
      )}
    </>
  );
}
