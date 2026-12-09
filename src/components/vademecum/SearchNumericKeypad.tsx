import { memo, useEffect } from 'react';
import { Delete, RotateCcw } from 'lucide-react';
import { haptic } from '@/lib/nativeHaptics';

export interface SearchNumericKeypadProps {
  value: string;
  onChange: (next: string) => void;
  onSubmit?: () => void;
  /** Limite de dígitos permitidos (padrão: 5, ex.: Art. 2046) */
  maxLength?: number;
  /** Cor temática opcional */
  accentColor?: string;
  /** Permite capturar teclas numéricas do teclado físico (desktop/tablet) */
  listenPhysicalKeyboard?: boolean;
}

const DIGITS = ['1', '2', '3', '4', '5', '6', '7', '8', '9'] as const;

/**
 * Teclado numérico customizado (1–9 + 0) para busca instantânea de artigos.
 * Alvos de toque ≥ 48px (Material 3 / Apple HIG), feedback háptico e zero
 * disparo do teclado virtual do sistema operacional durante o slide-up.
 */
const SearchNumericKeypad = ({
  value,
  onChange,
  onSubmit,
  maxLength = 5,
  accentColor,
  listenPhysicalKeyboard = true,
}: SearchNumericKeypadProps) => {
  const pushDigit = (d: string) => {
    if (value.length >= maxLength) return;
    haptic.selection();
    onChange(value + d);
  };

  const backspace = () => {
    if (!value) return;
    haptic.selection();
    onChange(value.slice(0, -1));
  };

  const clear = () => {
    if (!value) return;
    haptic.light();
    onChange('');
  };

  // Suporte a teclado físico em desktop/tablet quando o modo Número está ativo
  useEffect(() => {
    if (!listenPhysicalKeyboard) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      const target = e.target as HTMLElement | null;
      if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA')) return;

      if (/^[0-9]$/.test(e.key)) {
        e.preventDefault();
        if (value.length < maxLength) onChange(value + e.key);
      } else if (e.key === 'Backspace') {
        e.preventDefault();
        if (value) onChange(value.slice(0, -1));
      } else if (e.key === 'Enter' && value && onSubmit) {
        e.preventDefault();
        onSubmit();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [listenPhysicalKeyboard, value, maxLength, onChange, onSubmit]);

  const keyClass =
    'h-[52px] sm:h-[56px] rounded-2xl bg-[#18181B] border border-white/[0.08] text-white font-display font-bold text-[22px] flex items-center justify-center select-none touch-manipulation active:scale-95 active:bg-white/15 hover:bg-[#222226] transition-transform cursor-pointer shadow-sm';

  return (
    <div className="w-full max-w-md mx-auto">
      <div className="grid grid-cols-3 gap-2">
        {DIGITS.map((d) => (
          <button
            key={d}
            type="button"
            onClick={() => pushDigit(d)}
            className={keyClass}
            aria-label={`Dígito ${d}`}
          >
            {d}
          </button>
        ))}

        {/* Limpar */}
        <button
          type="button"
          onClick={clear}
          disabled={!value}
          aria-label="Limpar número"
          className="h-[52px] sm:h-[56px] rounded-2xl bg-[#121215] border border-white/[0.07] text-white/70 disabled:opacity-35 font-body font-semibold text-xs uppercase tracking-wider flex items-center justify-center gap-1.5 select-none touch-manipulation active:scale-95 active:bg-white/10 hover:bg-[#1c1c20] transition-transform cursor-pointer"
        >
          <RotateCcw className="w-4 h-4" />
          <span>Limpar</span>
        </button>

        {/* Zero */}
        <button
          type="button"
          onClick={() => pushDigit('0')}
          className={keyClass}
          aria-label="Dígito 0"
        >
          0
        </button>

        {/* Apagar */}
        <button
          type="button"
          onClick={backspace}
          disabled={!value}
          aria-label="Apagar último dígito"
          className="h-[52px] sm:h-[56px] rounded-2xl bg-[#121215] border border-white/[0.07] text-white/85 disabled:opacity-35 flex items-center justify-center select-none touch-manipulation active:scale-95 active:bg-white/10 hover:bg-[#1c1c20] transition-transform cursor-pointer"
          style={
            value && accentColor
              ? { borderColor: `${accentColor}45` }
              : undefined
          }
        >
          <Delete className="w-5 h-5" />
        </button>
      </div>
    </div>
  );
};

export default memo(SearchNumericKeypad);
