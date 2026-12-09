import { memo } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Layers, BookMarked, Scale, Coffee, Mic, Crown, PenTool, Search, ChevronRight, type LucideIcon,
} from 'lucide-react';
import { useVisibleColecoes } from '@/hooks/useVisibleColecoes';
import { COLECOES } from '@/lib/bibliotecaColecoes';
import { haptic } from '@/lib/nativeHaptics';

const AREA_META: Record<string, { Icon: LucideIcon; color: string }> = {
  areas: { Icon: Layers, color: '#E61942' },
  classicos: { Icon: BookMarked, color: '#F59E0B' },
  oab: { Icon: Scale, color: '#3B82F6' },
  'fora-da-toga': { Icon: Coffee, color: '#10B981' },
  oratoria: { Icon: Mic, color: '#A855F7' },
  lideranca: { Icon: Crown, color: '#EC4899' },
  portugues: { Icon: PenTool, color: '#06B6D4' },
  pesquisa: { Icon: Search, color: '#F97316' },
};

interface BibliotecaExplorarAreasProps {
  counts: Record<string, number>;
}

/**
 * Seção "Explorar Catálogo" da Biblioteca exibindo as áreas/coleções disponíveis.
 */
const BibliotecaExplorarAreas = ({ counts }: BibliotecaExplorarAreasProps) => {
  const navigate = useNavigate();
  const visible = useVisibleColecoes();
  const colecoes = visible.length > 0 ? visible : COLECOES;

  if (colecoes.length === 0) return null;

  return (
    <section className="px-4 sm:px-6 pt-4 pb-2">
      <div className="flex items-center gap-2.5 mb-3">
        <span className="w-[3px] h-5 rounded-full bg-primary shrink-0" aria-hidden="true" />
        <h2 className="font-display text-lg sm:text-xl font-black uppercase tracking-wide text-white leading-none">
          Explorar Catálogo
        </h2>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
        {colecoes.map((col) => {
          const meta = AREA_META[col.id] || { Icon: BookMarked, color: '#E61942' };
          const Icon = meta.Icon;
          const total = counts[col.id];
          return (
            <button
              key={col.id}
              type="button"
              onClick={() => {
                haptic.selection();
                navigate(`/biblioteca/${col.id}`);
              }}
              className="group relative overflow-hidden rounded-2xl bg-[#161618] border border-white/10 hover:border-white/25 p-3.5 min-h-[74px] flex items-center justify-between gap-2.5 text-left active:scale-[0.98] transition-transform cursor-pointer touch-manipulation"
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <div
                  className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0 bg-black/40 border border-white/10"
                  style={{ color: meta.color }}
                >
                  <Icon className="w-4 h-4" strokeWidth={2} />
                </div>
                <div className="min-w-0">
                  <p className="font-card font-bold text-[13px] text-white leading-tight truncate">
                    {col.titulo}
                  </p>
                  <p className="font-body text-[11px] text-white/55 truncate mt-0.5">
                    {typeof total === 'number' && total > 0 ? `${total} obras` : 'Explorar'}
                  </p>
                </div>
              </div>
              <ChevronRight className="w-4 h-4 text-white/35 shrink-0" />
            </button>
          );
        })}
      </div>
    </section>
  );
};

export default memo(BibliotecaExplorarAreas);
