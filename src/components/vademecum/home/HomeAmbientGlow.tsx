import { memo, type CSSProperties } from 'react';
import { Gavel, Landmark, Scale, ScrollText, type LucideIcon } from 'lucide-react';

export interface HomeAmbientGlowProps {
  /** Paleta: 'crimson' (painel principal e cabeçalho de busca) ou 'silver' (bloco cinza da busca) */
  variant?: 'crimson' | 'silver';
  /** Modo compacto sem ícones flutuantes (usado no topo do SearchOverlay) */
  compact?: boolean;
  /** Quando false, renderiza apenas o brilho estático */
  active?: boolean;
  className?: string;
}

interface FloatingLegalIconConfig {
  Icon: LucideIcon;
  left: string;
  drift: string;
  delay: string;
  dur: string;
  size: number;
  color: string;
}

interface EmberConfig {
  left: string;
  size: number;
  delay: string;
  dur: string;
  color: string;
}

const CRIMSON_ICONS: readonly FloatingLegalIconConfig[] = [
  { Icon: Scale, left: '11%', drift: '10px', delay: '0.1s', dur: '6.2s', size: 26, color: '#ff4d6d' },
  { Icon: Gavel, left: '31%', drift: '-12px', delay: '1.9s', dur: '6.8s', size: 24, color: '#fbbf24' },
  { Icon: Landmark, left: '53%', drift: '8px', delay: '0.7s', dur: '6.4s', size: 26, color: '#fda4af' },
  { Icon: ScrollText, left: '72%', drift: '-10px', delay: '2.6s', dur: '7.0s', size: 24, color: '#fbbf24' },
  { Icon: Scale, left: '88%', drift: '-8px', delay: '1.3s', dur: '6.5s', size: 22, color: '#fda4af' },
];

const SILVER_ICONS: readonly FloatingLegalIconConfig[] = [
  { Icon: Scale, left: '11%', drift: '10px', delay: '0.1s', dur: '6.2s', size: 26, color: '#e4e4e7' },
  { Icon: Gavel, left: '31%', drift: '-12px', delay: '1.9s', dur: '6.8s', size: 24, color: '#d4d4d8' },
  { Icon: Landmark, left: '53%', drift: '8px', delay: '0.7s', dur: '6.4s', size: 26, color: '#f4f4f5' },
  { Icon: ScrollText, left: '72%', drift: '-10px', delay: '2.6s', dur: '7.0s', size: 24, color: '#d4d4d8' },
  { Icon: Scale, left: '88%', drift: '-8px', delay: '1.3s', dur: '6.5s', size: 22, color: '#e4e4e7' },
];

const CRIMSON_EMBERS: readonly EmberConfig[] = [
  { left: '12%', size: 4, delay: '0s', dur: '3.8s', color: '#fda4af' },
  { left: '24%', size: 3.5, delay: '0.9s', dur: '4.4s', color: '#fbbf24' },
  { left: '38%', size: 4.5, delay: '0.4s', dur: '4.0s', color: '#fb7185' },
  { left: '52%', size: 3.5, delay: '1.4s', dur: '4.8s', color: '#fde68a' },
  { left: '66%', size: 4, delay: '0.7s', dur: '4.1s', color: '#fda4af' },
  { left: '78%', size: 3.5, delay: '1.9s', dur: '4.5s', color: '#fbbf24' },
  { left: '89%', size: 3, delay: '1.2s', dur: '4.2s', color: '#fb7185' },
];

const CRIMSON_COMPACT_EMBERS: readonly EmberConfig[] = [
  { left: '16%', size: 3, delay: '0s', dur: '3.8s', color: '#fda4af' },
  { left: '38%', size: 2.5, delay: '0.8s', dur: '4.2s', color: '#fbbf24' },
  { left: '62%', size: 3, delay: '0.4s', dur: '4.0s', color: '#fb7185' },
  { left: '84%', size: 2.5, delay: '1.3s', dur: '4.4s', color: '#fde68a' },
];

const SILVER_EMBERS: readonly EmberConfig[] = [
  { left: '12%', size: 4, delay: '0s', dur: '3.8s', color: '#f4f4f5' },
  { left: '24%', size: 3.5, delay: '0.9s', dur: '4.4s', color: '#d4d4d8' },
  { left: '38%', size: 4.5, delay: '0.4s', dur: '4.0s', color: '#e4e4e7' },
  { left: '52%', size: 3.5, delay: '1.4s', dur: '4.8s', color: '#fafafa' },
  { left: '66%', size: 4, delay: '0.7s', dur: '4.1s', color: '#d4d4d8' },
  { left: '78%', size: 3.5, delay: '1.9s', dur: '4.5s', color: '#f4f4f5' },
  { left: '89%', size: 3, delay: '1.2s', dur: '4.2s', color: '#e4e4e7' },
];

