import { Flame } from 'lucide-react';
import type { DicionarioTermo } from '@/hooks/useDicionarioJuridico';
import { categoriasDoTermo, labelCategoria } from '@/lib/dicionarioCategorias';

interface Props {
  termo: DicionarioTermo;
  clicks?: number;
  onSelect: (t: DicionarioTermo) => void;
}

/** Card de termo no padrão novo das telas do Vacatio: fundo grafite, letra na cor da área. */
export default function DicionarioTermoCard({ termo, clicks, onSelect }: Props) {
  const cats = categoriasDoTermo(termo);
  const primaryCat = cats.find((c) => c !== 'latins') ?? cats[0];
  return (
    <button
      type="button"
      onClick={() => onSelect(termo)}
      className="w-full rounded-2xl border border-white/10 bg-[#141416] p-4 text-left transition-colors hover:border-[#3B82F6]/50 active:scale-[0.99]"
    >
      <div className="flex items-start gap-3">
        <span className="font-serif text-[26px] font-bold italic leading-none text-[#60A5FA]" aria-hidden="true">
          {termo.letra || termo.palavra.charAt(0).toUpperCase()}
        </span>
        <span className="min-w-0 flex-1">
          <span className="block truncate font-display text-[15px] font-bold text-white">{termo.palavra}</span>
          <span className="mt-0.5 line-clamp-2 block text-[12.5px] leading-snug text-white/60">
            {termo.significado}
          </span>
          <span className="mt-2 flex flex-wrap items-center gap-1.5">
            {primaryCat && (
              <span className="rounded-md bg-[#3B82F6]/15 px-1.5 py-0.5 text-[10px] font-semibold text-[#93C5FD]">
                {labelCategoria(primaryCat)}
              </span>
            )}
            {cats.includes('latins') && primaryCat !== 'latins' && (
              <span className="rounded-md bg-white/10 px-1.5 py-0.5 text-[10px] font-semibold text-white/60">
                Latim
              </span>
            )}
            {typeof clicks === 'number' && clicks > 0 && (
              <span className="inline-flex items-center gap-0.5 text-[10px] font-semibold text-orange-400">
                <Flame className="h-3 w-3" /> {clicks}
              </span>
            )}
          </span>
        </span>
      </div>
    </button>
  );
}
