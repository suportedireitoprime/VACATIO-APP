import { memo, useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { motion, AnimatePresence, useDragControls } from 'framer-motion';
import { useOverlayRegistration } from '@/lib/overlayStack';
import { useVirtualizer, type VirtualItem } from '@tanstack/react-virtual';
import { ChevronRight, CheckCircle2, Heart, X, FileText } from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { findColecao, normalizeLivro, type LivroNormalizado } from '@/lib/bibliotecaColecoes';
import { withBundleFallback, bundle } from '@/services/offlineBundle';
import { styleForArea } from '@/lib/bibliotecaIcons';
import { useBibliotecaCapa } from '@/hooks/useBibliotecaAsset';
import { useIsPdfCached } from '@/hooks/useIsPdfCached';
import { useLivroPageCount } from '@/hooks/useLivroPageCount';
import { isFavorito, subscribeTracking } from '@/lib/bibliotecaTracking';
import { PrimeImage } from '@/components/ui/PrimeImage';

type SortMode = 'ordem' | 'alfabetica' | 'favoritos';

function splitNumeroTitulo(rawTitle: string): { numero: string | null; titulo: string } {
  const m = rawTitle.trim().match(/^(\d{1,3})\s*[.\-–)]\s*(.+)$/);
  if (!m) return { numero: null, titulo: rawTitle.trim() };
  return { numero: m[1].padStart(2, '0'), titulo: m[2].trim() };
}

const VirtualLivroItem = memo(function VirtualLivroItem({
  virtualRow,
  livro: l,
  isFav,
  onClick,
}: {
  virtualRow: VirtualItem;
  livro: LivroNormalizado;
  isFav: boolean;
  onClick: () => void;
}) {
  const isDownloaded = useIsPdfCached(l.download);
  const capaUrl = useBibliotecaCapa(l.capa, 200);
  const numPages = useLivroPageCount(l.download);
  const { numero, titulo } = splitNumeroTitulo(l.titulo);

  return (
    <div
      style={{
        position: 'absolute',
        top: 0,
        left: 0,
        width: '100%',
        height: `${virtualRow.size}px`,
        transform: `translateY(${virtualRow.start}px)`,
        paddingBottom: '8px',
      }}
    >
      <button
        type="button"
        onClick={onClick}
        className="flex items-center gap-3 p-3 rounded-2xl bg-card border border-border/60 hover:border-white/20 text-left active:scale-[0.99] transition-[transform,opacity] w-full h-full relative cursor-pointer"
      >
        <div className="w-[56px] h-[76px] shrink-0 rounded-lg overflow-hidden bg-muted border border-border relative">
          {isDownloaded && (
            <div className="absolute top-1 right-1 z-20 bg-black/60 backdrop-blur-sm p-0.5 rounded-full border border-white/10 shadow-sm">
              <CheckCircle2 className="w-3 h-3 text-green-400" />
            </div>
          )}
          <PrimeImage
            src={capaUrl}
            alt={titulo}
            targetWidth={160}
            aspectRatio="auto"
            containerClassName="w-full h-full"
            className="w-full h-full object-cover"
          />
        </div>
        <div className="min-w-0 flex-1 space-y-1">
          <div className="flex items-start gap-2">
            {numero && (
              <span className="mt-0.5 px-1.5 py-0.5 rounded-md bg-white/[0.07] border border-white/10 font-mono text-[10px] font-bold text-white/70 shrink-0">
                {numero}
              </span>
            )}
            <p className="text-sm font-semibold text-foreground leading-snug line-clamp-2">
              {titulo}
            </p>
          </div>
          <div className="flex items-center gap-2 text-[11.5px] text-muted-foreground">
            {numPages ? (
              <span className="inline-flex items-center gap-1">
                <FileText className="w-3 h-3 text-white/45" />
                {numPages} {numPages === 1 ? 'página' : 'páginas'}
              </span>
            ) : l.autor ? (
              <span className="truncate">{l.autor}</span>
            ) : (
              <span>Material de estudo</span>
            )}
          </div>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          {isFav && (
            <Heart className="w-4 h-4 fill-rose-500 text-rose-500 shrink-0" />
          )}
          <ChevronRight className="w-4 h-4 text-muted-foreground shrink-0" />
        </div>
      </button>
    </div>
  );
});

interface BibliotecaMateriaSheetProps {
  materiaAberta: string | null;
  onClose: () => void;
  onAbrirLivro: (livro: LivroNormalizado) => void;
}

