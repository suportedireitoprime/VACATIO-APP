import { memo } from 'react';
import { BookOpen, Map, Heart, FolderUp, type LucideIcon } from 'lucide-react';
import { haptic } from '@/lib/nativeHaptics';

type AtalhoTipo = 'leitura' | 'trilhas' | 'favoritos' | 'personalizado';

interface DiaADiaItem {
  id: AtalhoTipo;
  label: string;
  sub: string;
  Icon: LucideIcon;
  accent: string;
  bgFrom: string;
  bgTo: string;
}

const ITEMS: readonly DiaADiaItem[] = [
  {
    id: 'leitura',
    label: 'Leitura',
    sub: 'Continuar lendo',
    Icon: BookOpen,
    accent: '#F59E0B',
    bgFrom: '#451a03',
    bgTo: '#1c0f06',
  },
  {
    id: 'trilhas',
    label: 'Trilhas',
    sub: 'Roteiros guiados',
    Icon: Map,
    accent: '#38BDF8',
    bgFrom: '#082f49',
    bgTo: '#0c1926',
  },
  {
    id: 'favoritos',
    label: 'Favoritos',
    sub: 'Livros salvos',
    Icon: Heart,
    accent: '#E61942',
    bgFrom: '#4c0519',
    bgTo: '#1f060d',
  },
  {
    id: 'personalizado',
    label: 'Meus PDFs',
    sub: 'Seus arquivos',
    Icon: FolderUp,
    accent: '#A855F7',
    bgFrom: '#3b0764',
    bgTo: '#19062b',
  },
];

/**
 * 4 funções principais da Biblioteca no mesmo estilo do "Dia a Dia" da Home.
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

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
        {ITEMS.map(({ id, label, sub, Icon, accent, bgFrom, bgTo }) => (
          <button
            key={id}
            type="button"
            onClick={() => handleSelect(id)}
            className="relative overflow-hidden rounded-2xl p-3.5 min-h-[76px] flex items-center gap-3 text-left border border-white/10 active:scale-[0.97] transition-transform cursor-pointer touch-manipulation shadow-md"
            style={{
              background: `linear-gradient(135deg, ${bgFrom} 0%, ${bgTo} 100%)`,
            }}
          >
            <div
              className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0 bg-black/30 border border-white/10"
              style={{ color: accent }}
            >
              <Icon className="w-5 h-5" strokeWidth={2} />
            </div>
            <div className="min-w-0">
              <p className="font-display font-bold text-[15px] text-white leading-tight truncate drop-shadow-sm">
                {label}
              </p>
              <p className="font-body text-[11px] text-white/65 truncate mt-0.5">{sub}</p>
            </div>
          </button>
        ))}
      </div>
    </section>
  );
};

export default memo(BibliotecaDiaADiaGrid);
