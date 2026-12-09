import { memo } from 'react';
import { motion } from 'framer-motion';
import { Gavel, Landmark, Scale, ScrollText, type LucideIcon } from 'lucide-react';

export interface HomeAmbientGlowProps {
  /** Paleta: 'crimson' (painel principal e cabeçalho de busca) ou 'silver' (bloco cinza da busca) */
  variant?: 'crimson' | 'silver';
  /** Modo compacto sem ícones flutuantes (usado no topo do SearchOverlay) */
  compact?: boolean;
  /** Quando false, renderiza apenas o brilho estático e pausa loops do Framer Motion */
  active?: boolean;
  className?: string;
}

interface FloatingLegalIconConfig {
  Icon: LucideIcon;
  left: string;
  drift: number;
  delay: number;
  dur: number;
  size: number;
  color: string;
  glow: string;
}

interface EmberConfig {
  left: string;
  size: number;
  delay: number;
  dur: number;
  color: string;
  shadow: string;
}

const CRIMSON_ICONS: readonly FloatingLegalIconConfig[] = [
  { Icon: Scale, left: '11%', drift: 10, delay: 0.1, dur: 6.2, size: 26, color: '#ff4d6d', glow: 'drop-shadow(0 0 10px #ff4d6d)' },
  { Icon: Gavel, left: '31%', drift: -12, delay: 1.9, dur: 6.8, size: 24, color: '#fbbf24', glow: 'drop-shadow(0 0 10px #fbbf24)' },
  { Icon: Landmark, left: '53%', drift: 8, delay: 0.7, dur: 6.4, size: 26, color: '#fda4af', glow: 'drop-shadow(0 0 10px #fda4af)' },
  { Icon: ScrollText, left: '72%', drift: -10, delay: 2.6, dur: 7.0, size: 24, color: '#fbbf24', glow: 'drop-shadow(0 0 10px #fbbf24)' },
  { Icon: Scale, left: '88%', drift: -8, delay: 1.3, dur: 6.5, size: 22, color: '#fda4af', glow: 'drop-shadow(0 0 10px #fda4af)' },
];

const SILVER_ICONS: readonly FloatingLegalIconConfig[] = [
  { Icon: Scale, left: '15%', drift: 8, delay: 0.3, dur: 5.8, size: 24, color: 'rgba(228, 228, 231, 0.45)', glow: 'drop-shadow(0 0 8px rgba(255,255,255,0.3))' },
  { Icon: Gavel, left: '48%', drift: -8, delay: 1.6, dur: 6.4, size: 22, color: 'rgba(212, 212, 216, 0.4)', glow: 'drop-shadow(0 0 8px rgba(255,255,255,0.3))' },
  { Icon: Landmark, left: '80%', drift: 6, delay: 0.9, dur: 6.0, size: 24, color: 'rgba(228, 228, 231, 0.42)', glow: 'drop-shadow(0 0 8px rgba(255,255,255,0.3))' },
];

const CRIMSON_EMBERS: readonly EmberConfig[] = [
  { left: '12%', size: 4, delay: 0, dur: 3.8, color: '#fda4af', shadow: '0 0 8px 2px #fda4af' },
  { left: '24%', size: 3.5, delay: 0.9, dur: 4.4, color: '#fbbf24', shadow: '0 0 8px 2px #fbbf24' },
  { left: '38%', size: 4.5, delay: 0.4, dur: 4.0, color: '#fb7185', shadow: '0 0 8px 2px #fb7185' },
  { left: '52%', size: 3.5, delay: 1.4, dur: 4.8, color: '#fde68a', shadow: '0 0 8px 2px #fde68a' },
  { left: '66%', size: 4, delay: 0.7, dur: 4.1, color: '#fda4af', shadow: '0 0 8px 2px #fda4af' },
  { left: '78%', size: 3.5, delay: 1.9, dur: 4.5, color: '#fbbf24', shadow: '0 0 8px 2px #fbbf24' },
  { left: '89%', size: 3, delay: 1.2, dur: 4.2, color: '#fb7185', shadow: '0 0 8px 2px #fb7185' },
];

