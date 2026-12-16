import React, { useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Search, Mic, MicOff, Flame, LayoutGrid, GraduationCap, Target, Briefcase } from 'lucide-react';
import { PageHeader } from '@/components/vademecum/PageHeader';
import { Input } from '@/components/ui/input';
import { Suspense } from 'react';
import { lazyWithRetry } from '@/utils/lazyWithRetry';
const LivroDetailSheet = lazyWithRetry(() => import('@/components/biblioteca/LivroDetailSheet'));
// Pré-carrega o painel do livro em tempo ocioso para o toque abrir na hora.
const prefetchLivroDetail = () => { void import('@/components/biblioteca/LivroDetailSheet'); };
if (typeof window !== 'undefined') {
  const ric = (window as any).requestIdleCallback as ((cb: () => void, o?: {timeout:number}) => number) | undefined;
  if (ric) ric(prefetchLivroDetail, { timeout: 2500 }); else setTimeout(prefetchLivroDetail, 1500);
}
import BibliotecaAtalhosBar from '@/components/biblioteca/BibliotecaAtalhosBar';
import { BibliotecaCategoriaLivroCard } from './BibliotecaCategoriaLivroCard';
import { BibliotecaCategoriaAreaCard, dividirAreas, type AreaItem, type ObjetivoSecao } from './BibliotecaCategoriaAreaCard';
import type { ColecaoConfig, LivroNormalizado } from '@/lib/bibliotecaColecoes';

interface BibliotecaCategoriaMobileViewProps {
  colecao: ColecaoConfig;
  areaAtiva: string | null;
  livros: LivroNormalizado[];
  livrosVisiveis: LivroNormalizado[];
  areas: AreaItem[];
  objetivos?: ObjetivoSecao[];
  tituloLivros?: string;
  descricaoLivros?: string;
  concursoAreas?: AreaItem[];
  areaConcursoAtiva?: string | null;
  mostrarAreas: boolean;
  isLoading: boolean;
  query: string;
  setQuery: (q: string) => void;
  voice: { listening: boolean; partial?: string; toggle: () => void };
  livroAberto: LivroNormalizado | null;
  setLivroAberto: (l: LivroNormalizado | null) => void;
  handleCloseLivro: () => void;
  badges: any;
  norm: (s: string) => string;
}

