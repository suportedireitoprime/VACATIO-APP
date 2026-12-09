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
  shortLabel: string;
  icon: LucideIcon;
  cor: string;
}

const LAW_TOOLS: readonly ToolItem[] = [
  { key: 'audioleis', label: 'AudioLeis', shortLabel: 'Áudio', icon: Headphones, cor: '#EF4444' },
  { key: 'licoes', label: 'Lições', shortLabel: 'Lições', icon: Pencil, cor: '#38BDF8' },
  { key: 'flashcards', label: 'Flashcards', shortLabel: 'Cards', icon: Layers, cor: '#10B981' },
  { key: 'questoes', label: 'Questões', shortLabel: 'Quest.', icon: Target, cor: '#F59E0B' },
  { key: 'favoritos', label: 'Favoritos', shortLabel: 'Fav.', icon: Heart, cor: '#E11D48' },
  { key: 'anotacoes', label: 'Anotações', shortLabel: 'Notas', icon: StickyNote, cor: '#8B5CF6' },
  { key: 'mapas', label: 'Mapas', shortLabel: 'Mapas', icon: Brain, cor: '#06B6D4' },
  { key: 'resumos', label: 'Resumos', shortLabel: 'Resum.', icon: FileText, cor: '#3B82F6' },
] as const;

/**
 * Teste: Ferramentas da Lei em formato de marcadores de pasta (divisórias de Vade Mecum)
 * fixados na borda direita da tela, de cima para baixo.
 */
const LawToolsGrid = ({ onSelect }: LawToolsGridProps) => {
  if (typeof document === 'undefined') return null;

  return createPortal(
    <aside
      aria-label="Ferramentas da Lei"
      className="fixed right-0 top-[calc(var(--sai-top,0px)+5.5rem)] bottom-[calc(var(--sai-bottom,0px)+1.5rem)] z-[90] flex flex-col justify-center gap-1.5 pointer-events-none"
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
              background: `linear-gradient(135deg, ${item.cor} 0%, ${shade(item.cor, -0.35)} 100%)`,
            }}
            className="pointer-events-auto group flex flex-col items-center justify-center gap-0.5 w-11 sm:w-12 py-2 pl-1.5 pr-1 rounded-l-xl border-y border-l border-white/25 text-white shadow-[-4px_4px_12px_rgba(0,0,0,0.45)] hover:w-14 active:scale-95 transition-all duration-200 cursor-pointer"
          >
            <Icon className="w-4 h-4 shrink-0 drop-shadow-sm" strokeWidth={2.1} />
            <span className="text-[8.5px] font-bold uppercase tracking-tight leading-none drop-shadow-sm truncate max-w-full">
              {item.shortLabel}
            </span>
          </button>
        );
      })}
    </aside>,
    document.body,
  );
};

export default memo(LawToolsGrid);
