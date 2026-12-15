import { memo, useEffect, useMemo, useRef, useState, type CSSProperties } from 'react';
import { BookOpen, Feather, Gavel, Landmark, Scale, ScrollText, Shield, type LucideIcon } from 'lucide-react';

export interface HomeAmbientGlowProps {
  /** Paleta: 'crimson' (painel principal e cabeçalho de busca) ou 'silver' (bloco cinza da busca) */
  variant?: 'crimson' | 'silver';
  /** Cor temática hex customizada (ex.: '#EA580C', '#2563EB', '#059669', '#7C3AED') */
  accentColor?: string;
  /** Gradiente lateral esquerdo para contraste de títulos sobre fotos de capa */
  showReadabilityScrim?: boolean;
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

const CRIMSON_ICONS: readonly FloatingLegalIconConfig[] = [
  { Icon: Scale, left: '8%', drift: '10px', delay: '0.1s', dur: '5.8s', size: 25, color: '#ff4d6d' },
  { Icon: Gavel, left: '20%', drift: '-12px', delay: '1.5s', dur: '6.2s', size: 23, color: '#fbbf24' },
  { Icon: BookOpen, left: '33%', drift: '9px', delay: '2.9s', dur: '6.6s', size: 22, color: '#fda4af' },
  { Icon: Landmark, left: '46%', drift: '8px', delay: '0.6s', dur: '6.0s', size: 25, color: '#fb7185' },
  { Icon: Shield, left: '59%', drift: '-9px', delay: '2.1s', dur: '6.4s', size: 22, color: '#fbbf24' },
  { Icon: ScrollText, left: '72%', drift: '-10px', delay: '1.1s', dur: '6.7s', size: 24, color: '#fda4af' },
  { Icon: Feather, left: '83%', drift: '10px', delay: '3.2s', dur: '6.1s', size: 21, color: '#fbbf24' },
  { Icon: Scale, left: '93%', drift: '-8px', delay: '1.8s', dur: '6.3s', size: 22, color: '#ff4d6d' },
];

const CRIMSON_DESKTOP_EXTRA_ICONS: readonly FloatingLegalIconConfig[] = [
  { Icon: Feather, left: '14%', drift: '-8px', delay: '3.6s', dur: '6.5s', size: 22, color: '#fde68a' },
  { Icon: ScrollText, left: '27%', drift: '11px', delay: '0.4s', dur: '5.9s', size: 23, color: '#fda4af' },
  { Icon: Scale, left: '40%', drift: '-10px', delay: '2.4s', dur: '6.8s', size: 24, color: '#fbbf24' },
  { Icon: Gavel, left: '53%', drift: '9px', delay: '3.9s', dur: '6.2s', size: 22, color: '#ff4d6d' },
  { Icon: BookOpen, left: '66%', drift: '-11px', delay: '0.9s', dur: '6.4s', size: 23, color: '#fde68a' },
  { Icon: Landmark, left: '78%', drift: '8px', delay: '2.8s', dur: '6.0s', size: 24, color: '#fda4af' },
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
 * Sem `will-change` permanente: eram dezenas de camadas do compositor
 * (ícones, brasas e feixes dos dois painéis) criadas de uma vez ao
 * voltar para o início, travando a reexibição da Home. Transform e
 * opacity já são compostos sem camada permanente por elemento.
 */
const HomeAmbientGlow = ({
  variant = 'crimson',
  accentColor,
  showReadabilityScrim = false,
  compact = false,
  active = true,
  className = 'z-[5]',
}: HomeAmbientGlowProps) => {
  const customPalette = useMemo(() => {
    if (!accentColor || !parseHexRgb(accentColor)) return null;
    const base = accentColor;
    const deep = shadeHex(base, -0.45);
    const bright = shadeHex(base, 0.35);
    const soft = shadeHex(base, 0.58);
    const warm = shadeHex(base, 0.74);

    const icons: readonly FloatingLegalIconConfig[] = [
      { Icon: Scale, left: '8%', drift: '10px', delay: '0.1s', dur: '5.8s', size: 25, color: bright },
      { Icon: Gavel, left: '20%', drift: '-12px', delay: '1.5s', dur: '6.2s', size: 23, color: warm },
      { Icon: BookOpen, left: '33%', drift: '9px', delay: '2.9s', dur: '6.6s', size: 22, color: soft },
      { Icon: Landmark, left: '46%', drift: '8px', delay: '0.6s', dur: '6.0s', size: 25, color: bright },
      { Icon: Shield, left: '59%', drift: '-9px', delay: '2.1s', dur: '6.4s', size: 22, color: warm },
      { Icon: ScrollText, left: '72%', drift: '-10px', delay: '1.1s', dur: '6.7s', size: 24, color: soft },
      { Icon: Feather, left: '83%', drift: '10px', delay: '3.2s', dur: '6.1s', size: 21, color: warm },
      { Icon: Scale, left: '93%', drift: '-8px', delay: '1.8s', dur: '6.3s', size: 22, color: bright },
    ];

    const embers: readonly EmberConfig[] = compact
      ? [
          { left: '16%', size: 3, delay: '0s', dur: '3.8s', color: soft },
          { left: '38%', size: 2.5, delay: '0.8s', dur: '4.2s', color: warm },
          { left: '62%', size: 3, delay: '0.4s', dur: '4.0s', color: bright },
          { left: '84%', size: 2.5, delay: '1.3s', dur: '4.4s', color: '#ffffff' },
        ]
      : [
          { left: '12%', size: 4, delay: '0s', dur: '3.8s', color: soft },
          { left: '24%', size: 3.5, delay: '0.9s', dur: '4.4s', color: warm },
          { left: '38%', size: 4.5, delay: '0.4s', dur: '4.0s', color: bright },
          { left: '52%', size: 3.5, delay: '1.4s', dur: '4.8s', color: '#ffffff' },
          { left: '66%', size: 4, delay: '0.7s', dur: '4.1s', color: soft },
          { left: '78%', size: 3.5, delay: '1.9s', dur: '4.5s', color: warm },
          { left: '89%', size: 3, delay: '1.2s', dur: '4.2s', color: bright },
        ];

    return {
      horizonBg: compact
        ? `linear-gradient(to top, ${hexToRgba(base, 0.45)} 0%, ${hexToRgba(deep, 0.2)} 50%, transparent 100%)`
        : `linear-gradient(to top, ${hexToRgba(base, 0.78)} 0%, ${hexToRgba(deep, 0.36)} 48%, transparent 100%)`,
      lineBg: `linear-gradient(to right, transparent, ${bright}, transparent)`,
      lineShadow: compact
        ? `0 0 14px 3px ${hexToRgba(base, 0.7)}`
        : `0 0 18px 4px ${hexToRgba(base, 0.75)}`,
      beamLeft: `radial-gradient(ellipse at 50% 85%, ${hexToRgba(bright, 0.42)} 0%, ${hexToRgba(soft, 0.14)} 45%, transparent 75%)`,
      beamRight: `radial-gradient(ellipse at 50% 85%, ${hexToRgba(warm, 0.3)} 0%, ${hexToRgba(base, 0.16)} 45%, transparent 75%)`,
      icons,
      embers,
    };
  }, [accentColor, compact]);

  // Fora da tela, pausa: feixes, icones e brasas animando atras da lista
  // de artigos competiam com a rolagem e com a entrada do painel.
  const rootRef = useRef<HTMLDivElement>(null);
  const [inView, setInView] = useState(true);
  useEffect(() => {
    const el = rootRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') return;
    const io = new IntersectionObserver(
      (entries) => setInView(entries.some((e) => e.isIntersecting)),
      { rootMargin: '80px' },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);
  const animating = active && inView;

  const isCrimson = variant === 'crimson';
  const icons = compact
    ? []
    : customPalette
      ? customPalette.icons
      : isCrimson
        ? CRIMSON_ICONS
        : SILVER_ICONS;
  const embers = customPalette
    ? customPalette.embers
    : compact
      ? CRIMSON_COMPACT_EMBERS
      : isCrimson
        ? CRIMSON_EMBERS
        : SILVER_EMBERS;

  return (
    <div
      ref={rootRef}
      aria-hidden="true"
      className={`gpu-contain absolute inset-0 pointer-events-none overflow-hidden ${className}`}
    >
      {/* Gradiente lateral de contraste para legibilidade de títulos sobre fotos de capa */}
      {showReadabilityScrim && (
        <div className="absolute inset-y-0 left-0 w-[62%] sm:w-[46%] bg-gradient-to-r from-black/82 via-black/38 to-transparent pointer-events-none" />
      )}

      {/* Brilho de horizonte na base */}
      <div
        style={customPalette ? { background: customPalette.horizonBg } : undefined}
        className={
          customPalette
            ? compact
              ? 'absolute inset-x-0 bottom-0 h-20'
              : 'absolute inset-x-0 bottom-0 h-32'
            : compact
              ? 'absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-[#e61942]/45 via-[#870a20]/20 to-transparent'
              : isCrimson
                ? 'absolute inset-x-0 bottom-0 h-32 bg-gradient-to-t from-[#e61942]/75 via-[#870a20]/35 to-transparent'
                : 'absolute inset-x-0 bottom-0 h-32 bg-gradient-to-t from-white/22 via-white/8 to-transparent'
        }
      />

      {/* Linha de horizonte luminosa (GPU) */}
      <div
        style={{
          ...(customPalette
            ? {
                background: customPalette.lineBg,
                boxShadow: customPalette.lineShadow,
              }
            : {}),
          ...(animating
            ? {
                animation: `vacatio-horizon-pulse ${isCrimson || customPalette ? '3.8s' : '4.2s'} ease-in-out infinite`,
              }
            : {}),
        }}
        className={
          customPalette
            ? compact
              ? 'absolute inset-x-6 bottom-0 h-[2px] rounded-full'
              : 'absolute inset-x-4 bottom-0 h-[3px] rounded-full'
            : compact
              ? 'absolute inset-x-6 bottom-0 h-[2px] rounded-full bg-gradient-to-r from-transparent via-[#ff4d6d] to-transparent shadow-[0_0_14px_3px_rgba(230,25,66,0.7)]'
              : isCrimson
                ? 'absolute inset-x-4 bottom-0 h-[3px] rounded-full bg-gradient-to-r from-transparent via-[#ff4d6d] to-transparent shadow-[0_0_18px_4px_rgba(230,25,66,0.75)]'
                : 'absolute inset-x-4 bottom-0 h-[3px] rounded-full bg-gradient-to-r from-transparent via-white/75 to-transparent shadow-[0_0_16px_3px_rgba(255,255,255,0.35)]'
        }
      />

      {/* Feixes de luz diagonais (radial-gradient suave, sem Gaussian blur-xl) */}
      {animating && !compact && (
        <>
          <div
            style={
              {
                '--beam-rot': '20deg',
                animation: 'vacatio-beam-sway 6.5s ease-in-out infinite',
                background: customPalette
                  ? customPalette.beamLeft
                  : isCrimson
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
                background: customPalette
                  ? customPalette.beamRight
                  : isCrimson
                    ? 'radial-gradient(ellipse at 50% 85%, rgba(245,158,11,0.32) 0%, rgba(230,25,66,0.14) 45%, transparent 75%)'
                    : 'radial-gradient(ellipse at 50% 85%, rgba(212,212,216,0.24) 0%, rgba(255,255,255,0.06) 45%, transparent 75%)',
              } as CSSProperties
            }
            className="absolute -bottom-8 right-[12%] w-48 h-60"
          />
        </>
      )}

      {/* Ícones jurídicos com traços finos (CSS GPU, sem filter: drop-shadow) */}
      {animating &&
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
              } as CSSProperties
            }
            className="absolute opacity-0"
          >
            <Icon style={{ width: size, height: size }} strokeWidth={1.2} />
          </div>
        ))}
      {animating &&
        isCrimson &&
        !customPalette &&
        CRIMSON_DESKTOP_EXTRA_ICONS.map(({ Icon, left, drift, delay, dur, size, color }, idx) => (
          <div
            key={`ambient-desktop-icon-${idx}`}
            style={
              {
                left,
                bottom: '8px',
                color,
                '--drift-x': drift,
                animation: `vacatio-rise-icon ${dur} ease-out ${delay} infinite`,
              } as CSSProperties
            }
            className="hidden md:block absolute opacity-0"
          >
            <Icon style={{ width: size, height: size }} strokeWidth={1.2} />
          </div>
        ))}

      {/* Partículas / brasas luminosas subindo (CSS GPU) */}
      {animating &&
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
              } as CSSProperties
            }
            className="absolute rounded-full opacity-0"
          />
        ))}
    </div>
  );
};

export default memo(HomeAmbientGlow);
