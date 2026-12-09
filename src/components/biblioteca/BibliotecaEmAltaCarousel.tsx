import { memo, useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Flame, BookOpen } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { COLECOES, normalizeLivro, type LivroNormalizado } from '@/lib/bibliotecaColecoes';
import { directImg } from '@/lib/cdnImg';
import { haptic } from '@/lib/nativeHaptics';

interface BibliotecaEmAltaCarouselProps {
  onAbrirLivro: (livro: LivroNormalizado) => void;
}

/**
 * Carrossel horizontal "Em Alta" da Biblioteca com obras em destaque.
 */
const BibliotecaEmAltaCarousel = ({ onAbrirLivro }: BibliotecaEmAltaCarouselProps) => {
  const { data: livros = [] } = useQuery({
    queryKey: ['biblioteca-em-alta'],
    staleTime: 10 * 60 * 1000,
    queryFn: async () => {
      const col = COLECOES.find((c) => c.id === 'classicos') || COLECOES[0];
      if (!col) return [];
      const { data, error } = await (supabase as any)
        .from(col.table)
        .select(col.select)
        .not('pdf_claro_url', 'is', null)
        .not('imagem', 'is', null)
        .order('id', { ascending: true })
        .limit(16);
      if (error || !Array.isArray(data)) return [];
      return data
        .map((r) => normalizeLivro(r, col))
        .filter((l) => !!l.capa && !/supabase\.co\/storage/i.test(l.capa))
        .slice(0, 12);
    },
  });

  // Pré-carrega as capas imediatamente em background para abertura instantânea
  useEffect(() => {
    if (typeof window === 'undefined' || livros.length === 0) return;
    livros.forEach((l) => {
      if (!l.capa) return;
      const img = new Image();
      img.decoding = 'async';
      img.src = directImg(l.capa, 320);
    });
  }, [livros]);

  if (livros.length === 0) return null;

  return (
    <section className="pt-4 pb-2">
      <div className="px-4 sm:px-6 mb-3">
        <div className="flex items-center gap-2.5">
          <span className="w-[3px] h-5 rounded-full bg-primary shrink-0" aria-hidden="true" />
          <h2 className="font-display text-lg sm:text-xl font-black uppercase tracking-wide text-white leading-none">
            Em Alta
          </h2>
        </div>
        <p className="font-body text-xs text-white/55 mt-1 pl-3.5">
          Obras mais lidas e procuradas na biblioteca
        </p>
      </div>

      <div className="flex items-stretch gap-3 overflow-x-auto no-scrollbar px-4 sm:px-6 snap-x snap-mandatory">
        {livros.map((livro, idx) => (
          <button
            key={`${livro.colecaoId}-${livro.id}`}
            type="button"
            onClick={() => {
              haptic.selection();
              onAbrirLivro(livro);
            }}
            className="snap-start shrink-0 w-[132px] sm:w-[146px] flex flex-col text-left group cursor-pointer active:scale-[0.97] transition-transform touch-manipulation"
          >
            <div className="relative w-full aspect-[2/3] rounded-2xl overflow-hidden bg-[#18181B] border border-white/10 shadow-lg">
              {livro.capa ? (
                <img
                  src={directImg(livro.capa, 320)}
                  alt={livro.titulo}
                  loading="eager"
                  decoding="sync"
                  fetchPriority={idx < 4 ? 'high' : 'auto'}
                  onError={(e) => {
                    e.currentTarget.style.display = 'none';
                  }}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-[#2a0710] to-[#121214]">
                  <BookOpen className="w-8 h-8 text-white/30" />
                </div>
              )}
              <div className="absolute top-2 left-2 inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-black/75 border border-white/15 text-[10px] font-bold text-amber-400">
                <Flame className="w-3 h-3" />
                <span>#{idx + 1}</span>
              </div>
            </div>
            <p className="font-card font-bold text-[12.5px] text-white leading-snug line-clamp-2 mt-2">
              {livro.titulo}
            </p>
            {livro.autor && (
              <p className="font-body text-[11px] text-white/50 truncate mt-0.5">
                {livro.autor}
              </p>
            )}
          </button>
        ))}
      </div>
    </section>
  );
};

export default memo(BibliotecaEmAltaCarousel);
