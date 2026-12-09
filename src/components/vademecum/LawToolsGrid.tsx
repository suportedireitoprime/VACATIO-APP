import { memo } from 'react';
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

const SPARKLES = [
  { left: '24%', size: 2, offset: 0, dur: 2.4 },
  { left: '52%', size: 2.5, offset: 0.7, dur: 2.8 },
  { left: '76%', size: 2, offset: 1.3, dur: 2.6 },
] as const;

const LawToolsGrid = ({ onSelect, accentColor }: LawToolsGridProps) => {
  return (
    <section aria-labelledby="law-tools-heading" className="px-2 sm:px-0">
      <div className="flex items-center justify-between mb-2.5 px-1">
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

      <div className="grid grid-cols-4 md:grid-cols-8 gap-3">
        {LAW_TOOLS.map((item, idx) => {
          const Icon = item.icon;
          const glowLight = shade(item.cor, 0.5);
          const glowBright = shade(item.cor, 0.7);
          const glowSparkle = shade(item.cor, 0.75);

          return (
            <button
              key={item.key}
              type="button"
              onClick={() => onSelect(item.key)}
              className="flex flex-col items-center gap-1.5 group active:scale-95 transition-transform cursor-pointer"
            >
              <div
                className="gpu-contain relative w-full max-w-[74px] aspect-[1/1.04] min-h-[60px] rounded-2xl flex items-center justify-center text-white shadow-[0_8px_18px_rgba(0,0,0,0.45),inset_0_1px_1px_rgba(255,255,255,0.35)] border border-white/20 overflow-hidden"
                style={{
                  background: `linear-gradient(155deg, ${shade(item.cor, -0.05)} 0%, ${shade(item.cor, -0.22)} 48%, ${shade(item.cor, -0.58)} 100%)`,
                }}
              >
                <span className="pointer-events-none absolute inset-x-0 top-0 h-1/2 bg-gradient-to-b from-white/20 to-transparent" />
                <span
                  className="pointer-events-none absolute inset-x-0 bottom-0 h-7"
                  style={{
                    background: `linear-gradient(to top, ${glowLight}77, transparent)`,
                  }}
                />
                <span
                  style={{
                    background: `linear-gradient(to right, transparent, ${glowBright}, transparent)`,
                    animation: `vacatio-horizon-pulse 2.6s ease-in-out ${(idx * 0.15).toFixed(2)}s infinite`,
                    willChange: 'transform, opacity',
                  }}
                  className="pointer-events-none absolute inset-x-1.5 bottom-0 h-[2px] rounded-full opacity-80"
                />
                {SPARKLES.map((p, pIdx) => (
                  <span
                    key={pIdx}
                    style={{
                      left: p.left,
                      bottom: '2px',
                      width: p.size,
                      height: p.size,
                      backgroundColor: glowSparkle,
                      animation: `vacatio-sparkle-rise ${p.dur}s ease-out ${(idx * 0.2 + p.offset).toFixed(2)}s infinite`,
                      willChange: 'transform, opacity',
                    }}
                    className="pointer-events-none absolute rounded-full opacity-0"
                  />
                ))}
                <Icon className="relative z-10 w-6 h-6 text-white drop-shadow-[0_2px_4px_rgba(0,0,0,0.45)]" strokeWidth={2} />
              </div>

              <span className="text-[11.5px] sm:text-xs font-medium text-white/80 truncate w-full text-center">
                {item.label}
              </span>
            </button>
          );
        })}
      </div>
    </section>
  );
};

export default memo(LawToolsGrid);
