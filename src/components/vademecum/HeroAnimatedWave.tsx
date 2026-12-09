import React, { memo, useEffect, useState } from 'react';
import HomeAmbientGlow from '@/components/vademecum/home/HomeAmbientGlow';

export interface HeroAnimatedWaveProps {
  colorScheme?: 'red' | 'green';
  /** Cor customizada da lei/painel (ex.: '#EA580C', '#2563EB', '#059669', '#7C3AED') */
  themeColor?: string;
}

/**
 * Efeito luminoso unificado para todos os painéis hero do aplicativo.
 * Utiliza a mesma animação GPU compositor-only do painel vermelho do início
 * (brilho de horizonte, linha luminosa, feixes diagonais, ícones jurídicos de
 * traço fino subindo e brasas luminosas), adaptando automaticamente a paleta
 * à cor temática de cada lei/módulo.
 */
export const HeroAnimatedWave: React.FC<HeroAnimatedWaveProps> = ({
  colorScheme = 'red',
  themeColor,
}) => {
  const [active, setActive] = useState(() => {
    if (typeof window === 'undefined') return true;
    const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    return !reduced && !document.hidden;
  });

  useEffect(() => {
    const mq = window.matchMedia?.('(prefers-reduced-motion: reduce)');
    const sync = () => setActive(!document.hidden && !mq?.matches);
    sync();
    document.addEventListener('visibilitychange', sync);
    mq?.addEventListener?.('change', sync);
    return () => {
      document.removeEventListener('visibilitychange', sync);
      mq?.removeEventListener?.('change', sync);
    };
  }, []);

  const resolvedAccent =
    themeColor || (colorScheme === 'green' ? '#059669' : undefined);

  return (
    <HomeAmbientGlow
      variant="crimson"
      accentColor={resolvedAccent}
      showReadabilityScrim
      active={active}
      className="z-[5]"
    />
  );
};

export default memo(HeroAnimatedWave);
