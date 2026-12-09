import { memo } from 'react';
import { BookOpen, Map, Heart, FolderUp, type LucideIcon } from 'lucide-react';
import { haptic } from '@/lib/nativeHaptics';

type AtalhoTipo = 'leitura' | 'trilhas' | 'favoritos' | 'personalizado';

interface DiaADiaItem {
  id: AtalhoTipo;
  label: string;
  Icon: LucideIcon;
  accent: string;
  bgFrom: string;
  bgTo: string;
}

const ITEMS: readonly DiaADiaItem[] = [
  {
    id: 'leitura',
    label: 'Leitura',
    Icon: BookOpen,
    accent: '#F59E0B',
    bgFrom: '#451a03',
    bgTo: '#1c0f06',
  },
  {
    id: 'trilhas',
    label: 'Trilhas',
    Icon: Map,
    accent: '#38BDF8',
    bgFrom: '#082f49',
    bgTo: '#0c1926',
  },
  {
    id: 'favoritos',
    label: 'Favoritos',
    Icon: Heart,
    accent: '#E61942',
    bgFrom: '#4c0519',
    bgTo: '#1f060d',
  },
  {
    id: 'personalizado',
    label: 'Meus PDFs',
    Icon: FolderUp,
    accent: '#A855F7',
    bgFrom: '#3b0764',
    bgTo: '#19062b',
  },
];

/**
 * 4 funções principais da Biblioteca na mesma fileira (4 colunas),
 * igual ao "Dia a Dia" do início do aplicativo.
 */
const BibliotecaDiaADiaGrid = () => {
  const handleSelect = (id: AtalhoTipo) => {
    haptic.selection();
    window.dispatchEvent(new CustomEvent('biblioteca:atalho', { detail: { id } }));
  };

  return (
    <section className="px-4 sm:px-6 pt-5 pb-2">
      <div className="flex items-center gap-2.5 mb-3">
        <span className="w-[3px] h-5 rounded-full bg-primary shrink-0" aria-hidden="true" />
        <h2 className="font-display text-lg sm:text-xl font-black uppercase tracking-wide text-white leading-none">
          Dia a Dia
        </h2>
      </div>

      <div className="grid grid-cols-4 gap-2">
        {ITEMS.map(({ id, label, Icon, accent, bgFrom, bgTo }) => (
          <button
            key={id}
            type="button"
            onClick={() => handleSelect(id)}
            className="relative overflow-hidden rounded-2xl px-1.5 py-3 min-h-[76px] flex flex-col items-center justify-center gap-1.5 text-center border border-white/10 active:scale-[0.96] transition-transform cursor-pointer touch-manipulation shadow-md"
            style={{
              background: `linear-gradient(145deg, ${bgFrom} 0%, ${bgTo} 100%)`,
            }}
          >
            <Icon className="w-5 h-5 shrink-0" style={{ color: accent }} strokeWidth={2} />
            <span className="font-display font-bold text-[12px] sm:text-[13px] text-white leading-tight truncate max-w-full drop-shadow-sm">
              {label}
            </span>
          </button>
        ))}
      </div>
    </section>
  );
};

export default memo(BibliotecaDiaADiaGrid);
