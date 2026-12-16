import { memo } from 'react';
import { Search } from 'lucide-react';
import HomeAmbientGlow from '@/components/vademecum/home/HomeAmbientGlow';

interface BibliotecaSearchSpotlightProps {
  onOpenSearch: () => void;
}

/**
 * Bloco cinza de busca encaixado logo abaixo do BibliotecaHero,
 * idêntico ao HomeSearchSpotlight do início do aplicativo.
 */
const BibliotecaSearchSpotlight = ({ onOpenSearch }: BibliotecaSearchSpotlightProps) => {
  return (
    <div className="relative overflow-hidden -mt-8 pt-11 pb-5 px-6 sm:px-8 lg:px-14 bg-[#141416] rounded-b-[2rem] z-10 shadow-lg">
      <HomeAmbientGlow variant="silver" className="z-0" />
      <div className="relative z-10 max-w-3xl lg:max-w-none mx-auto w-full">
        <button
          type="button"
          onClick={onOpenSearch}
          aria-label="Pesquisar livros na Biblioteca"
          className="w-full flex items-center gap-3 px-4 py-3.5 rounded-full bg-[#09090B] border border-white/15 shadow-lg text-left hover:bg-black active:scale-[0.98] transition-transform cursor-pointer touch-manipulation"
        >
          <span className="w-8 h-8 rounded-full bg-primary flex items-center justify-center shrink-0 shadow-sm">
            <Search className="w-4 h-4 text-primary-foreground" strokeWidth={2.4} />
          </span>
          <span className="font-body text-sm text-white/65 truncate">
            Digite título, autor ou área jurídica…
          </span>
        </button>
      </div>
    </div>
  );
};

export default memo(BibliotecaSearchSpotlight);
