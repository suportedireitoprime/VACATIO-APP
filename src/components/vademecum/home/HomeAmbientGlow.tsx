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
  { Icon: Scale, left: '11%', drift: 10, delay: 0.1, dur: 6.2, size: 26, color: '#e4e4e7', glow: 'drop-shadow(0 0 10px #e4e4e7)' },
  { Icon: Gavel, left: '31%', drift: -12, delay: 1.9, dur: 6.8, size: 24, color: '#d4d4d8', glow: 'drop-shadow(0 0 10px #d4d4d8)' },
  { Icon: Landmark, left: '53%', drift: 8, delay: 0.7, dur: 6.4, size: 26, color: '#f4f4f5', glow: 'drop-shadow(0 0 10px #f4f4f5)' },
  { Icon: ScrollText, left: '72%', drift: -10, delay: 2.6, dur: 7.0, size: 24, color: '#d4d4d8', glow: 'drop-shadow(0 0 10px #d4d4d8)' },
  { Icon: Scale, left: '88%', drift: -8, delay: 1.3, dur: 6.5, size: 22, color: '#e4e4e7', glow: 'drop-shadow(0 0 10px #e4e4e7)' },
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
  { left: '12%', size: 4, delay: 0, dur: 3.8, color: '#f4f4f5', shadow: '0 0 8px 2px #f4f4f5' },
  { left: '24%', size: 3.5, delay: 0.9, dur: 4.4, color: '#d4d4d8', shadow: '0 0 8px 2px #d4d4d8' },
  { left: '38%', size: 4.5, delay: 0.4, dur: 4.0, color: '#e4e4e7', shadow: '0 0 8px 2px #e4e4e7' },
  { left: '52%', size: 3.5, delay: 1.4, dur: 4.8, color: '#fafafa', shadow: '0 0 8px 2px #fafafa' },
  { left: '66%', size: 4, delay: 0.7, dur: 4.1, color: '#d4d4d8', shadow: '0 0 8px 2px #d4d4d8' },
  { left: '78%', size: 3.5, delay: 1.9, dur: 4.5, color: '#f4f4f5', shadow: '0 0 8px 2px #f4f4f5' },
  { left: '89%', size: 3, delay: 1.2, dur: 4.2, color: '#e4e4e7', shadow: '0 0 8px 2px #e4e4e7' },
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
              : 'absolute inset-x-0 bottom-0 h-32 bg-gradient-to-t from-white/25 via-white/10 to-transparent'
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
                : 'absolute inset-x-4 bottom-0 h-[3px] rounded-full bg-gradient-to-r from-transparent via-white/80 to-transparent shadow-[0_0_24px_6px_rgba(255,255,255,0.45)]'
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
              opacity: [0.28, 0.55, 0.28],
              x: [-14, 14, -14],
            }}
            transition={{ duration: 6.5, repeat: Infinity, ease: 'easeInOut' }}
            className={
              isCrimson
                ? 'absolute -bottom-8 left-[10%] w-44 h-64 bg-gradient-to-t from-[#ff2e58]/45 via-[#fb7185]/20 to-transparent rotate-[20deg] blur-xl'
                : 'absolute -bottom-8 left-[10%] w-44 h-64 bg-gradient-to-t from-white/35 via-white/12 to-transparent rotate-[20deg] blur-xl'
            }
          />
          <motion.div
            animate={{
              opacity: [0.22, 0.48, 0.22],
              x: [12, -12, 12],
            }}
            transition={{ duration: 7.5, repeat: Infinity, ease: 'easeInOut' }}
            className={
              isCrimson
                ? 'absolute -bottom-8 right-[14%] w-40 h-60 bg-gradient-to-t from-[#f59e0b]/35 via-[#e61942]/20 to-transparent -rotate-[18deg] blur-xl'
                : 'absolute -bottom-8 right-[14%] w-40 h-60 bg-gradient-to-t from-zinc-300/30 via-white/10 to-transparent -rotate-[18deg] blur-xl'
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
              y: [-2, -92],
              x: [0, drift, -drift * 0.5],
              opacity: [0, 0.9, 0],
              rotate: [-6, 6],
              scale: [0.85, 1.02, 0.92],
            }}
            transition={{ duration: dur, delay, repeat: Infinity, ease: 'easeOut' }}
            style={{
              left,
              bottom: '8px',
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
              y: [-3, compact ? -72 : -110],
              opacity: [0, 0.95, 0],
            }}
            transition={{ duration: p.dur, delay: p.delay, repeat: Infinity, ease: 'easeOut' }}
            style={{
              left: p.left,
              bottom: '6px',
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
