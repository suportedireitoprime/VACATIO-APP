import { useEffect, useMemo, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import type { ObjetivoSecao } from '@/components/biblioteca/categoria/BibliotecaCategoriaAreaCard';
import { CONCURSOS, findConcursoPorSlug } from '@/lib/bibliotecaConcursos';
import { useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { findColecao, type LivroNormalizado } from '@/lib/bibliotecaColecoes';
import { useIsAdmin } from '@/hooks/useVisibleColecoes';
import { useLivroBadges } from '@/hooks/useLivroBadges';
import { getRecentes, subscribeTracking, type LivroSnapshot } from '@/lib/bibliotecaTracking';
import { useTrackArea } from "@/hooks/useTrackArea";
import { useIsDesktop } from '@/hooks/use-desktop';
import { useVoiceInput } from '@/hooks/useVoiceInput';
import { useLivrosDaColecao } from '@/components/biblioteca/categoria/useLivrosDaColecao';
import { BibliotecaCategoriaDesktopView } from '@/components/biblioteca/categoria/BibliotecaCategoriaDesktopView';
import { BibliotecaCategoriaMobileView } from '@/components/biblioteca/categoria/BibliotecaCategoriaMobileView';

const norm = (s: string) =>
  (s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');

const BibliotecaCategoria = () => {
  useTrackArea("biblioteca_categoria_aberta");
  const isDesktop = useIsDesktop();
  const { colecaoId, areaSlug } = useParams<{ colecaoId: string; areaSlug?: string }>();
  const navigate = useNavigate();
  const colecao = colecaoId ? findColecao(colecaoId) : undefined;
  const isAdmin = useIsAdmin();

  useEffect(() => {
    if (colecao?.adminOnly && !isAdmin) navigate('/bibliotecas', { replace: true });
  }, [colecao, isAdmin, navigate]);

  const [recentes, setRecentes] = useState<LivroSnapshot[]>(() => getRecentes());
  useEffect(() => subscribeTracking(() => setRecentes(getRecentes())), []);
  const ultimoLivro = recentes.length > 0 ? recentes[0] : null;

  // SEO & Título dinâmico por Coleção / Área
  useEffect(() => {
    const nomeColecao = colecao?.label || 'Acervo';
    document.title = areaSlug
      ? `${decodeURIComponent(areaSlug)} - ${nomeColecao} | Vade Mecum PRIME`
      : `${nomeColecao} | Vade Mecum PRIME`;
  }, [colecao, areaSlug]);

  const { data: livros = [], isLoading } = useLivrosDaColecao(colecao);
  const [query, setQuery] = useState('');
  const [livroAberto, setLivroAberto] = useState<LivroNormalizado | null>(null);
  const [searchParams, setSearchParams] = useSearchParams();
  const livroIdParam = searchParams.get('livro');
  const areaConcursoParam = searchParams.get('area');

  useEffect(() => {
    if (!livroIdParam || livros.length === 0) return;
    const found = livros.find((l) => String(l.id) === livroIdParam);
    if (found) setLivroAberto(found);
  }, [livroIdParam, livros]);

  const handleCloseLivro = () => {
    setLivroAberto(null);
    if (searchParams.get('livro')) {
      const next = new URLSearchParams(searchParams);
      next.delete('livro');
      setSearchParams(next, { replace: true });
    }
  };

  const voice = useVoiceInput((text) => setQuery((prev) => (prev ? prev + ' ' : '') + text));
  const badges = useLivroBadges(colecao?.table);

  const areas = useMemo(() => {
    if (!colecao || colecao.modo !== 'categorias') return [] as { name: string; capa?: string; count: number }[];
    const map = new Map<string, { name: string; capa?: string; count: number }>();
    for (const l of livros) {
      const a = l.area || 'Outros';
      const existing = map.get(a);
      if (existing) existing.count++;
      else map.set(a, { name: a, capa: l.capa || undefined, count: 1 });
    }
    return Array.from(map.values()).sort((a, b) => a.name.localeCompare(b.name));
  }, [livros, colecao]);

  // Seções por objetivo na tela de Áreas: Para OAB vem das áreas reais da
  // coleção OAB, com contagem real dela. Concursos e prática agrupam áreas
  // reais do acervo pelo nome da disciplina, sem inventar classificação de livro.
  const { data: oabAreas = [] } = useQuery({
    queryKey: ['biblioteca-oab-areas'],
    enabled: colecao?.id === 'areas' && !areaSlug,
    staleTime: 10 * 60 * 1000,
    queryFn: async () => {
      const { data, error } = await supabase
        .from('biblioteca_oab' as any)
        .select('area')
        .limit(2000);
      if (error) throw error;
      const map = new Map<string, number>();
      for (const row of (data ?? []) as Array<{ area: string | null }>) {
        const a = row.area || 'Outros';
        map.set(a, (map.get(a) ?? 0) + 1);
      }
      return Array.from(map.entries())
        .map(([name, count]) => ({ name, count, colecaoId: 'oab' }))
        .sort((a, b) => b.count - a.count || a.name.localeCompare(b.name));
    },
  });

  const objetivos = useMemo<ObjetivoSecao[]>(() => {
    if (colecao?.id !== 'areas') return [];
    const porPalavra = (palavras: string[]) =>
      areas
        .filter((a) => palavras.some((w) => norm(a.name).includes(w)))
        .sort((a, b) => b.count - a.count || a.name.localeCompare(b.name))
        .slice(0, 8);
    const secoes: ObjetivoSecao[] = [
      {
        titulo: 'Para OAB',
        subtitulo: 'áreas com livros na coleção OAB',
        itens: oabAreas.slice(0, 8),
      },
      {
        titulo: 'Concursos',
        subtitulo: 'livros das disciplinas de cada prova no acervo',
        itens: CONCURSOS.map((c) => ({
          name: c.nome,
          count: areas
            .filter((a) => c.areas.includes(a.name))
            .reduce((total, a) => total + a.count, 0),
          destino: `/bibliotecas/areas/concurso-${c.id}`,
          simbolo: c.simbolo,
          cor: c.cor,
          capa: c.capa,
        })).filter((item) => item.count > 0),
      },
      {
        titulo: 'Para a prática',
        subtitulo: 'áreas do dia a dia da advocacia no acervo',
        itens: porPalavra([
          'empresarial', 'tributario', 'trabalh', 'consumidor', 'familia',
          'imobiliario', 'digital', 'previdenciario', 'bancario',
          'registral', 'notarial', 'ambiental',
        ]),
      },
    ];
    return secoes.filter((sec) => sec.itens.length > 0);
  }, [colecao, areas, oabAreas]);

  const concursoAtivo = findConcursoPorSlug(areaSlug ? decodeURIComponent(areaSlug) : null);
  const areaAtiva = concursoAtivo
    ? concursoAtivo.nome
    : areaSlug
      ? decodeURIComponent(areaSlug)
      : null;

  // Tela do concurso: primeiro as áreas daquela prova com contagem real,
  // o clique numa área abre os livros dela (?area=Nome da Área).
  const concursoAreas = useMemo(() => {
    if (!concursoAtivo) return undefined;
    return concursoAtivo.areas
      .map((name) => ({
        name,
        count: livros.filter((l) => (l.area || 'Outros') === name).length,
      }))
      .filter((a) => a.count > 0);
  }, [concursoAtivo, livros]);
  const areaConcursoAtiva =
    concursoAtivo && areaConcursoParam && concursoAtivo.areas.includes(areaConcursoParam)
      ? areaConcursoParam
      : null;

  const livrosVisiveis = useMemo(() => {
    let list = livros;
    if (concursoAtivo && areaConcursoAtiva) {
      list = list.filter((l) => (l.area || 'Outros') === areaConcursoAtiva);
    } else if (concursoAtivo) {
      list = list.filter((l) => concursoAtivo.areas.includes(l.area || 'Outros'));
    } else if (areaAtiva) {
      list = list.filter((l) => (l.area || 'Outros') === areaAtiva);
    }
    const q = norm(query.trim());
    if (q) {
      list = list.filter((l) => norm(`${l.titulo} ${l.autor || ''} ${l.area || ''}`).includes(q));
    }
    return list;
  }, [livros, areaAtiva, concursoAtivo, areaConcursoAtiva, query]);

  if (!colecao) {
    return (
      <div className="min-h-dvh bg-background flex items-center justify-center">
        <p className="text-sm text-muted-foreground">Coleção não encontrada.</p>
      </div>
    );
  }

  const mostrarAreas = colecao.modo === 'categorias' && !areaAtiva;

  if (isDesktop) {
    return (
      <BibliotecaCategoriaDesktopView
        colecao={colecao}
        livros={livros}
        livrosVisiveis={livrosVisiveis}
        areas={areas}
        objetivos={objetivos}
        tituloLivros={areaConcursoAtiva ?? concursoAtivo?.nome}
        descricaoLivros={concursoAtivo ? (areaConcursoAtiva ? `Livros de ${areaConcursoAtiva} para ${concursoAtivo.nome}.` : 'Escolha uma área da prova para ver os livros dela.') : undefined}
        concursoAreas={concursoAreas}
        areaConcursoAtiva={areaConcursoAtiva}
        areaAtiva={areaAtiva}
        mostrarAreas={mostrarAreas}
        isLoading={isLoading}
        query={query}
        setQuery={setQuery}
        voice={voice}
        ultimoLivro={ultimoLivro}
        livroAberto={livroAberto}
        setLivroAberto={setLivroAberto}
        handleCloseLivro={handleCloseLivro}
        badges={badges}
        norm={norm}
      />
    );
  }

  return (
    <BibliotecaCategoriaMobileView
      colecao={colecao}
      areaAtiva={areaAtiva}
      livros={livros}
      livrosVisiveis={livrosVisiveis}
      areas={areas}
      objetivos={objetivos}
      tituloLivros={areaConcursoAtiva ?? concursoAtivo?.nome}
      descricaoLivros={concursoAtivo ? (areaConcursoAtiva ? `Livros de ${areaConcursoAtiva} para ${concursoAtivo.nome}.` : 'Escolha uma área da prova para ver os livros dela.') : undefined}
      concursoAreas={concursoAreas}
      areaConcursoAtiva={areaConcursoAtiva}
      mostrarAreas={mostrarAreas}
      isLoading={isLoading}
      query={query}
      setQuery={setQuery}
      voice={voice}
      livroAberto={livroAberto}
      setLivroAberto={setLivroAberto}
      handleCloseLivro={handleCloseLivro}
      badges={badges}
      norm={norm}
    />
  );
};

export default BibliotecaCategoria;