const CRIMSON_COMPACT_EMBERS: readonly EmberConfig[] = [
  { left: '16%', size: 3, delay: 0, dur: 3.8, color: '#fda4af', shadow: '0 0 8px 2px #fda4af' },
  { left: '38%', size: 2.5, delay: 0.8, dur: 4.2, color: '#fbbf24', shadow: '0 0 8px 2px #fbbf24' },
  { left: '62%', size: 3, delay: 0.4, dur: 4.0, color: '#fb7185', shadow: '0 0 8px 2px #fb7185' },
  { left: '84%', size: 2.5, delay: 1.3, dur: 4.4, color: '#fde68a', shadow: '0 0 8px 2px #fde68a' },
];

const SILVER_EMBERS: readonly EmberConfig[] = [
  { left: '18%', size: 3.5, delay: 0.2, dur: 4.0, color: '#e4e4e7', shadow: '0 0 8px 2px rgba(255,255,255,0.45)' },
  { left: '36%', size: 3, delay: 1.1, dur: 4.6, color: '#e4e4e7', shadow: '0 0 8px 2px rgba(255,255,255,0.45)' },
  { left: '58%', size: 3.5, delay: 0.6, dur: 4.2, color: '#e4e4e7', shadow: '0 0 8px 2px rgba(255,255,255,0.45)' },
  { left: '74%', size: 3, delay: 1.7, dur: 4.8, color: '#e4e4e7', shadow: '0 0 8px 2px rgba(255,255,255,0.45)' },
  { left: '88%', size: 2.5, delay: 0.9, dur: 4.3, color: '#e4e4e7', shadow: '0 0 8px 2px rgba(255,255,255,0.45)' },
];

