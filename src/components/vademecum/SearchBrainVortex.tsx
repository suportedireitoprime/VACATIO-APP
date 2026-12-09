import { memo, useEffect } from 'react';
import {
  animate,
  motion,
  useMotionValue,
  useReducedMotion,
  useTransform,
} from 'framer-motion';
import {
  BookOpen,
  FileText,
  Gavel,
  Landmark,
  Scale,
  ScrollText,
  type LucideIcon,
} from 'lucide-react';

interface OrbitItem {
  Icon: LucideIcon;
  angle: number;
  dur: number;
  delay: number;
  size: number;
  radius: number;
  color: string;
}

const ICONS: readonly LucideIcon[] = [Scale, Gavel, ScrollText, FileText, Landmark, BookOpen];
const COLORS: readonly string[] = ['#ffd9a0', '#ff8fa3', '#fbbf24', '#fda4af'];

/** Itens de lei sendo "sugados" em espiral para o horizonte de eventos (determinístico) */
const ORBIT_ITEMS: readonly OrbitItem[] = Array.from({ length: 14 }, (_, i) => ({
  Icon: ICONS[i % ICONS.length],
  angle: i * (360 / 14),
  dur: 6.5 + (i % 4) * 0.9,
  delay: 1.4 + i * 0.45,
  size: 16 + (i % 3) * 4,
  radius: 165 + (i % 3) * 20,
  color: COLORS[i % COLORS.length],
}));

/** Estrelas de fundo (posições determinísticas) */
const STARS = Array.from({ length: 36 }, (_, i) => ({
  left: ((i * 53) % 97) + 1.5,
  top: ((i * 29) % 89) + 3,
  size: 1 + (i % 3) * 0.6,
  delay: (i % 7) * 0.5,
  dur: 2.5 + (i % 5) * 0.7,
}));

const GYRI = [
  'M44 60 C60 48 76 66 90 55',
  'M38 90 C58 78 72 100 92 88',
  'M54 122 C68 110 82 128 94 118',
  'M62 36 C72 28 84 36 92 32',
  'M156 60 C140 48 124 66 110 55',
  'M162 90 C142 78 128 100 108 88',
  'M146 122 C132 110 118 128 106 118',
  'M138 36 C128 28 116 36 108 32',
];

const SYNAPSE_NODES = [
  { cx: 56, cy: 56 },
  { cx: 46, cy: 88 },
  { cx: 66, cy: 118 },
  { cx: 88, cy: 54 },
  { cx: 112, cy: 54 },
  { cx: 144, cy: 56 },
  { cx: 154, cy: 88 },
  { cx: 134, cy: 118 },
];

const DISK_SIZE = 360;
const DISK_GRADIENT =
  'conic-gradient(from 0deg, rgba(255,255,255,0.95) 0%, rgba(255,190,100,0.92) 9%, rgba(230,25,66,0.7) 27%, rgba(60,5,15,0) 48%, rgba(251,146,60,0.75) 68%, rgba(255,255,255,0.92) 81%, rgba(230,25,66,0) 100%)';
const DISK_MASK =
  'radial-gradient(circle, transparent 30%, #000 36%, #000 62%, transparent 70%)';
const HALO_GRADIENT =
  'conic-gradient(from 90deg, rgba(255,214,150,0.95), rgba(230,25,66,0.55), rgba(255,214,150,0.95), rgba(230,25,66,0.55), rgba(255,214,150,0.95))';
const HALO_MASK =
  'radial-gradient(circle, transparent 58%, #000 64%, #000 74%, transparent 88%)';

export interface SearchBrainVortexProps {
  /** Quando false, mostra apenas a cena estática (sem loops de animação) */
  active?: boolean;
}

/**
 * Fundo da busca estilo "Interestelar": buraco negro (Gargântua) com horizonte de eventos,
 * anel de fótons, halo de lente gravitacional e disco de acreção inclinado, sugando leis
 * e símbolos jurídicos. Um cérebro neural luminoso pulsa dentro do horizonte.
 */