const BibliotecaMateriaSheet = ({ materiaAberta, onClose, onAbrirLivro }: BibliotecaMateriaSheetProps) => {
  const parentRef = useRef<HTMLDivElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const dragControls = useDragControls();
  // Pilha central: voltar/Escape fecham a matéria antes de navegar.
  // Camada legada 1100/1101 mantida (acima do overlay comum, abaixo do artigo).
  useOverlayRegistration(!!materiaAberta, onClose, { containerRef: panelRef });
  const [sortMode, setSortMode] = useState<SortMode>('ordem');
  const [favNonce, setFavNonce] = useState(0);

  useEffect(() => {
    return subscribeTracking(() => setFavNonce((n) => n + 1));
  }, []);

  const { data: livrosDaMateria = [] } = useQuery<LivroNormalizado[]>({
    queryKey: ['biblioteca-materia-estudos', materiaAberta],
    enabled: !!materiaAberta,
    staleTime: 30 * 60 * 1000,
    queryFn: async () => {
      try {
        const colecao = findColecao('estudos')!;
        const data = await withBundleFallback<any[]>(
          async () => {
            const q = supabase
              .from('biblioteca_estudos')
              .select('*')
              .order('ordem', { ascending: true })
              .order('id', { ascending: true });
            const { data, error } = materiaAberta === 'Outros'
              ? await q.is('area', null)
              : await q.eq('area', materiaAberta);
            if (error) throw error;
            return data || [];
          },
          async () => {
            const rows = await bundle.bibliotecaEstudos();
            return rows ? rows.filter(r => (r.area || 'Outros') === materiaAberta) : [];
          }
        );
        return data.map((r: any) => normalizeLivro(r, colecao));
      } catch {
        return [];
      }
    }
  });

  const livrosFiltrados = useMemo(() => {
    void favNonce;
    const base = [...livrosDaMateria];
    if (sortMode === 'favoritos') {
      return base.filter((l) => isFavorito(l));
    }
    if (sortMode === 'alfabetica') {
      return base.sort((a, b) =>
        splitNumeroTitulo(a.titulo).titulo.localeCompare(
          splitNumeroTitulo(b.titulo).titulo,
          'pt-BR',
          { sensitivity: 'base' }
        )
      );
    }
    return base;
  }, [livrosDaMateria, sortMode, favNonce]);

  const rowVirtualizer = useVirtualizer({
    count: livrosFiltrados.length,
    getScrollElement: () => parentRef.current,
    estimateSize: () => 96,
    overscan: 5,
  });

  const content = (
    <AnimatePresence>
      {materiaAberta && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 z-[1100] bg-black/80 backdrop-blur-sm"
          />
          <motion.div
            ref={panelRef}
            role="dialog"
            aria-modal="true"
            aria-label={materiaAberta}
            tabIndex={-1}
            initial={{ y: '100%' }}
            animate={{ y: 0 }}
            exit={{ y: '100%' }}
            transition={{ duration: 0.28, ease: [0.22, 0.61, 0.36, 1] }}
            drag="y"
            dragListener={false}
            dragControls={dragControls}
            dragConstraints={{ top: 0, bottom: 0 }}
            dragElastic={0.2}
            onDragEnd={(_, info) => { if (info.offset.y > 100 || info.velocity.y > 500) onClose(); }}
            className="fixed bottom-0 left-0 right-0 z-[1101] flex h-[90dvh] lg:max-w-2xl lg:mx-auto lg:bottom-6 lg:h-[82dvh] lg:rounded-3xl lg:border flex-col rounded-t-3xl border-t border-border bg-background pb-[calc(1rem+var(--sai-bottom))] shadow-2xl outline-none"
          >
            <div
              className="flex cursor-grab touch-none items-center justify-center pb-1 pt-3 active:cursor-grabbing"
              onPointerDown={(e) => dragControls.start(e)}
              aria-hidden
            >
              <div className="h-1 w-10 rounded-full bg-muted-foreground/30" />
            </div>
            <div className="flex items-center justify-between px-5 pb-3">
              <div className="flex min-w-0 items-center gap-3">
                <div className="w-11 h-11 rounded-2xl bg-secondary/70 flex items-center justify-center shrink-0">
                  {(() => {
                    const s = styleForArea(materiaAberta);
                    const Icon = s.icon;
                    return <Icon className="w-6 h-6" style={{ color: s.color }} strokeWidth={1.4} />;
                  })()}
                </div>
                <div className="min-w-0">
                  <h3 className="font-display text-xl text-foreground font-bold leading-none truncate uppercase">
                    {materiaAberta}
                  </h3>
                  <p className="text-muted-foreground text-[12px] mt-1">
                    {livrosFiltrados.length} {livrosFiltrados.length === 1 ? 'livro' : 'livros'}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Fechar"
                className="w-11 h-11 rounded-full bg-secondary/60 flex items-center justify-center text-foreground hover:bg-secondary cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Menu de alternância: Ordem | Alfabética | Favoritos */}
            <div className="px-5 pb-3 shrink-0">
              <div className="grid grid-cols-3 gap-1 p-1 rounded-2xl bg-[#161618] border border-white/10">
                {(
                  [
                    { id: 'ordem', label: 'Ordem' },
                    { id: 'alfabetica', label: 'Alfabética' },
                    { id: 'favoritos', label: 'Favoritos' },
                  ] as const
                ).map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setSortMode(tab.id)}
                    className={`py-2 rounded-xl text-xs font-semibold transition-[transform,opacity] cursor-pointer ${
                      sortMode === tab.id
                        ? 'bg-primary text-primary-foreground shadow-sm'
                        : 'text-white/60 hover:text-white'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>
            </div>

            <div ref={parentRef} className="flex-1 overflow-y-auto px-4 pb-6">
              <div style={{ height: `${rowVirtualizer.getTotalSize()}px`, width: '100%', position: 'relative' }}>
                {rowVirtualizer.getVirtualItems().map((virtualRow) => {
                  const l = livrosFiltrados[virtualRow.index];
                  if (!l) return null;
                  return (
                    <VirtualLivroItem
                      key={String(l.id)}
                      virtualRow={virtualRow}
                      livro={l}
                      isFav={isFavorito(l)}
                      onClick={() => onAbrirLivro(l)}
                    />
                  );
                })}
              </div>
              {livrosFiltrados.length === 0 && (
                <p className="py-10 text-center text-sm text-muted-foreground">
                  {sortMode === 'favoritos'
                    ? 'Nenhum livro favoritado nesta matéria.'
                    : 'Nenhum livro nesta matéria.'}
                </p>
              )}
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );

  return typeof document !== 'undefined' ? createPortal(content, document.body) : content;
};

export default memo(BibliotecaMateriaSheet);
