import type { ReactNode } from 'react';
import { ArrowLeft, Landmark, type LucideIcon } from 'lucide-react';
import HeroAnimatedWave from '@/components/vademecum/HeroAnimatedWave';
import { shade } from '@/lib/leiTheme';

/**
 * Painel padrão das funções do Vacatio, no modelo aprovado em Pílulas:
 * degradê rico começando de cima na cor própria da função, ícone acima e
 * na frente do título sem fundo atrás, título serifado itálico, subtítulo
 * serifado com barrinha e ícones jurídicos discretos surgindo com brilho.
 * A animação é a compartilhada do HeroAnimatedWave, que só anima
 * transform e opacity e pausa fora da tela, sem blur pesado no painel.
 */
export interface PainelFuncaoProps {
  titulo: string;
  subtitulo?: string;
  /** Cor própria da função, em hex. Pílulas é roxo, cada função tem a sua. */
  cor: string;
  Icone: LucideIcon;
  onBack?: () => void;
  rotuloVoltar?: string;
  rightAction?: ReactNode;
  /** Versão baixa para telas de conversa, como o Chat Jurídico. */
  compacto?: boolean;
  className?: string;
}

export const PainelFuncao = ({
  titulo,
  subtitulo,
  cor,
  Icone,
  onBack,
  rotuloVoltar = 'Voltar',
  rightAction,
  compacto = false,
  className = '',
}: PainelFuncaoProps) => (
  <section
    className={`relative z-20 flex flex-col overflow-hidden rounded-b-[2rem] pt-[var(--sai-top,0px)] shadow-2xl shadow-black/60 ${
      compacto
        ? 'min-h-[calc(148px+var(--sai-top,0px))] lg:min-h-[148px]'
        : 'min-h-[calc(250px+var(--sai-top,0px))] sm:min-h-[calc(265px+var(--sai-top,0px))] lg:min-h-[215px] lg:max-h-[235px]'
    } ${className}`}
    style={{ backgroundColor: shade(cor, -0.78) }}
  >
    <div
      className="absolute inset-0"
      style={{
        background: `linear-gradient(135deg, ${shade(cor, -0.62)} 0%, ${cor} 55%, ${shade(cor, -0.78)} 100%)`,
      }}
      aria-hidden="true"
    />
    <div className="absolute -right-16 -top-16 h-64 w-64 rounded-full border-[34px] border-white/10" aria-hidden="true" />
    <HeroAnimatedWave themeColor={shade(cor, 0.22)} />
    <Landmark className="absolute right-8 top-7 hidden h-20 w-20 text-white/[0.07] sm:block" aria-hidden="true" />
    <div className="relative z-10 flex flex-1 flex-col px-6 pb-10 pt-4 sm:px-8 lg:px-14">
      {(onBack || rightAction) && (
        <div className="flex items-center justify-between gap-3">
          {onBack ? (
            <button
              type="button"
              onClick={onBack}
              aria-label={rotuloVoltar}
              className="inline-flex min-h-[44px] w-fit items-center gap-2 rounded-full border border-white/30 bg-black/35 px-4 text-[13px] font-bold text-white transition-transform active:scale-95"
            >
              <ArrowLeft className="h-4 w-4" /> {rotuloVoltar}
            </button>
          ) : (
            <span />
          )}
          {rightAction && <div className="flex shrink-0 items-center gap-2">{rightAction}</div>}
        </div>
      )}
      <div className="mt-auto pt-5">
        <Icone
          className="h-9 w-9 text-amber-200 [filter:drop-shadow(0_0_7px_rgba(251,191,36,0.65))]"
          strokeWidth={1.4}
          aria-hidden="true"
        />
        <h1
          className={`mt-2.5 font-serif font-bold italic leading-[1.05] text-white ${
            compacto ? 'text-[26px] sm:text-[30px]' : 'text-[32px] sm:text-[40px]'
          }`}
        >
          {titulo}
        </h1>
        {subtitulo && (
          <div className="mt-3 flex max-w-xl items-stretch gap-2.5">
            <span className="w-[2px] shrink-0 rounded-full bg-white/70" aria-hidden="true" />
            <p className="font-serif text-[14px] italic leading-relaxed text-white/85 sm:text-[15px]">
              {subtitulo}
            </p>
          </div>
        )}
      </div>
    </div>
  </section>
);

export default PainelFuncao;
