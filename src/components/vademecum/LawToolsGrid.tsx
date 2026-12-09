import { memo } from 'react';
import {
  Brain,
  ChevronRight,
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
 * 6 botões de Ferramentas da Lei no mesmo estilo de "Explorar Catálogo",
 * com ícone colorido à esquerda e seta à direita.
 */
const LawToolsGrid = ({ onSelect, accentColor }: LawToolsGridProps) => {
  return (
    <section aria-labelledby="law-tools-heading" className="px-2 sm:px-0 space-y-4">
      <div className="flex items-center justify-between px-1">
        <h3
          id="law-tools-heading"
          className="font-display text-foreground text-[18px] font-bold uppercase flex items-center gap-2"
        >
          <span
            className="w-1 h-5 rounded-full shrink-0"
            style={{ backgroundColor: accentColor || 'hsl(var(--primary))' }}
          />
          <span className="truncate">Ferramentas da Lei</span>
        </h3>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
        {LAW_TOOLS.map((item) => {
          const Icon = item.icon;
          return (
            <button
              key={item.key}
              type="button"
              onClick={() => onSelect(item.key)}
              className="min-h-[62px] sm:min-h-[66px] px-4 py-4 rounded-2xl bg-[#1C1C1E] border border-white/10 font-card text-[14px] font-medium text-white flex items-center justify-between gap-2 hover:bg-[#252528] active:scale-[0.98] transition-all cursor-pointer"
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <Icon
                  className="w-5 h-5 shrink-0"
                  strokeWidth={1.6}
                  style={{ color: item.cor }}
                />
                <span className="truncate">{item.label}</span>
              </div>
              <ChevronRight className="w-3.5 h-3.5 text-white/40 shrink-0" />
            </button>
          );
        })}
      </div>
    </section>
  );
};

export default memo(LawToolsGrid);
