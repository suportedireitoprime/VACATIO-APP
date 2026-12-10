import { memo } from 'react';
import { ChevronRight } from 'lucide-react';
import { styleForArea } from '@/lib/bibliotecaIcons';
import { haptic } from '@/lib/nativeHaptics';

export interface BibliotecaAreaResumo {
  name: string;
  capa?: string;
  count: number;
}

interface BibliotecaAreasListProps {
  materias: BibliotecaAreaResumo[];
  onSelectArea: (areaName: string) => void;
}

/**
 * Lista agrupada das Áreas do Direito na Biblioteca (mesmo padrão da Home),
 * abrindo o sheet de livros da área correspondente ao tocar.
 */
const BibliotecaAreasList = ({ materias, onSelectArea }: BibliotecaAreasListProps) => {
  if (!materias || materias.length === 0) return null;

  return (
    <section className="px-4 sm:px-6 pt-2 pb-4">
      <div className="flex items-center gap-2.5 mb-3">
        <span className="w-[3px] h-5 rounded-full bg-primary shrink-0" aria-hidden="true" />
        <h2 className="font-display text-lg sm:text-xl font-black uppercase tracking-wide text-white leading-none">
          Áreas do Direito
        </h2>
      </div>

      <div className="rounded-2xl bg-[#161618] border border-white/10 divide-y divide-white/10 overflow-hidden">
        {materias.map((m) => {
          const { icon: Icon, color } = styleForArea(m.name);
          return (
            <button
              key={m.name}
              type="button"
              onClick={() => {
                haptic.selection();
                onSelectArea(m.name);
              }}
              className="w-full px-4 py-3.5 flex items-center gap-3.5 text-left hover:bg-white/[0.04] active:bg-white/[0.07] transition-colors cursor-pointer touch-manipulation"
            >
              <div className="w-9 h-9 rounded-xl bg-white/[0.04] border border-white/10 flex items-center justify-center shrink-0">
                <Icon className="w-5 h-5" style={{ color }} strokeWidth={1.5} />
              </div>
              <div className="min-w-0 flex-1">
                <p className="font-card font-bold text-[14px] sm:text-[15px] text-white leading-tight truncate">
                  {m.name}
                </p>
                <p className="font-body text-xs text-white/50 mt-0.5">
                  {m.count} {m.count === 1 ? 'livro' : 'livros'}
                </p>
              </div>
              <ChevronRight className="w-4 h-4 text-white/35 shrink-0" />
            </button>
          );
        })}
      </div>
    </section>
  );
};

export default memo(BibliotecaAreasList);
