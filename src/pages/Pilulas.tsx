import { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import {
  Accessibility, ArrowLeft, Baby, BookOpen, Briefcase, Building2, Car, ChevronRight, Clock3,
  Coins, FileText, Flame, Gavel, GraduationCap, Headphones, Heart, HeartPulse, History, Landmark, Leaf,
  Pause, Play, Radio, RotateCcw, RotateCw, Scale, ScrollText, Search, Shield, ShoppingBag,
  Siren, Sparkles, TreePine, Users, Vote, Wallet, X, type LucideIcon,
} from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';
import HeroAnimatedWave from '@/components/vademecum/HeroAnimatedWave';
import HomeAmbientGlow from '@/components/vademecum/home/HomeAmbientGlow';
import { PILULAS_AREAS, PILULAS_LEI_AREA, PILULA_CP5_CORNELL, type PilulaArtigo } from '@/data/pilulas';
import { LEIS_CATALOG, leisDaCategoriaCatalogo, type CategoriaCatalogo, type LeiCatalogItem } from '@/data/leisCatalog';
import { haptic } from '@/lib/nativeHaptics';
import { registrarMidia, clearMediaSession } from '@/lib/mediaSession';
import { useAuth } from '@/hooks/useAuth';
import {
  alternarPilulaFavorita, carregarPilulasPessoais, lerFavoritosLocais, lerRecentesLocais,
  registrarPilulaRecente, type PilulaFavorita, type PilulaRecente, type PilulaSnapshot,
} from '@/lib/pilulasPessoais';

const fmt = (s: number) => {
  if (!Number.isFinite(s) || s < 0) s = 0;
  return `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
};

const rotuloArtigo = (numero: number) => (numero <= 9 ? `Art. ${numero}º` : `Art. ${numero}`);

/** Busca sem acento e sem pontuação, para 11.343 casar com 11343. */
const normalizarBusca = (texto: string) =>
  texto.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();

// Degrade só dentro da mesma cor, sem cair no preto: pedido de Mason em
// 2026-12-16 ao ver o card verde degradando para preto nos Códigos.
const shade = (hex: string, amt: number) => {
  const n = hex.replace('#', '');
  if (n.length !== 6) return hex;
  const canal = (i: number) => {
    const v = parseInt(n.slice(i, i + 2), 16);
    const alvo = amt >= 0 ? 255 : 0;
    return Math.round(v + (alvo - v) * Math.abs(amt)).toString(16).padStart(2, '0');
  };
  return `#${canal(0)}${canal(2)}${canal(4)}`;
};
const fundoCor = (cor: string) =>
  `linear-gradient(155deg, ${shade(cor, 0.14)} 0%, ${cor} 52%, ${shade(cor, -0.24)} 100%)`;

// Rótulo curto embaixo do bloco de sigla, igual ao Dia a Dia do início.
const ROTULO_CODIGO: Record<string, string> = {
  cp: 'Penal', cc: 'Civil', cpc: 'Processo Civil', cpp: 'Processo Penal',
  ctn: 'Tributário', cdc: 'Consumidor', clt: 'Trabalho', ctb: 'Trânsito',
  ce: 'Eleitoral', cpm: 'Penal Militar', cppm: 'Processo Penal Militar',
  cflor: 'Florestal', ccom: 'Comercial', cba: 'Aeronáutica',
  cagua: 'Águas', cmin: 'Minas', ctel: 'Telecomunicações',
};

// Prioridade um das Pilulas: só os códigos principais em destaque colorido.
// Os demais códigos e categorias descem em cinza elegante, sem abreviação.
const CODIGOS_PRINCIPAIS = ['cp', 'cc', 'cpc', 'cpp', 'clt', 'ctn', 'cdc', 'ctb'];

// Cor de cada categoria no Explorar Catálogo, mesma paleta do início.
const COR_CATEGORIA: Record<string, string> = {
  codigos: '#2563EB', estatutos: '#D97706', constituicoes: '#059669',
  'leis-penais': '#DC2626', 'leis-especiais': '#E11D48', ordinarias: '#0891B2',
  complementares: '#4F46E5', 'decretos-leis': '#EA580C', decretos: '#0D9488',
  'medidas-provisorias': '#7C3AED', oab: '#DB2777',
};

const leiCasaBusca = (lei: LeiCatalogItem, busca: string) => {
  const termos = normalizarBusca(busca).split(' ').filter(Boolean);
  if (termos.length === 0) return true;
  const alvo = normalizarBusca([lei.nome, lei.sigla, lei.descricao, ...(lei.tags ?? [])].join(' '));
  const alvoCompacto = alvo.replace(/ /g, '');
  return termos.every((termo) => alvo.includes(termo) || alvoCompacto.includes(termo));
};

const ICONES_LEI: Record<string, LucideIcon> = {
  cp: Gavel, cc: Scale, cpc: FileText, cpp: Shield, ctn: Wallet, cdc: ShoppingBag,
  clt: Briefcase, ctb: Car, ce: Vote, cpm: Shield, cppm: Shield, cflor: TreePine,
  ccom: Building2, cba: Radio, cagua: Leaf, cmin: Coins, ctel: Radio,
  cf88: Landmark, eca: Baby, ei: Users, epd: Accessibility, eir: Users, ec: Building2,
  ed: Siren, eoab: Scale, ej: GraduationCap, em: Shield, eind: Leaf, eterra: TreePine,
  emig: Users, eref: HeartPulse, epc: HeartPulse, l8112: Building2, lbps: HeartPulse,
  'lei-meio-ambiente': Leaf, lca: Leaf,
};

const CATEGORIAS: { id: CategoriaCatalogo; rotulo: string; Icone: LucideIcon; formato: 'quadrado' | 'retangulo' | 'lista' }[] = [
  { id: 'codigos', rotulo: 'Códigos principais', Icone: BookOpen, formato: 'quadrado' },
  { id: 'estatutos', rotulo: 'Estatutos', Icone: ScrollText, formato: 'retangulo' },
  { id: 'constituicoes', rotulo: 'Constituições', Icone: Landmark, formato: 'lista' },
  { id: 'leis-penais', rotulo: 'Leis Penais', Icone: Gavel, formato: 'lista' },
  { id: 'leis-especiais', rotulo: 'Leis Especiais', Icone: Sparkles, formato: 'lista' },
  { id: 'ordinarias', rotulo: 'Leis Ordinárias', Icone: FileText, formato: 'lista' },
  { id: 'complementares', rotulo: 'Leis Complementares', Icone: FileText, formato: 'lista' },
  { id: 'decretos-leis', rotulo: 'Decretos-Leis', Icone: ScrollText, formato: 'lista' },
  { id: 'decretos', rotulo: 'Decretos', Icone: ScrollText, formato: 'lista' },
  { id: 'medidas-provisorias', rotulo: 'Medidas Provisórias', Icone: Clock3, formato: 'lista' },
  { id: 'oab', rotulo: 'OAB', Icone: Scale, formato: 'lista' },
];

const EM_ALTA: { leiId: string; artigo: string; detalhe: string; cor: string; Icone: LucideIcon; disponivel?: boolean }[] = [
  { leiId: 'cp', artigo: 'Art. 5º · Territorialidade', detalhe: 'Código Penal · 2 min 16 s', cor: '#FF2E55', Icone: Gavel, disponivel: true },
  { leiId: 'cc', artigo: 'Art. 186 · Ato ilícito', detalhe: 'Código Civil · Em breve', cor: '#3B82F6', Icone: Scale },
  { leiId: 'cf88', artigo: 'Art. 5º · Direitos e garantias', detalhe: 'Constituição Federal · Em breve', cor: '#22C55E', Icone: Landmark },
  { leiId: 'cdc', artigo: 'Art. 6º · Direitos do consumidor', detalhe: 'Código de Defesa do Consumidor · Em breve', cor: '#F97316', Icone: ShoppingBag },
  { leiId: 'clt', artigo: 'Art. 3º · Empregado', detalhe: 'CLT · Em breve', cor: '#2DD4BF', Icone: Briefcase },
];

/** Ícones jurídicos com brilho subindo, atrás do título do painel e dos cards. */
const BrilhoJuridico = ({ compacto = false }: { compacto?: boolean }) => (
  <>
    <span className="pilulas-icone-subindo pointer-events-none absolute bottom-4 right-[30%] text-amber-200 [animation-delay:0s]" aria-hidden="true">
      <Scale className={compacto ? 'h-4 w-4' : 'h-5 w-5'} strokeWidth={1.2} />
    </span>
    <span className="pilulas-icone-subindo pointer-events-none absolute bottom-3 right-[19%] text-white [animation-delay:1.8s]" aria-hidden="true">
      <BookOpen className={compacto ? 'h-4 w-4' : 'h-5 w-5'} strokeWidth={1.2} />
    </span>
    <span className="pilulas-icone-subindo pointer-events-none absolute bottom-5 right-[9%] text-amber-200 [animation-delay:3.4s]" aria-hidden="true">
      <Gavel className={compacto ? 'h-4 w-4' : 'h-5 w-5'} strokeWidth={1.2} />
    </span>
    {!compacto && (
      <span className="pilulas-icone-subindo pointer-events-none absolute bottom-4 right-[42%] hidden text-white [animation-delay:5s] sm:block" aria-hidden="true">
        <Landmark className="h-5 w-5" strokeWidth={1.2} />
      </span>
    )}
  </>
);

const CATALOGO_R2: Record<string,string> = {cp:'codigo-penal',cc:'codigo-civil',cf88:'constituicao-federal',l8112:'lei-8112',cpc:'codigo-processo-civil',cpp:'codigo-processo-penal',clt:'clt',ctn:'codigo-tributario-nacional',cdc:'codigo-defesa-consumidor',eca:'eca'};
type CatalogoItem={artigo:string;titulo:string;cornell:{pergunta:string;resposta:string}[];resumo:string;duracaoSegundos?:number;audio:string};
const Pilulas = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [leiId, setLeiId] = useState<string | null>(null);
  const [aberta, setAberta] = useState(false);
  const [artigoAberto, setArtigoAberto] = useState<PilulaArtigo | null>(null);
  const [tituloId, setTituloId] = useState('');
  const [limiteArtigos, setLimiteArtigos] = useState(60);
  const [busca, setBusca] = useState('');
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [tocando, setTocando] = useState(false);
  const [tempo, setTempo] = useState(0);
  const [duracao, setDuracao] = useState(135.821);
  const [velocidade, setVelocidade] = useState(1);
  const [catalogo, setCatalogo] = useState<PilulaArtigo[]>([]);
  const { user } = useAuth();
  const [favoritos, setFavoritos] = useState<PilulaFavorita[]>(() => lerFavoritosLocais());
  const [recentes, setRecentes] = useState<PilulaRecente[]>(() => lerRecentesLocais());
  // Favoritos e Recentes viram icones no painel, igual ao inicio do
  // painel de Leis. A lista abre em gaveta lateral direita, sem card
  // solto dentro do painel roxo. Pedido de Mason em 2026-12-16.
  const [gavetaPessoal, setGavetaPessoal] = useState<'favoritos' | 'recentes' | null>(null);

  useEffect(() => {
    let vivo = true;
    carregarPilulasPessoais().then(({ favoritos: fav, recentes: rec }) => {
      if (!vivo) return;
      setFavoritos(fav);
      setRecentes(rec);
    });
    return () => { vivo = false; };
  }, [user?.id]);

  useEffect(() => {
    if (!gavetaPessoal) return;
    const anterior = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const aoTeclar = (e: KeyboardEvent) => { if (e.key === 'Escape') setGavetaPessoal(null); };
    window.addEventListener('keydown', aoTeclar);
    return () => {
      document.body.style.overflow = anterior;
      window.removeEventListener('keydown', aoTeclar);
    };
  }, [gavetaPessoal]);

  const numeroDoArtigo = (rotulo: string) => rotulo.match(/([0-9]+(?:-[A-Za-z])?)/)?.[1] ?? rotulo;
  const snapshotDe = (leiItem: LeiCatalogItem, artigo: PilulaArtigo, cor: string): PilulaSnapshot => ({
    pilula_id: `${leiItem.id}:${numeroDoArtigo(artigo.artigo)}`,
    lei_id: leiItem.id,
    lei_nome: leiItem.nome,
    artigo_numero: numeroDoArtigo(artigo.artigo),
    artigo_rotulo: artigo.artigo,
    titulo: artigo.titulo,
    cor,
    duracao: artigo.duracao ?? null,
    audio_url: artigo.audioUrl ?? null,
  });
  const ehFavorita = (pilulaId: string) => favoritos.some((f) => f.pilula_id === pilulaId);
  const aoFavoritar = async (snapshot: PilulaSnapshot) => {
    haptic.light();
    await alternarPilulaFavorita(snapshot);
    setFavoritos(lerFavoritosLocais());
  };
  const aoRegistrarRecente = async (snapshot: PilulaSnapshot) => {
    setRecentes(await registrarPilulaRecente(snapshot));
  };

  const lei = useMemo(() => LEIS_CATALOG.find((l) => l.id === leiId) ?? null, [leiId]);
  const area = useMemo(
    () => (lei ? PILULAS_AREAS.find((a) => a.id === PILULAS_LEI_AREA[lei.id]) ?? null : null),
    [lei],
  );
  useEffect(()=>{ const slug=leiId?CATALOGO_R2[leiId]:null; if(!slug){setCatalogo([]);return;} let vivo=true; fetch(`${import.meta.env.BASE_URL}pilulas-catalogo/${slug}.json`).then(r=>r.json()).then((itens:CatalogoItem[])=>{if(!vivo)return; setCatalogo(itens.map(x=>({id:`${slug}-${x.artigo}`,artigo:`Art. ${x.artigo}${/^\d+$/.test(x.artigo)&&Number(x.artigo)<=9?'º':''}`,titulo:x.titulo,disponivel:true,duracao:x.duracaoSegundos?`${Math.floor(x.duracaoSegundos/60)} min ${String(Math.round(x.duracaoSegundos%60)).padStart(2,'0')} s`:'2 min',audioUrl:`https://pub-0c1a0e4ebbdd44dfa883dd36c269f19f.r2.dev/pilulas/${slug}/${x.audio}`,cornell:x.cornell,resumo:x.resumo})));}).catch(()=>setCatalogo([])); return()=>{vivo=false};},[leiId]);
  const corPainel = area?.cor ?? lei?.iconColor ?? '#5B3DF0';
  const IconePainel = lei ? ICONES_LEI[lei.id] ?? Headphones : Headphones;
  const disponivel = artigoAberto ?? area?.artigos.find((a) => a.id === 'cp-5') ?? area?.artigos.find((a) => a.disponivel);
  const tituloAtual = area?.titulos.find((t) => t.id === tituloId) ?? area?.titulos[0];

  const artigoDaFaixa = (numero: number, tituloDoArtigo: string): PilulaArtigo =>
    area?.artigos.find((a) => Number(a.artigo.replace(/\D/g, '')) === numero) ?? {
      id: `${area?.id}-${numero}`,
      artigo: rotuloArtigo(numero),
      titulo: 'Pílula em produção',
      disponivel: false,
      tituloId: tituloDoArtigo,
    };

  // Artigos em ordem cronológica: na busca, a lei inteira; sem busca, a faixa do título escolhido.
  const artigosCronologicos: PilulaArtigo[] = useMemo(() => {
    if (!area || !tituloAtual) return [];
    const termo = normalizarBusca(busca);
    const fonte = catalogo.length ? catalogo : area.artigos;
    if (termo) return fonte.filter(a=>normalizarBusca(`${a.artigo} ${a.titulo}`).includes(termo));
    return fonte.filter(a=>{const n=Number(a.artigo.replace(/\D/g,''));return n>=tituloAtual.inicio&&n<=tituloAtual.fim;});
  }, [area, tituloAtual, busca, catalogo]);
  const artigosVisiveis = artigosCronologicos.slice(0, limiteArtigos);

  const categoriasVisiveis = useMemo(
    () =>
      CATEGORIAS.map((categoria) => ({
        ...categoria,
        leis: leisDaCategoriaCatalogo(categoria.id).filter((item) => leiCasaBusca(item, busca)),
      })).filter((categoria) => categoria.leis.length > 0),
    [busca],
  );


  // Secao fora da tela nao anima: 35 cards com icones subindo ao mesmo tempo
  // competiam com a rolagem no mobile. Pausa sem mudar o visual de quem ve.
  useEffect(() => {
    if (typeof IntersectionObserver === 'undefined') return;
    const secoes = document.querySelectorAll('[data-pilulas-secao]');
    const io = new IntersectionObserver(
      (entradas) => entradas.forEach((e) => e.target.classList.toggle('pilulas-fora-da-tela', !e.isIntersecting)),
      { rootMargin: '120px' },
    );
    secoes.forEach((secao) => io.observe(secao));
    return () => io.disconnect();
  }, [categoriasVisiveis, lei]);

  useEffect(() => {
    const leiParam = searchParams.get('lei');
    const artigoParam = Number(searchParams.get('artigo'));
    if (!leiParam || !artigoParam) return;
    const areaParam = PILULAS_AREAS.find((a) => a.id === PILULAS_LEI_AREA[leiParam]);
    const artigo = areaParam?.artigos.find((a) => Number(a.artigo.replace(/\D/g, '')) === artigoParam && a.disponivel);
    if (!artigo) return;
    setLeiId(leiParam);
    setTituloId(artigo.tituloId);
    setArtigoAberto(artigo);
    setTempo(Number(searchParams.get('tempo')) || 0);
    setAberta(true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchParams]);

  useEffect(() => {
    if (!aberta || !disponivel?.audioUrl || !audioRef.current) return;
    const cleanup = registrarMidia({ titulo: `${disponivel.artigo} · Pílula`, subtitulo: disponivel.titulo, album: 'Pílulas · Vacatio', audio: audioRef.current, rota: `/pilulas?lei=${lei?.id ?? 'cp'}&artigo=${disponivel.artigo.replace(/\D/g, '')}&tempo=${Math.floor(audioRef.current.currentTime)}&autoplay=1`, categoria: 'pilula' });
    return () => { cleanup(); clearMediaSession(); };
  }, [aberta, disponivel?.id]);

  useEffect(() => {
    if (audioRef.current) audioRef.current.playbackRate = velocidade;
  }, [velocidade, aberta]);

  const fechar = () => {
    audioRef.current?.pause();
    setTocando(false);
    setAberta(false);
  };

  useEffect(() => {
    if (!aberta) return;
    const anterior = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const aoTeclar = (e: KeyboardEvent) => { if (e.key === 'Escape') fechar(); };
    window.addEventListener('keydown', aoTeclar);
    const t = window.setTimeout(() => {
      if (audioRef.current && tempo > 0) audioRef.current.currentTime = tempo;
      void audioRef.current?.play().catch(() => setTocando(false));
    }, 320);
    return () => {
      document.body.style.overflow = anterior;
      window.removeEventListener('keydown', aoTeclar);
      window.clearTimeout(t);
    };
  }, [aberta]);

  const abrirLei = (item: LeiCatalogItem) => {
    haptic.light();
    const areaDaLei = PILULAS_AREAS.find((a) => a.id === PILULAS_LEI_AREA[item.id]);
    setLeiId(item.id);
    setTituloId(areaDaLei?.titulos[0]?.id ?? '');
    setLimiteArtigos(60);
    setBusca('');
    setAberta(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const voltar = () => {
    haptic.light();
    if (lei) {
      setLeiId(null);
      setBusca('');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else {
      navigate(-1);
    }
  };

  const abrirPlayer = (artigo?: PilulaArtigo) => {
    if (artigo?.disponivel && lei) {
      setArtigoAberto(artigo);
      void aoRegistrarRecente(snapshotDe(lei, artigo, area?.cor ?? lei.iconColor ?? '#5B3DF0'));
    } else {
      const codigoPenal = LEIS_CATALOG.find((l) => l.id === 'cp');
      if (codigoPenal && leiId !== 'cp') {
        setLeiId('cp');
        setTituloId('pg-i');
      }
      setArtigoAberto(null);
      if (codigoPenal) {
        void aoRegistrarRecente({
          pilula_id: 'cp:5', lei_id: 'cp', lei_nome: codigoPenal.nome, artigo_numero: '5',
          artigo_rotulo: 'Art. 5º', titulo: 'Territorialidade', cor: '#FF2E55',
          duracao: '2 min 16 s', audio_url: null,
        });
      }
    }
    setTempo(0); setTocando(false);
    setAberta(true);
  };

  const abrirPessoal = (item: PilulaSnapshot) => {
    const leiItem = LEIS_CATALOG.find((l) => l.id === item.lei_id);
    if (!leiItem) return;
    haptic.light();
    setLeiId(item.lei_id);
    const areaItem = PILULAS_AREAS.find((a) => a.id === PILULAS_LEI_AREA[item.lei_id]);
    setTituloId(areaItem?.titulos[0]?.id ?? '');
    setArtigoAberto({
      id: item.pilula_id,
      artigo: item.artigo_rotulo,
      titulo: item.titulo,
      disponivel: true,
      duracao: item.duracao ?? undefined,
      audioUrl: item.audio_url ?? areaItem?.artigos.find(
        (a) => numeroDoArtigo(a.artigo) === item.artigo_numero,
      )?.audioUrl,
    });
    void aoRegistrarRecente(item);
    setTempo(0); setTocando(false);
    setAberta(true);
  };

  const aoBuscar = (valor: string) => {
    setBusca(valor);
    setLimiteArtigos(60);
    // Na área em breve não há artigo para filtrar: a busca volta para a lista de leis já filtrada.
    if (lei && !area && valor.trim()) setLeiId(null);
  };

  const alternar = () => {
    const audio = audioRef.current;
    if (!audio) return;
    haptic.light();
    if (audio.paused) void audio.play().catch(() => setTocando(false));
    else audio.pause();
  };

  const pular = (delta: number) => {
    const audio = audioRef.current;
    if (!audio) return;
    audio.currentTime = Math.min(Math.max(audio.currentTime + delta, 0), duracao || audio.duration || 0);
  };

  const textoBusca = lei
    ? area
      ? { titulo: `Artigos de ${lei.nome}`, subtitulo: 'Busque pelo número do artigo ou escolha um título', placeholder: 'Digite o número do artigo…' }
      : { titulo: `Pílulas de ${lei.nome}`, subtitulo: 'Busque outra lei, sigla, número ou tema', placeholder: 'Digite lei, sigla ou tema…' }
    : { titulo: 'Encontre a lei da sua pílula', subtitulo: 'Busque por lei, sigla, número ou palavra-chave', placeholder: 'Digite lei, sigla ou tema…' };

  return (
    <div className="min-h-dvh overflow-x-clip bg-[#0B0B0D] pb-nav-safe text-foreground">
      <style>{`@keyframes pilulas-icone-subindo { 0% { transform: translateY(16px); opacity: 0; } 18% { opacity: .8; } 78% { opacity: .35; } 100% { transform: translateY(-62px); opacity: 0; } } .pilulas-icone-subindo { animation: pilulas-icone-subindo 7s ease-in-out infinite; } @keyframes pilulas-brilho-icone { 0%, 100% { opacity: .82; } 50% { opacity: 1; } } .pilulas-brilho-icone { filter: drop-shadow(0 0 7px rgba(251,191,36,.65)); animation: pilulas-brilho-icone 3.2s ease-in-out infinite; } .pilulas-fora-da-tela .pilulas-icone-subindo, .pilulas-fora-da-tela .pilulas-brilho-icone { animation-play-state: paused; } @media (prefers-reduced-motion: reduce) { .pilulas-icone-subindo, .pilulas-brilho-icone { animation: none; opacity: .25; } }`}</style>

      {/* Fluidez mobile: brilho e icones subindo animam so transform e opacity, compostos na GPU. Animar filter drop-shadow em cada card repintava a tela a cada quadro e travava a rolagem no Galaxy. O brilho fica estatico, pintado uma vez. */}
      {/* Painel grudado no topo, sem cabeçalho nem busca antes dele. Voltar dentro do painel só no mobile, no desktop o menu lateral já navega. Dentro de uma lei o botão fica, para voltar a todas as leis. */}
      <section className="relative z-20 flex min-h-[calc(250px+var(--sai-top,0px))] flex-col overflow-hidden rounded-b-[2rem] bg-[#17102f] pt-[var(--sai-top,0px)] shadow-2xl shadow-black/60 sm:min-h-[calc(265px+var(--sai-top,0px))] lg:min-h-[215px]">
        <div
          className="absolute inset-0"
          style={{ background: lei ? fundoCor(corPainel) : 'linear-gradient(135deg, #241a5e, #3d24b8 55%, #2a1a6e)' }}
        />
        <div className="absolute -right-16 -top-16 h-64 w-64 rounded-full border-[34px] border-white/10" aria-hidden="true" />
        <HeroAnimatedWave themeColor={lei ? corPainel : '#8B74FF'} />
        <Landmark className="absolute right-8 top-7 hidden h-20 w-20 text-white/[0.07] sm:block" aria-hidden="true" />
        <BrilhoJuridico />
        <div className="relative z-10 flex flex-1 flex-col px-6 pb-10 pt-4 sm:px-8 lg:px-14">
          <button
            type="button"
            onClick={voltar}
            aria-label={lei ? 'Voltar para todas as leis' : 'Voltar'}
            className={`min-h-[44px] w-fit items-center gap-2 rounded-full border border-white/30 bg-black/35 px-4 text-[13px] font-bold text-white transition-transform active:scale-95 ${lei ? 'inline-flex' : 'inline-flex lg:hidden'}`}
          >
            <ArrowLeft className="h-4 w-4" /> {lei ? 'Todas as leis' : 'Voltar'}
          </button>
          <div className="mt-auto flex items-end justify-between gap-4 pt-5">
            <div className="min-w-0">
              <IconePainel className="pilulas-brilho-icone h-9 w-9 text-amber-200" strokeWidth={1.4} aria-hidden="true" />
              <h1 className="mt-2.5 font-serif text-[32px] font-bold italic leading-[1.05] text-white sm:text-[40px]">
                {lei ? lei.nome : 'Pílulas'}
              </h1>
              <div className="mt-3 flex max-w-xl items-stretch gap-2.5">
                <span className="w-[2px] shrink-0 rounded-full bg-white/70" aria-hidden="true" />
                <p className="font-serif text-[14px] italic leading-relaxed text-white/85 sm:text-[15px]">
                  {lei
                    ? `${lei.descricao} · Pílulas em áudio, um artigo por vez`
                    : 'Um artigo por vez, em áudio curto, para entender hoje e lembrar amanhã.'}
                </p>
              </div>
            </div>
            {!lei && (
              <div className="flex shrink-0 items-center gap-2.5 pb-0.5" aria-label="Suas pílulas">
                {([
                  { id: 'favoritos' as const, titulo: 'Favoritos', Icone: Heart, total: favoritos.length },
                  { id: 'recentes' as const, titulo: 'Recentes', Icone: History, total: recentes.length },
                ]).map((acao) => (
                  <button
                    key={acao.id}
                    type="button"
                    onClick={() => { haptic.light(); setGavetaPessoal(acao.id); }}
                    title={acao.titulo}
                    aria-label={`${acao.titulo}, ${acao.total} ${acao.total === 1 ? 'pílula' : 'pílulas'}`}
                    aria-haspopup="dialog"
                    className="relative grid h-12 w-12 shrink-0 place-items-center rounded-full border border-white/25 bg-black/65 text-white shadow-lg transition-transform hover:bg-black/80 active:scale-95 lg:flex lg:h-11 lg:w-auto lg:items-center lg:gap-2 lg:px-4"
                  >
                    <acao.Icone className={`h-6 w-6 lg:h-[18px] lg:w-[18px] ${acao.id === 'favoritos' && acao.total > 0 ? 'fill-rose-500 text-rose-500' : ''}`} strokeWidth={2.2} aria-hidden="true" />
                    <span className="hidden text-[13px] font-bold lg:inline">{acao.titulo}</span>
                    <span className="absolute -right-1 -top-1 grid min-h-[20px] min-w-[20px] place-items-center rounded-full bg-white px-1 text-[11px] font-black leading-none text-neutral-900 lg:static lg:min-h-[18px] lg:min-w-[18px] lg:bg-white/15 lg:text-white/85">
                      {acao.total}
                    </span>
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Faixa clara de busca igual à do início, abaixo do painel: texto à esquerda, busca à direita. */}
      <div className="relative z-10 -mt-8 overflow-hidden rounded-b-[2rem] bg-[#141416] px-6 pb-5 pt-11 shadow-lg sm:px-8 lg:px-14">
        <HomeAmbientGlow variant="silver" className="z-0" />
        <div className="relative z-10 mx-auto flex w-full max-w-[1360px] flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div className="min-w-0">
            <h2 className="font-body text-[16px] font-medium tracking-wide text-white/95">{textoBusca.titulo}</h2>
            <p className="mt-0.5 font-body text-[12.5px] text-white/50">{textoBusca.subtitulo}</p>
          </div>
          <div className="relative w-full md:max-w-[520px]">
            <span className="pointer-events-none absolute left-4 top-1/2 grid h-8 w-8 -translate-y-1/2 place-items-center rounded-full bg-primary shadow-sm">
              <Search className="h-4 w-4 text-primary-foreground" strokeWidth={2.4} />
            </span>
            <input
              type="text"
              value={busca}
              onChange={(e) => aoBuscar(e.target.value)}
              placeholder={textoBusca.placeholder}
              aria-label={textoBusca.titulo}
              className="h-[54px] w-full rounded-full border border-white/15 bg-[#09090B] pl-[60px] pr-11 font-body text-sm text-white shadow-lg placeholder:text-white/65 focus:border-white/35 focus:outline-none"
            />
            {busca && (
              <button type="button" onClick={() => aoBuscar('')} aria-label="Limpar pesquisa" className="absolute right-4 top-1/2 -translate-y-1/2 p-1 text-white/70 hover:text-white">
                <X className="h-4 w-4" />
              </button>
            )}
          </div>
        </div>
      </div>

      <main className="mx-auto w-full max-w-[1360px] px-6 py-6 sm:px-8 lg:px-14 lg:py-8">
        {!lei ? (
          <>
            {!busca.trim() && (
              <>
              <section aria-labelledby="pilulas-em-alta">
                <div className="flex items-center gap-2 px-1">
                  <span className="h-5 w-1 shrink-0 rounded-full bg-primary" aria-hidden="true" />
                  <h2 id="pilulas-em-alta" className="font-home-title text-[22px] uppercase text-white">Em alta</h2>
                  <Flame className="h-4 w-4 text-amber-400" aria-hidden="true" />
                </div>
                {/* Carrossel compacto sangrando até a borda direita, sem margem no fim. */}
                <div className="-mr-6 mt-3 flex snap-x gap-3 overflow-x-auto pb-2 pr-6 scrollbar-none sm:-mr-8 sm:pr-8 lg:-mr-14 lg:pr-14">
                  {EM_ALTA.map((item) => {
                    const leiDoItem = LEIS_CATALOG.find((l) => l.id === item.leiId);
                    const snapshotEmAlta: PilulaSnapshot | null = leiDoItem ? {
                      pilula_id: `${item.leiId}:${numeroDoArtigo(item.artigo)}`,
                      lei_id: item.leiId,
                      lei_nome: leiDoItem.nome,
                      artigo_numero: numeroDoArtigo(item.artigo),
                      artigo_rotulo: item.artigo.split(' · ')[0],
                      titulo: item.artigo.split(' · ')[1] ?? item.artigo,
                      cor: item.cor,
                      duracao: item.disponivel ? '2 min 16 s' : null,
                      audio_url: null,
                    } : null;
                    return (
                      <div key={`${item.leiId}-${item.artigo}`} className="relative h-[104px] w-[232px] shrink-0 snap-start sm:w-[252px]">
                      <button
                        type="button"
                        onClick={() => (item.disponivel ? abrirPlayer() : leiDoItem && abrirLei(leiDoItem))}
                        className="group relative h-full w-full overflow-hidden rounded-[20px] p-4 text-left shadow-lg shadow-black/40 transition-transform active:scale-[0.98]"
                        style={{ background: fundoCor(item.cor) }}
                      >
                        <item.Icone className="pilulas-brilho-icone h-6 w-6 text-amber-200" strokeWidth={1.4} aria-hidden="true" />
                        <span className="mt-2 block truncate font-display text-[16px] font-black leading-tight text-white">{item.artigo}</span>
                        <span className="mt-1 block truncate pr-11 text-[12.5px] font-semibold text-white/75">{item.detalhe}</span>
                        <span className="absolute bottom-3.5 right-3.5 grid h-9 w-9 place-items-center rounded-full bg-white text-neutral-900 transition-transform group-hover:scale-105">
                          {item.disponivel ? <Play className="ml-0.5 h-5 w-5 fill-current" /> : <Clock3 className="h-5 w-5" />}
                        </span>
                      </button>
                      {item.disponivel && snapshotEmAlta && (
                        <button
                          type="button"
                          onClick={() => void aoFavoritar(snapshotEmAlta)}
                          aria-pressed={ehFavorita(snapshotEmAlta.pilula_id)}
                          aria-label={ehFavorita(snapshotEmAlta.pilula_id) ? 'Remover dos favoritos' : 'Adicionar aos favoritos'}
                          className="absolute right-2.5 top-2.5 z-10 grid h-9 w-9 place-items-center rounded-full bg-black/35 text-white transition-transform active:scale-90"
                        >
                          <Heart className={`h-5 w-5 ${ehFavorita(snapshotEmAlta.pilula_id) ? 'fill-rose-500 text-rose-500' : ''}`} />
                        </button>
                      )}
                      </div>
                    );
                  })}
                </div>
              </section>
              </>
            )}

            {categoriasVisiveis.length === 0 ? (
              <section className="mt-8 rounded-[24px] border border-white/10 bg-white/[0.035] p-8 text-center">
                <Search className="mx-auto h-9 w-9 text-white/40" />
                <h2 className="mt-3 font-display text-lg font-bold text-white">Nenhuma lei encontrada</h2>
                <p className="mt-1 text-sm text-white/55">Tente a sigla, o número da lei ou outro tema.</p>
                <button type="button" onClick={() => aoBuscar('')} className="mt-4 min-h-[44px] rounded-full border border-white/20 px-5 text-sm font-bold text-white">
                  Limpar busca
                </button>
              </section>
            ) : (
              categoriasVisiveis.map((categoria) => (
                <section key={categoria.id} id={`pilulas-secao-${categoria.id}`} data-pilulas-secao className="mt-8 scroll-mt-6" aria-labelledby={`pilulas-cat-${categoria.id}`}>
                  {categoria.id === 'estatutos' && !busca.trim() && (
                    <div className="mb-8 border-t border-white/10 pt-7">
                      <div className="flex items-center gap-2 px-1">
                        <span className="h-5 w-1 shrink-0 rounded-full bg-zinc-400" aria-hidden="true" />
                        <h2 className="font-home-title text-[22px] uppercase text-white">Mais no catálogo</h2>
                      </div>
                      <p className="mt-1 px-1 text-sm text-white/55">Estatutos, constituições e demais leis, em cinza elegante.</p>
                    </div>
                  )}
                  <div className="flex items-center gap-2 px-1">
                    <span className="h-5 w-1 shrink-0 rounded-full bg-primary" aria-hidden="true" />
                    <h2 id={`pilulas-cat-${categoria.id}`} className="font-home-title text-[22px] uppercase text-white">{categoria.rotulo}</h2>
                  </div>

                  {categoria.formato === 'quadrado' && (
                    // Igual ao Dia a Dia do início: bloco colorido com a sigla
                    // e o nome curto embaixo, organizado em grade.
                    <div className="mt-4 grid grid-cols-4 gap-3 md:grid-cols-8">
                      {categoria.leis.filter((item) => busca.trim() || CODIGOS_PRINCIPAIS.includes(item.id)).map((item) => {
                        const cor = item.iconColor ?? '#5B3DF0';
                        return (
                          <button
                            key={item.id}
                            type="button"
                            onClick={() => abrirLei(item)}
                            aria-label={`Pílulas de ${item.nome}`}
                            className="group flex flex-col items-center gap-1.5 transition-transform active:scale-95"
                          >
                            <span
                              className="relative flex aspect-[1/1.04] min-h-[60px] w-full max-w-[74px] items-center justify-center overflow-hidden rounded-2xl border border-white/20 text-[15px] font-black text-white shadow-[0_8px_18px_rgba(0,0,0,0.45),inset_0_1px_1px_rgba(255,255,255,0.35)] sm:text-base"
                              style={{ background: fundoCor(cor) }}
                            >
                              <span className="pointer-events-none absolute inset-x-0 top-0 h-1/2 bg-gradient-to-b from-white/20 to-transparent" aria-hidden="true" />
                              <span className="relative z-10 tracking-tight" style={{ textShadow: '0 2px 4px rgba(0,0,0,0.45)' }}>
                                {item.sigla}
                              </span>
                              {item.id === 'cp' && (
                                <span className="absolute bottom-1.5 right-1.5 z-10 grid h-5 w-5 place-items-center rounded-full bg-white text-neutral-900">
                                  <Play className="ml-px h-3 w-3 fill-current" />
                                </span>
                              )}
                            </span>
                            <span className="flex min-h-[28px] w-full items-start justify-center text-center text-[11.5px] font-medium leading-tight text-white/80 sm:text-xs">
                              {ROTULO_CODIGO[item.id] ?? item.nome}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  )}

                  {categoria.id === 'codigos' && !busca.trim() && categoria.leis.some((item) => !CODIGOS_PRINCIPAIS.includes(item.id)) && (
                    <div className="mt-7">
                      <h3 className="px-1 text-[13px] font-bold uppercase tracking-[0.14em] text-white/55">Outros códigos</h3>
                      <div className="mt-3 grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
                        {categoria.leis.filter((item) => !CODIGOS_PRINCIPAIS.includes(item.id)).map((item) => {
                          const Icone = ICONES_LEI[item.id] ?? BookOpen;
                          return (
                            <button key={item.id} type="button" onClick={() => abrirLei(item)} className="flex min-h-[58px] items-center gap-3 rounded-2xl border border-white/10 border-l-white/25 border-r-white/25 bg-zinc-900/80 px-4 py-3 text-left transition-transform hover:border-white/30 active:scale-[0.99]">
                              <Icone className="h-5 w-5 shrink-0 text-zinc-300" strokeWidth={1.6} aria-hidden="true" />
                              <span className="min-w-0 flex-1 text-[14px] font-bold leading-snug text-white">{item.nome}</span>
                              <ChevronRight className="h-4 w-4 shrink-0 text-white/35" aria-hidden="true" />
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  {categoria.id === 'codigos' && !busca.trim() && (
                    // Explorar Catálogo sem abreviação: códigos principais em
                    // cor, demais categorias em cinza elegante com contorno
                    // nas laterais e ícone sem placa colorida atrás.
                    <div className="mt-9">
                      <div className="flex items-center gap-2 px-1">
                        <span className="h-5 w-1 shrink-0 rounded-full bg-primary" aria-hidden="true" />
                        <h2 className="font-home-title text-[22px] uppercase text-white">Explorar Catálogo</h2>
                      </div>
                      <div className="mt-4 grid grid-cols-2 gap-2.5 sm:grid-cols-3 xl:grid-cols-4 lg:gap-3">
                        {categoriasVisiveis.map((cat) => {
                          const cor = COR_CATEGORIA[cat.id] ?? '#5B3DF0';
                          return (
                            <button
                              key={cat.id}
                              type="button"
                              onClick={() => {
                                haptic.light();
                                document.getElementById(`pilulas-secao-${cat.id}`)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
                              }}
                              className={`group flex min-h-[72px] items-center justify-between gap-2.5 rounded-2xl px-4 py-3.5 text-left text-[13.5px] font-semibold text-white transition-transform active:scale-[0.98] ${cat.id === 'codigos' ? 'border border-white/15 shadow-lg shadow-black/30 hover:border-white/35' : 'border border-white/10 border-l-white/25 border-r-white/25 bg-zinc-900/80 hover:border-white/30'}`}
                              style={cat.id === 'codigos' ? { background: fundoCor(cor) } : undefined}
                            >
                              <span className="flex min-w-0 items-center gap-2.5">
                                <cat.Icone className="h-[18px] w-[18px] shrink-0 transition-transform duration-200 group-hover:scale-110" strokeWidth={1.7} aria-hidden="true" />
                                <span className="min-w-0">
                                  <span className="block leading-tight">{cat.rotulo}</span>
                                  <span className="block text-[11px] font-medium text-white/75">
                                    {cat.id === 'codigos' ? CODIGOS_PRINCIPAIS.length : cat.leis.length} {cat.leis.length === 1 ? 'lei' : 'leis'}
                                  </span>
                                </span>
                              </span>
                              <ChevronRight className="h-3.5 w-3.5 shrink-0 text-white/70" aria-hidden="true" />
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  {categoria.formato === 'retangulo' && (
                    <div className="mt-4 grid grid-cols-2 gap-3 lg:grid-cols-3 xl:grid-cols-4">
                      {categoria.leis.map((item) => {
                        const Icone = ICONES_LEI[item.id] ?? ScrollText;
                        return (
                          <button
                            key={item.id}
                            type="button"
                            onClick={() => abrirLei(item)}
                            className="relative flex h-[104px] flex-col overflow-hidden rounded-[20px] border border-white/10 border-l-white/25 border-r-white/25 bg-gradient-to-b from-zinc-800/90 to-zinc-900 p-3.5 text-left transition-transform hover:border-white/30 active:scale-[0.98] sm:h-[112px]"
                          >
                            <Icone className="relative z-10 h-6 w-6 text-zinc-200" strokeWidth={1.4} aria-hidden="true" />
                            <span className="relative z-10 mt-auto block">
                              <span className="line-clamp-2 block font-display text-[13.5px] font-black leading-tight text-white">{item.nome}</span>
                              <span className="mt-0.5 block truncate text-[11.5px] font-semibold text-white/70">{item.descricao}</span>
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  )}

                  {categoria.formato === 'lista' && (
                    <div className="mt-4 grid gap-2.5 lg:grid-cols-2">
                      {categoria.leis.map((item) => {
                        const Icone = ICONES_LEI[item.id] ?? categoria.Icone;
                        return (
                          <button
                            key={item.id}
                            type="button"
                            onClick={() => abrirLei(item)}
                            className="flex min-h-[64px] items-center gap-3 rounded-2xl [content-visibility:auto] [contain-intrinsic-size:auto_64px] border border-white/10 border-l-white/25 border-r-white/25 bg-zinc-900/80 px-3.5 py-2.5 text-left transition-transform hover:border-white/30 active:scale-[0.99]"
                          >
                            <Icone className="h-6 w-6 shrink-0 text-zinc-200" strokeWidth={1.6} aria-hidden="true" />
                            <span className="min-w-0 flex-1">
                              <span className="line-clamp-2 block text-[14px] font-bold leading-snug text-white">{item.nome}</span>
                              <span className="mt-0.5 block truncate text-[12px] font-medium text-white/55">{item.descricao}</span>
                            </span>
                            <ChevronRight className="h-4 w-4 shrink-0 text-white/35" aria-hidden="true" />
                          </button>
                        );
                      })}
                    </div>
                  )}
                </section>
              ))
            )}
          </>
        ) : area && tituloAtual ? (
          <section aria-labelledby="pilulas-titulos">
            <div className="flex items-center gap-2 px-1">
              <BookOpen className="h-5 w-5" style={{ color: area.cor }} />
              <h2 id="pilulas-titulos" className="font-display text-xl font-bold text-white">Títulos</h2>
            </div>
            {/* Títulos em alternância compacta, carrossel sangrando até a borda direita. */}
            <nav
              className="-mr-6 mt-3 flex snap-x gap-2.5 overflow-x-auto pb-2 pr-6 scrollbar-none sm:-mr-8 sm:pr-8 lg:-mr-14 lg:pr-14"
              aria-label={`Títulos de ${lei.nome}`}
            >
              {area.titulos.map((titulo, indice) => {
                const ativo = titulo.id === tituloAtual.id && !busca.trim();
                return (
                  <button
                    key={titulo.id}
                    type="button"
                    aria-pressed={ativo}
                    onClick={() => { haptic.light(); setTituloId(titulo.id); setBusca(''); setLimiteArtigos(60); }}
                    className={`min-h-[64px] w-[148px] shrink-0 snap-start rounded-2xl border p-3 text-left transition-transform active:scale-[0.98] sm:w-[168px] ${
                      ativo
                        ? 'border-white/70 text-white shadow-lg'
                        : indice % 2 === 0
                          ? 'border-white/10 bg-white/[0.055] text-white/80 hover:border-white/30'
                          : 'border-white/[0.06] bg-white/[0.02] text-white/65 hover:border-white/30'
                    }`}
                    style={ativo ? { background: fundoCor(area.cor) } : undefined}
                  >
                    <span className="block text-[10.5px] font-bold uppercase tracking-[0.12em] opacity-75">{titulo.rotulo}</span>
                    <span className="mt-0.5 line-clamp-2 block font-display text-[13px] font-black leading-tight">{titulo.nome}</span>
                    <span className="mt-1 block text-[11px] font-bold opacity-70">{titulo.faixa}</span>
                  </button>
                );
              })}
            </nav>

            <h3 className="mt-5 px-1 font-display text-[16px] font-bold text-white">
              {busca.trim() ? 'Artigos encontrados' : `${tituloAtual.rotulo} · ${tituloAtual.nome}`}
            </h3>
            {artigosVisiveis.length === 0 ? (
              <p className="mt-3 rounded-2xl border border-white/10 bg-white/[0.035] p-5 text-sm text-white/60">
                Nenhum artigo com esse número em {lei.nome}. Confira o número e tente de novo.
              </p>
            ) : (
              <div className="mt-3 grid gap-2">
                {artigosVisiveis.map((artigo, indice) => (
                  <div
                    key={artigo.id}
                    className={`flex min-h-[56px] items-center gap-2 rounded-xl border px-3.5 py-2.5 [content-visibility:auto] [contain-intrinsic-size:auto_56px] ${
                      artigo.disponivel
                        ? 'border-white/25 bg-white/[0.07] hover:border-white/45'
                        : indice % 2 === 0
                          ? 'cursor-default border-white/[0.07] bg-white/[0.04]'
                          : 'cursor-default border-white/[0.05] bg-white/[0.015]'
                    }`}
                  >
                  <button
                    type="button"
                    disabled={!artigo.disponivel}
                    onClick={() => abrirPlayer(artigo)}
                    className="flex min-w-0 flex-1 items-center gap-3 text-left"
                  >
                    <span
                      className="grid h-9 w-9 shrink-0 place-items-center rounded-full text-white"
                      style={{ backgroundColor: artigo.disponivel ? area.cor : '#26262B' }}
                    >
                      {artigo.disponivel ? <Play className="ml-0.5 h-4 w-4 fill-white" /> : <Clock3 className="h-4 w-4 text-white/55" />}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate font-display text-[14.5px] font-bold text-white">
                        {artigo.disponivel ? `${artigo.artigo} · ${artigo.titulo}` : artigo.artigo}
                      </span>
                      {artigo.disponivel && <span className="mt-0.5 block text-[12px] text-white/55">{artigo.duracao} · Só escutar</span>}
                    </span>
                    {artigo.disponivel ? (
                      <span className="inline-flex shrink-0 items-center gap-1 text-sm font-semibold text-white">
                        Ouvir <ChevronRight className="h-4 w-4" />
                      </span>
                    ) : (
                      <span className="shrink-0 text-[11px] font-bold uppercase tracking-wide text-white/45">Em breve</span>
                    )}
                  </button>
                  {artigo.disponivel && (() => {
                    const snapshot = snapshotDe(lei, artigo, area.cor);
                    const fav = ehFavorita(snapshot.pilula_id);
                    return (
                      <button
                        type="button"
                        onClick={() => void aoFavoritar(snapshot)}
                        aria-pressed={fav}
                        aria-label={fav ? 'Remover dos favoritos' : 'Adicionar aos favoritos'}
                        className="grid h-10 w-10 shrink-0 place-items-center rounded-full text-white/80 transition-transform hover:bg-white/10 active:scale-90"
                      >
                        <Heart className={`h-5 w-5 ${fav ? 'fill-rose-500 text-rose-500' : ''}`} />
                      </button>
                    );
                  })()}
                  </div>
                ))}
              </div>
            )}
            {limiteArtigos < artigosCronologicos.length && (
              <button
                type="button"
                onClick={() => setLimiteArtigos((limite) => limite + 60)}
                className="mt-4 min-h-[48px] w-full rounded-2xl border border-white/15 bg-white/[0.05] px-4 text-sm font-bold text-white"
              >
                Mostrar mais artigos
              </button>
            )}
          </section>
        ) : (
          <section className="grid place-items-center rounded-[28px] border border-white/10 bg-[#141416] px-6 py-12 text-center">
            <div className="relative">
              <IconePainel className="pilulas-brilho-icone mx-auto h-11 w-11 text-amber-200" strokeWidth={1.3} aria-hidden="true" />
              <h2 className="mt-4 font-display text-2xl font-black text-white">Pílulas em breve</h2>
              <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-white/60">
                As pílulas de {lei.nome} ({lei.descricao}) estão em produção, um artigo por vez.
                Enquanto isso, ouça o artigo 5º do Código Penal.
              </p>
              <div className="mt-6 flex flex-wrap justify-center gap-3">
                <button type="button" onClick={() => abrirPlayer()} className="inline-flex min-h-[48px] items-center gap-2 rounded-full bg-[#FF2E55] px-5 text-sm font-bold text-white transition-transform active:scale-95">
                  <Play className="h-4 w-4 fill-white" /> Ouvir o art. 5º do Código Penal
                </button>
                <button type="button" onClick={voltar} className="min-h-[48px] rounded-full border border-white/20 px-5 text-sm font-bold text-white transition-transform active:scale-95">
                  Todas as leis
                </button>
              </div>
            </div>
          </section>
        )}
      </main>


      <AnimatePresence>
        {gavetaPessoal && (() => {
          const itens = gavetaPessoal === 'favoritos' ? favoritos : recentes;
          const IconeGaveta = gavetaPessoal === 'favoritos' ? Heart : History;
          const tituloGaveta = gavetaPessoal === 'favoritos' ? 'Favoritos' : 'Recentes';
          return (
            <div className="fixed inset-0 z-[80]">
              <motion.button
                type="button"
                aria-label="Fechar lista"
                onClick={() => setGavetaPessoal(null)}
                className="absolute inset-0 h-full w-full cursor-default bg-black/60 backdrop-blur-sm"
                initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.22 }}
              />
              <motion.section
                role="dialog"
                aria-modal="true"
                aria-label={`${tituloGaveta} das Pílulas`}
                initial={{ x: '100%' }}
                animate={{ x: 0 }}
                exit={{ x: '100%' }}
                transition={{ type: 'spring', damping: 32, stiffness: 300, mass: 0.9 }}
                className="absolute right-0 top-0 flex h-dvh w-full max-w-[430px] flex-col overflow-hidden bg-[#121013] shadow-2xl shadow-black sm:border-l sm:border-white/10"
              >
                <div
                  className="relative shrink-0 overflow-hidden px-6 pb-5 pt-[calc(1.25rem+var(--sai-top,0px))]"
                  style={{ background: 'linear-gradient(135deg, #241a5e, #3d24b8 55%, #2a1a6e)' }}
                >
                  <div className="absolute -right-14 -top-14 h-44 w-44 rounded-full border-[26px] border-white/10" aria-hidden="true" />
                  <div className="relative z-10 flex items-start justify-between gap-4">
                    <div className="min-w-0">
                      <IconeGaveta className={`h-8 w-8 text-amber-200 ${gavetaPessoal === 'favoritos' ? 'fill-rose-500 text-rose-400' : ''}`} strokeWidth={1.5} aria-hidden="true" />
                      <h2 className="mt-2 font-serif text-[28px] font-bold italic leading-none text-white">{tituloGaveta}</h2>
                      <p className="mt-1.5 text-[13px] font-medium text-white/75">
                        {itens.length === 0
                          ? 'Nenhuma pílula aqui ainda'
                          : `${itens.length} ${itens.length === 1 ? 'pílula guardada' : 'pílulas guardadas'} para ouvir`}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setGavetaPessoal(null)}
                      aria-label="Fechar"
                      className="grid h-11 w-11 shrink-0 place-items-center rounded-full border border-white/30 bg-black/35 text-white transition-transform active:scale-90"
                    >
                      <X className="h-5 w-5" />
                    </button>
                  </div>
                  <div className="relative z-10 mt-4 flex w-fit items-center gap-1 rounded-full border border-white/20 bg-black/30 p-1" role="tablist" aria-label="Suas pílulas">
                    {([
                      { id: 'favoritos' as const, titulo: 'Favoritos', Icone: Heart, total: favoritos.length },
                      { id: 'recentes' as const, titulo: 'Recentes', Icone: History, total: recentes.length },
                    ]).map((aba) => {
                      const ativa = gavetaPessoal === aba.id;
                      return (
                        <button
                          key={aba.id}
                          type="button"
                          role="tab"
                          aria-selected={ativa}
                          onClick={() => { haptic.light(); setGavetaPessoal(aba.id); }}
                          className={`flex min-h-[40px] items-center gap-2 rounded-full px-4 text-[13px] font-bold transition-colors ${ativa ? 'bg-white text-neutral-900' : 'text-white/80 hover:text-white'}`}
                        >
                          <aba.Icone className={`h-4 w-4 ${ativa && aba.id === 'favoritos' ? 'fill-rose-500 text-rose-500' : ''}`} aria-hidden="true" />
                          {aba.titulo}
                          <span className={`rounded-full px-1.5 py-0.5 text-[11px] font-black leading-none ${ativa ? 'bg-neutral-900/10 text-neutral-900' : 'bg-white/15 text-white/85'}`}>
                            {aba.total}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="flex-1 overflow-y-auto overscroll-contain px-5 py-4 pb-[calc(1.25rem+env(safe-area-inset-bottom,0px))]">
                  {itens.length === 0 ? (
                    <div className="grid place-items-center rounded-3xl border border-dashed border-white/15 bg-white/[0.03] px-6 py-12 text-center">
                      <IconeGaveta className="h-10 w-10 text-white/35" strokeWidth={1.3} aria-hidden="true" />
                      <p className="mt-3 max-w-[280px] text-sm leading-relaxed text-white/60">
                        {gavetaPessoal === 'favoritos'
                          ? 'Toque no coração de uma pílula para guardar aqui.'
                          : 'O que você ouvir aparece aqui, para continuar depois.'}
                      </p>
                    </div>
                  ) : (
                    <ul className="space-y-2.5">
                      {itens.slice(0, 50).map((item) => {
                        const favoritada = ehFavorita(item.pilula_id);
                        return (
                          <li key={`gaveta-${gavetaPessoal}-${item.pilula_id}`} className="flex items-center gap-1 rounded-2xl border border-white/10 bg-white/[0.04] p-2 pl-2.5 transition-colors hover:border-white/25">
                            <button
                              type="button"
                              onClick={() => { setGavetaPessoal(null); abrirPessoal(item); }}
                              aria-label={`Ouvir ${item.artigo_rotulo}, ${item.titulo}, ${item.lei_nome}`}
                              className="flex min-w-0 flex-1 items-center gap-3 text-left"
                            >
                              <span className="grid h-12 w-12 shrink-0 place-items-center rounded-xl text-white shadow-md" style={{ background: fundoCor(item.cor) }}>
                                <Headphones className="h-5 w-5 text-amber-200" strokeWidth={1.5} aria-hidden="true" />
                              </span>
                              <span className="min-w-0 flex-1 py-1">
                                <span className="block truncate font-display text-[14.5px] font-bold leading-tight text-white">
                                  {item.artigo_rotulo} · {item.titulo}
                                </span>
                                <span className="mt-0.5 block truncate text-[12.5px] font-medium text-white/55">
                                  {item.lei_nome}{item.duracao ? ` · ${item.duracao}` : ''}
                                </span>
                              </span>
                              <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-white text-neutral-900" aria-hidden="true">
                                <Play className="ml-0.5 h-4 w-4 fill-current" />
                              </span>
                            </button>
                            <button
                              type="button"
                              onClick={() => void aoFavoritar(item)}
                              aria-pressed={favoritada}
                              aria-label={favoritada ? 'Remover dos favoritos' : 'Adicionar aos favoritos'}
                              className="grid h-10 w-10 shrink-0 place-items-center rounded-full text-white/80 transition-transform hover:bg-white/10 active:scale-90"
                            >
                              <Heart className={`h-5 w-5 ${favoritada ? 'fill-rose-500 text-rose-500' : ''}`} />
                            </button>
                          </li>
                        );
                      })}
                    </ul>
                  )}
                </div>
              </motion.section>
            </div>
          );
        })()}
      </AnimatePresence>

      <AnimatePresence>
        {aberta && disponivel?.audioUrl && (
          <motion.div className="fixed inset-0 z-[90]" role="dialog" aria-modal="true" aria-label={`Pílula do ${disponivel.artigo} da lei`}>
            <motion.button type="button" aria-label="Fechar pílula" onClick={fechar} className="absolute inset-0 h-full w-full bg-black/70 backdrop-blur-sm" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.25 }} />
            <motion.section
              initial={{ y: '100%' }}
              animate={{ y: 0 }}
              exit={{ y: '100%' }}
              transition={{ type: 'spring', damping: 30, stiffness: 260, mass: 0.9 }}
              className="absolute inset-x-0 bottom-0 h-[96dvh] overflow-y-auto overscroll-contain rounded-t-[2rem] bg-[#141416] pb-[calc(1.5rem+env(safe-area-inset-bottom,0px))] shadow-2xl shadow-black lg:inset-x-6 lg:mx-auto lg:max-w-[1100px]"
            >
              {/* Player dentro do painel, na cor da área: Penal vermelho. Sem tags, sem capítulos.
                  O degradê termina no mesmo cinza da tabela, junção harmônica sem sobreposição. */}
              <div
                className="relative overflow-hidden px-5 pb-5 pt-3 text-white sm:px-8 sm:pb-6"
                style={{ background: `linear-gradient(160deg, ${area?.cor ?? '#FF2E55'} 0%, #7A0C26 48%, #2A1220 78%, #141416 100%)` }}
              >
                <div className="absolute -right-12 -top-12 h-44 w-44 rounded-full border-[26px] border-white/10" aria-hidden="true" />
                <HeroAnimatedWave themeColor={area?.cor ?? '#FF2E55'} />
                <BrilhoJuridico />
                <div className="relative z-10">
                  <div className="flex items-center justify-between gap-3">
                  <button
                    type="button"
                    onClick={fechar}
                    aria-label="Fechar e voltar"
                    className="inline-flex min-h-[44px] items-center gap-2 rounded-full border border-white/30 bg-black/35 px-4 text-[13px] font-bold text-white transition-transform active:scale-95"
                  >
                    <ArrowLeft className="h-4 w-4" /> Voltar
                  </button>
                  {lei && (() => {
                    const snapshot = snapshotDe(lei, disponivel, area?.cor ?? lei.iconColor ?? '#FF2E55');
                    const fav = ehFavorita(snapshot.pilula_id);
                    return (
                      <button
                        type="button"
                        onClick={() => void aoFavoritar(snapshot)}
                        aria-pressed={fav}
                        aria-label={fav ? 'Remover dos favoritos' : 'Adicionar aos favoritos'}
                        className="grid h-11 w-11 shrink-0 place-items-center rounded-full border border-white/30 bg-black/35 text-white transition-transform active:scale-90"
                      >
                        <Heart className={`h-5 w-5 ${fav ? 'fill-rose-500 text-rose-500' : ''}`} />
                      </button>
                    );
                  })()}
                  </div>
                  <div className="mx-auto mt-2 max-w-[860px]">
                    <Gavel className="pilulas-brilho-icone h-7 w-7 text-amber-200" strokeWidth={1.4} aria-hidden="true" />
                    <h2 className="mt-1.5 font-display text-[24px] font-black leading-[1.05] sm:text-[28px]">{disponivel.artigo.replace('Art.', 'Artigo')} · {area?.lei}</h2>
                    <p className="mt-1 text-[15px] font-bold text-white/85">{disponivel.titulo}</p>

                    <input
                      type="range"
                      min={0}
                      max={duracao || 135.821}
                      step={0.1}
                      value={Math.min(tempo, duracao || 135.821)}
                      onChange={(e) => { if (audioRef.current) audioRef.current.currentTime = Number(e.target.value); }}
                      aria-label="Progresso da pílula"
                      className="mt-4 w-full accent-white"
                    />
                    <div className="mt-1.5 flex justify-between font-mono text-[13px] font-semibold text-white/70">
                      <span className="text-white">{fmt(tempo)}</span>
                      <span>{fmt(duracao)}</span>
                    </div>

                    <div className="mt-2 flex items-center justify-center gap-4">
                      <button type="button" onClick={() => pular(-10)} aria-label="Voltar 10 segundos" className="flex h-12 w-12 flex-col items-center justify-center rounded-full border border-white/30 bg-black/20 text-[10px] font-bold text-white/80 transition-transform active:scale-95">
                        <RotateCcw className="h-5 w-5 text-white" />10 s
                      </button>
                      <button type="button" onClick={alternar} aria-label={tocando ? 'Pausar pílula' : 'Ouvir pílula'} className="grid h-[60px] w-[60px] place-items-center rounded-full bg-white shadow-xl shadow-black/40 transition-transform active:scale-95" style={{ color: area?.cor ?? '#FF2E55' }}>
                        {tocando ? <Pause className="h-8 w-8 fill-current" /> : <Play className="ml-1 h-8 w-8 fill-current" />}
                      </button>
                      <button type="button" onClick={() => pular(10)} aria-label="Avançar 10 segundos" className="flex h-12 w-12 flex-col items-center justify-center rounded-full border border-white/30 bg-black/20 text-[10px] font-bold text-white/80 transition-transform active:scale-95">
                        <RotateCw className="h-5 w-5 text-white" />10 s
                      </button>
                    </div>

                    <div className="mt-2 flex items-center justify-between gap-3">
                      <button
                        type="button"
                        onClick={() => setVelocidade((v) => (v === 1 ? 1.25 : v === 1.25 ? 1.5 : v === 1.5 ? 2 : 1))}
                        aria-label="Velocidade de reprodução"
                        className="min-h-[40px] min-w-[68px] rounded-full border border-white/30 bg-black/20 px-4 font-mono text-sm font-semibold text-white"
                      >
                        {velocidade.toFixed(2).replace('.', ',').replace(/0$/, '')}x
                      </button>
                      <span className="text-right text-[12.5px] font-semibold leading-snug text-white/75">Entender hoje,<br />lembrar amanhã</span>
                    </div>
                  </div>
                </div>
                <audio
                  ref={audioRef}
                  src={disponivel.audioUrl}
                  preload="metadata"
                  onPlay={() => setTocando(true)}
                  onPause={() => setTocando(false)}
                  onEnded={() => setTocando(false)}
                  onTimeUpdate={(e) => setTempo(e.currentTarget.currentTime)}
                  onLoadedMetadata={(e) => setDuracao(e.currentTarget.duration || 135.821)}
                  onError={(e) => {
                    const caminho = disponivel.audioUrl?.split('/pilulas/')[1] ?? 'codigo-penal/artigo-5.mp3'; const reserva = `${import.meta.env.BASE_URL}pilulas/${caminho}`;
                    if (!e.currentTarget.src.endsWith(reserva)) e.currentTarget.src = reserva;
                  }}
                />
              </div>

              {/* Cornell no fundo cinza inteiro, abaixo do vermelho, sem sobrepor e sem laterais sobrando.
                  Tabela quase de ponta a ponta, só a margem de segurança igual dos dois lados. */}
              <section
                className="relative bg-[#141416] px-5 pb-2 pt-5 sm:px-8 sm:pt-6 lg:px-10"
                aria-labelledby="pilula-cornell-title"
              >
                <h2 id="pilula-cornell-title" className="font-display text-[22px] font-black leading-tight text-white sm:text-[25px]">{`O ${disponivel.artigo.replace('Art.', 'artigo')} em tabela`}</h2>
                <p className="mt-2 max-w-3xl text-[15px] font-medium leading-relaxed text-white/60">
                  No método Cornell, à esquerda ficam as perguntas e à direita as respostas curtas. Para revisar amanhã, cubra a coluna da direita e tente responder só olhando a pergunta.
                </p>

                <div className="mt-4 overflow-hidden rounded-2xl border border-white/10">
                  <table className="w-full table-fixed border-collapse">
                    <thead>
                      <tr
                        className="text-left text-[12px] font-bold uppercase tracking-[0.1em] text-white"
                        style={{ background: `linear-gradient(90deg, ${area?.cor ?? '#FF2E55'} 0%, #17142A 90%)` }}
                      >
                        <th scope="col" className="w-[38%] px-4 py-3.5">Pergunta</th>
                        <th scope="col" className="px-4 py-3.5">Resposta curta</th>
                      </tr>
                    </thead>
                    <tbody>
                      {(disponivel.cornell ?? PILULA_CP5_CORNELL).map((linha) => (
                        <tr key={linha.pergunta} className="border-t border-white/10 align-top">
                          <td className="border-r border-white/10 bg-white/[0.04] px-3 py-3.5 text-[13.5px] font-bold leading-relaxed text-white sm:px-4 sm:py-4 sm:text-[15px]">{linha.pergunta}</td>
                          <td className="px-3 py-3.5 text-[13.5px] leading-relaxed text-white/70 sm:px-4 sm:py-4 sm:text-[15px]">{linha.resposta}</td>
                        </tr>
                      ))}
                      <tr className="bg-amber-400 align-top text-amber-950">
                        <td colSpan={2} className="px-4 py-4 text-[14px] font-bold leading-relaxed sm:text-[15px]">
                          {disponivel.resumo ?? 'Resumo em uma frase: dentro da casa, regra da casa.'}
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </div>
                <p className="mt-4 text-[14px] font-medium leading-relaxed text-white/55">
                  Revisão rápida: leia só as perguntas, responda de cabeça e confira nas respostas. Onde travar, volte naquele pedaço da pílula.
                </p>
              </section>
            </motion.section>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default Pilulas;
