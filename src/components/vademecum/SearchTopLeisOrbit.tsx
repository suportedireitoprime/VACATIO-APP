import { memo } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import type { LeiCatalogItem } from '@/data/leisCatalog';

export interface SearchTopLeisOrbitProps {
  leis: readonly LeiCatalogItem[];
  onSelect: (lei: LeiCatalogItem) => void;
}

/** Raios da elipse que contorna o cérebro (px) */
const RX = 138;
const RY = 120;

/**
 * Leis mais procuradas "orbitando" o cérebro do fundo da busca.
 * O contêiner não captura toque; apenas os chips são clicáveis.
 */
const SearchTopLeisOrbit = ({ leis, onSelect }: SearchTopLeisOrbitProps) => {
  const reduced = Boolean(useReducedMotion());
  const count = leis.length;
  if (count === 0) return null;

  return (
    <div className="absolute inset-0 z-20 pointer-events-none">
      <p className="absolute top-3 inset-x-0 text-center text-[10px] font-bold uppercase tracking-[0.18em] text-white/55">
        Leis mais procuradas
      </p>

      <div className="absolute left-1/2 top-[40%] w-0 h-0">
        {leis.map((lei, i) => {
          const angle = ((-90 + (360 / count) * i) * Math.PI) / 180;
          const x = Math.cos(angle) * RX;
          const y = Math.sin(angle) * RY;
          return (
            <div
              key={lei.id}
              style={{ left: x, top: y }}
              className="absolute -translate-x-1/2 -translate-y-1/2 pointer-events-auto"
            >
              <motion.button
                type="button"
                onClick={() => onSelect(lei)}
                aria-label={`Abrir ${lei.nome}`}
                initial={{ opacity: 0, scale: 0.6 }}
                animate={{ opacity: 1, scale: 1, y: reduced ? 0 : [0, -4, 0] }}
                transition={{
                  opacity: { delay: i * 0.06 },
                  scale: { delay: i * 0.06, type: 'spring', stiffness: 260, damping: 20 },
                  y: { duration: 3 + (i % 3) * 0.6, repeat: Infinity, ease: 'easeInOut', delay: i * 0.2 },
                }}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-black/55 backdrop-blur-md border border-[#ff4d6d]/40 text-white text-[12px] font-bold whitespace-nowrap shadow-[0_0_14px_rgba(230,25,66,0.45)] active:scale-95 cursor-pointer"
              >
                <span
                  className="w-2 h-2 rounded-full shrink-0"
                  style={{ background: lei.iconColor || '#e61942' }}
                />
                <span>{lei.sigla || lei.nome}</span>
              </motion.button>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default memo(SearchTopLeisOrbit);
