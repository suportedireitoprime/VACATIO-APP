import { memo, useMemo, type CSSProperties } from 'react';
import { Gavel, Landmark, Scale, ScrollText, type LucideIcon } from 'lucide-react';

export interface SearchBlackHoleVortexProps {
  /** Ativa as animações CSS GPU */
  active?: boolean;
  /** Cor temática hex opcional (ex.: cor da lei no LocalSearchOverlay) */
  accentColor?: string;
  /** Valor numérico exibido dentro do horizonte de eventos */
  displayValue?: string;
  /** Mostra o visor central (cursor piscando + número digitado) */
  showDisplay?: boolean;
  /** Reduz suavemente o tamanho quando há lista de resultados visível */
  compact?: boolean;
  className?: string;
}

interface ParticleSpec {
  sx: number;
  sy: number;
  sr: number;
  size: number;
  dur: number;
  delay: number;
  bright: boolean;
}

interface SuckedIconSpec {
  Icon: LucideIcon;
  sx: number;
  sy: number;
  sr: number;
  size: number;
  dur: number;
  delay: number;
}

interface StarSpec {
  left: number;
  top: number;
  size: number;
  dur: number;
  delay: number;
}

function parseHexRgb(hex: string): [number, number, number] | null {
  const clean = hex.trim().replace(/^#/, '');
  const full = clean.length === 3 ? clean.split('').map((c) => c + c).join('') : clean;
  if (!/^[0-9a-fA-F]{6}$/.test(full)) return null;
  const num = parseInt(full, 16);
  return [(num >> 16) & 0xff, (num >> 8) & 0xff, num & 0xff];
}

function shadeHex(hex: string, amt: number): string {
  const rgb = parseHexRgb(hex);
  if (!rgb) return hex;
  const t = amt < 0 ? 0 : 255;
  const p = Math.abs(amt);
  const [r, g, b] = rgb.map((ch) => Math.round((t - ch) * p + ch));
  return `#${((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1)}`;
}

function hexToRgba(hex: string, alpha: number): string {
  const rgb = parseHexRgb(hex);
  if (!rgb) return `rgba(230, 25, 66, ${alpha})`;
  return `rgba(${rgb[0]}, ${rgb[1]}, ${rgb[2]}, ${alpha})`;
}

// 20 partículas luminosas sugadas continuamente para o horizonte de eventos (determinístico)
const PARTICLES: readonly ParticleSpec[] = Array.from({ length: 20 }, (_, i) => {
  const angle = (i * (360 / 20) + (i % 3) * 7) * (Math.PI / 180);
  const radius = 148 + (i % 4) * 28;
  return {
    sx: Math.round(Math.cos(angle) * radius),
    sy: Math.round(Math.sin(angle) * (radius * 0.82)),
    sr: i % 2 === 0 ? 150 : -150,
    size: 2.5 + (i % 3) * 1.4,
    dur: 2.8 + (i % 5) * 0.55,
    delay: (i * 0.27) % 3.2,
    bright: i % 3 === 0,
  };
});

const LEGAL_ICONS: readonly LucideIcon[] = [Scale, Gavel, ScrollText, Landmark];

// 8 micro-ícones jurídicos sendo puxados em espiral para dentro do buraco negro
const SUCKED_ICONS: readonly SuckedIconSpec[] = Array.from({ length: 8 }, (_, i) => {
  const angle = (i * 45 + 22) * (Math.PI / 180);
  const radius = 162 + (i % 2) * 26;
  return {
    Icon: LEGAL_ICONS[i % LEGAL_ICONS.length],
    sx: Math.round(Math.cos(angle) * radius),
    sy: Math.round(Math.sin(angle) * (radius * 0.78)),
    sr: i % 2 === 0 ? 120 : -120,
    size: 14 + (i % 2) * 3,
    dur: 4.4 + (i % 3) * 0.85,
    delay: i * 0.55,
  };
});

// 18 estrelas de fundo leves (CSS opacity apenas)
const STARS: readonly StarSpec[] = Array.from({ length: 18 }, (_, i) => ({
  left: ((i * 59 + 7) % 94) + 3,
  top: ((i * 37 + 11) % 88) + 6,
  size: 1.2 + (i % 3) * 0.5,
  dur: 2.8 + (i % 4) * 0.8,
  delay: (i % 6) * 0.45,
}));

/**
 * Buraco negro estilo Interestelar (Gargântua) 100% GPU compositor-only (60/120 FPS).
 * Zero Framer Motion loops, zero filter: blur() animado e zero cérebro.
 * Centralizado com precisão absoluta; suporta visor numérico com cursor piscando no centro.
 */
const SearchBlackHoleVortex = ({
  active = true,
  accentColor,
  displayValue = '',
  showDisplay = false,
  compact = false,
  className = '',
}: SearchBlackHoleVortexProps) => {
  const palette = useMemo(() => {
    const base = accentColor && parseHexRgb(accentColor) ? accentColor : '#e61942';
    const hot = accentColor && parseHexRgb(accentColor) ? shadeHex(base, 0.42) : '#ff9e44';
    const bright = accentColor && parseHexRgb(accentColor) ? shadeHex(base, 0.72) : '#fff1d0';
    const deep = shadeHex(base, -0.62);

    return {
      base,
      hot,
      bright,
      ambientBg: `radial-gradient(ellipse 76% 56% at 50% 50%, ${hexToRgba(hot, 0.32)} 0%, ${hexToRgba(base, 0.28)} 34%, ${hexToRgba(deep, 0.16)} 58%, transparent 78%)`,
      diskBg: `conic-gradient(from 0deg, ${hexToRgba(bright, 0.96)} 0%, ${hexToRgba(hot, 0.92)} 11%, ${hexToRgba(base, 0.72)} 28%, rgba(0,0,0,0) 49%, ${hexToRgba(hot, 0.78)} 68%, ${hexToRgba(bright, 0.94)} 82%, rgba(0,0,0,0) 100%)`,
      haloBg: `conic-gradient(from 90deg, ${hexToRgba(bright, 0.85)}, ${hexToRgba(base, 0.5)}, ${hexToRgba(hot, 0.85)}, ${hexToRgba(base, 0.45)}, ${hexToRgba(bright, 0.85)})`,
      horizonShadow: `0 0 0 2px ${hexToRgba(bright, 0.92)}, 0 0 24px 6px ${hexToRgba(hot, 0.65)}, 0 0 64px 16px ${hexToRgba(base, 0.42)}`,
      caretShadow: `0 0 12px ${hexToRgba(hot, 0.9)}`,
    };
  }, [accentColor]);

  const diskMask = 'radial-gradient(circle, transparent 31%, #000 37%, #000 62%, transparent 71%)';
  const haloMask = 'radial-gradient(circle, transparent 58%, #000 64%, #000 73%, transparent 86%)';

  const horizonSize = compact ? 104 : 138;
  const diskSize = compact ? 260 : 340;
  const haloSize = compact ? 156 : 204;

  const trimmed = displayValue.trim();

  return (
    <div
      aria-hidden={!showDisplay}
      className={`gpu-contain absolute inset-0 z-0 overflow-hidden pointer-events-none bg-[#050507] flex items-center justify-center transition-transform duration-300 ease-out ${className}`}
    >
      {/* Campo estelar leve (CSS opacity-only) */}
      {STARS.map((s, i) => (
        <span
          key={`bh-star-${i}`}
          className="absolute rounded-full bg-white"
          style={{
            left: `${s.left}%`,
            top: `${s.top}%`,
            width: s.size,
            height: s.size,
            animation: active ? `vacatio-bh-star ${s.dur}s ease-in-out ${s.delay}s infinite` : undefined,
            opacity: active ? undefined : 0.35,
          }}
        />
      ))}

      {/* Brilho gravitacional de fundo (radial-gradient estático, zero blur) */}
      <div
        className="absolute inset-0 transition-opacity duration-300"
        style={{ background: palette.ambientBg, opacity: compact ? 0.55 : 1 }}
      />

      {/* Cena central perfeitamente alinhada */}
      <div
        className="relative flex items-center justify-center transition-transform duration-300 ease-out"
        style={{
          width: diskSize,
          height: diskSize,
          transform: compact ? 'scale(0.86) translateZ(0)' : 'scale(1) translateZ(0)',
        }}
      >
        {/* Partículas luminosas sendo sugadas para o centro */}
        {active &&
          PARTICLES.map((p, i) => (
            <span
              key={`bh-p-${i}`}
              className="absolute rounded-full opacity-0"
              style={
                {
                  width: p.size,
                  height: p.size,
                  backgroundColor: p.bright ? palette.bright : palette.hot,
                  '--sx': `${p.sx}px`,
                  '--sy': `${p.sy}px`,
                  '--sr': `${p.sr}deg`,
                  animation: `vacatio-bh-suck ${p.dur}s cubic-bezier(0.55, 0.05, 0.85, 0.25) ${p.delay}s infinite`,
                  willChange: 'transform, opacity',
                } as CSSProperties
              }
            />
          ))}

        {/* Micro-ícones jurídicos sendo puxados pela gravidade */}
        {active &&
          !compact &&
          SUCKED_ICONS.map(({ Icon, sx, sy, sr, size, dur, delay }, i) => (
            <div
              key={`bh-ic-${i}`}
              className="absolute opacity-0"
              style={
                {
                  color: i % 2 === 0 ? palette.bright : palette.hot,
                  '--sx': `${sx}px`,
                  '--sy': `${sy}px`,
                  '--sr': `${sr}deg`,
                  animation: `vacatio-bh-suck ${dur}s cubic-bezier(0.5, 0.08, 0.85, 0.3) ${delay}s infinite`,
                  willChange: 'transform, opacity',
                } as CSSProperties
              }
            >
              <Icon style={{ width: size, height: size }} strokeWidth={1.3} />
            </div>
          ))}

        {/* Disco de acreção — metade traseira (inclinado estilo Interestelar, sem corte reto) */}
        <div
          className="absolute inset-0 flex items-center justify-center"
          style={{ perspective: 720, clipPath: 'inset(0 0 48% 0)', zIndex: 1, transform: 'rotate(-6deg)' }}
        >
          <div style={{ transform: 'rotateX(75deg)' }}>
            <div
              style={{
                width: diskSize,
                height: diskSize,
                borderRadius: '50%',
                background: palette.diskBg,
                WebkitMaskImage: diskMask,
                maskImage: diskMask,
                animation: active ? 'vacatio-bh-disk-spin 11s linear infinite' : undefined,
                willChange: 'transform',
              }}
            />
          </div>
        </div>

        {/* Halo de lente gravitacional */}
        <div
          className="absolute rounded-full"
          style={{
            zIndex: 2,
            width: haloSize,
            height: haloSize,
            background: palette.haloBg,
            WebkitMaskImage: haloMask,
            maskImage: haloMask,
            animation: active ? 'vacatio-bh-halo-spin 22s linear infinite' : undefined,
            willChange: 'transform',
          }}
        />

        {/* Anel de pulso suave */}
        <div
          className="absolute rounded-full"
          style={{
            zIndex: 2,
            width: horizonSize + 24,
            height: horizonSize + 24,
            background: `radial-gradient(circle, transparent 54%, ${hexToRgba(palette.hot, 0.42)} 68%, transparent 82%)`,
            animation: active ? 'vacatio-bh-pulse 3.6s ease-in-out infinite' : undefined,
            willChange: 'transform, opacity',
          }}
        />

        {/* Horizonte de eventos (círculo negro central) + Visor de digitação */}
        <div
          className="relative rounded-full bg-black flex flex-col items-center justify-center select-none"
          style={{
            zIndex: 4,
            width: horizonSize,
            height: horizonSize,
            boxShadow: palette.horizonShadow,
          }}
        >
          {showDisplay && (
            <div className="flex flex-col items-center justify-center px-3 text-center">
              <span className="text-[10px] font-bold uppercase tracking-[0.24em] text-white/45 mb-0.5">
                {trimmed ? 'Artigo' : 'Art.'}
              </span>
              <div className="flex items-center justify-center min-h-[40px]">
                {trimmed && (
                  <span
                    className={`font-display font-black tracking-tight text-white leading-none ${
                      trimmed.length >= 5
                        ? 'text-2xl'
                        : trimmed.length >= 4
                          ? 'text-3xl'
                          : 'text-[38px]'
                    }`}
                  >
                    {trimmed}
                  </span>
                )}
                <span
                  aria-hidden="true"
                  className="inline-block w-[3px] h-8 rounded-full ml-0.5"
                  style={{
                    backgroundColor: palette.bright,
                    boxShadow: palette.caretShadow,
                    animation: 'vacatio-caret-blink 1s step-end infinite',
                  }}
                />
              </div>
            </div>
          )}
        </div>

        {/* Disco de acreção — metade frontal (cruza continuamente sem faixa vazia) */}
        <div
          className="absolute inset-0 flex items-center justify-center"
          style={{ perspective: 720, clipPath: 'inset(50% 0 0 0)', zIndex: 5, transform: 'rotate(-6deg)' }}
        >
          <div style={{ transform: 'rotateX(75deg)' }}>
            <div
              style={{
                width: diskSize,
                height: diskSize,
                borderRadius: '50%',
                background: palette.diskBg,
                WebkitMaskImage: diskMask,
                maskImage: diskMask,
                animation: active ? 'vacatio-bh-disk-spin 11s linear infinite' : undefined,
                willChange: 'transform',
              }}
            />
          </div>
        </div>
      </div>
    </div>
  );
};

export default memo(SearchBlackHoleVortex);
