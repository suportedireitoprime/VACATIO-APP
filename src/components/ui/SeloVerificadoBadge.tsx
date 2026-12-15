import { BadgeCheck } from 'lucide-react';

export function SeloVerificadoBadge({ size = 16, title }: { size?: number; title?: string }) {
  return (
    <span title={title} aria-label={title} className="inline-flex shrink-0 text-sky-400">
      <BadgeCheck style={{ width: size, height: size }} />
    </span>
  );
}
