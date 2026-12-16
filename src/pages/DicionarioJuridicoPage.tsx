import { useState, useMemo, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, BookOpenText, Loader2, Mic, MicOff, Scale, ScrollText, Search, X } from 'lucide-react';
import { useDicionarioJuridico, type DicionarioTermo } from '@/hooks/useDicionarioJuridico';
import { useDicionarioStats } from '@/hooks/useDicionarioStats';
import { useVoiceInput } from '@/hooks/useVoiceInput';
import DicionarioCategoryChips from '@/components/ferramentas/DicionarioCategoryChips';
import DicionarioTermoCard from '@/components/ferramentas/DicionarioTermoCard';
import DicionarioTermoSheet from '@/components/ferramentas/DicionarioTermoSheet';
import HeroAnimatedWave from '@/components/vademecum/HeroAnimatedWave';
import HomeAmbientGlow from '@/components/vademecum/home/HomeAmbientGlow';
import {
  categoriaMatches,
  CATEGORIAS,
  labelCategoria,
  type CategoriaId,
} from '@/lib/dicionarioCategorias';
import { cn } from '@/lib/utils';

const PAGE_SIZE = 120;

/** Busca sem acento, para "usucapiao" encontrar "Usucapião". */
const normalizar = (s: string) =>
  s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();

