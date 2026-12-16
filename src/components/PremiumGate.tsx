import { createPortal } from 'react-dom';
import { motion } from 'framer-motion';
import PlanoCompletoPaywall, {
  type PremiumFeatureKey,
} from '@/components/planos/PlanoCompletoPaywall';
import { useOverlayRegistration } from '@/lib/overlayStack';

export type { PremiumFeatureKey };

interface PremiumGateProps {
  open: boolean;
  onClose: () => void;
  feature?: PremiumFeatureKey;
  title?: string;
  description?: string;
  usageLabel?: string;
  onListenExample?: () => void;
  onLibraryExample?: () => void;
}

/**
 * Porta Premium única do app.
 * Ao clicar numa função Premium, abre a tela Plano completo
 * contextualizada por aquela função, igual à referência aprovada.
 */
export default function PremiumGate({
  open,
  onClose,
  feature = 'default',
  title,
  description,
  usageLabel,
  onListenExample,
  onLibraryExample,
}: PremiumGateProps) {
  useOverlayRegistration(open, onClose, { lockScroll: false, manageFocus: false });

  if (!open) return null;

  return createPortal(
    <motion.div
      role="dialog"
      aria-modal="true"
      aria-label="Plano completo"
      initial={{ opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 18 }}
      transition={{ duration: 0.24, ease: [0.32, 0.72, 0, 1] }}
      className="fixed inset-0 z-[10050] bg-[#0b0709]"
    >
      <PlanoCompletoPaywall
        feature={feature}
        title={title}
        description={description}
        usageLabel={usageLabel}
        onClose={onClose}
        onPurchaseSuccess={onClose}
        onListenExample={onListenExample}
        onLibraryExample={onLibraryExample}
      />
    </motion.div>,
    document.body,
  );
}
