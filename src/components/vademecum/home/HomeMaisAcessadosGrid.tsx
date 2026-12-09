import { memo } from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { shade } from '@/lib/leiTheme';
import { MAIS_ACESSADOS_ITEMS } from './homeConstants';

export interface HomeMaisAcessadosGridProps {
  shouldAnimate: boolean;
}

const SPARKLES = [
  { left: '24%', size: 2, offset: 0, dur: 2.4 },
  { left: '52%', size: 2.5, offset: 0.7, dur: 2.8 },
  { left: '76%', size: 2, offset: 1.3, dur: 2.6 },
] as const;

const HomeMaisAcessadosGrid = ({ shouldAnimate }: HomeMaisAcessadosGridProps) => {
  const navigate = useNavigate();

  return (
    <section aria-labelledby="home-mais-acessados-heading">
      <div className="flex items-center justify-between mb-2.5 px-1">
        <h3
          id="home-mais-acessados-heading"
          className="font-display text-foreground text-[18px] font-bold uppercase flex items-center gap-2"
        >
          <span className="w-1 h-5 rounded-full bg-primary shrink-0" />
          <span className="truncate">Mais Acessados</span>
        </h3>
      </div>

      <div className="grid grid-cols-4 md:grid-cols-8 gap-3">
        {MAIS_ACESSADOS_ITEMS.map((item, idx) => {
          const glowLight = shade(item.cor, 0.5);
          const glowBright = shade(item.cor, 0.7);
          const glowSparkle = shade(item.cor, 0.75);
          const glowShadow = shade(item.cor, 0.6);

          return (
            <button
              key={item.sigla}
              type="button"
              onClick={() => navigate(item.to)}
              className="flex flex-col items-center gap-1.5 group active:scale-95 transition-transform cursor-pointer"
            >
              <div
                className="relative w-full max-w-[74px] aspect-[1/1.04] min-h-[60px] rounded-2xl flex items-center justify-center text-[15px] sm:text-base font-black text-white shadow-[0_8px_18px_rgba(0,0,0,0.45),inset_0_1px_1px_rgba(255,255,255,0.35)] border border-white/20 overflow-hidden group-hover:brightness-110 transition-all"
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

                {shouldAnimate ? (
                  <>
                    <motion.span
                      animate={{ opacity: [0.45, 0.95, 0.45], scaleX: [0.85, 1.08, 0.85] }}
                      transition={{ duration: 2.6, delay: idx * 0.15, repeat: Infinity, ease: 'easeInOut' }}
                      style={{
                        background: `linear-gradient(to right, transparent, ${glowBright}, transparent)`,
                        boxShadow: `0 0 10px 2px ${shade(item.cor, 0.55)}`,
                      }}
                      className="pointer-events-none absolute inset-x-1.5 bottom-0 h-[2px] rounded-full"
                    />
                    <motion.span
                      animate={{ opacity: [0.15, 0.45, 0.15], x: [-6, 6, -6] }}
                      transition={{ duration: 3.4, delay: idx * 0.2, repeat: Infinity, ease: 'easeInOut' }}
                      style={{
                        background: `linear-gradient(to top, ${glowLight}55, transparent)`,
                      }}
                      className="pointer-events-none absolute -bottom-2 left-1/4 w-6 h-10 rotate-[20deg] blur-sm"
                    />
                    {SPARKLES.map((p, pIdx) => (
                      <motion.span
                        key={pIdx}
                        animate={{ y: [14, -44], opacity: [0, 0.9, 0] }}
                        transition={{
                          duration: p.dur,
                          delay: idx * 0.2 + p.offset,
                          repeat: Infinity,
                          ease: 'easeOut',
                        }}
                        style={{
                          left: p.left,
                          bottom: '2px',
                          width: p.size,
                          height: p.size,
                          backgroundColor: glowSparkle,
                          boxShadow: `0 0 8px 2px ${glowShadow}`,
                        }}
                        className="pointer-events-none absolute rounded-full"
                      />
                    ))}
                  </>
                ) : (
                  <span
                    style={{
                      background: `linear-gradient(to right, transparent, ${glowBright}, transparent)`,
                    }}
                    className="pointer-events-none absolute inset-x-1.5 bottom-0 h-[2px] rounded-full opacity-70"
                  />
                )}

                <span className="relative z-10 tracking-tight drop-shadow-[0_2px_4px_rgba(0,0,0,0.45)]">
                  {item.sigla}
                </span>
              </div>

              <span className="text-[11.5px] sm:text-xs font-medium text-white/80 truncate w-full text-center">
                {item.area}
              </span>
            </button>
          );
        })}
      </div>
    </section>
  );
};

export default memo(HomeMaisAcessadosGrid);
