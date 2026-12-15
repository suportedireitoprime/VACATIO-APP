import React, { Suspense, useState } from 'react';
import { lazyWithRetry } from '@/utils/lazyWithRetry';
import BibliotecaHero from '@/components/biblioteca/BibliotecaHero';
import BibliotecaSearchSpotlight from '@/components/biblioteca/BibliotecaSearchSpotlight';
const BibliotecaBuscaOverlay = lazyWithRetry(() => import('@/components/biblioteca/BibliotecaBuscaOverlay'));
import BibliotecaAtalhosBar from '@/components/biblioteca/BibliotecaAtalhosBar';
import BibliotecaExplorarAreas from '@/components/biblioteca/BibliotecaExplorarAreas';
import BibliotecaEmAltaCarousel from '@/components/biblioteca/BibliotecaEmAltaCarousel';
import RecomendacoesCarousel from '@/components/biblioteca/RecomendacoesCarousel';
import BibliotecaAreasList, { type BibliotecaAreaResumo } from '@/components/biblioteca/BibliotecaAreasList';
import type { LivroNormalizado } from '@/lib/bibliotecaColecoes';

interface BibliotecaMobileContentProps {
  counts: Record<string, number>;
  materias: BibliotecaAreaResumo[];
  onAbrirMateria: (areaName: string) => void;
  onAbrirLivro: (livro: LivroNormalizado) => void;
  onAbrirCustomPdf: (titulo: string, url: string) => void;
}

export const BibliotecaMobileContent: React.FC<BibliotecaMobileContentProps> = ({
  counts,
  materias,
  onAbrirMateria,
  onAbrirLivro,
  onAbrirCustomPdf,
}) => {
  const [searchOpen, setSearchOpen] = useState(false);

  return (
    <>
      {/* Painel Hero igual ao do início do aplicativo, com Leitura, Favoritos e Personalizável */}
      <BibliotecaHero />

      {/* Bloco cinza com barra de pesquisa logo abaixo do painel */}
      <BibliotecaSearchSpotlight onOpenSearch={() => setSearchOpen(true)} />

      <div className="max-w-3xl lg:max-w-none mx-auto w-full space-y-5 mt-2 pb-8">
        {/* Carrossel Em Alta no lugar do antigo Dia a Dia */}
        <BibliotecaEmAltaCarousel onAbrirLivro={onAbrirLivro} />

        {/* Painéis hospedados pelas 3 funções (Leitura, Favoritos, Personalizável) */}
        <BibliotecaAtalhosBar
          onAbrirLivro={onAbrirLivro}
          onAbrirCustomPdf={onAbrirCustomPdf}
        />

        <div className="h-px bg-white/10 mx-6 sm:mx-8 lg:mx-14" aria-hidden="true" />

        {/* Explorar Catálogo com as áreas disponíveis */}
        <BibliotecaExplorarAreas counts={counts} />

        <div className="h-px bg-white/10 mx-6 sm:mx-8 lg:mx-14" aria-hidden="true" />

        {/* Selecionados para você */}
        <RecomendacoesCarousel onAbrirLivro={onAbrirLivro} />

        <div className="h-px bg-white/10 mx-6 sm:mx-8 lg:mx-14" aria-hidden="true" />

        {/* Lista de Áreas do Direito (abre sheet de baixo para cima) */}
        <BibliotecaAreasList materias={materias} onSelectArea={onAbrirMateria} />
      </div>

      <Suspense fallback={null}>
        {searchOpen && (
          <BibliotecaBuscaOverlay
            open={searchOpen}
            onClose={() => setSearchOpen(false)}
            onAbrirLivro={onAbrirLivro}
          />
        )}
      </Suspense>
    </>
  );
};
