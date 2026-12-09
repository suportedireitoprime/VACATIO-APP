import { memo } from 'react';
import type { LeiCatalogItem } from '@/data/leisCatalog';

export interface SearchTopLeisOrbitProps {
  leis: readonly LeiCatalogItem[];
  onSelect: (lei: LeiCatalogItem) => void;
}

/** Raios da elipse que contorna o buraco negro (px) — espaçamento seguro abaixo do título */
const RX = 136;
const RY = 112;

/**
 * Leis mais procuradas orbitando o buraco negro no modo Palavra-chave.
 * 100% leve: sem backdrop-blur-md (evita 8x readback GPU por frame) e sem loops Framer Motion.
 */
const SearchTopLeisOrbit = ({ leis, onSelect }: SearchTopLeisOrbitProps) => {
  const count = leis.length;
  if (count === 0) return null;

  return (
    <div className="absolute inset-0 z-20 pointer-events-none">
      <p className="absolute top-3 inset-x-0 text-center text-[10px] font-bold uppercase tracking-[0.2em] text-white/55">
        Leis mais procuradas
      </p>

      <div className="absolute left-1/2 top-[54%] w-0 h-0">
        {leis.map((lei, i) => {
          const angle = ((-90 + (360 / count) * i) * Math.PI) / 180;
          const x = Math.round(Math.cos(angle) * RX);
          const y = Math.round(Math.sin(angle) * RY);
          return (
            <div
              key={lei.id}
              style={{ left: x, top: y }}
              className="absolute -translate-x-1/2 -translate-y-1/2 pointer-events-auto"
            >
              <button
                type="button"
                onClick={() => onSelect(lei)}
                aria-label={`Abrir ${lei.nome}`}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#121215]/92 border border-[#ff4d6d]/35 text-white text-[12px] font-bold whitespace-nowrap shadow-md shadow-black/60 hover:bg-[#1c1c21] active:scale-95 transition-transform cursor-pointer touch-manipulation"
              >
                <span
                  className="w-2 h-2 rounded-full shrink-0"
                  style={{ background: lei.iconColor || '#e61942' }}
                />
                <span>{lei.sigla || lei.nome}</span>
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default memo(SearchTopLeisOrbit);
