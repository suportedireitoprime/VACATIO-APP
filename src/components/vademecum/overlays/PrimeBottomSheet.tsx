import { useRef } from 'react';
import { createPortal } from 'react-dom';
import { motion, AnimatePresence, DragControls, useReducedMotion } from 'framer-motion';
import { useOverlayRegistration, Z_LAYERS, type OverlayLevel } from '@/lib/overlayStack';

interface PrimeBottomSheetProps {
  open: boolean;
  onClose: () => void;
  children: React.ReactNode;
  dragControls?: DragControls;
  className?: string;
  /** Camada nomeada (Z_LAYERS). Fundo neste valor, painel em +1. */
  level?: OverlayLevel;
  /** z-index explícito do fundo; painel fica em +1. Vence o level. */
  zIndex?: number;
  /**
   * fullscreen (padrão, compatível com o uso atual): painel cobre a tela.
   * sheet: painel ancorado embaixo (máx. 92dvh) e o fundo escuro fica
   * tocável para fechar.
   */
  variant?: 'fullscreen' | 'sheet';
}

/**
 * Base de sheet sobre a pilha central de overlays: voltar do Android e
 * Escape fecham só o topo, trava de rolagem com contagem, foco preso no
 * painel e devolvido a quem abriu. Sem listener próprio duplicado.
 */
export function PrimeBottomSheet({
  open,
  onClose,
  children,
  dragControls,
  className = '',
  level,
  zIndex,
  variant = 'fullscreen',
}: PrimeBottomSheetProps) {
  const shouldReduceMotion = useReducedMotion();
  const modalRef = useRef<HTMLDivElement>(null);
  const baseZ = zIndex ?? Z_LAYERS[level ?? 'overlay'];

  useOverlayRegistration(open, onClose, { containerRef: modalRef });

  return createPortal(
    <AnimatePresence>
      {open && (
        <>
          {/* Backdrop escuro (sem backdrop-blur para manter 60/120 FPS no slide-up) */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: shouldReduceMotion ? 0 : 0.2, ease: 'easeOut' }}
            onClick={(e) => { e.stopPropagation(); onClose(); }}
            style={{ zIndex: baseZ, willChange: 'opacity' }}
            className="fixed inset-0 bg-black/80 touch-none"
            aria-hidden
          />

          {/* Painel Principal */}
          <motion.div
            ref={modalRef}
            role="dialog"
            aria-modal="true"
            tabIndex={-1}
            initial={{ y: '100%' }}
            animate={{ y: 0 }}
            exit={{ y: '100%' }}
            transition={{
              duration: shouldReduceMotion ? 0 : 0.26,
              ease: [0.32, 0.72, 0, 1],
            }}
            drag={dragControls ? 'y' : false}
            dragControls={dragControls}
            dragListener={false}
            dragConstraints={{ top: 0, bottom: 0 }}
            dragElastic={0.2}
            onDragEnd={(_, info) => { if (info.offset.y > 100 || info.velocity.y > 500) onClose(); }}
            style={{
              willChange: 'transform',
              backfaceVisibility: 'hidden',
              contain: 'layout style',
              zIndex: baseZ + 1,
            }}
            className={`fixed flex flex-col bg-background overscroll-none outline-none ${
              variant === 'sheet'
                ? 'inset-x-0 bottom-0 max-h-[92dvh] overflow-y-auto rounded-t-3xl'
                : 'inset-0'
            } ${className}`}
          >
            {children}
          </motion.div>
        </>
      )}
    </AnimatePresence>,
    document.body
  );
}
