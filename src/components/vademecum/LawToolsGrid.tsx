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

interface FolderToolItem {
  key: LawToolKey;
  label: string;
  sublabel: string;
  icon: LucideIcon;
  cor: string;
}

const LAW_FOLDER_TOOLS: readonly FolderToolItem[] = [
  { key: 'audioleis', label: 'AudioLeis', sublabel: 'Ouça os artigos', icon: Headphones, cor: '#EF4444' },
  { key: 'licoes', label: 'Lições', sublabel: 'Estudo guiado', icon: Pencil, cor: '#38BDF8' },
  { key: 'flashcards', label: 'Flashcards', sublabel: 'Memorização rápida', icon: Layers, cor: '#10B981' },
  { key: 'questoes', label: 'Questões', sublabel: 'Pratique agora', icon: Target, cor: '#F59E0B' },
  { key: 'mapas', label: 'Mapas', sublabel: 'Mapas mentais', icon: Brain, cor: '#06B6D4' },
  { key: 'resumos', label: 'Resumos', sublabel: 'Síntese objetiva', icon: FileText, cor: '#3B82F6' },
] as const;

/**
 * Cards em formato de pasta (com aba superior / orelha de fichário) para as funções da lei.
 */
const LawToolsGrid = ({ onSelect, accentColor }: LawToolsGridProps) => {
  return (
    <section aria-labelledby="law-tools-heading" className="px-2 sm:px-0">
      <div className="flex items-center justify-between mb-3 px-1">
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

      <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
        {LAW_FOLDER_TOOLS.map((item) => {
          const Icon = item.icon;
          const tabColor = shade(item.cor, -0.15);

          return (
            <button
              key={item.key}
              type="button"
              onClick={() => onSelect(item.key)}
              className="group relative pt-2.5 text-left active:scale-[0.97] transition-transform cursor-pointer"
            >
              {/* Orelhinha / aba superior da pasta */}
              <div
                className="absolute top-0 left-0 h-3 w-16 rounded-t-xl border-t border-x border-white/20 flex items-center px-2.5"
                style={{
                  background: `linear-gradient(135deg, ${item.cor}, ${tabColor})`,
                }}
              >
                <span className="w-6 h-[2px] rounded-full bg-white/55" />
              </div>

              {/* Corpo da pasta */}
              <div
                className="relative rounded-2xl rounded-tl-none bg-[#1C1C1E] border border-white/12 p-3.5 shadow-[0_8px_20px_rgba(0,0,0,0.4)] overflow-hidden group-hover:bg-[#242428] transition-colors"
                style={{
                  borderTopColor: `${item.cor}66`,
                }}
              >
                <div
                  className="pointer-events-none absolute -right-4 -bottom-4 w-20 h-20 rounded-full opacity-20"
                  style={{
                    background: `radial-gradient(circle, ${item.cor} 0%, transparent 70%)`,
                  }}
                />

                <div className="relative z-10 flex items-center justify-between gap-2 mb-2.5">
                  <div
                    className="w-9 h-9 rounded-xl flex items-center justify-center border border-white/15 shrink-0"
                    style={{
                      background: `linear-gradient(145deg, ${item.cor}33, ${item.cor}14)`,
                    }}
                  >
                    <Icon className="w-5 h-5" style={{ color: item.cor }} strokeWidth={1.8} />
                  </div>
                  <ChevronRight className="w-4 h-4 text-white/35 group-hover:text-white/70 transition-colors shrink-0" />
                </div>

                <p className="relative z-10 font-card text-[14px] font-semibold text-white truncate leading-tight">
                  {item.label}
                </p>
                <p className="relative z-10 font-body text-[11.5px] text-white/55 truncate mt-0.5">
                  {item.sublabel}
                </p>
              </div>
            </button>
          );
        })}
      </div>
    </section>
  );
};

export default memo(LawToolsGrid);
