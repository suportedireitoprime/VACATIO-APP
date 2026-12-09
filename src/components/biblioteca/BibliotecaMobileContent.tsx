import React, { useState } from 'react';
import BibliotecaHero from '@/components/biblioteca/BibliotecaHero';
import BibliotecaSearchSpotlight from '@/components/biblioteca/BibliotecaSearchSpotlight';
import BibliotecaBuscaOverlay from '@/components/biblioteca/BibliotecaBuscaOverlay';
import BibliotecaDiaADiaGrid from '@/components/biblioteca/BibliotecaDiaADiaGrid';
import BibliotecaAtalhosBar from '@/components/biblioteca/BibliotecaAtalhosBar';
import BibliotecaExplorarAreas from '@/components/biblioteca/BibliotecaExplorarAreas';
import BibliotecaEmAltaCarousel from '@/components/biblioteca/BibliotecaEmAltaCarousel';
import RecomendacoesCarousel from '@/components/biblioteca/RecomendacoesCarousel';
import ContinuarLeituraCarousel from '@/components/biblioteca/ContinuarLeituraCarousel';
import type { LivroNormalizado } from '@/lib/bibliotecaColecoes';

interface BibliotecaMobileContentProps {
  counts: Record<string, number>;
  onAbrirLivro: (livro: LivroNormalizado) => void;
  onAbrirCustomPdf: (titulo: string, url: string) => void;
}

export const BibliotecaMobileContent: React.FC<BibliotecaMobileContentProps> = ({
  counts,
  onAbrirLivro,
  onAbrirCustomPdf,
}) => {
  const [searchOpen, setSearchOpen] = useState(false);

  return (
    <>
      {/* Painel Hero igual ao do início do aplicativo */}
      <BibliotecaHero />

      {/* Bloco cinza com barra de pesquisa logo abaixo do painel */}
      <BibliotecaSearchSpotlight onOpenSearch={() => setSearchOpen(true)} />

      <div className="max-w-3xl mx-auto w-full space-y-5 mt-2">
        {/* 4 funções no estilo Dia a Dia */}
        <BibliotecaDiaADiaGrid />

        {/* Painéis hospedados pelas 4 funções (Leitura, Trilhas, Favoritos, Meus PDFs) */}
        <BibliotecaAtalhosBar
          onAbrirLivro={onAbrirLivro}
          onAbrirCustomPdf={onAbrirCustomPdf}
        />

        <div className="h-px bg-white/10 mx-4 sm:mx-6" aria-hidden="true" />

        {/* Explorar Catálogo com as áreas disponíveis */}
        <BibliotecaExplorarAreas counts={counts} />

        <div className="h-px bg-white/10 mx-4 sm:mx-6" aria-hidden="true" />

        {/* Carrossel Em Alta */}
        <BibliotecaEmAltaCarousel onAbrirLivro={onAbrirLivro} />

        {/* Selecionados para você */}
        <RecomendacoesCarousel onAbrirLivro={onAbrirLivro} />

        {/* Continuar lendo */}
        <ContinuarLeituraCarousel onAbrirLivro={onAbrirLivro} />
      </div>

      <BibliotecaBuscaOverlay
        open={searchOpen}
        onClose={() => setSearchOpen(false)}
        onAbrirLivro={onAbrirLivro}
      />
    </>
  );
};