const HomeAmbientGlow = ({
  variant = 'crimson',
  compact = false,
  active = true,
  className = 'z-[5]',
}: HomeAmbientGlowProps) => {
  const isCrimson = variant === 'crimson';
  const icons = compact ? [] : isCrimson ? CRIMSON_ICONS : SILVER_ICONS;
  const embers = compact
    ? CRIMSON_COMPACT_EMBERS
    : isCrimson
      ? CRIMSON_EMBERS
      : SILVER_EMBERS;

  return (
    <div
      aria-hidden="true"
      className={`absolute inset-0 pointer-events-none overflow-hidden ${className}`}
    >
      {/* Brilho de horizonte na base */}
      <div
        className={
          compact
            ? 'absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-[#e61942]/45 via-[#870a20]/20 to-transparent'
            : isCrimson
              ? 'absolute inset-x-0 bottom-0 h-32 bg-gradient-to-t from-[#e61942]/75 via-[#870a20]/35 to-transparent'
              : 'absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-white/10 via-white/5 to-transparent'
        }
      />

      {/* Linha de horizonte luminosa */}
      {active ? (
        <motion.div
          animate={{
            opacity: isCrimson ? [0.6, 1, 0.6] : [0.35, 0.75, 0.35],
            scaleX: [0.95, 1.05, 0.95],
          }}
          transition={{ duration: isCrimson ? 3.8 : 4.2, repeat: Infinity, ease: 'easeInOut' }}
          className={
            compact
              ? 'absolute inset-x-6 bottom-0 h-[2px] rounded-full bg-gradient-to-r from-transparent via-[#ff4d6d] to-transparent shadow-[0_0_18px_4px_rgba(230,25,66,0.75)]'
              : isCrimson
                ? 'absolute inset-x-4 bottom-0 h-[3px] rounded-full bg-gradient-to-r from-transparent via-[#ff4d6d] to-transparent shadow-[0_0_24px_6px_rgba(230,25,66,0.85)]'
                : 'absolute inset-x-6 bottom-0 h-[2px] rounded-full bg-gradient-to-r from-transparent via-white/50 to-transparent shadow-[0_0_16px_3px_rgba(255,255,255,0.25)]'
          }
        />
      ) : (
        <div
          className={
            isCrimson
              ? 'absolute inset-x-4 bottom-0 h-[2px] rounded-full bg-gradient-to-r from-transparent via-[#ff4d6d]/80 to-transparent shadow-[0_0_18px_4px_rgba(230,25,66,0.65)]'
              : 'absolute inset-x-6 bottom-0 h-[2px] rounded-full bg-gradient-to-r from-transparent via-white/40 to-transparent'
          }
        />
      )}

      {/* Feixes de luz diagonais */}
      {active && !compact && (
        <>
          <motion.div
            animate={{
              opacity: isCrimson ? [0.28, 0.55, 0.28] : [0.15, 0.35, 0.15],
              x: [-14, 14, -14],
            }}
            transition={{ duration: 6.5, repeat: Infinity, ease: 'easeInOut' }}
            className={
              isCrimson
                ? 'absolute -bottom-8 left-[10%] w-44 h-64 bg-gradient-to-t from-[#ff2e58]/45 via-[#fb7185]/20 to-transparent rotate-[20deg] blur-xl'
                : 'absolute -bottom-8 left-[12%] w-36 h-52 bg-gradient-to-t from-white/15 via-white/5 to-transparent rotate-[20deg] blur-xl'
            }
          />
          <motion.div
            animate={{
              opacity: isCrimson ? [0.22, 0.48, 0.22] : [0.12, 0.3, 0.12],
              x: [12, -12, 12],
            }}
            transition={{ duration: 7.5, repeat: Infinity, ease: 'easeInOut' }}
            className={
              isCrimson
                ? 'absolute -bottom-8 right-[14%] w-40 h-60 bg-gradient-to-t from-[#f59e0b]/35 via-[#e61942]/20 to-transparent -rotate-[18deg] blur-xl'
                : 'absolute -bottom-8 right-[16%] w-32 h-48 bg-gradient-to-t from-zinc-300/15 via-white/5 to-transparent -rotate-[18deg] blur-xl'
            }
          />
        </>
      )}

      {/* Ícones jurídicos com traços finos */}
      {active &&
        icons.map(({ Icon, left, drift, delay, dur, size, color, glow }, idx) => (
          <motion.div
            key={`ambient-icon-${idx}`}
            initial={{ y: 18, x: 0, opacity: 0, rotate: -6, scale: 0.85 }}
            animate={{
              y: [-2, isCrimson ? -92 : -78],
              x: [0, drift, -drift * 0.5],
              opacity: [0, isCrimson ? 0.9 : 0.85, 0],
              rotate: [-6, 6],
              scale: [0.85, 1.02, 0.92],
            }}
            transition={{ duration: dur, delay, repeat: Infinity, ease: 'easeOut' }}
            style={{
              left,
              bottom: isCrimson ? '8px' : '6px',
              color,
              filter: glow,
            }}
            className="absolute"
          >
            <Icon style={{ width: size, height: size }} strokeWidth={1.1} />
          </motion.div>
        ))}

      {/* Partículas / brasas luminosas subindo */}
      {active &&
        embers.map((p, idx) => (
          <motion.span
            key={`ambient-ember-${idx}`}
            initial={{ y: 16, opacity: 0 }}
            animate={{
              y: [-3, compact ? -72 : isCrimson ? -110 : -90],
              opacity: [0, isCrimson ? 0.95 : 0.85, 0],
            }}
            transition={{ duration: p.dur, delay: p.delay, repeat: Infinity, ease: 'easeOut' }}
            style={{
              left: p.left,
              bottom: isCrimson ? '6px' : '4px',
              width: p.size,
              height: p.size,
              backgroundColor: p.color,
              boxShadow: p.shadow,
            }}
            className="absolute rounded-full"
          />
        ))}
    </div>
  );
};

export default memo(HomeAmbientGlow);
