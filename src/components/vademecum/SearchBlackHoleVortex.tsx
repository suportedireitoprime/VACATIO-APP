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

// 30 partículas luminosas sugadas continuamente para o horizonte de eventos (determinístico)
const PARTICLES: readonly ParticleSpec[] = Array.from({ length: 30 }, (_, i) => {
  const angle = (i * (360 / 30) + (i % 3) * 7) * (Math.PI / 180);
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

// 12 ícones SVG do Direito sendo sugados em espiral para dentro do buraco negro
const SUCKED_ICONS: readonly SuckedIconSpec[] = Array.from({ length: 12 }, (_, i) => {
  const angle = (i * 30 + 15) * (Math.PI / 180);
  const radius = 168 + (i % 3) * 24;
  return {
    Icon: LEGAL_ICONS[i % LEGAL_ICONS.length],
    sx: Math.round(Math.cos(angle) * radius),
    sy: Math.round(Math.sin(angle) * (radius * 0.78)),
    sr: i % 2 === 0 ? 120 : -120,
    size: 17 + (i % 3) * 3,
    dur: 4.6 + (i % 3) * 0.8,
    delay: i * 0.42,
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
      ambientBg: `radial-gradient(ellipse 76% 56% at 50% 50%, ${hexToRgba(hot, 0.26)} 0%, ${hexToRgba(base, 0.2)} 34%, ${hexToRgba(deep, 0.12)} 58%, transparent 78%)`,
      // Nuvens de plasma irregulares do disco, sem anel liso de desenho.
      diskClouds: `conic-gradient(from 12deg, ${hexToRgba(bright, 0.95)} 0deg, ${hexToRgba(hot, 0.75)} 24deg, ${hexToRgba(base, 0.38)} 58deg, rgba(0,0,0,0) 96deg, ${hexToRgba(hot, 0.66)} 128deg, ${hexToRgba(bright, 0.9)} 154deg, ${hexToRgba(base, 0.42)} 196deg, rgba(0,0,0,0) 232deg, ${hexToRgba(hot, 0.72)} 268deg, ${hexToRgba(bright, 0.92)} 302deg, ${hexToRgba(base, 0.4)} 334deg, ${hexToRgba(bright, 0.95)} 360deg)`,
      // Riscos finos de plasma esticados pela rotação diferencial.
      diskStreaks: `repeating-conic-gradient(from 0deg, ${hexToRgba(bright, 0.85)} 0deg 1.1deg, rgba(0,0,0,0) 1.1deg 3.4deg, ${hexToRgba(hot, 0.6)} 3.4deg 4.6deg, rgba(0,0,0,0) 4.6deg 8deg, ${hexToRgba(base, 0.55)} 8deg 9.2deg, rgba(0,0,0,0) 9.2deg 13deg)`,
      diskInner: `conic-gradient(from 200deg, ${hexToRgba(bright, 1)} 0deg, ${hexToRgba(hot, 0.9)} 70deg, ${hexToRgba(bright, 0.96)} 150deg, ${hexToRgba(base, 0.75)} 230deg, ${hexToRgba(bright, 1)} 310deg, ${hexToRgba(hot, 0.9)} 360deg)`,
      // Doppler: o lado que vem em direção a quem olha brilha mais, o outro escurece.
      dopplerBg: `linear-gradient(90deg, ${hexToRgba(bright, 0.5)} 0%, rgba(255,255,255,0) 38%, rgba(0,0,0,0.18) 68%, rgba(0,0,0,0.66) 100%)`,
      // Lente gravitacional: arcos finos em cima e embaixo do horizonte.
      lensBg: `conic-gradient(from 0deg, ${hexToRgba(bright, 0.98)} 0deg, ${hexToRgba(hot, 0.55)} 16deg, rgba(0,0,0,0) 44deg, rgba(0,0,0,0) 136deg, ${hexToRgba(hot, 0.55)} 164deg, ${hexToRgba(bright, 0.98)} 180deg, ${hexToRgba(hot, 0.55)} 196deg, rgba(0,0,0,0) 224deg, rgba(0,0,0,0) 316deg, ${hexToRgba(hot, 0.55)} 344deg, ${hexToRgba(bright, 0.98)} 360deg)`,
      horizonShadow: `0 0 0 1px ${hexToRgba(bright, 0.88)}, 0 0 16px 3px ${hexToRgba(hot, 0.5)}, 0 0 48px 10px ${hexToRgba(base, 0.3)}`,
      caretShadow: `0 0 12px ${hexToRgba(hot, 0.9)}`,
    };
  }, [accentColor]);

  // Faixas do disco com borda interna quente, vão escuro e borda externa difusa.
  const diskMask = 'radial-gradient(circle, transparent 29%, #000 33%, #000 44%, rgba(0,0,0,0.5) 51%, #000 57%, transparent 73%)';
  const diskInnerMask = 'radial-gradient(circle, transparent 28.5%, #000 31.5%, #000 39%, transparent 46%)';
  const diskOuterMask = 'radial-gradient(circle, transparent 47%, #000 59%, rgba(0,0,0,0.45) 68%, transparent 82%)';
  const lensMask = 'radial-gradient(circle, transparent 60%, #000 64.5%, #000 69%, transparent 75%)';
  const lensWideMask = 'radial-gradient(circle, transparent 66%, rgba(0,0,0,0.7) 72%, transparent 82%)';

  const horizonSize = compact ? 104 : 138;
  const diskSize = compact ? 260 : 340;
  const haloSize = compact ? 156 : 204;

  const trimmed = displayValue.trim();

  const renderDiskHalf = (clipPath: string, zIndex: number) => (
    <div
      className="absolute inset-0 flex items-center justify-center"
      style={{ perspective: 760, clipPath, zIndex, transform: 'rotate(-6deg)' }}
    >
      <div className="relative" style={{ width: diskSize, height: diskSize, transform: 'rotateX(76deg)' }}>
        {[
          { bg: palette.diskClouds, mask: diskOuterMask, anim: 'vacatio-bh-disk-spin 19s linear infinite', opacity: 0.75 },
          { bg: palette.diskClouds, mask: diskMask, anim: 'vacatio-bh-disk-spin 12s linear infinite', opacity: 0.95 },
          { bg: palette.diskStreaks, mask: diskMask, anim: 'vacatio-bh-disk-spin 8s linear infinite', opacity: 0.8 },
          { bg: palette.diskInner, mask: diskInnerMask, anim: 'vacatio-bh-disk-spin 5.5s linear infinite', opacity: 1 },
        ].map((layer, i) => (
          <div
            key={i}
            className="absolute inset-0 rounded-full"
            style={{
              background: layer.bg,
              WebkitMaskImage: layer.mask,
              maskImage: layer.mask,
              opacity: layer.opacity,
              animation: active ? layer.anim : undefined,
              willChange: 'transform',
            }}
          />
        ))}
        <div
          className="absolute inset-0 rounded-full"
          style={{ background: palette.dopplerBg, WebkitMaskImage: diskMask, maskImage: diskMask }}
        />
      </div>
    </div>
  );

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
                  width: p.size * 3.4,
                  height: Math.max(1.4, p.size * 0.62),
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

        {/* Ícones SVG do Direito sendo sugados pela gravidade */}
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
              <Icon style={{ width: size, height: size }} strokeWidth={1.6} />
            </div>
          ))}

        {/* Jatos polares finos saindo dos polos, luz escapando na vertical */}
        {[0, 180].map((deg) => (
          <div
            key={deg}
            className="absolute"
            style={{
              zIndex: 1,
              width: compact ? 54 : 72,
              height: compact ? 150 : 196,
              background: `linear-gradient(180deg, ${hexToRgba(palette.bright, 0.34)} 0%, ${hexToRgba(palette.hot, 0.16)} 45%, transparent 100%)`,
              WebkitMaskImage: 'radial-gradient(ellipse 34% 100% at 50% 0%, #000 0%, transparent 72%)',
              maskImage: 'radial-gradient(ellipse 34% 100% at 50% 0%, #000 0%, transparent 72%)',
              transform: `rotate(${deg - 6}deg) translateY(-38%)`,
              transformOrigin: '50% 100%',
              opacity: 0.8,
              animation: active ? 'vacatio-bh-flicker 3.8s ease-in-out infinite' : undefined,
              willChange: 'opacity',
            }}
          />
        ))}

        {/* Disco de acreção, metade traseira, atrás do horizonte */}
        {renderDiskHalf('inset(0 0 48% 0)', 1)}

        {/* Lente gravitacional, arcos finos em cima e embaixo */}
        <div
          className="absolute rounded-full"
          style={{
            zIndex: 2,
            width: haloSize + 42,
            height: haloSize + 42,
            background: palette.lensBg,
            WebkitMaskImage: lensWideMask,
            maskImage: lensWideMask,
            opacity: 0.38,
            animation: active ? 'vacatio-bh-pulse 5.2s ease-in-out infinite' : undefined,
            willChange: 'transform, opacity',
          }}
        />
        <div
          className="absolute rounded-full"
          style={{
            zIndex: 3,
            width: haloSize,
            height: haloSize,
            background: palette.lensBg,
            WebkitMaskImage: lensMask,
            maskImage: lensMask,
            animation: active ? 'vacatio-bh-flicker 4.6s ease-in-out infinite' : undefined,
            willChange: 'opacity',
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

        {/* Anel de fótons, fio de luz colado no horizonte */}
        <div
          className="absolute rounded-full"
          style={{
            zIndex: 3,
            width: horizonSize + 7,
            height: horizonSize + 7,
            border: `1.5px solid ${hexToRgba(palette.bright, 0.92)}`,
            boxShadow: `0 0 10px 1px ${hexToRgba(palette.hot, 0.55)}, inset 0 0 8px ${hexToRgba(palette.hot, 0.4)}`,
          }}
        />

        {/* Horizonte de eventos (círculo negro central) + Visor de digitação */}
        <div
          className="relative rounded-full flex flex-col items-center justify-center select-none"
          style={{
            zIndex: 4,
            width: horizonSize,
            height: horizonSize,
            background: 'radial-gradient(circle at 50% 40%, #0b0b0e 0%, #000 58%, #000 100%)',
            boxShadow: palette.horizonShadow,
          }}
        >
        </div>

        {/* Disco de acreção, metade frontal, cruzando na frente do horizonte */}
        {renderDiskHalf('inset(50% 0 0 0)', 5)}

        {/* Número por cima do disco frontal, leitura sempre limpa */}
        {showDisplay && (
          <div
            className="absolute flex flex-col items-center justify-center px-3 text-center pointer-events-none"
            style={{ zIndex: 6, width: horizonSize, height: horizonSize, textShadow: '0 2px 14px rgba(0,0,0,0.95), 0 0 4px rgba(0,0,0,0.9)' }}
          >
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
          </div>
        )}
      </div>
    </div>
  );
};

export default memo(SearchBlackHoleVortex);