export const BibliotecaCategoriaMobileView: React.FC<BibliotecaCategoriaMobileViewProps> = ({
  colecao,
  areaAtiva,
  livros,
  livrosVisiveis,
  areas,
  objetivos = [],
  tituloLivros,
  descricaoLivros,
  concursoAreas,
  areaConcursoAtiva,
  mostrarAreas,
  isLoading,
  query,
  setQuery,
  voice,
  livroAberto,
  setLivroAberto,
  handleCloseLivro,
  badges,
  norm,
}) => {
  const navigate = useNavigate();
  const location = useLocation();
  const mostrarAreasConcurso = !!concursoAreas && !areaConcursoAtiva && !mostrarAreas;
  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: 'auto' });
  }, [location.pathname, location.search, colecao.id, areaAtiva, areaConcursoAtiva, mostrarAreas]);
  const objetivosOrdenados = [...objetivos].sort((a, b) =>
    a.titulo === 'Concursos' ? -1 : b.titulo === 'Concursos' ? 1 : 0,
  );

  return (
    <div className="min-h-dvh bg-background pb-[calc(2.5rem+var(--sai-bottom,env(safe-area-inset-bottom,0px)))]">
      <PageHeader
        title={areaConcursoAtiva || areaAtiva || colecao.label}
        subtitle={areaConcursoAtiva ? areaAtiva ?? colecao.label : areaAtiva ? colecao.label : undefined}
        onBack={() => {
          if (areaConcursoAtiva) navigate(location.pathname);
          else if (areaAtiva) navigate(`/bibliotecas/${colecao.id}`);
          else navigate('/bibliotecas');
        }}
      />

      {/* Hero */}
      <div className={`relative h-32 bg-gradient-to-r ${colecao.gradient} overflow-hidden`}>
        <img
          src={colecao.cover}
          alt=""
          className="absolute inset-0 w-full h-full object-cover opacity-40"
         loading="lazy" decoding="async" />
        <div className="relative h-full flex flex-col justify-end px-4 pb-3 text-white">
          <p className="text-[9px] uppercase tracking-[0.22em] font-bold text-white/80">
            {colecao.eyebrow}
          </p>
          <p className="text-xs text-white/85 line-clamp-2 mt-1">{colecao.subtitle}</p>
        </div>
      </div>

      <div className="max-w-3xl mx-auto w-full px-4 pt-4">
        {/* Search */}
        <div className="flex items-center gap-2 mb-4">
          <div className="relative flex-1">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground pointer-events-none" />
            <Input
              value={voice.listening && voice.partial ? voice.partial : query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={mostrarAreas || mostrarAreasConcurso ? 'Buscar área ou livro…' : 'Buscar livro…'}
              className="pl-11 pr-3 h-14 text-base rounded-2xl bg-card border border-border/60"
            />
          </div>
          <button
            type="button"
            onClick={voice.toggle}
            aria-label={voice.listening ? 'Parar gravação' : 'Buscar por voz'}
            className={`relative overflow-hidden shrink-0 w-14 h-14 rounded-full flex items-center justify-center shadow-lg active:scale-[0.95] transition ${
              voice.listening
                ? 'bg-red-500 text-white animate-pulse shadow-red-500/40'
                : 'bg-primary text-primary-foreground shadow-primary/30'
            }`}
          >
            {voice.listening && (
              <span className="absolute inset-0 rounded-full bg-red-500/30 animate-ping" />
            )}
            {voice.listening ? (
              <MicOff className="w-6 h-6 relative z-[2]" strokeWidth={2.5} />
            ) : (
              <Mic className="w-6 h-6 relative z-[2]" strokeWidth={2.5} />
            )}
          </button>
        </div>

        {/* Atalhos: Leitura, Favoritos, Recentes, Offline */}
        <div className="-mx-4">
          <BibliotecaAtalhosBar
            onAbrirLivro={setLivroAberto}
            filtroArea={areaAtiva ?? null}
          />
        </div>

        {/* Título da seção do acervo */}
        <div className="mt-2 mb-4">
          <p className="text-[10px] uppercase tracking-[0.22em] text-primary/90 font-bold">
            ACERVO
          </p>
          <div className="flex items-center gap-2 mt-1">
            <span className="w-1 h-6 rounded-full bg-primary" />
            <h2 className="text-2xl sm:text-3xl font-bold text-foreground leading-tight">
              {mostrarAreas ? 'Áreas do Direito' : tituloLivros ?? 'Todos os livros'}
            </h2>
          </div>
          <p className="text-sm text-muted-foreground mt-1 ml-3">
            {mostrarAreas
              ? 'Escolha uma área para ver as obras daquele campo.'
              : descricaoLivros ?? 'Toque em um livro para abrir, favoritar ou começar a leitura.'}
          </p>
        </div>

        {isLoading ? (
          <div className="flex flex-col gap-2">
            {Array.from({ length: 8 }).map((_, i) => (
              <div key={i} className="h-[104px] rounded-xl bg-muted animate-pulse" />
            ))}
          </div>
        ) : livros.length === 0 ? (
          <div className="py-16 text-center">
            <p className="text-sm text-muted-foreground">
              Nenhum livro ainda nesta coleção.
            </p>
            <p className="text-xs text-muted-foreground/70 mt-1">
              Rode a importação em Admin → Atualização para popular o acervo.
            </p>
          </div>
        ) : mostrarAreas ? (
          (() => {
            const filtradas = areas.filter(
              (a) => !query || norm(a.name).includes(norm(query)),
            );
            const abrir = (a: AreaItem) =>
              navigate(a.destino ?? `/bibliotecas/${a.colecaoId ?? colecao.id}/${encodeURIComponent(a.name)}`);
            // Áreas no mobile em formato de livro, igual ao carrossel de
            // capas do desktop, concursos e em alta com capa colorida.
            const lista = (itens: AreaItem[], destaque = false) => (
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                {itens.map((a) => (
                  <BibliotecaCategoriaAreaCard
                    key={a.name}
                    area={a}
                    variant="mobile"
                    formatoCapa
                    destaque={destaque}
                    onClick={() => abrir(a)}
                  />
                ))}
              </div>
            );
            const cabecalho = (Icone: typeof Flame, titulo: string, subtitulo: string) => (
              <div className="mb-2.5 mt-6 flex items-baseline gap-2 first:mt-0">
                <Icone className="h-4 w-4 translate-y-0.5 text-primary" strokeWidth={1.8} />
                <h3 className="text-[15px] font-bold tracking-tight text-foreground">{titulo}</h3>
                <span className="text-xs text-muted-foreground">{subtitulo}</span>
              </div>
            );
            if (
              filtradas.length === 0 &&
              !objetivosOrdenados.some((sec) =>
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
              const secoesBusca = objetivosOrdenados
                .map((sec) => ({
                  ...sec,
                  itens: sec.itens.filter((a) => norm(a.name).includes(norm(query))),
                }))
                .filter((sec) => sec.itens.length > 0);
              return (
                <div>
                  {secoesBusca.map((sec) => (
                    <div key={sec.titulo}>
                      {cabecalho(Target, sec.titulo, sec.subtitulo)}
                      {lista(sec.itens, sec.titulo === 'Concursos')}
                    </div>
                  ))}
                  {filtradas.length > 0 && (
                    <>
                      {cabecalho(LayoutGrid, 'Áreas', `${filtradas.length} encontradas`)}
                      {lista(filtradas)}
                    </>
                  )}
                </div>
              );
            }
            const { emAlta, restantes } = dividirAreas(areas, 6);
            return (
              <div>
                {emAlta.length > 0 && (
                  <>
                    {cabecalho(Flame, 'Em alta', 'mais livros no acervo')}
                    {lista(emAlta, true)}
                  </>
                )}
                {objetivosOrdenados.map((sec) => (
                  <div key={sec.titulo}>
                    {cabecalho(
                      sec.titulo === 'Para OAB'
                        ? GraduationCap
                        : sec.titulo === 'Concursos'
                          ? Target
                          : Briefcase,
                      sec.titulo,
                      sec.subtitulo,
                    )}
                    {lista(sec.itens, sec.titulo === 'Concursos')}
                  </div>
                ))}
                {cabecalho(
                  LayoutGrid,
                  emAlta.length > 0 ? 'Todas as áreas' : 'Áreas',
                  `${areas.length} áreas`,
                )}
                {lista(restantes)}
              </div>
            );
          })()
        ) : mostrarAreasConcurso ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
            {(concursoAreas ?? [])
              .filter((a) => !query || norm(a.name).includes(norm(query)))
              .map((a) => (
                <BibliotecaCategoriaAreaCard
                  key={a.name}
                  area={a}
                  variant="mobile"
                  formatoCapa
                  destaque
                  onClick={() =>
                    navigate(`${location.pathname}?area=${encodeURIComponent(a.name)}`)
                  }
                />
              ))}
            {(concursoAreas ?? []).filter(
              (a) => !query || norm(a.name).includes(norm(query)),
            ).length === 0 && (
              <p className="col-span-2 text-center text-sm text-muted-foreground py-8">
                Nenhuma área encontrada.
              </p>
            )}
          </div>
        ) : (
          <div className="flex flex-col gap-2.5">
            {livrosVisiveis.map((l, i) => (
              <BibliotecaCategoriaLivroCard
                key={`${colecao.id}-${l.id}`}
                livro={l}
                index={i}
                priority={i < 12}
                badge={badges.getBadge(colecao.id, colecao.table, l.id)}
                onClick={() => setLivroAberto(l)}
              />
            ))}
            {livrosVisiveis.length === 0 && (
              <p className="text-center text-sm text-muted-foreground py-8">
                Nenhum livro encontrado.
              </p>
            )}
          </div>
        )}
      </div>

      <Suspense fallback={null}>
        {livroAberto && (
          <LivroDetailSheet livro={livroAberto} open={!!livroAberto} onClose={handleCloseLivro} />
        )}
      </Suspense>
    </div>
  );
};
