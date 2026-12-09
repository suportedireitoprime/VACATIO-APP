import { memo } from 'react';
import { createPortal } from 'react-dom';
import {
  Brain,
  FileText,
  Headphones,
  Heart,
  Layers,
  Pencil,
  StickyNote,
  Target,
  type LucideIcon,
} from 'lucide-react';
import { shade } from '@/lib/leiTheme';

export type LawToolKey =
  | 'audioleis'
  | 'licoes'
  | 'flashcards'
  | 'questoes'
  | 'favoritos'
  | 'anotacoes'
  | 'mapas'
  | 'resumos';

export interface LawToolsGridProps {
  onSelect: (tool: LawToolKey) => void;
  accentColor?: string;
}

interface ToolItem {
  key: LawToolKey;
  label: string;
  icon: LucideIcon;
  cor: string;
}

const LAW_TOOLS: readonly ToolItem[] = [
  { key: 'audioleis', label: 'AudioLeis', icon: Headphones, cor: '#EF4444' },
  { key: 'licoes', label: 'Lições', icon: Pencil, cor: '#38BDF8' },
  { key: 'flashcards', label: 'Flashcards', icon: Layers, cor: '#10B981' },
  { key: 'questoes', label: 'Questões', icon: Target, cor: '#F59E0B' },
  { key: 'favoritos', label: 'Favoritos', icon: Heart, cor: '#E11D48' },
  { key: 'anotacoes', label: 'Anotações', icon: StickyNote, cor: '#8B5CF6' },
  { key: 'mapas', label: 'Mapas', icon: Brain, cor: '#06B6D4' },
  { key: 'resumos', label: 'Resumos', icon: FileText, cor: '#3B82F6' },
] as const;

/**
 * Marcadores de pasta verticais (divisórias de Vade Mecum) fixados na borda direita,
 * de cima até embaixo, com texto na vertical.
 */
const LawToolsGrid = ({ onSelect }: LawToolsGridProps) => {
  if (typeof document === 'undefined') return null;

  return createPortal(
    <aside
      aria-label="Ferramentas da Lei"
      className="fixed right-0 top-[calc(var(--sai-top,0px)+4.5rem)] bottom-[calc(var(--sai-bottom,0px)+1rem)] z-[90] flex flex-col justify-between gap-1 pointer-events-none"
    >
      {LAW_TOOLS.map((item) => {
        const Icon = item.icon;
        return (
          <button
            key={item.key}
            type="button"
            onClick={() => onSelect(item.key)}
            title={item.label}
            aria-label={item.label}
            style={{
              background: `linear-gradient(135deg, ${item.cor} 0%, ${shade(item.cor, -0.38)} 100%)`,
            }}
            className="pointer-events-auto flex-1 min-h-0 flex flex-col items-center justify-center gap-1 w-8 sm:w-9 px-1 py-1.5 rounded-l-lg border-y border-l border-white/25 text-white shadow-[-3px_3px_10px_rgba(0,0,0,0.45)] active:scale-95 transition-transform cursor-pointer"
          >
            <Icon className="w-3.5 h-3.5 shrink-0 drop-shadow-sm" strokeWidth={2.2} />
            <span
              style={{ writingMode: 'vertical-rl', transform: 'rotate(180deg)' }}
              className="text-[9px] font-bold uppercase tracking-wider leading-none drop-shadow-sm truncate"
            >
              {item.label}
            </span>
          </button>
        );
      })}
    </aside>,
    document.body,
  );
};

export default memo(LawToolsGrid);
