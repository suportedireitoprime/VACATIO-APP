import { memo } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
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
const COLORS: readonly string[] = ['#ff4d6d', '#fbbf24', '#fda4af', '#fb7185'];

/** Itens de lei sendo "sugados" em espiral para o cérebro (determinístico, sem Math.random) */
const ORBIT_ITEMS: readonly OrbitItem[] = Array.from({ length: 14 }, (_, i) => ({
  Icon: ICONS[i % ICONS.length],
  angle: i * (360 / 14),
  dur: 6.5 + (i % 4) * 0.9,
  delay: i * 0.45,
  size: 16 + (i % 3) * 4,
  radius: 150 + (i % 3) * 20,
  color: COLORS[i % COLORS.length],
}));

const GYRI_LEFT = [
  'M44 60 C60 48 76 66 90 55',
  'M38 90 C58 78 72 100 92 88',
  'M54 122 C68 110 82 128 94 118',
  'M62 38 C70 32 82 38 90 34',
];
const GYRI_RIGHT = [
  'M156 60 C140 48 124 66 110 55',
  'M162 90 C142 78 128 100 108 88',
  'M146 122 C132 110 118 128 106 118',
  'M138 38 C130 32 118 38 110 34',
];

export interface SearchBrainVortexProps {
  /** Quando false, mostra apenas o cérebro estático (sem loops de animação) */
  active?: boolean;
}

/**
 * Fundo da busca: cérebro 2D com profundidade 3D (disco de acreção inclinado)
 * sugando leis, códigos e símbolos jurídicos como um buraco negro.
 */
const SearchBrainVortex = ({ active = true }: SearchBrainVortexProps) => {
  const reduced = Boolean(useReducedMotion());
  const animated = active && !reduced;

  return (
    <div
      aria-hidden="true"
      className="absolute inset-0 z-0 overflow-hidden pointer-events-none bg-[#09090B]"
    >
      {/* Brilho profundo do núcleo */}
      <div
        className="absolute inset-0"
        style={{
          background:
            'radial-gradient(ellipse 80% 55% at 50% 40%, rgba(135,10,32,0.62) 0%, rgba(74,5,18,0.35) 45%, transparent 75%)',
        }}
      />

      {/* Disco de acreção inclinado (efeito 3D de buraco negro) */}
      <div
        className="absolute left-1/2 top-[40%] -translate-x-1/2 -translate-y-1/2"
        style={{ perspective: 600 }}
      >
        <div style={{ transform: 'rotateX(68deg)' }}>
          <motion.div
            animate={animated ? { rotate: 360 } : undefined}
            transition={{ duration: 14, repeat: Infinity, ease: 'linear' }}
            className="w-[310px] h-[310px] rounded-full"
            style={{
              background:
                'conic-gradient(from 0deg, rgba(230,25,66,0) 0%, rgba(230,25,66,0.9) 16%, rgba(251,191,36,0.6) 30%, rgba(230,25,66,0) 54%, rgba(135,10,32,0.75) 78%, rgba(230,25,66,0) 100%)',
              WebkitMaskImage:
                'radial-gradient(circle, transparent 33%, #000 38%, #000 60%, transparent 66%)',
              maskImage:
                'radial-gradient(circle, transparent 33%, #000 38%, #000 60%, transparent 66%)',
              filter: 'blur(1.5px)',
            }}
          />
        </div>
      </div>

      {/* Leis sendo sugadas em espiral para o centro */}
      {animated && (
        <div className="absolute left-1/2 top-[40%] w-0 h-0">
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
                animate={{ x: [radius, 30], opacity: [0, 0.9, 0], scale: [1, 0.35] }}
                transition={{ duration: dur, delay, repeat: Infinity, ease: 'easeIn' }}
              >
                <Icon style={{ width: size, height: size }} strokeWidth={1.3} />
              </motion.div>
            </motion.div>
          ))}
        </div>
      )}

      {/* Cérebro central */}
      <motion.div
        className="absolute left-1/2 top-[40%] -translate-x-1/2 -translate-y-1/2"
        animate={animated ? { scale: [1, 1.05, 1] } : undefined}
        transition={{ duration: 4.5, repeat: Infinity, ease: 'easeInOut' }}
        style={{ filter: 'drop-shadow(0 0 22px rgba(230,25,66,0.75))' }}
      >
        <svg width="190" height="152" viewBox="0 0 200 160" fill="none">
          <defs>
            <radialGradient id="brainFill" cx="50%" cy="38%" r="70%">
              <stop offset="0%" stopColor="#ff4d6d" stopOpacity="0.55" />
              <stop offset="60%" stopColor="#870a20" stopOpacity="0.55" />
              <stop offset="100%" stopColor="#1f0207" stopOpacity="0.85" />
            </radialGradient>
          </defs>
          <path
            d="M100 20 C70 5 30 20 25 55 C10 65 8 100 28 112 C30 135 60 150 85 140 C92 145 108 145 115 140 C140 150 170 135 172 112 C192 100 190 65 175 55 C170 20 130 5 100 20 Z"
            fill="url(#brainFill)"
            stroke="#ff4d6d"
            strokeWidth="2"
            strokeLinejoin="round"
          />
          <path d="M100 20 C96 60 104 100 100 142" stroke="#ff4d6d" strokeOpacity="0.8" strokeWidth="1.6" />
          {[...GYRI_LEFT, ...GYRI_RIGHT].map((d, i) => (
            <motion.path
              key={`gyri-${i}`}
              d={d}
              stroke="#fda4af"
              strokeWidth="2"
              strokeLinecap="round"
              animate={animated ? { pathLength: [0.35, 1, 0.35], opacity: [0.5, 1, 0.5] } : undefined}
              transition={{ duration: 3.6, delay: i * 0.25, repeat: Infinity, ease: 'easeInOut' }}
            />
          ))}
        </svg>
      </motion.div>

      {/* Degradê inferior: área calma perto da barra de digitação */}
      <div className="absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-[#09090B] via-[#09090B]/70 to-transparent" />
    </div>
  );
};

export default memo(SearchBrainVortex);
