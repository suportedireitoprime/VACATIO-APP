import type { ReactNode } from 'react';
import { Landmark, type LucideIcon } from 'lucide-react';
import { motion } from 'framer-motion';
import HeroAnimatedWave from '@/components/vademecum/HeroAnimatedWave';

/**
 * Painel dos modos do Praticar, no mesmo padrão do início do Vacatio:
 * degradê vinho rico em 135 graus, ícone âmbar solto acima do título
 * serifado itálico, subtítulo com barrinha, anel decorativo, marca
 * d'água e a animação compartilhada do HeroAnimatedWave.
 */
export const PainelPraticar = ({
  titulo,
  subtitulo,
  Icone,
  progresso,
  rotuloProgresso,
  direita,
}: {
  titulo: string;
  subtitulo: string;
  Icone: LucideIcon;
  /** 0 a 100. Sem progresso, a barra não aparece. */
  progresso?: number;
  rotuloProgresso?: string;
  direita?: ReactNode;
}) => (
  <section className="relative mb-5 overflow-hidden rounded-[2rem] shadow-2xl shadow-black/60">
    <div
      className="absolute inset-0"
      style={{
        background:
          'radial-gradient(120% 130% at 12% 0%, rgba(250,204,21,0.22), transparent 52%), linear-gradient(135deg, #450a0a 0%, #7f1d1d 52%, #2a0a10 100%)',
      }}
      aria-hidden="true"
    />
    <div className="absolute -right-14 -top-14 h-52 w-52 rounded-full border-[28px] border-white/10" aria-hidden="true" />
    <HeroAnimatedWave themeColor="#f59e0b" />
    <Landmark className="absolute right-7 top-6 hidden h-16 w-16 text-white/[0.08] sm:block" aria-hidden="true" />
    <div className="relative z-10 px-6 pb-6 pt-6 sm:px-8">
      <div className="flex items-start justify-between gap-3">
        <Icone
          className="h-9 w-9 text-amber-200 [filter:drop-shadow(0_0_7px_rgba(251,191,36,0.65))]"
          strokeWidth={1.4}
          aria-hidden="true"
        />
        {direita}
      </div>
      <h2 className="mt-2.5 font-serif text-[30px] font-bold italic leading-[1.05] text-white sm:text-[36px]">
        {titulo}
      </h2>
      <div className="mt-3 flex max-w-xl items-stretch gap-2.5">
        <span className="w-[2px] shrink-0 rounded-full bg-amber-300/80" aria-hidden="true" />
        <p className="font-serif text-[14px] italic leading-relaxed text-white/85 sm:text-[15px]">{subtitulo}</p>
      </div>
      {progresso !== undefined && (
        <div className="mt-5">
          {rotuloProgresso && (
            <p className="mb-2 text-[11px] font-bold uppercase tracking-widest text-amber-200/90">{rotuloProgresso}</p>
          )}
          <div className="h-2 overflow-hidden rounded-full bg-black/45 ring-1 ring-white/15">
            <motion.div
              className="h-full rounded-full bg-gradient-to-r from-amber-300 via-amber-400 to-red-500"
              animate={{ width: `${Math.min(100, Math.max(0, progresso))}%` }}
              transition={{ type: 'spring', stiffness: 120, damping: 22 }}
            />
          </div>
        </div>
      )}
    </div>
  </section>
);

export default PainelPraticar;
