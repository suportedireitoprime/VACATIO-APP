import { Check } from 'lucide-react';

interface NoticiaLidaTagProps {
  lida: boolean;
  compact?: boolean;
  className?: string;
}

/** Tag Lido ou Não lido da notícia, igual no desktop e no mobile. */
export function NoticiaLidaTag({ lida, compact = false, className = '' }: NoticiaLidaTagProps) {
  return (
    <span
      aria-label={lida ? 'Notícia já lida' : 'Notícia ainda não lida'}
      className={`inline-flex items-center gap-1 rounded-full border font-bold uppercase tracking-wider shrink-0 backdrop-blur-sm ${
        compact ? 'px-1.5 py-px text-[8.5px]' : 'px-2 py-0.5 text-[9.5px]'
      } ${
        lida
          ? 'bg-emerald-500/20 border-emerald-400/50 text-emerald-300'
          : 'bg-black/60 border-white/30 text-white/85'
      } ${className}`}
    >
      {lida ? (
        <Check className={compact ? 'w-2.5 h-2.5' : 'w-3 h-3'} strokeWidth={3} />
      ) : (
        <span className="w-1.5 h-1.5 rounded-full bg-blue-400" aria-hidden="true" />
      )}
      {lida ? 'Lido' : 'Não lido'}
    </span>
  );
}

export default NoticiaLidaTag;
