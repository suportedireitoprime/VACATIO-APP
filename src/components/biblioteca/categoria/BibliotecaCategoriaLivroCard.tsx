import React, { memo } from 'react';
import { Bookmark } from 'lucide-react';
import { useBibliotecaCapa } from '@/hooks/useBibliotecaAsset';
import { PrimeImage } from '@/components/ui/PrimeImage';
import type { LivroBadgeInfo } from '@/hooks/useLivroBadges';
import type { LivroNormalizado } from '@/lib/bibliotecaColecoes';

interface BibliotecaCategoriaLivroCardProps {
  livro: LivroNormalizado;
  onClick: () => void;
  priority?: boolean;
  badge?: LivroBadgeInfo;
  index?: number;
  onPrefetch?: () => void;
  /** Linha larga da lista do desktop, capa maior e título inteiro. */
  expansivo?: boolean;
}

export const BibliotecaCategoriaLivroCard = memo(function BibliotecaCategoriaLivroCard({
  livro,
  onClick,
  priority,
  badge,
  index = 0,
  onPrefetch,
  expansivo = false,
}: BibliotecaCategoriaLivroCardProps) {
  const capaUrl = useBibliotecaCapa(livro.capa, 300);
  const pct = badge?.progresso ? Math.round(badge.progresso * 100) : 0;

  return (
    <button
      type="button"
      onClick={onClick}
      onPointerEnter={onPrefetch}
      onTouchStart={onPrefetch}
      aria-label={`Abrir livro ${livro.titulo}${livro.autor ? ` de ${livro.autor}` : ''}`}
      style={{ contentVisibility: 'auto', containIntrinsicSize: expansivo ? 'auto 128px' : 'auto 124px' } as React.CSSProperties}
      className={`group flex items-stretch rounded-2xl bg-card border border-border hover:border-primary/40 hover:bg-secondary/40 transition-colors text-left w-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/60 relative overflow-hidden active:scale-[0.99] transition-transform ${
        expansivo ? 'gap-4 p-3' : 'gap-3 p-2.5'
      }`}
    >
      <div className={`${expansivo ? 'w-[74px] h-[104px] rounded-lg xl:w-[80px] xl:h-[112px]' : 'w-[72px] h-[100px] rounded-lg'} shrink-0 overflow-hidden bg-muted shadow-sm`}>
        <PrimeImage
          src={capaUrl}
          alt={`Capa do livro: ${livro.titulo}`}
          aspectRatio="auto"
          targetWidth={180}
          category={livro.area || undefined}
          fallbackSrc=""
          priority={priority}
          fallbackText={livro.titulo}
          containerClassName="w-full h-full"
          className="w-full h-full object-cover"
        />
      </div>
      <div className="flex-1 min-w-0 flex flex-col justify-center py-0.5">
        <p className={`${expansivo ? 'text-[17px] line-clamp-3 leading-snug' : 'text-[14px] sm:text-[15px] line-clamp-2 leading-tight'} font-bold text-foreground group-hover:text-primary transition-colors break-words`}>
          {livro.titulo}
        </p>
        {livro.autor && (
          <p className={`${expansivo ? 'mt-1.5 text-[13px]' : 'mt-1 text-[11px]'} text-muted-foreground line-clamp-1`}>
            {livro.autor}
          </p>
        )}
        {expansivo && livro.sobre && (
          <p className="mt-1.5 text-[13px] leading-snug text-muted-foreground line-clamp-1 max-w-3xl">
            {livro.sobre}
          </p>
        )}

        <div className="mt-1.5 flex items-center gap-1.5 flex-wrap">
          {livro.area && (
            <span className="text-[9px] uppercase tracking-wider px-1.5 py-0.5 rounded-md bg-primary/10 text-primary font-bold">
              {livro.area}
            </span>
          )}
          {badge?.favorito && (
            <span
              title="Favorito"
              className="inline-flex items-center gap-1 text-[9px] font-bold px-1.5 py-0.5 rounded-md bg-amber-500/15 text-amber-500"
            >
              <Bookmark className="w-2.5 h-2.5 fill-current" />
              Favorito
            </span>
          )}
        </div>
      </div>

      <div className="flex flex-col items-center justify-center pl-2 pr-1 shrink-0">
         <span className={`${expansivo ? 'text-[13px] px-5 py-2' : 'text-[11px] px-3 py-1.5'} uppercase tracking-wide font-bold text-primary rounded-full bg-primary/10 group-hover:bg-primary/20 transition-colors shrink-0`}>
            Ler
         </span>
      </div>

      {/* Barra de progresso na base do card */}
      <div className="absolute bottom-0 left-0 right-0 h-[3px] bg-border/40">
        {pct > 0 && (
          <div
            className="h-full bg-primary transition-[transform,opacity] duration-500"
            style={{ width: `${pct}%` }}
          />
        )}
      </div>
    </button>
  );
});