const DicionarioJuridicoPage = () => {
  const navigate = useNavigate();
  const [query, setQuery] = useState('');
  const [categoria, setCategoria] = useState<CategoriaId>('todas');
  const [selected, setSelected] = useState<DicionarioTermo | null>(null);
  const [visible, setVisible] = useState(PAGE_SIZE);

  const { data: termos = [], isLoading } = useDicionarioJuridico();
  const { data: stats = [] } = useDicionarioStats();
  const voice = useVoiceInput((text) => setQuery(text));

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
      if (cat.id === 'em_alta') {
        c.em_alta = stats.length;
        continue;
      }
      c[cat.id] = termos.filter((t) => categoriaMatches(t, cat.id, catCache)).length;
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
    <div className="min-h-dvh overflow-x-clip bg-[#0B0B0D] pb-nav-safe text-foreground">
      {/* Painel grudado no topo, sem cabeçalho, busca global ou breadcrumb antes dele.
          Voltar dentro do painel, ícone acima do título sem fundo atrás, cor da área do dicionário. */}
      <section className="relative z-20 flex min-h-[calc(250px+var(--sai-top,0px))] flex-col overflow-hidden rounded-b-[2rem] bg-[#0B1B3A] pt-[var(--sai-top,0px)] shadow-2xl shadow-black/60 sm:min-h-[calc(265px+var(--sai-top,0px))] lg:min-h-[215px] lg:max-h-[235px]">
        <div
          className="absolute inset-0"
          style={{ background: 'linear-gradient(135deg, #1E3A8A 0%, #2563EB 55%, #0B1B3A 100%)' }}
        />
        <div className="absolute -right-16 -top-16 h-64 w-64 rounded-full border-[34px] border-white/10" aria-hidden="true" />
        <HeroAnimatedWave themeColor="#60A5FA" />
        <Scale className="absolute right-8 top-7 hidden h-20 w-20 text-white/[0.07] sm:block" aria-hidden="true" />
        <ScrollText className="absolute bottom-6 right-[16%] hidden h-10 w-10 text-white/[0.08] sm:block" aria-hidden="true" />
        <div className="relative z-10 flex flex-1 flex-col px-6 pb-10 pt-4 sm:px-8 lg:px-14">
          <button
            type="button"
            onClick={() => navigate(-1)}
            aria-label="Voltar"
            className="inline-flex min-h-[44px] w-fit items-center gap-2 rounded-full border border-white/30 bg-black/35 px-4 text-[13px] font-bold text-white transition-transform active:scale-95"
          >
            <ArrowLeft className="h-4 w-4" /> Voltar
          </button>
          <div className="mt-auto pt-5">
            <BookOpenText className="h-9 w-9 text-[#BFDBFE]" strokeWidth={1.4} aria-hidden="true" />
            <h1 className="mt-2.5 font-serif text-[32px] font-bold italic leading-[1.05] text-white sm:text-[40px]">
              Dicionário Jurídico
            </h1>
            <div className="mt-3 flex max-w-xl items-stretch gap-2.5">
              <span className="w-[2px] shrink-0 rounded-full bg-white/70" aria-hidden="true" />
              <p className="font-serif text-[14px] italic leading-relaxed text-white/85 sm:text-[15px]">
                {termos.length
                  ? `${termos.length.toLocaleString('pt-BR')} termos do Direito explicados em linguagem simples, com exemplo prático.`
                  : 'Termos do Direito explicados em linguagem simples, com exemplo prático.'}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Faixa clara de busca igual à do início e de Pílulas: texto à esquerda, busca à direita. */}
      <div className="relative z-10 -mt-8 overflow-hidden rounded-b-[2rem] bg-[#141416] px-6 pb-5 pt-11 shadow-lg sm:px-8 lg:px-14">
        <HomeAmbientGlow variant="silver" className="z-0" />
        <div className="relative z-10 mx-auto flex w-full max-w-[1360px] flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div className="min-w-0">
            <h2 className="font-body text-[16px] font-medium tracking-wide text-white/95">Buscar termo</h2>
            <p className="mt-0.5 font-body text-[12.5px] text-white/50">
              Digite a palavra ou fale, a gente explica sem juridiquês
            </p>
          </div>
          <div className="flex w-full items-center gap-2 md:max-w-[560px]">
            <div className="relative flex-1">
              <span className="pointer-events-none absolute left-4 top-1/2 grid h-8 w-8 -translate-y-1/2 place-items-center rounded-full bg-[#2563EB] shadow-sm">
                <Search className="h-4 w-4 text-white" strokeWidth={2.4} />
              </span>
              <input
                type="text"
                value={voice.listening && voice.partial ? voice.partial : query}
                onChange={(e) => handleSearch(e.target.value)}
                placeholder={voice.listening ? 'Ouvindo...' : 'Ex.: usucapião, habeas corpus, dolo'}
                aria-label="Buscar termo jurídico"
                className="h-[54px] w-full rounded-full border border-white/15 bg-[#09090B] pl-[60px] pr-11 font-body text-sm text-white shadow-lg placeholder:text-white/65 focus:border-white/35 focus:outline-none"
              />
              {query && !voice.listening && (
                <button
                  type="button"
                  onClick={() => handleSearch('')}
                  aria-label="Limpar pesquisa"
                  className="absolute right-4 top-1/2 -translate-y-1/2 p-1 text-white/70 hover:text-white"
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
                'grid h-[54px] w-[54px] shrink-0 place-items-center rounded-full shadow-lg transition-transform active:scale-95',
                voice.listening ? 'animate-pulse bg-destructive text-destructive-foreground' : 'bg-[#2563EB] text-white hover:brightness-110',
              )}
            >
              {voice.listening ? <MicOff className="h-5 w-5" /> : <Mic className="h-5 w-5" />}
            </button>
          </div>
        </div>
      </div>

      <main className="mx-auto w-full max-w-[1360px] px-6 py-6 sm:px-8 lg:px-14 lg:py-8">
        <DicionarioCategoryChips active={categoria} onChange={handleCategoria} counts={counts} />

        <div className="mb-3 mt-4 text-[11px] text-white/45">
          {isLoading && termos.length === 0
            ? 'Carregando...'
            : `${filtered.length.toLocaleString('pt-BR')} ${filtered.length === 1 ? 'termo' : 'termos'}${
                categoria !== 'todas' ? ` em ${labelCategoria(categoria)}` : ''
              }${query.trim() ? ` para "${query.trim()}"` : ''}`}
        </div>

        {isLoading && termos.length === 0 ? (
          <div className="flex items-center justify-center py-16 text-white/50">
            <Loader2 className="mr-2 h-5 w-5 animate-spin" />
            Carregando termos...
          </div>
        ) : shown.length === 0 ? (
          <div className="rounded-[28px] border border-white/10 bg-[#141416] px-6 py-12 text-center">
            <BookOpenText className="mx-auto h-11 w-11 text-[#60A5FA]" strokeWidth={1.3} aria-hidden="true" />
            <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-white/60">
              {termos.length === 0
                ? 'Os termos estão sendo preparados. Volte daqui a pouco.'
                : `Nenhum termo encontrado${query.trim() ? ` para "${query.trim()}"` : ''}. Tente outra palavra ou limpe a busca.`}
            </p>
            {query.trim() && (
              <button
                type="button"
                onClick={() => handleSearch('')}
                className="mt-4 min-h-[44px] rounded-full bg-[#2563EB] px-5 text-sm font-bold text-white active:scale-95"
              >
                Limpar busca
              </button>
            )}
          </div>
        ) : (
          <>
            <div className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-3">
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
              <div className="mt-6 flex justify-center">
                <button
                  type="button"
                  onClick={() => setVisible((v) => v + PAGE_SIZE)}
                  className="min-h-[44px] rounded-full border border-white/15 bg-[#141416] px-6 text-sm font-bold text-white transition-colors hover:border-[#3B82F6]/50 active:scale-95"
                >
                  Carregar mais termos
                </button>
              </div>
            )}
          </>
        )}
      </main>

      <DicionarioTermoSheet
        termo={selected}
        todos={termos}
        onClose={() => setSelected(null)}
        onSelectRelated={(t) => setSelected(t)}
        emAltaClicks={selected ? clickMap.get(selected.palavra) : undefined}
      />
    </div>
  );
};

export default DicionarioJuridicoPage;
