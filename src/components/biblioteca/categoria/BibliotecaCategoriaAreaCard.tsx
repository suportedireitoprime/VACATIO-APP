import React, { memo } from 'react';
import { ChevronRight } from 'lucide-react';
import { styleForArea } from '@/lib/bibliotecaIcons';

export interface AreaItem {
  name: string;
  capa?: string;
  count: number;
}

/**
 * Separa as áreas em Em alta (mais livros no acervo, dados reais) e o
 * restante em ordem alfabética, para a pessoa se achar rápido.
 */
export function dividirAreas(areas: AreaItem[], limiteEmAlta = 8) {
  const ordenadas = [...areas].sort(
    (a, b) => b.count - a.count || a.name.localeCompare(b.name),
  );
  const emAlta = areas.length > limiteEmAlta ? ordenadas.slice(0, limiteEmAlta) : [];
  const nomesEmAlta = new Set(emAlta.map((a) => a.name));
  const restantes = areas
    .filter((a) => !nomesEmAlta.has(a.name))
    .sort((a, b) => a.name.localeCompare(b.name));
  return { emAlta, restantes };
}

interface BibliotecaCategoriaAreaCardProps {
  area: AreaItem;
  index?: number;
  onClick: () => void;
  variant?: 'desktop' | 'mobile';
  destaque?: boolean;
}

export const BibliotecaCategoriaAreaCard = memo(function BibliotecaCategoriaAreaCard({
  area,
  onClick,
  variant = 'mobile',
  destaque = false,
}: BibliotecaCategoriaAreaCardProps) {
  const s = styleForArea(area.name);
  const Icon = s.icon;
  const desktop = variant === 'desktop';

  return (
    <button
      type="button"
      onClick={onClick}
      className={`group flex w-full items-center gap-3.5 rounded-2xl border text-left transition-colors active:scale-[0.99] ${
        desktop ? 'px-4 py-4' : 'px-4 py-3.5'
      } ${
        destaque
          ? 'border-primary/25 bg-gradient-to-br from-primary/[0.10] via-zinc-900/80 to-zinc-900/60 hover:border-primary/45'
          : 'border-white/[0.07] bg-zinc-900/60 hover:border-white/[0.16] hover:bg-zinc-900/90'
      }`}
    >
      <span
        className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl"
        style={{ backgroundColor: `${s.color}14`, boxShadow: `inset 0 0 0 1px ${s.color}26` }}
      >
        <Icon className="h-[22px] w-[22px]" style={{ color: s.color }} strokeWidth={1.5} />
      </span>

      <span className="min-w-0 flex-1">
        <span className="block text-[15px] font-semibold leading-snug tracking-tight text-zinc-50 line-clamp-2 group-hover:text-primary transition-colors">
          {area.name}
        </span>
        <span className="mt-1 flex items-center gap-1.5 text-[12px] font-medium text-zinc-400">
          <span
            className={`rounded-full px-1.5 py-px text-[11px] font-bold leading-tight ${
              destaque ? 'bg-primary/20 text-red-200' : 'bg-white/[0.06] text-zinc-300'
            }`}
          >
            {area.count}
          </span>
          {area.count === 1 ? 'livro no acervo' : 'livros no acervo'}
        </span>
      </span>

      <ChevronRight className="h-4 w-4 shrink-0 text-zinc-600 transition-all group-hover:translate-x-0.5 group-hover:text-zinc-300" strokeWidth={1.8} />
    </button>
  );
});
