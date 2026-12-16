import { useState, useEffect, useMemo, useCallback } from 'react';
import { Search, BookOpenText, X, Loader2, Mic, MicOff } from 'lucide-react';
import { Sheet, SheetContent } from '@/components/ui/sheet';
import { useDicionarioJuridico as useDicionarioData, type DicionarioTermo } from '@/hooks/useDicionarioJuridico';
import { useDicionarioStats } from '@/hooks/useDicionarioStats';
import { useVoiceInput } from '@/hooks/useVoiceInput';
import DicionarioCategoryChips from './DicionarioCategoryChips';
import DicionarioTermoCard from './DicionarioTermoCard';
import DicionarioTermoSheet from './DicionarioTermoSheet';
import {
  categoriaMatches,
  CATEGORIAS,
  labelCategoria,
  type CategoriaId,
} from '@/lib/dicionarioCategorias';
import { cn } from '@/lib/utils';

interface DicionarioJuridicoProps {
  open: boolean;
  onClose: () => void;
}

const PAGE_SIZE = 80;

const normalizar = (s: string) =>
  s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();

/** Folha do dicionário aberta pelo rodapé, no mesmo padrão novo da página. */
const DicionarioJuridico = ({ open, onClose }: DicionarioJuridicoProps) => {
  const [query, setQuery] = useState('');
  const [categoria, setCategoria] = useState<CategoriaId>('todas');
  const [selected, setSelected] = useState<DicionarioTermo | null>(null);
  const [visible, setVisible] = useState(PAGE_SIZE);

  const { data: termos = [], isLoading } = useDicionarioData();
  const { data: stats = [] } = useDicionarioStats();
  const voice = useVoiceInput((text) => setQuery(text));

  useEffect(() => {
    if (open) {
      setQuery('');
      setCategoria('todas');
      setSelected(null);
      setVisible(PAGE_SIZE);
    }
  }, [open]);

  const clickMap = useMemo(() => {
    const m = new Map<string, number>();
    for (const s of stats) m.set(s.palavra, s.clicks);
    return m;
  }, [stats]);

  const catCache = useMemo(() => new Map<string, ReturnType<typeof import('@/lib/dicionarioCategorias').categoriasDoTermo>>(), []);

  const counts = useMemo(() => {
    const c: Partial<Record<CategoriaId, number>> = { todas: termos.length };
    for (const cat of CATEGORIAS) {
      if (cat.id === 'todas') continue;
      c[cat.id] = cat.id === 'em_alta'
        ? stats.length
        : termos.filter((t) => categoriaMatches(t, cat.id, catCache)).length;
    }
    return c;
  }, [termos, stats, catCache]);

  const filtered = useMemo(() => {
    const q = normalizar(query.trim());
    let list: DicionarioTermo[] = termos;
    if (categoria === 'em_alta') {
      const set = new Set(stats.map((s) => s.palavra));
      list = termos
        .filter((t) => set.has(t.palavra))
        .sort((a, b) => (clickMap.get(b.palavra) ?? 0) - (clickMap.get(a.palavra) ?? 0));
    } else if (categoria !== 'todas') {
      list = termos.filter((t) => categoriaMatches(t, categoria, catCache));
    }
    if (q) {
      list = list.filter(
        (t) => normalizar(t.palavra).includes(q) || normalizar(t.significado).includes(q),
      );
    }
    return list;
  }, [termos, categoria, query, stats, clickMap, catCache]);

  const shown = useMemo(() => filtered.slice(0, visible), [filtered, visible]);

  const handleCategoria = useCallback((id: CategoriaId) => {
    setCategoria(id);
    setVisible(PAGE_SIZE);
  }, []);

  const handleSearch = useCallback((v: string) => {
    setQuery(v);
    setVisible(PAGE_SIZE);
  }, []);

  return (
    <>
      <Sheet open={open} onOpenChange={(v) => !v && onClose()}>
        <SheetContent
          side="bottom"
          className="flex h-[94dvh] flex-col rounded-t-[2rem] border-white/10 bg-[#0B0B0D] p-0 lg:inset-x-6 lg:mx-auto lg:max-w-[860px]"
        >
          {/* Faixa azul da área, igual ao painel da página */}
          <div className="relative shrink-0 overflow-hidden rounded-t-[2rem] px-6 pb-5 pt-3 sm:px-8">
            <div
              className="absolute inset-0"
              style={{ background: 'linear-gradient(135deg, #1E3A8A 0%, #2563EB 60%, #0B1B3A 100%)' }}
            />
            <div className="absolute -right-10 -top-10 h-40 w-40 rounded-full border-[22px] border-white/10" aria-hidden="true" />
            <div className="relative z-10">
              <div className="flex items-center justify-between">
                <span className="h-1.5 w-10 rounded-full bg-white/40" aria-hidden="true" />
                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Fechar"
                  className="grid h-9 w-9 place-items-center rounded-full border border-white/30 bg-black/35 text-white active:scale-95"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
              <BookOpenText className="mt-3 h-8 w-8 text-[#BFDBFE]" strokeWidth={1.4} aria-hidden="true" />
              <h2 className="mt-2 font-serif text-[28px] font-bold italic leading-[1.05] text-white">
                Dicionário Jurídico
              </h2>
              <p className="mt-1.5 font-serif text-[13.5px] italic text-white/85">
                {termos.length
                  ? `${termos.length.toLocaleString('pt-BR')} termos explicados em linguagem simples.`
                  : 'Termos do Direito explicados em linguagem simples.'}
              </p>
            </div>
          </div>

          <div className="shrink-0 px-6 pt-4 sm:px-8">
            <div className="flex items-center gap-2">
              <div className="relative flex-1">
                <span className="pointer-events-none absolute left-3.5 top-1/2 grid h-7 w-7 -translate-y-1/2 place-items-center rounded-full bg-[#2563EB]">
                  <Search className="h-3.5 w-3.5 text-white" strokeWidth={2.4} />
                </span>
                <input
                  type="text"
                  value={voice.listening && voice.partial ? voice.partial : query}
                  onChange={(e) => handleSearch(e.target.value)}
                  placeholder={voice.listening ? 'Ouvindo...' : 'Buscar termo jurídico...'}
                  aria-label="Buscar termo jurídico"
                  className="h-[50px] w-full rounded-full border border-white/15 bg-[#09090B] pl-[52px] pr-10 font-body text-sm text-white placeholder:text-white/65 focus:border-white/35 focus:outline-none"
                />
                {query && !voice.listening && (
                  <button
                    type="button"
                    onClick={() => handleSearch('')}
                    aria-label="Limpar pesquisa"
                    className="absolute right-3.5 top-1/2 -translate-y-1/2 p-1 text-white/70 hover:text-white"
                  >
                    <X className="h-4 w-4" />
                  </button>
                )}
              </div>
              <button
                type="button"
                onClick={voice.toggle}
                aria-label={voice.listening ? 'Parar busca por voz' : 'Buscar por voz'}
                className={cn(
                  'grid h-[50px] w-[50px] shrink-0 place-items-center rounded-full transition-transform active:scale-95',
                  voice.listening ? 'animate-pulse bg-destructive text-destructive-foreground' : 'bg-[#2563EB] text-white',
                )}
              >
                {voice.listening ? <MicOff className="h-5 w-5" /> : <Mic className="h-5 w-5" />}
              </button>
            </div>
            <div className="mt-3">
              <DicionarioCategoryChips active={categoria} onChange={handleCategoria} counts={counts} bleed={false} />
            </div>
          </div>

          <div className="flex-1 overflow-y-auto px-6 pb-[calc(2rem+env(safe-area-inset-bottom,0px))] pt-3 sm:px-8">
            {isLoading && termos.length === 0 ? (
              <div className="flex items-center justify-center py-16 text-white/50">
                <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                Carregando termos...
              </div>
            ) : shown.length === 0 ? (
              <div className="rounded-[28px] border border-white/10 bg-[#141416] px-6 py-10 text-center">
                <BookOpenText className="mx-auto h-10 w-10 text-[#60A5FA]" strokeWidth={1.3} aria-hidden="true" />
                <p className="mt-3 text-sm text-white/60">
                  {termos.length === 0
                    ? 'Os termos estão sendo preparados. Volte daqui a pouco.'
                    : `Nenhum termo encontrado${query.trim() ? ` para "${query.trim()}"` : ''}.`}
                </p>
              </div>
            ) : (
              <>
                <div className="mb-2 text-[11px] text-white/45">
                  {filtered.length.toLocaleString('pt-BR')} termos
                  {categoria !== 'todas' ? ` em ${labelCategoria(categoria)}` : ''}
                </div>
                <div className="space-y-2.5">
                  {shown.map((t) => (
                    <DicionarioTermoCard
                      key={`${t.letra}-${t.palavra}`}
                      termo={t}
                      clicks={clickMap.get(t.palavra)}
                      onSelect={setSelected}
                    />
                  ))}
                </div>
                {visible < filtered.length && (
                  <div className="mt-4 flex justify-center">
                    <button
                      type="button"
                      onClick={() => setVisible((v) => v + PAGE_SIZE)}
                      className="min-h-[44px] rounded-full border border-white/15 bg-[#141416] px-5 text-sm font-bold text-white active:scale-95"
                    >
                      Carregar mais termos
                    </button>
                  </div>
                )}
              </>
            )}
          </div>
        </SheetContent>
      </Sheet>

      <DicionarioTermoSheet
        termo={selected}
        todos={termos}
        onClose={() => setSelected(null)}
        onSelectRelated={(t) => setSelected(t)}
        emAltaClicks={selected ? clickMap.get(selected.palavra) : undefined}
      />
    </>
  );
};

export default DicionarioJuridico;
