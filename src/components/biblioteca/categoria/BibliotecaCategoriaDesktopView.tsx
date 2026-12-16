import React, { useRef, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Search, Mic, MicOff, Flame, LayoutGrid, GraduationCap, Target, Briefcase, ChevronLeft, ChevronRight, ArrowLeft, Home } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { directImg } from '@/lib/cdnImg';
import { Suspense } from 'react';
import { lazyWithRetry } from '@/utils/lazyWithRetry';
const LivroDetailSheet = lazyWithRetry(() => import('@/components/biblioteca/LivroDetailSheet'));
// Pré-carrega o painel do livro em tempo ocioso para o toque abrir na hora.
const prefetchLivroDetail = () => { void import('@/components/biblioteca/LivroDetailSheet'); };
if (typeof window !== 'undefined') {
  const ric = (window as any).requestIdleCallback as ((cb: () => void, o?: {timeout:number}) => number) | undefined;
  if (ric) ric(prefetchLivroDetail, { timeout: 2500 }); else setTimeout(prefetchLivroDetail, 1500);
}
import { BibliotecaCategoriaLivroCard } from './BibliotecaCategoriaLivroCard';
import { BibliotecaCategoriaAreaCard, dividirAreas, type AreaItem, type ObjetivoSecao } from './BibliotecaCategoriaAreaCard';
import type { ColecaoConfig, LivroNormalizado } from '@/lib/bibliotecaColecoes';
import type { LivroSnapshot } from '@/lib/bibliotecaTracking';

interface BibliotecaCategoriaDesktopViewProps {
  colecao: ColecaoConfig;
  livros: LivroNormalizado[];
  livrosVisiveis: LivroNormalizado[];
  areas: AreaItem[];
  objetivos?: ObjetivoSecao[];
  tituloLivros?: string;
  descricaoLivros?: string;
  concursoAreas?: AreaItem[];
  areaConcursoAtiva?: string | null;
  areaAtiva?: string | null;
  mostrarAreas: boolean;
  isLoading: boolean;
  query: string;
  setQuery: (q: string) => void;
  voice: { listening: boolean; partial?: string; toggle: () => void };
  ultimoLivro: LivroSnapshot | null;
  livroAberto: LivroNormalizado | null;
  setLivroAberto: (l: LivroNormalizado | null) => void;
  handleCloseLivro: () => void;
  badges: any;
  norm: (s: string) => string;
}

/**
 * Seção de áreas em carrossel horizontal de capas, com setas e rolagem
 * suave. Nada de grade um lado do outro no desktop.
 */
const SecaoCarrosselAreas: React.FC<{
  Icone: typeof Flame;
  titulo: string;
  subtitulo: string;
  lista: AreaItem[];
  destaque?: boolean;
  onAbrir: (a: AreaItem) => void;
}> = ({ Icone, titulo, subtitulo, lista, destaque = false, onAbrir }) => {
  const trilho = useRef<HTMLDivElement>(null);
  const rolar = (sentido: 1 | -1) => {
    const el = trilho.current;
    if (!el) return;
    el.scrollBy({ left: sentido * Math.max(480, el.clientWidth * 0.8), behavior: 'smooth' });
  };
  if (lista.length === 0) return null;
  return (
    <section className="mt-7 first:mt-0">
      <div className="mb-3 flex items-end justify-between gap-4">
        <div className="flex items-baseline gap-2 min-w-0">
          <Icone className="h-4 w-4 translate-y-0.5 shrink-0 text-primary" strokeWidth={1.8} />
          <h3 className="text-[16px] font-bold tracking-tight text-foreground">{titulo}</h3>
          <span className="truncate text-xs text-muted-foreground">{subtitulo}</span>
        </div>
        <div className="flex shrink-0 items-center gap-2">
          <button
            type="button"
            onClick={() => rolar(-1)}
            aria-label={`Voltar no carrossel ${titulo}`}
            className="flex h-9 w-9 items-center justify-center rounded-full border border-border bg-card text-muted-foreground transition hover:border-primary/50 hover:text-foreground"
          >
            <ChevronLeft className="h-4 w-4" strokeWidth={2} />
          </button>
          <button
            type="button"
            onClick={() => rolar(1)}
            aria-label={`Avançar no carrossel ${titulo}`}
            className="flex h-9 w-9 items-center justify-center rounded-full border border-border bg-card text-muted-foreground transition hover:border-primary/50 hover:text-foreground"
          >
            <ChevronRight className="h-4 w-4" strokeWidth={2} />
          </button>
        </div>
      </div>
      <div
        ref={trilho}
        className="no-scrollbar -mx-1 flex snap-x snap-proximity gap-3 overflow-x-auto scroll-smooth px-1 pb-2 pt-1"
      >
        {lista.map((a) => (
          <div key={`${a.colecaoId ?? ''}-${a.name}`} className="w-[168px] shrink-0 snap-start 2xl:w-[184px]">
            <BibliotecaCategoriaAreaCard
              area={a}
              variant="desktop"
              destaque={destaque}
              formatoCapa
              onClick={() => onAbrir(a)}
            />
          </div>
        ))}
      </div>
    </section>
  );
};