const SearchBrainVortex = ({ active = true }: SearchBrainVortexProps) => {
  const reduced = Boolean(useReducedMotion());
  const animated = active && !reduced;

  const spin = useMotionValue(0);
  const haloSpin = useTransform(spin, (v) => -v * 0.5);

  useEffect(() => {
    if (!animated) return;
    const controls = animate(spin, 360, { duration: 18, repeat: Infinity, ease: 'linear' });
    return () => controls.stop();
  }, [animated, spin]);

  const diskStyle = {
    rotate: spin,
    width: DISK_SIZE,
    height: DISK_SIZE,
    borderRadius: '50%',
    background: DISK_GRADIENT,
    WebkitMaskImage: DISK_MASK,
    maskImage: DISK_MASK,
    filter: 'blur(1.2px) saturate(1.25)',
  } as const;

  return (
    <div
      aria-hidden="true"
      className="absolute inset-0 z-0 overflow-hidden pointer-events-none bg-[#050507]"
    >
      {/* Estrelas */}
      {STARS.map((s, i) => (
        <motion.span
          key={`star-${i}`}
          className="absolute rounded-full bg-white"
          style={{ left: `${s.left}%`, top: `${s.top}%`, width: s.size, height: s.size }}
          initial={reduced ? false : { opacity: 0 }}
          animate={animated ? { opacity: [0.15, 0.85, 0.15] } : { opacity: 0.45 }}
          transition={{ duration: s.dur, delay: s.delay, repeat: animated ? Infinity : 0, ease: 'easeInOut' }}
        />
      ))}

      {/* Brilho profundo (surge primeiro) */}
      <motion.div
        className="absolute inset-0"
        initial={reduced ? false : { opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 1.4, ease: 'easeOut' }}
        style={{
          background:
            'radial-gradient(ellipse 80% 55% at 50% 40%, rgba(180,40,30,0.5) 0%, rgba(74,5,18,0.38) 45%, transparent 75%)',
        }}
      />

      {/* Cena do buraco negro: vai surgindo (escala + opacidade) */}
      <motion.div
        className="absolute inset-0"
        style={{ transformOrigin: '50% 40%' }}
        initial={reduced ? false : { opacity: 0, scale: 0.55 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 1.8, delay: 0.2, ease: [0.16, 1, 0.3, 1] }}
      >
        <div className="absolute left-1/2 top-[40%] w-0 h-0">
          {/* Disco de acreção — metade de trás (atrás do horizonte) */}
          <div
            className="absolute -translate-x-1/2 -translate-y-1/2"
            style={{ perspective: 700, clipPath: 'inset(0 0 50% 0)', zIndex: 1 }}
          >
            <div style={{ transform: 'rotateX(76deg)' }}>
              <motion.div style={diskStyle} />
            </div>
          </div>

          {/* Halo de lente gravitacional */}
          <motion.div
            className="absolute -translate-x-1/2 -translate-y-1/2 rounded-full"
            style={{
              zIndex: 2,
              width: 215,
              height: 215,
              rotate: haloSpin,
              background: HALO_GRADIENT,
              WebkitMaskImage: HALO_MASK,
              maskImage: HALO_MASK,
              filter: 'blur(1.4px) saturate(1.2)',
            }}
          />

          {/* Horizonte de eventos + anel de fótons */}
          <div
            className="absolute -translate-x-1/2 -translate-y-1/2 rounded-full bg-black"
            style={{
              zIndex: 3,
              width: 126,
              height: 126,
              boxShadow:
                '0 0 0 2px rgba(255,236,200,0.92), 0 0 26px 7px rgba(255,160,70,0.72), 0 0 75px 20px rgba(230,25,66,0.48)',
            }}
          />

          {/* Cérebro neural luminoso dentro do horizonte */}
          <motion.div
            className="absolute -translate-x-1/2 -translate-y-1/2"
            style={{ zIndex: 4, filter: 'drop-shadow(0 0 12px rgba(255,100,130,0.85))' }}
            animate={animated ? { scale: [1, 1.07, 1], opacity: [0.7, 1, 0.7] } : { opacity: 0.75 }}
            transition={{ duration: 4.5, repeat: Infinity, ease: 'easeInOut' }}
          >
            <svg width="92" height="74" viewBox="0 0 200 160" fill="none">
              <defs>
                <radialGradient id="brainCore" cx="50%" cy="40%" r="65%">
                  <stop offset="0%" stopColor="#ff4d6d" stopOpacity="0.65" />
                  <stop offset="65%" stopColor="#870a20" stopOpacity="0.45" />
                  <stop offset="100%" stopColor="#1f0207" stopOpacity="0.85" />
                </radialGradient>
              </defs>
              <path
                d="M100 20 C70 5 30 20 25 55 C10 65 8 100 28 112 C30 135 60 150 85 140 C92 145 108 145 115 140 C140 150 170 135 172 112 C192 100 190 65 175 55 C170 20 130 5 100 20 Z"
                fill="url(#brainCore)"
                stroke="#ff8fa3"
                strokeWidth="3"
                strokeLinejoin="round"
              />
              <path d="M100 20 C96 60 104 100 100 142" stroke="#ff8fa3" strokeOpacity="0.85" strokeWidth="2.4" />
              {GYRI.map((d, i) => (
                <motion.path
                  key={`gyri-${i}`}
                  d={d}
                  stroke="#ffd9e0"
                  strokeWidth="2.8"
                  strokeLinecap="round"
                  animate={animated ? { pathLength: [0.3, 1, 0.3], opacity: [0.5, 1, 0.5] } : undefined}
                  transition={{ duration: 3.6, delay: i * 0.22, repeat: Infinity, ease: 'easeInOut' }}
                />
              ))}
              {SYNAPSE_NODES.map((n, i) => (
                <motion.circle
                  key={`syn-${i}`}
                  cx={n.cx}
                  cy={n.cy}
                  r="3.2"
                  fill="#fde68a"
                  animate={animated ? { opacity: [0.35, 1, 0.35], r: [2.4, 4, 2.4] } : undefined}
                  transition={{ duration: 2.2, delay: i * 0.3, repeat: Infinity, ease: 'easeInOut' }}
                />
              ))}
            </svg>
          </motion.div>

          {/* Disco de acreção — metade da frente (cruza na frente do horizonte) */}
          <div
            className="absolute -translate-x-1/2 -translate-y-1/2"
            style={{ perspective: 700, clipPath: 'inset(50% 0 0 0)', zIndex: 5 }}
          >
            <div style={{ transform: 'rotateX(76deg)' }}>
              <motion.div style={diskStyle} />
            </div>
          </div>
        </div>

        {/* Leis sendo sugadas em espiral para o horizonte */}
        {animated && (
          <div className="absolute left-1/2 top-[40%] w-0 h-0" style={{ zIndex: 6 }}>
            {ORBIT_ITEMS.map(({ Icon, angle, dur, delay, size, radius, color }, i) => (
              <motion.div
                key={`orbit-${i}`}
                className="absolute w-0 h-0"
                animate={{ rotate: [angle, angle + 230] }}
                transition={{ duration: dur, delay, repeat: Infinity, ease: 'easeIn' }}
              >
                <motion.div
                  className="absolute"
                  style={{
                    color,
                    marginLeft: -size / 2,
                    marginTop: -size / 2,
                    filter: `drop-shadow(0 0 8px ${color})`,
                  }}
                  initial={{ opacity: 0 }}
                  animate={{ x: [radius, 40], opacity: [0, 0.9, 0], scale: [1, 0.35] }}
                  transition={{ duration: dur, delay, repeat: Infinity, ease: 'easeIn' }}
                >
                  <Icon style={{ width: size, height: size }} strokeWidth={1.3} />
                </motion.div>
              </motion.div>
            ))}
          </div>
        )}
      </motion.div>

      {/* Degradê inferior: área calma perto da barra de digitação */}
      <div className="absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-[#050507] via-[#050507]/70 to-transparent" />
    </div>
  );
};

export default memo(SearchBrainVortex);