/**
 * Efeito luminoso 100% GPU compositor-only (CSS @keyframes com transform + opacity).
 * Zero loops JS na Main Thread, sem blur-xl animado e sem filter: drop-shadow por frame.
 */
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
      className={`gpu-contain absolute inset-0 pointer-events-none overflow-hidden ${className}`}
    >
      {/* Brilho de horizonte na base */}
      <div
        className={
          compact
            ? 'absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-[#e61942]/45 via-[#870a20]/20 to-transparent'
            : isCrimson
              ? 'absolute inset-x-0 bottom-0 h-32 bg-gradient-to-t from-[#e61942]/75 via-[#870a20]/35 to-transparent'
              : 'absolute inset-x-0 bottom-0 h-32 bg-gradient-to-t from-white/22 via-white/8 to-transparent'
        }
      />

      {/* Linha de horizonte luminosa (GPU) */}
      <div
        style={
          active
            ? {
                animation: `vacatio-horizon-pulse ${isCrimson ? '3.8s' : '4.2s'} ease-in-out infinite`,
                willChange: 'transform, opacity',
              }
            : undefined
        }
        className={
          compact
            ? 'absolute inset-x-6 bottom-0 h-[2px] rounded-full bg-gradient-to-r from-transparent via-[#ff4d6d] to-transparent shadow-[0_0_14px_3px_rgba(230,25,66,0.7)]'
            : isCrimson
              ? 'absolute inset-x-4 bottom-0 h-[3px] rounded-full bg-gradient-to-r from-transparent via-[#ff4d6d] to-transparent shadow-[0_0_18px_4px_rgba(230,25,66,0.75)]'
              : 'absolute inset-x-4 bottom-0 h-[3px] rounded-full bg-gradient-to-r from-transparent via-white/75 to-transparent shadow-[0_0_16px_3px_rgba(255,255,255,0.35)]'
        }
      />

      {/* Feixes de luz diagonais (radial-gradient suave, sem Gaussian blur-xl) */}
      {active && !compact && (
        <>
          <div
            style={
              {
                '--beam-rot': '20deg',
                animation: 'vacatio-beam-sway 6.5s ease-in-out infinite',
                willChange: 'transform, opacity',
                background: isCrimson
                  ? 'radial-gradient(ellipse at 50% 85%, rgba(255,46,88,0.42) 0%, rgba(251,113,133,0.14) 45%, transparent 75%)'
                  : 'radial-gradient(ellipse at 50% 85%, rgba(255,255,255,0.28) 0%, rgba(255,255,255,0.08) 45%, transparent 75%)',
              } as CSSProperties
            }
            className="absolute -bottom-8 left-[8%] w-52 h-64"
          />
          <div
            style={
              {
                '--beam-rot': '-18deg',
                animation: 'vacatio-beam-sway 7.5s ease-in-out infinite reverse',
                willChange: 'transform, opacity',
                background: isCrimson
                  ? 'radial-gradient(ellipse at 50% 85%, rgba(245,158,11,0.32) 0%, rgba(230,25,66,0.14) 45%, transparent 75%)'
                  : 'radial-gradient(ellipse at 50% 85%, rgba(212,212,216,0.24) 0%, rgba(255,255,255,0.06) 45%, transparent 75%)',
              } as CSSProperties
            }
            className="absolute -bottom-8 right-[12%] w-48 h-60"
          />
        </>
      )}

      {/* Ícones jurídicos com traços finos (CSS GPU, sem filter: drop-shadow) */}
      {active &&
        icons.map(({ Icon, left, drift, delay, dur, size, color }, idx) => (
          <div
            key={`ambient-icon-${idx}`}
            style={
              {
                left,
                bottom: '8px',
                color,
                '--drift-x': drift,
                animation: `vacatio-rise-icon ${dur} ease-out ${delay} infinite`,
                willChange: 'transform, opacity',
              } as CSSProperties
            }
            className="absolute opacity-0"
          >
            <Icon style={{ width: size, height: size }} strokeWidth={1.2} />
          </div>
        ))}

      {/* Partículas / brasas luminosas subindo (CSS GPU) */}
      {active &&
        embers.map((p, idx) => (
          <span
            key={`ambient-ember-${idx}`}
            style={
              {
                left: p.left,
                bottom: '6px',
                width: p.size,
                height: p.size,
                backgroundColor: p.color,
                '--rise-y': compact ? '-72px' : '-108px',
                animation: `vacatio-rise-ember ${p.dur} ease-out ${p.delay} infinite`,
                willChange: 'transform, opacity',
              } as CSSProperties
            }
            className="absolute rounded-full opacity-0"
          />
        ))}
    </div>
  );
};

export default memo(HomeAmbientGlow);