export const BibliotecaCategoriaDesktopView: React.FC<BibliotecaCategoriaDesktopViewProps> = ({
  colecao,
  livros,
  livrosVisiveis,
  areas,
  objetivos = [],
  tituloLivros,
  descricaoLivros,
  concursoAreas,
  areaConcursoAtiva,
  areaAtiva,
  mostrarAreas,
  isLoading,
  query,
  setQuery,
  voice,
  ultimoLivro,
  livroAberto,
  setLivroAberto,
  handleCloseLivro,
  badges,
  norm,
}) => {
  const navigate = useNavigate();
  const location = useLocation();
  const mostrarAreasConcurso = !!concursoAreas && !areaConcursoAtiva && !mostrarAreas;
  // Dentro de uma área, o menu normal some no desktop e quem ocupa a
  // esquerda é a lateral das áreas, igual aos capítulos dentro da lei.
  const dentroArea = !mostrarAreas;
  const [filtroLateral, setFiltroLateral] = useState('');
  const areasLateral = (concursoAreas ?? areas).filter(
    (a) => !filtroLateral || norm(a.name).includes(norm(filtroLateral)),
  );
  const nomeAtivo = areaConcursoAtiva ?? areaAtiva ?? tituloLivros ?? colecao.label;
  const abrirAreaLateral = (a: AreaItem) => {
    if (concursoAreas) {
      navigate(`${location.pathname}?area=${encodeURIComponent(a.name)}`);
    } else {
      navigate(a.destino ?? `/bibliotecas/${a.colecaoId ?? colecao.id}/${encodeURIComponent(a.name)}`);
    }
  };

  return (
    <div className={`${dentroArea ? 'h-dvh' : 'h-[calc(100dvh-104px)]'} bg-background flex flex-col`}>
      <div className="flex flex-1 min-h-0">
        {dentroArea && (
          <aside className="flex w-[300px] shrink-0 flex-col border-r border-border/60 bg-card/40 2xl:w-[340px]">
            <div className="border-b border-border/60 px-5 pb-4 pt-5">
              <button
                type="button"
                onClick={() =>
                  navigate(colecao.modo === 'categorias' ? `/bibliotecas/${colecao.id}` : '/bibliotecas')
                }
                className="flex items-center gap-1.5 text-[13px] font-semibold text-muted-foreground transition hover:text-foreground"
              >
                <ArrowLeft className="h-4 w-4" strokeWidth={2} />
                Voltar para a biblioteca
              </button>
              <p className="mt-4 text-[10px] font-bold uppercase tracking-[0.22em] text-primary/90">
                {colecao.label}
              </p>
              <h2 className="mt-1 text-[20px] font-bold leading-snug tracking-tight text-foreground">
                {nomeAtivo}
              </h2>
              <p className="mt-1 text-[12px] text-muted-foreground">
                {livrosVisiveis.length} {livrosVisiveis.length === 1 ? 'livro' : 'livros'} nesta lista
              </p>
              {areasLateral.length > 0 && (
                <div className="relative mt-4">
                  <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                  <Input
                    value={filtroLateral}
                    onChange={(e) => setFiltroLateral(e.target.value)}
                    placeholder="Buscar área…"
                    className="h-10 rounded-xl border-border/60 bg-background pl-9 pr-3 text-sm"
                  />
                </div>
              )}
            </div>
            <nav aria-label="Áreas da biblioteca" className="min-h-0 flex-1 overflow-y-auto px-3 py-3">
              <p className="px-2 pb-2 text-[10px] font-bold uppercase tracking-[0.2em] text-muted-foreground">
                Áreas
              </p>
              {areasLateral.map((a) => {
                const ativa = a.name === nomeAtivo;
                return (
                  <button
                    key={`${a.colecaoId ?? ''}-${a.name}`}
                    type="button"
                    onClick={() => abrirAreaLateral(a)}
                    aria-current={ativa ? 'page' : undefined}
                    className={`mb-1 flex w-full items-center justify-between gap-3 rounded-xl px-3 py-2.5 text-left transition ${
                      ativa
                        ? 'bg-primary/15 text-foreground ring-1 ring-primary/40'
                        : 'text-muted-foreground hover:bg-white/[0.04] hover:text-foreground'
                    }`}
                  >
                    <span className="min-w-0 text-[14px] font-semibold leading-snug">{a.name}</span>
                    <span
                      className={`shrink-0 rounded-full px-2 py-0.5 text-[11px] font-bold ${
                        ativa ? 'bg-primary text-primary-foreground' : 'bg-white/[0.07] text-zinc-300'
                      }`}
                    >
                      {a.count}
                    </span>
                  </button>
                );
              })}
              {areasLateral.length === 0 && (
                <p className="px-2 py-4 text-[13px] text-muted-foreground">
                  Nenhuma área encontrada.
                </p>
              )}
            </nav>
            <div className="border-t border-border/60 p-4">
              <button
                type="button"
                onClick={() => navigate('/')}
                className="btn-shine-loop flex w-full items-center justify-center gap-2 rounded-full bg-primary px-4 py-2.5 text-[13px] font-semibold text-primary-foreground shadow-lg transition hover:brightness-110 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/70 active:scale-[0.98]"
              >
                <Home className="relative z-10 h-4 w-4" strokeWidth={2.4} />
                <span className="relative z-10">Voltar para o início</span>
              </button>
            </div>
          </aside>
        )}
        <div className="flex-1 min-w-0 overflow-y-auto overflow-x-hidden relative contain-content overscroll-contain">
          <div className="px-8 pt-6 pb-[calc(2.5rem+var(--sai-bottom,env(safe-area-inset-bottom,0px)))] 2xl:px-14">
            {/* Top row: Search + Última Leitura */}
            <div className="flex items-center justify-between gap-6 mb-6">
              {/* Search */}
              <div className="flex items-center gap-2 max-w-2xl flex-1">
                <div className="relative flex-1">
                  <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground pointer-events-none" />
                  <Input
                    value={voice.listening && voice.partial ? voice.partial : query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder={mostrarAreas ? 'Buscar área ou livro…' : 'Buscar livro…'}
                    className="pl-11 pr-3 h-12 text-sm rounded-xl bg-card border border-border/60"
                  />
                </div>
                <button
                  type="button"
                  onClick={voice.toggle}
                  aria-label={voice.listening ? 'Parar gravação' : 'Buscar por voz'}
                  className={`relative overflow-hidden shrink-0 w-12 h-12 rounded-xl flex items-center justify-center shadow-sm transition ${
                    voice.listening
                      ? 'bg-red-500 text-white animate-pulse shadow-red-500/40'
                      : 'bg-primary text-primary-foreground hover:bg-primary/90'
                  }`}
                >
                  {voice.listening && (
                    <span className="absolute inset-0 rounded-full bg-red-500/30 animate-ping" />
                  )}
                  {voice.listening ? (
                    <MicOff className="w-5 h-5 relative z-[2]" strokeWidth={2} />
                  ) : (
                    <Mic className="w-5 h-5 relative z-[2]" strokeWidth={2} />
                  )}
                </button>
              </div>

              {/* Última Leitura */}
              {ultimoLivro && (
                <button
                  onClick={() => setLivroAberto(ultimoLivro as any)}
                  className="group flex items-center gap-3 p-1.5 pr-4 rounded-xl border border-border bg-card hover:border-primary/40 hover:bg-secondary/40 transition-[transform,opacity] shadow-sm text-left shrink-0"
                >
                  <div className="w-10 h-12 rounded bg-muted overflow-hidden shrink-0">
                    {ultimoLivro.capa ? (
                      <img
                        src={directImg(ultimoLivro.capa, 100)}
                        alt={ultimoLivro.titulo}
                        className="w-full h-full object-cover"
                      / loading="lazy" decoding="async">
                    ) : (
                      <div className="w-full h-full bg-primary/10" />
                    )}
                  </div>
                  <div className="flex flex-col min-w-0">
                    <span className="text-[9px] uppercase tracking-wider font-bold text-primary mb-0.5">
                      Última leitura
                    </span>
                    <span className="text-sm font-semibold text-foreground truncate max-w-[160px] group-hover:text-primary transition-colors">
                      {ultimoLivro.titulo}
                    </span>
                  </div>
                </button>
              )}
            </div>

            {/* Título da seção do acervo */}
            <div className="mb-6">
              <p className="text-[10px] uppercase tracking-[0.22em] text-primary/90 font-bold mb-1">
                ACERVO
              </p>
              <div className="flex items-center gap-2">
                <span className="w-1 h-6 rounded-full bg-primary" />
                <h2 className="text-2xl font-bold text-foreground">
                  {mostrarAreas ? 'Áreas do Direito' : nomeAtivo}
                </h2>
              </div>
              <p className="text-sm text-muted-foreground mt-1 ml-3">
                {mostrarAreas
                  ? 'Escolha uma área para ver as obras daquele campo.'
                  : descricaoLivros ?? 'Clique em um livro para abrir, favoritar ou começar a leitura.'}
              </p>
            </div>

            {isLoading ? (
              <div className="flex flex-col gap-3">
                {Array.from({ length: 6 }).map((_, i) => (
                  <div
                    key={i}
                    className="h-[168px] rounded-2xl bg-muted animate-pulse border border-border"
                  />
                ))}
              </div>
            ) : livros.length === 0 ? (
              <div className="py-16 text-center border rounded-2xl border-dashed">
                <p className="text-sm text-muted-foreground">
                  Nenhum livro ainda nesta coleção.
                </p>
              </div>
            ) : mostrarAreas ? (
              (() => {
                const filtradas = areas.filter(
                  (a) => !query || norm(a.name).includes(norm(query)),
                );
                const abrir = (a: AreaItem) =>
                  navigate(a.destino ?? `/bibliotecas/${a.colecaoId ?? colecao.id}/${encodeURIComponent(a.name)}`);
                if (
                  filtradas.length === 0 &&
                  !objetivos.some((sec) =>
                    sec.itens.some((a) => norm(a.name).includes(norm(query))),
                  )
                ) {
                  return (
                    <p className="py-10 text-center text-sm text-muted-foreground">
                      Nenhuma área encontrada para essa busca.
                    </p>
                  );
                }
                if (query) {
                  const secoesBusca = objetivos
                    .map((sec) => ({
                      ...sec,
                      itens: sec.itens.filter((a) => norm(a.name).includes(norm(query))),
                    }))
                    .filter((sec) => sec.itens.length > 0);
                  return (
                    <div>
                      {secoesBusca.map((sec) => (
                        <SecaoCarrosselAreas
                          key={sec.titulo}
                          Icone={Target}
                          titulo={sec.titulo}
                          subtitulo={sec.subtitulo}
                          lista={sec.itens}
                          onAbrir={abrir}
                        />
                      ))}
                      <SecaoCarrosselAreas
                        Icone={LayoutGrid}
                        titulo="Áreas"
                        subtitulo={`${filtradas.length} encontradas`}
                        lista={filtradas}
                        onAbrir={abrir}
                      />
                    </div>
                  );
                }
                const { emAlta, restantes } = dividirAreas(areas, 8);
                return (
                  <div>
                    <SecaoCarrosselAreas
                      Icone={Flame}
                      titulo="Em alta"
                      subtitulo="áreas com mais livros no acervo"
                      lista={emAlta}
                      destaque
                      onAbrir={abrir}
                    />
                    {objetivos.map((sec) => (
                      <SecaoCarrosselAreas
                        key={sec.titulo}
                        Icone={
                          sec.titulo === 'Para OAB'
                            ? GraduationCap
                            : sec.titulo === 'Concursos'
                              ? Target
                              : Briefcase
                        }
                        titulo={sec.titulo}
                        subtitulo={sec.subtitulo}
                        lista={sec.itens}
                        destaque={sec.titulo === 'Concursos'}
                        onAbrir={abrir}
                      />
                    ))}
                    <SecaoCarrosselAreas
                      Icone={LayoutGrid}
                      titulo={emAlta.length > 0 ? 'Todas as áreas' : 'Áreas'}
                      subtitulo={`${areas.length} áreas em ordem alfabética`}
                      lista={restantes}
                      onAbrir={abrir}
                    />
                  </div>
                );
              })()
            ) : mostrarAreasConcurso ? (
              <SecaoCarrosselAreas
                Icone={Target}
                titulo="Áreas da prova"
                subtitulo="escolha uma área para ver os livros dela"
                lista={(concursoAreas ?? []).filter(
                  (a) => !query || norm(a.name).includes(norm(query)),
                )}
                destaque
                onAbrir={(a) =>
                  navigate(`${location.pathname}?area=${encodeURIComponent(a.name)}`)
                }
              />
            ) : (
              <div className="flex flex-col gap-3">
                {livrosVisiveis.map((l, i) => (
                  <BibliotecaCategoriaLivroCard
                    expansivo
                    key={`${colecao.id}-${l.id}`}
                    livro={l}
                    index={i}
                    priority={i < 15}
                    badge={badges.getBadge(colecao.id, colecao.table, l.id)}
                    onClick={() => setLivroAberto(l)}
                  />
                ))}
                {livrosVisiveis.length === 0 && (
                  <p className="py-10 text-center text-sm text-muted-foreground">
                    Nenhum livro encontrado.
                  </p>
                )}
              </div>
            )}
          </div>
        </div>
      </div>

      <Suspense fallback={null}>
        {livroAberto && (
          <LivroDetailSheet livro={livroAberto} open={!!livroAberto} onClose={handleCloseLivro} />
        )}
      </Suspense>
    </div>
  );
};
