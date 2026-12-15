import { memo } from 'react';
import { useNavigate } from 'react-router-dom';
import { ChevronRight } from 'lucide-react';
import { haptic } from '@/lib/nativeHaptics';

interface AreaCardItem {
  id: string;
  label: string;
}

const AREAS_CATALOGO: readonly AreaCardItem[] = [
  { id: 'classicos', label: 'Clássicos' },
  { id: 'areas', label: 'Áreas' },
  { id: 'oratoria', label: 'Oratória' },
  { id: 'lideranca', label: 'Liderança' },
];

interface BibliotecaExplorarAreasProps {
  counts?: Record<string, number>;
}

/**
 * Seção "Explorar Catálogo" da Biblioteca no mesmo estilo limpo do início do aplicativo:
 * sem ícones, exibindo apenas os nomes das áreas.
 */
const BibliotecaExplorarAreas = (_props: BibliotecaExplorarAreasProps) => {
  const navigate = useNavigate();

  return (
    <section className="px-6 sm:px-8 lg:px-14 pt-4 pb-2">
      <div className="flex items-center gap-2.5 mb-3">
        <span className="w-[3px] h-5 rounded-full bg-primary shrink-0" aria-hidden="true" />
        <h2 className="font-display text-lg sm:text-xl font-black uppercase tracking-wide text-white leading-none">
          Explorar Catálogo
        </h2>
      </div>

      <div className="grid grid-cols-2 gap-2.5">
        {AREAS_CATALOGO.map((area) => (
          <button
            key={area.id}
            type="button"
            onClick={() => {
              haptic.selection();
              navigate(`/biblioteca/${area.id}`);
            }}
            className="rounded-2xl bg-[#161618] border border-white/10 hover:border-white/25 px-4 py-3.5 min-h-[58px] flex items-center justify-between gap-2 text-left active:scale-[0.98] transition-transform cursor-pointer touch-manipulation"
          >
            <span className="font-card font-bold text-[14px] sm:text-[15px] text-white leading-tight truncate">
              {area.label}
            </span>
            <ChevronRight className="w-4 h-4 text-white/40 shrink-0" />
          </button>
        ))}
      </div>
    </section>
  );
};

export default memo(BibliotecaExplorarAreas);
