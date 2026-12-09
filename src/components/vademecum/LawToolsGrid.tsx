import { memo } from 'react';
import {
  Brain,
  FileText,
  Headphones,
  Layers,
  Pencil,
  Target,
  type LucideIcon,
} from 'lucide-react';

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
  { key: 'mapas', label: 'Mapas', icon: Brain, cor: '#06B6D4' },
  { key: 'resumos', label: 'Resumos', icon: FileText, cor: '#3B82F6' },
] as const;

/**
 * Strip horizontal compacto e nativo com as 6 ferramentas da lei.
 * Ocupa apenas uma linha para que os artigos fiquem imediatamente visíveis na tela.
 */
const LawToolsGrid = ({ onSelect, accentColor }: LawToolsGridProps) => {
  return (
    <section aria-label="Ferramentas da Lei" className="-mx-2 sm:-mx-4 md:-mx-6">
      <div className="flex items-center gap-2 overflow-x-auto no-scrollbar px-4 sm:px-6 md:px-8 py-1 snap-x snap-mandatory">
        {LAW_TOOLS.map((item) => {
          const Icon = item.icon;
          return (
            <button
              key={item.key}
              type="button"
              onClick={() => onSelect(item.key)}
              className="snap-start shrink-0 min-h-[44px] px-3.5 py-2 rounded-full bg-[#1C1C1E] hover:bg-[#252528] border border-white/10 flex items-center gap-2 text-[12.5px] font-card font-medium text-white active:scale-95 transition-transform cursor-pointer"
            >
              <Icon
                className="w-4 h-4 shrink-0"
                strokeWidth={1.9}
                style={{ color: accentColor || item.cor }}
              />
              <span className="whitespace-nowrap">{item.label}</span>
            </button>
          );
        })}
      </div>
    </section>
  );
};

export default memo(LawToolsGrid);
