import { useState, useEffect, useMemo, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ScanEye,
  Search,
  RefreshCw,
  Info,
  ExternalLink,
  ChevronRight,
  Landmark,
  FileText,
  User,
  Share2,
  Clock,
  Sparkles,
  Scale,
  Building2,
  Loader2,
  X,
  Filter,
  Calendar,
  Layers,
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { toast } from 'sonner';

import { PageHeader } from '@/components/vademecum/PageHeader';
import BottomNav from '@/components/vademecum/BottomNav';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { ScrollArea } from '@/components/ui/scroll-area';

import {
  getProposicoesEmTramitacao,
  fetchHistoricoTramitacao,
  type ProposicaoTramitando,
  type TramitacaoPasso,
  type CasaLegislativa,
  type TipoProposicao,
} from '@/services/radarTramitacaoService';

// Estilos de Tags Coloridas por Tipo de Proposição (PL, PLP, PEC)
function getTipoStyle(tipo: string) {
  const t = (tipo || '').toUpperCase();
  if (t === 'PLP') {
    return {
      badge: 'bg-amber-500/20 text-amber-300 border-amber-500/40 shadow-sm shadow-amber-500/10',
      activeFilter: 'bg-amber-600 text-white shadow-md shadow-amber-600/30',
      dot: 'bg-amber-400',
      label: 'PLP (Complementar)',
    };
  }
  if (t === 'PEC') {
    return {
      badge: 'bg-rose-500/20 text-rose-300 border-rose-500/40 shadow-sm shadow-rose-500/10',
      activeFilter: 'bg-rose-600 text-white shadow-md shadow-rose-600/30',
      dot: 'bg-rose-400',
      label: 'PEC (Constituição)',
    };
  }
  // Padrão PL
  return {
    badge: 'bg-blue-500/20 text-blue-300 border-blue-500/40 shadow-sm shadow-blue-500/10',
    activeFilter: 'bg-blue-600 text-white shadow-md shadow-blue-600/30',
    dot: 'bg-blue-400',
    label: 'PL (Lei Ordinária)',
  };
}

const CODIGOS_POPULARES = [
  { id: 'todos', label: 'Todas as leis' },
  { id: 'penal', label: 'Código Penal' },
  { id: 'civil', label: 'Código Civil' },
  { id: 'trabalho', label: 'CLT (Trabalho)' },
  { id: 'processo', label: 'Processo (CPC/CPP)' },
  { id: 'constituicao', label: 'Constituição Federal' },
  { id: 'consumidor', label: 'CDC (Consumidor)' },
  { id: 'tributario', label: 'Tributário' },
  { id: 'transito', label: 'Trânsito (CTB)' },
];

export type CategoriaNorma = 'todas' | 'codigos' | 'constituicao' | 'estatutos' | 'leis';

export function getCategoriaProposicao(p: ProposicaoTramitando): 'constituicao' | 'codigos' | 'estatutos' | 'leis' {
  const alvo = (p.leiAlvo || '').toLowerCase();
  const em = (p.ementa || '').toLowerCase();
  const sigla = (p.siglaTipo || '').toUpperCase();

  if (sigla === 'PEC' || alvo.includes('constitui') || alvo.includes('cf/88') || em.includes('constituição') || em.includes('adct')) {
    return 'constituicao';
  }
  if (
    alvo.includes('código') ||
    alvo.includes('codigo') ||
    alvo.includes('clt') ||
    alvo.includes('cpc') ||
    alvo.includes('cpp') ||
    alvo.includes('cdc') ||
    alvo.includes('ctn') ||
    alvo.includes('ctb') ||
    em.includes('código') ||
    em.includes('codigo') ||
    em.includes('consolidação das leis do trabalho')
  ) {
    return 'codigos';
  }
  if (alvo.includes('estatuto') || em.includes('estatuto') || alvo.includes('eca') || em.includes('estatuto da oab')) {
    return 'estatutos';
  }
  return 'leis';
}

export function getCategoriaBadge(cat: 'constituicao' | 'codigos' | 'estatutos' | 'leis') {
  switch (cat) {
    case 'constituicao':
      return { label: 'Constituição', color: 'bg-rose-500/20 text-rose-300 border-rose-500/40' };
    case 'codigos':
      return { label: 'Código', color: 'bg-indigo-500/20 text-indigo-300 border-indigo-500/40' };
    case 'estatutos':
      return { label: 'Estatuto', color: 'bg-amber-500/20 text-amber-300 border-amber-500/40' };
    case 'leis':
    default:
      return { label: 'Lei Ordinária', color: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40' };
  }
}

export default function RadarLegislativo() {
  const navigate = useNavigate();

  const [itens, setItens] = useState<ProposicaoTramitando[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  // Filtros
  const [busca, setBusca] = useState('');
  const [categoriaNormaFiltro, setCategoriaNormaFiltro] = useState<CategoriaNorma>('todas');
  const [casaFiltro, setCasaFiltro] = useState<CasaLegislativa>('todas');
  const [tipoFiltro, setTipoFiltro] = useState<TipoProposicao>('todos');
  const [anoFiltro, setAnoFiltro] = useState<string>('todos');
  const [parlamentarFiltro, setParlamentarFiltro] = useState<string>('todos');
  const [codigoFiltro, setCodigoFiltro] = useState<string>('todos');
  const [apenasAlteracao, setApenasAlteracao] = useState(false);
  const [infoOpen, setInfoOpen] = useState(false);
  const [filtrosAvancadosAbertos, setFiltrosAvancadosAbertos] = useState(false);

  // Detalhe selecionado (Modal)
  const [selecionado, setSelecionado] = useState<ProposicaoTramitando | null>(null);
  const [historico, setHistorico] = useState<TramitacaoPasso[]>([]);
  const [loadingHistorico, setLoadingHistorico] = useState(false);

  const carregar = useCallback(async (forcar = false) => {
    if (forcar) setRefreshing(true);
    else setLoading(true);

    try {
      const dados = await getProposicoesEmTramitacao(forcar);
      setItens(dados);
      if (forcar) {
        toast.success('Radar 360 atualizado com sucesso!');
      }
    } catch (err) {
      console.error(err);
      toast.error('Não foi possível sincronizar os dados do Congresso.');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    carregar(false);
    document.title = 'Radar 360 | Vacatio';
  }, [carregar]);

  // Carrega histórico quando abre o modal de detalhes
  const abrirDetalhe = useCallback(async (p: ProposicaoTramitando) => {
    setSelecionado(p);
    setHistorico([]);
    setLoadingHistorico(true);
    try {
      const passos = await fetchHistoricoTramitacao(p);
      setHistorico(passos);
    } catch {
      // Falha não crítica
    } finally {
      setLoadingHistorico(false);
    }
  }, []);

  const fecharDetalhe = () => {
    setSelecionado(null);
    setHistorico([]);
  };

  const compartilhar = async (p: ProposicaoTramitando) => {
    const texto = `⚖️ Radar 360: ${p.codigoIdentificacao}\nAltera: ${p.leiAlvo || 'Legislação Federal'}\nAutor: ${p.autorNome}\nStatus: ${p.situacao}\n\nEmenta: ${p.ementa}`;
    try {
      if (navigator.share) {
        await navigator.share({
          title: p.codigoIdentificacao,
          text: texto,
          url: p.urlTramitacao || window.location.href,
        });
      } else {
        await navigator.clipboard.writeText(`${texto}\n${p.urlTramitacao || ''}`);
        toast.success('Informações do projeto copiadas!');
      }
    } catch {
      // Cancelado
    }
  };

  // Lista de parlamentares disponíveis para filtro
  const parlamentaresDisponiveis = useMemo(() => {
    const map = new Map<string, number>();
    for (const i of itens) {
      if (i.autorNome && i.autorNome !== 'Deputado(a) Federal' && i.autorNome !== 'Senador(a)') {
        map.set(i.autorNome, (map.get(i.autorNome) || 0) + 1);
      }
    }
    return Array.from(map.entries())
      .sort((a, b) => b[1] - a[1])
      .map(([nome, count]) => ({ nome, count }));
  }, [itens]);

  // Lista de anos disponíveis
  const anosDisponiveis = useMemo(() => {
    const set = new Set<string>();
    for (const i of itens) {
      if (i.ano) set.add(String(i.ano));
    }
    return Array.from(set).sort().reverse();
  }, [itens]);

  // Filtragem dos itens
  const filtrados = useMemo(() => {
    let lista = itens;

    if (categoriaNormaFiltro !== 'todas') {
      lista = lista.filter((i) => getCategoriaProposicao(i) === categoriaNormaFiltro);
    }

    if (casaFiltro !== 'todas') {
      lista = lista.filter((i) => i.casa === casaFiltro);
    }

    if (tipoFiltro !== 'todos') {
      lista = lista.filter((i) => i.siglaTipo.toUpperCase() === tipoFiltro.toUpperCase());
    }

    if (anoFiltro !== 'todos') {
      lista = lista.filter((i) => String(i.ano) === String(anoFiltro));
    }

    if (parlamentarFiltro !== 'todos') {
      lista = lista.filter((i) => i.autorNome === parlamentarFiltro);
    }

    if (codigoFiltro !== 'todos') {
      const matchKey = codigoFiltro.toLowerCase();
      lista = lista.filter((i) => {
        const alvo = (i.leiAlvo || '').toLowerCase();
        const em = i.ementa.toLowerCase();
        if (matchKey === 'penal') return alvo.includes('penal') || em.includes('código penal');
        if (matchKey === 'civil') return alvo.includes('civil') || em.includes('código civil');
        if (matchKey === 'trabalho') return alvo.includes('trabalho') || alvo.includes('clt') || em.includes('clt');
        if (matchKey === 'processo') return alvo.includes('process') || alvo.includes('cpc') || alvo.includes('cpp');
        if (matchKey === 'constituicao') return alvo.includes('constitui') || alvo.includes('cf') || em.includes('constituição');
        if (matchKey === 'consumidor') return alvo.includes('consumidor') || alvo.includes('cdc');
        if (matchKey === 'tributario') return alvo.includes('tribut') || alvo.includes('ctn');
        if (matchKey === 'transito') return alvo.includes('trânsito') || alvo.includes('ctb');
        return true;
      });
    }

    if (apenasAlteracao) {
      lista = lista.filter((i) => i.alteraLegislacao);
    }

    const termo = busca.trim().toLowerCase();
    if (termo) {
      lista = lista.filter((i) => {
        const cod = i.codigoIdentificacao.toLowerCase();
        const em = i.ementa.toLowerCase();
        const aut = i.autorNome.toLowerCase();
        const lei = (i.leiAlvo || '').toLowerCase();
        const sit = i.situacao.toLowerCase();
        return (
          cod.includes(termo) ||
          em.includes(termo) ||
          aut.includes(termo) ||
          lei.includes(termo) ||
          sit.includes(termo)
        );
      });
    }

    return lista;
  }, [itens, categoriaNormaFiltro, casaFiltro, tipoFiltro, anoFiltro, parlamentarFiltro, codigoFiltro, apenasAlteracao, busca]);

  // Estatísticas rápidas
  const totalCamara = useMemo(() => itens.filter((i) => i.casa === 'camara').length, [itens]);
  const totalSenado = useMemo(() => itens.filter((i) => i.casa === 'senado').length, [itens]);
  const totalAlteracoes = useMemo(() => itens.filter((i) => i.alteraLegislacao).length, [itens]);

  // Contagens por categoria de lei afetada
  const contagensCategorias = useMemo(() => {
    let codigos = 0;
    let constituicao = 0;
    let estatutos = 0;
    let leis = 0;
    for (const item of itens) {
      const cat = getCategoriaProposicao(item);
      if (cat === 'codigos') codigos++;
      else if (cat === 'constituicao') constituicao++;
      else if (cat === 'estatutos') estatutos++;
      else leis++;
    }
    return {
      todas: itens.length,
      codigos,
      constituicao,
      estatutos,
      leis,
    };
  }, [itens]);

  const temFiltroAtivo =
    busca !== '' ||
    categoriaNormaFiltro !== 'todas' ||
    casaFiltro !== 'todas' ||
    tipoFiltro !== 'todos' ||
    anoFiltro !== 'todos' ||
    parlamentarFiltro !== 'todos' ||
    codigoFiltro !== 'todos' ||
    apenasAlteracao;

  const limparFiltros = () => {
    setBusca('');
    setCategoriaNormaFiltro('todas');
    setCasaFiltro('todas');
    setTipoFiltro('todos');
    setAnoFiltro('todos');
    setParlamentarFiltro('todos');
    setCodigoFiltro('todos');
    setApenasAlteracao(false);
  };

  return (
    <div className="min-h-dvh bg-background pb-nav-safe text-foreground selection:bg-primary/20">
      {/* Header com Gradiente Temático do Radar 360 */}
      <div className="bg-gradient-to-b from-purple-900/25 via-primary/10 to-background pb-3">
        <PageHeader
          title="Radar 360"
          subtitle="Projetos em tramitação no Congresso Nacional"
          onBack={() => navigate(-1)}
          rightAction={
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => setInfoOpen((v) => !v)}
                aria-label="Sobre o Radar 360"
                className={`w-10 h-10 rounded-full flex items-center justify-center transition-colors ${
                  infoOpen ? 'bg-primary text-primary-foreground' : 'bg-muted text-muted-foreground hover:bg-muted/80'
                }`}
              >
                <Info className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => carregar(true)}
                disabled={refreshing || loading}
                aria-label="Atualizar dados"
                className="w-10 h-10 rounded-full bg-muted flex items-center justify-center text-muted-foreground hover:bg-muted/80 transition-colors disabled:opacity-50"
              >
                <RefreshCw className={`w-4 h-4 ${refreshing ? 'animate-spin text-primary' : ''}`} />
              </button>
            </div>
          }
        />

        {/* Painel Informativo Dropdown */}
        <AnimatePresence initial={false}>
          {infoOpen && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ type: 'spring', stiffness: 280, damping: 26 }}
              className="overflow-hidden max-w-3xl mx-auto px-4"
            >
              <div className="mt-1 mb-3 rounded-2xl border border-purple-500/30 bg-card/80 p-4 space-y-2 shadow-xl">
                <div className="flex items-center gap-2">
                  <ScanEye className="w-4 h-4 text-purple-400" />
                  <h3 className="font-display text-sm font-bold text-foreground">
                    Como funciona o Radar 360?
                  </h3>
                </div>
                <p className="font-body text-[12.5px] leading-relaxed text-muted-foreground">
                  O <strong className="text-foreground">Radar 360</strong> acompanha em tempo real as <strong className="text-foreground">proposições legislativas (PL, PLP, PEC)</strong> em tramitação na <strong className="text-foreground">Câmara dos Deputados</strong> e no <strong className="text-foreground">Senado Federal</strong>.
                </p>
                <p className="font-body text-[12.5px] leading-relaxed text-muted-foreground">
                  Focado nas matérias que <strong className="text-foreground">ainda estão tramitando</strong> e que alteram Códigos (Penal, Civil, CLT, Processo, etc.), a Constituição ou Estatutos (ECA, OAB, Idoso).
                </p>
                <div className="pt-1 flex items-center gap-2 text-[11px] text-purple-400 font-semibold">
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>Dados oficiais sincronizados em tempo real com a Câmara e o Senado</span>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Quick Stats Badges */}
        <div className="max-w-3xl mx-auto px-4 mt-1 grid grid-cols-3 gap-2">
          <div className="rounded-xl border border-white/5 bg-card/40 p-2.5 text-center flex flex-col items-center justify-center">
            <span className="text-[11px] font-medium text-muted-foreground flex items-center gap-1">
              <Building2 className="w-3 h-3 text-blue-400" /> Câmara
            </span>
            <span className="font-display font-bold text-base text-foreground mt-0.5">{totalCamara}</span>
          </div>
          <div className="rounded-xl border border-white/5 bg-card/40 p-2.5 text-center flex flex-col items-center justify-center">
            <span className="text-[11px] font-medium text-muted-foreground flex items-center gap-1">
              <Landmark className="w-3 h-3 text-emerald-400" /> Senado
            </span>
            <span className="font-display font-bold text-base text-foreground mt-0.5">{totalSenado}</span>
          </div>
          <div className="rounded-xl border border-white/5 bg-card/40 p-2.5 text-center flex flex-col items-center justify-center">
            <span className="text-[11px] font-medium text-amber-400 flex items-center gap-1 truncate">
              <Scale className="w-3 h-3 text-amber-400" /> Altera Leis
            </span>
            <span className="font-display font-bold text-base text-amber-300 mt-0.5">{totalAlteracoes}</span>
          </div>
        </div>

        {/* Campo de Busca Inteligente */}
        <div className="max-w-3xl mx-auto px-4 mt-3">
          <div className="relative">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input
              value={busca}
              onChange={(e) => setBusca(e.target.value)}
              placeholder="Buscar por número (ex: PL 5539), parlamentar, código, estatuto..."
              className="pl-10 pr-9 h-11 bg-card/60 border-border rounded-xl text-[14px] placeholder:text-muted-foreground/70"
            />
            {busca && (
              <button
                type="button"
                onClick={() => setBusca('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 w-5 h-5 flex items-center justify-center text-muted-foreground hover:text-foreground"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>

        {/* Filtros Principais — Diretamente visíveis na interface */}
        <div className="max-w-3xl mx-auto px-4 mt-3 space-y-2.5">
          {/* 1. SELETOR DE CATEGORIA DA LEI AFETADA (Códigos, Constituição, Estatutos, Leis Ordinárias) */}
          <div className="space-y-1">
            <div className="flex items-center justify-between text-[11px] font-bold text-muted-foreground uppercase tracking-wider px-0.5">
              <span className="flex items-center gap-1.5 text-purple-300">
                <Layers className="w-3.5 h-3.5 text-purple-400" />
                Legislação Afetada
              </span>
              {categoriaNormaFiltro !== 'todas' && (
                <button
                  type="button"
                  onClick={() => setCategoriaNormaFiltro('todas')}
                  className="text-[10px] text-purple-400 hover:text-purple-300 underline font-normal lowercase"
                >
                  ver todas
                </button>
              )}
            </div>
            <div className="flex gap-1.5 overflow-x-auto pb-0.5 [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden">
              <button
                type="button"
                onClick={() => setCategoriaNormaFiltro('todas')}
                className={`filter-chip px-3 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap transition-[transform,opacity] flex items-center gap-1.5 border ${
                  categoriaNormaFiltro === 'todas'
                    ? 'bg-gradient-to-r from-purple-600 to-indigo-600 text-white border-purple-400 shadow-md shadow-purple-600/30'
                    : 'bg-card/70 border-white/10 text-muted-foreground hover:text-foreground hover:bg-card'
                }`}
              >
                <span>Todas as Leis</span>
                <span className="text-[10px] px-1.5 py-0.2 rounded-full bg-black/30 font-semibold">{contagensCategorias.todas}</span>
              </button>

              <button
                type="button"
                onClick={() => setCategoriaNormaFiltro('codigos')}
                className={`filter-chip px-3 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap transition-[transform,opacity] flex items-center gap-1.5 border ${
                  categoriaNormaFiltro === 'codigos'
                    ? 'bg-gradient-to-r from-indigo-600 to-blue-600 text-white border-indigo-400 shadow-md shadow-indigo-600/30'
                    : 'bg-card/70 border-white/10 text-indigo-300 hover:text-white hover:bg-card'
                }`}
              >
                <Scale className="w-3.5 h-3.5 text-indigo-400" />
                <span>Códigos</span>
                <span className="text-[10px] px-1.5 py-0.2 rounded-full bg-black/30 font-semibold">{contagensCategorias.codigos}</span>
              </button>

              <button
                type="button"
                onClick={() => setCategoriaNormaFiltro('constituicao')}
                className={`filter-chip px-3 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap transition-[transform,opacity] flex items-center gap-1.5 border ${
                  categoriaNormaFiltro === 'constituicao'
                    ? 'bg-gradient-to-r from-rose-600 to-pink-600 text-white border-rose-400 shadow-md shadow-rose-600/30'
                    : 'bg-card/70 border-white/10 text-rose-300 hover:text-white hover:bg-card'
                }`}
              >
                <Landmark className="w-3.5 h-3.5 text-rose-400" />
                <span>Constituição</span>
                <span className="text-[10px] px-1.5 py-0.2 rounded-full bg-black/30 font-semibold">{contagensCategorias.constituicao}</span>
              </button>

              <button
                type="button"
                onClick={() => setCategoriaNormaFiltro('estatutos')}
                className={`filter-chip px-3 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap transition-[transform,opacity] flex items-center gap-1.5 border ${
                  categoriaNormaFiltro === 'estatutos'
                    ? 'bg-gradient-to-r from-amber-600 to-orange-600 text-white border-amber-400 shadow-md shadow-amber-600/30'
                    : 'bg-card/70 border-white/10 text-amber-300 hover:text-white hover:bg-card'
                }`}
              >
                <FileText className="w-3.5 h-3.5 text-amber-400" />
                <span>Estatutos</span>
                <span className="text-[10px] px-1.5 py-0.2 rounded-full bg-black/30 font-semibold">{contagensCategorias.estatutos}</span>
              </button>

              <button
                type="button"
                onClick={() => setCategoriaNormaFiltro('leis')}
                className={`filter-chip px-3 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap transition-[transform,opacity] flex items-center gap-1.5 border ${
                  categoriaNormaFiltro === 'leis'
                    ? 'bg-gradient-to-r from-emerald-600 to-teal-600 text-white border-emerald-400 shadow-md shadow-emerald-600/30'
                    : 'bg-card/70 border-white/10 text-emerald-300 hover:text-white hover:bg-card'
                }`}
              >
                <FileText className="w-3.5 h-3.5 text-emerald-400" />
                <span>Leis Ordinárias</span>
                <span className="text-[10px] px-1.5 py-0.2 rounded-full bg-black/30 font-semibold">{contagensCategorias.leis}</span>
              </button>
            </div>
          </div>

          {/* 2. Seletor de Casa Legislativa */}
          <div className="flex gap-1.5 overflow-x-auto pb-0.5 [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden">
            <button
              type="button"
              onClick={() => setCasaFiltro('todas')}
              className={`filter-chip px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors flex items-center gap-1.5 ${
                casaFiltro === 'todas'
                  ? 'bg-purple-600 text-white shadow-md shadow-purple-600/25'
                  : 'bg-card/60 border border-white/5 text-muted-foreground hover:text-foreground'
              }`}
            >
              <span>Congresso (Todas)</span>
            </button>
            <button
              type="button"
              onClick={() => setCasaFiltro('camara')}
              className={`filter-chip px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors flex items-center gap-1.5 ${
                casaFiltro === 'camara'
                  ? 'bg-blue-600 text-white shadow-md shadow-blue-600/25'
                  : 'bg-card/60 border border-white/5 text-muted-foreground hover:text-foreground'
              }`}
            >
              <Building2 className="w-3 h-3" />
              <span>Câmara dos Deputados</span>
            </button>
            <button
              type="button"
              onClick={() => setCasaFiltro('senado')}
              className={`filter-chip px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors flex items-center gap-1.5 ${
                casaFiltro === 'senado'
                  ? 'bg-emerald-600 text-white shadow-md shadow-emerald-600/25'
                  : 'bg-card/60 border border-white/5 text-muted-foreground hover:text-foreground'
              }`}
            >
              <Landmark className="w-3 h-3" />
              <span>Senado Federal</span>
            </button>
          </div>

          {/* 3. Tags Coloridas por Tipo (PL, PLP, PEC) + Altera Legislação */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5 [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden">
            <button
              type="button"
              onClick={() => setTipoFiltro('todos')}
              className={`filter-chip px-2.5 py-1 rounded-md text-[11px] font-bold uppercase tracking-wider whitespace-nowrap transition-colors ${
                tipoFiltro === 'todos'
                  ? 'bg-primary text-primary-foreground shadow'
                  : 'bg-muted/60 text-muted-foreground hover:bg-muted'
              }`}
            >
              Todos os Tipos
            </button>

            {(['PL', 'PLP', 'PEC'] as TipoProposicao[]).map((t) => {
              const style = getTipoStyle(t);
              const isActive = tipoFiltro === t;
              return (
                <button
                  key={t}
                  type="button"
                  onClick={() => setTipoFiltro(t)}
                  className={`filter-chip px-2.5 py-1 rounded-md text-[11px] font-extrabold uppercase tracking-wider whitespace-nowrap transition-[transform,opacity] border ${
                    isActive
                      ? style.activeFilter
                      : `${style.badge} hover:brightness-125`
                  }`}
                >
                  {t}
                </button>
              );
            })}

            <button
              type="button"
              onClick={() => setApenasAlteracao((v) => !v)}
              className={`filter-chip px-2.5 py-1 rounded-md text-[11px] font-bold whitespace-nowrap flex items-center gap-1 transition-[transform,opacity] ${
                apenasAlteracao
                  ? 'bg-amber-500 text-black border border-amber-400 font-extrabold shadow-sm'
                  : 'bg-amber-500/15 text-amber-300 border border-amber-500/30 hover:bg-amber-500/25'
              }`}
            >
              <Scale className="w-3 h-3" />
              <span>Altera Legislação</span>
            </button>
          </div>

          {/* 4. Linha Direta de Ano e Parlamentar (sempre visível) */}
          <div className="flex items-center gap-2 flex-wrap pt-1 border-t border-white/5">
            {/* Seletor de Anos */}
            <div className="flex items-center gap-1 overflow-x-auto [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden">
              <Calendar className="w-3 h-3 text-purple-400 shrink-0 mr-0.5" />
              <button
                type="button"
                onClick={() => setAnoFiltro('todos')}
                className={`px-2 py-0.5 rounded text-[11px] font-semibold whitespace-nowrap ${
                  anoFiltro === 'todos' ? 'bg-primary text-primary-foreground' : 'bg-muted/40 text-muted-foreground hover:text-foreground'
                }`}
              >
                Todos
              </button>
              {anosDisponiveis.slice(0, 4).map((ano) => (
                <button
                  key={ano}
                  type="button"
                  onClick={() => setAnoFiltro(ano)}
                  className={`px-2 py-0.5 rounded text-[11px] font-semibold whitespace-nowrap ${
                    anoFiltro === ano ? 'bg-primary text-primary-foreground' : 'bg-muted/40 text-muted-foreground hover:text-foreground'
                  }`}
                >
                  {ano}
                </button>
              ))}
            </div>

            {/* Seletor de Parlamentares */}
            <div className="flex-1 min-w-[170px] flex items-center gap-1">
              <User className="w-3 h-3 text-blue-400 shrink-0" />
              <select
                value={parlamentarFiltro}
                onChange={(e) => setParlamentarFiltro(e.target.value)}
                className="w-full h-7 rounded-lg bg-muted/50 border border-white/10 text-foreground text-[11px] px-2 focus:outline-none focus:border-purple-500"
              >
                <option value="todos">Todos os parlamentares</option>
                {parlamentaresDisponiveis.map((p) => (
                  <option key={p.nome} value={p.nome}>
                    {p.nome} ({p.count})
                  </option>
                ))}
              </select>
            </div>

            {/* Botão Limpar Filtros quando ativo */}
            {temFiltroAtivo && (
              <button
                type="button"
                onClick={limparFiltros}
                className="text-[11px] text-rose-400 hover:text-rose-300 font-semibold px-1.5 py-0.5 rounded hover:bg-rose-500/10 transition-colors whitespace-nowrap"
              >
                Limpar filtros
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Conteúdo Principal / Lista de Proposições */}
      <main className="max-w-3xl mx-auto px-4 mt-2 space-y-3">
        {loading && (
          <div className="flex flex-col items-center justify-center py-20 gap-3">
            <Loader2 className="w-8 h-8 animate-spin text-purple-400" />
            <p className="text-xs text-muted-foreground font-body">
              Conectando aos dados da Câmara e do Senado...
            </p>
          </div>
        )}

        {!loading && filtrados.length === 0 && (
          <div className="text-center py-16 space-y-3 rounded-2xl border border-dashed border-border/60 p-6 bg-card/20">
            <ScanEye className="w-10 h-10 mx-auto text-muted-foreground/60" />
            <h3 className="font-display font-semibold text-foreground text-base">
              Nenhuma proposição encontrada
            </h3>
            <p className="text-xs text-muted-foreground max-w-sm mx-auto">
              Tente ajustar os filtros ou digitar outro termo de pesquisa (como número ou assunto).
            </p>
            {temFiltroAtivo && (
              <Button
                variant="outline"
                size="sm"
                onClick={limparFiltros}
                className="mt-2 text-xs"
              >
                Limpar todos os filtros
              </Button>
            )}
          </div>
        )}

        {!loading &&
          filtrados.map((item, idx) => {
            const ehCamara = item.casa === 'camara';
            const casaBadgeColor = ehCamara
              ? 'bg-blue-500/15 text-blue-400 border-blue-500/25'
              : 'bg-emerald-500/15 text-emerald-400 border-emerald-500/25';

            const tipoStyle = getTipoStyle(item.siglaTipo);

            return (
              <motion.article
                key={item.id}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: Math.min(idx * 0.02, 0.2) }}
                onClick={() => abrirDetalhe(item)}
                className="group relative rounded-2xl border border-white/10 bg-card/60 p-4 transition-[transform,opacity] duration-200 hover:border-purple-500/40 hover:bg-card/90 active:scale-[0.99] cursor-pointer shadow-lg shadow-black/20"
              >
                {/* Linha superior: Tags Coloridas (Casa, Tipo PL/PLP/PEC), Código e Status */}
                <div className="flex items-center justify-between gap-2 flex-wrap mb-2">
                  <div className="flex items-center gap-1.5 flex-wrap">
                    {/* Tag da Casa */}
                    <span
                      className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10.5px] font-bold border ${casaBadgeColor}`}
                    >
                      {ehCamara ? <Building2 className="w-3 h-3" /> : <Landmark className="w-3 h-3" />}
                      {ehCamara ? 'Câmara' : 'Senado'}
                    </span>

                    {/* Tag Colorida Exclusiva por Tipo (PL, PLP, PEC) */}
                    <span
                      className={`inline-flex items-center px-2 py-0.5 rounded-md text-[10.5px] font-extrabold border ${tipoStyle.badge}`}
                    >
                      {item.siglaTipo}
                    </span>

                    {/* Badge da Categoria de Lei Afetada (Código, Constituição, Estatuto, Lei) */}
                    {(() => {
                      const cat = getCategoriaProposicao(item);
                      const badge = getCategoriaBadge(cat);
                      return (
                        <span className={`inline-flex items-center px-1.5 py-0.5 rounded-md text-[10px] font-extrabold border uppercase tracking-wider ${badge.color}`}>
                          {badge.label}
                        </span>
                      );
                    })()}

                    <span className="font-display font-extrabold text-[14.5px] text-foreground tracking-tight">
                      {item.codigoIdentificacao}
                    </span>
                  </div>

                  <span className="inline-flex items-center gap-1 text-[11px] font-medium text-amber-400/90 bg-amber-400/10 px-2 py-0.5 rounded-full border border-amber-400/20">
                    <span className="w-1.5 h-1.5 rounded-full bg-amber-400 animate-pulse" />
                    Em tramitação
                  </span>
                </div>

                {/* BANNER EM DESTAQUE: QUAL LEI / CÓDIGO O PROJETO ALTERA */}
                {item.alteraLegislacao && item.leiAlvo && (
                  <div className="my-2.5 rounded-xl bg-gradient-to-r from-amber-500/15 via-amber-500/10 to-transparent border border-amber-500/35 px-3 py-2 flex items-center justify-between gap-2 shadow-sm">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <div className="w-7 h-7 rounded-lg bg-amber-500/20 flex items-center justify-center shrink-0 border border-amber-500/30">
                        <Scale className="w-4 h-4 text-amber-400" />
                      </div>
                      <div className="min-w-0">
                        <span className="text-[9.5px] font-extrabold uppercase tracking-widest text-amber-400/90 block">
                          Altera Legislação:
                        </span>
                        <span className="text-[13px] font-bold text-white block truncate leading-tight">
                          {item.leiAlvo}
                        </span>
                      </div>
                    </div>
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-amber-400 text-black shrink-0 shadow">
                      Impacto Direto
                    </span>
                  </div>
                )}

                {/* Ementa do Projeto */}
                <p className="font-body text-[13px] text-foreground/90 leading-relaxed line-clamp-3 mb-3">
                  {item.ementa}
                </p>

                {/* Rodapé do Card: Parlamentar Autor + Situação/Órgão */}
                <div className="pt-2.5 border-t border-white/5 flex items-center justify-between gap-2 text-xs text-muted-foreground flex-wrap">
                  <div className="flex items-center gap-2 min-w-0">
                    {item.autorFotoUrl ? (
                      <img
                        src={item.autorFotoUrl}
                        alt={item.autorNome}
                        className="w-6 h-6 rounded-full object-cover border border-white/10 shrink-0"
                        loading="lazy"
                        onError={(e) => {
                          (e.target as HTMLElement).style.display = 'none';
                        }}
                      />
                    ) : (
                      <div className="w-6 h-6 rounded-full bg-muted flex items-center justify-center shrink-0 text-muted-foreground">
                        <User className="w-3 h-3" />
                      </div>
                    )}
                    <span className="font-medium text-foreground truncate max-w-[200px] sm:max-w-[280px]">
                      {item.autorNome}
                      {item.autorPartido ? ` (${item.autorPartido}${item.autorUf ? `/${item.autorUf}` : ''})` : ''}
                    </span>
                  </div>

                  <div className="flex items-center gap-1.5 shrink-0 text-[11.5px] text-purple-400 font-semibold group-hover:translate-x-0.5 transition-transform">
                    <span>Ver tramitação</span>
                    <ChevronRight className="w-3.5 h-3.5" />
                  </div>
                </div>
              </motion.article>
            );
          })}
      </main>

      {/* Modal / Dialog de Detalhe Completo da Proposição */}
      <Dialog open={!!selecionado} onOpenChange={(open) => !open && fecharDetalhe()}>
        <DialogContent className="max-w-xl max-h-[90dvh] p-0 overflow-hidden bg-card/95 border-border flex flex-col">
          {selecionado && (
            <>
              {/* Header do Modal */}
              <div className="p-4 sm:p-5 border-b border-border bg-gradient-to-b from-purple-900/20 to-transparent flex items-start justify-between gap-3">
                <div className="space-y-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span
                      className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-md text-[11px] font-bold border ${
                        selecionado.casa === 'camara'
                          ? 'bg-blue-500/15 text-blue-400 border-blue-500/25'
                          : 'bg-emerald-500/15 text-emerald-400 border-emerald-500/25'
                      }`}
                    >
                      {selecionado.casa === 'camara' ? <Building2 className="w-3 h-3" /> : <Landmark className="w-3 h-3" />}
                      {selecionado.casa === 'camara' ? 'Câmara dos Deputados' : 'Senado Federal'}
                    </span>

                    <span
                      className={`inline-flex items-center px-2 py-0.5 rounded-md text-[10.5px] font-extrabold border ${getTipoStyle(
                        selecionado.siglaTipo
                      ).badge}`}
                    >
                      {selecionado.siglaTipo}
                    </span>

                    <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-amber-400 bg-amber-400/10 px-2 py-0.5 rounded-full border border-amber-400/20">
                      <span className="w-1.5 h-1.5 rounded-full bg-amber-400" />
                      Em tramitação
                    </span>
                  </div>

                  <DialogTitle className="font-display text-xl font-bold text-foreground">
                    {selecionado.codigoIdentificacao}
                  </DialogTitle>
                </div>

                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => compartilhar(selecionado)}
                  className="rounded-full w-9 h-9 text-muted-foreground hover:text-foreground shrink-0"
                  title="Compartilhar"
                >
                  <Share2 className="w-4 h-4" />
                </Button>
              </div>

              {/* Corpo com Scroll */}
              <ScrollArea className="flex-1 p-4 sm:p-5 space-y-4 max-h-[calc(90dvh-130px)]">
                {/* Destaque de Alteração de Legislação */}
                {selecionado.alteraLegislacao && (
                  <div className="mb-4 rounded-xl border border-amber-500/30 bg-amber-500/10 p-3.5 flex items-start gap-3">
                    <Scale className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
                    <div>
                      <p className="text-xs font-bold text-amber-300 uppercase tracking-wider">
                        Impacto Legislativo Direto
                      </p>
                      <p className="text-[13px] text-amber-200/90 leading-snug mt-0.5">
                        Este projeto altera ou revoga dispositivos de:{' '}
                        <strong className="text-white">{selecionado.leiAlvo || 'legislação em vigor'}</strong>.
                        Se aprovado pelo Congresso e sancionado, modificará o texto da lei.
                      </p>
                    </div>
                  </div>
                )}

                {/* Ementa Completa */}
                <div className="space-y-1.5 mb-4">
                  <p className="text-[11px] font-bold uppercase tracking-wider text-purple-400">
                    Ementa Oficial
                  </p>
                  <p className="text-[14px] leading-relaxed text-foreground font-body bg-muted/30 p-3.5 rounded-xl border border-white/5 whitespace-pre-line">
                    {selecionado.ementa}
                  </p>
                </div>

                {/* Dados do Autor e Situação Atual */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-4">
                  <div className="rounded-xl border border-border/60 bg-muted/20 p-3 space-y-1">
                    <p className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
                      <User className="w-3.5 h-3.5 text-primary" /> Parlamentar Autor
                    </p>
                    <p className="font-semibold text-[13.5px] text-foreground">
                      {selecionado.autorNome}
                    </p>
                    {selecionado.autorPartido && (
                      <p className="text-xs text-muted-foreground">
                        {selecionado.autorPartido} {selecionado.autorUf ? `· ${selecionado.autorUf}` : ''} · {selecionado.autorCargo}
                      </p>
                    )}
                  </div>

                  <div className="rounded-xl border border-border/60 bg-muted/20 p-3 space-y-1">
                    <p className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
                      <Clock className="w-3.5 h-3.5 text-purple-400" /> Situação Atual
                    </p>
                    <p className="font-semibold text-[13.5px] text-foreground line-clamp-2">
                      {selecionado.situacao}
                    </p>
                    {selecionado.orgao && (
                      <p className="text-xs text-muted-foreground">
                        Órgão / Comissão: <span className="text-foreground">{selecionado.orgao}</span>
                      </p>
                    )}
                  </div>
                </div>

                {/* Histórico de Tramitação (Passos) */}
                <div className="space-y-2 pt-1">
                  <div className="flex items-center justify-between">
                    <p className="text-[11px] font-bold uppercase tracking-wider text-purple-400 flex items-center gap-1.5">
                      <Clock className="w-3.5 h-3.5" /> Histórico de Tramitação
                    </p>
                    {loadingHistorico && (
                      <span className="text-xs text-muted-foreground flex items-center gap-1">
                        <Loader2 className="w-3 h-3 animate-spin text-purple-400" /> Carregando...
                      </span>
                    )}
                  </div>

                  {!loadingHistorico && historico.length === 0 && (
                    <div className="text-xs text-muted-foreground bg-muted/10 p-3 rounded-xl border border-white/5">
                      Proposição recente. Última fase registrada: <strong className="text-foreground">{selecionado.situacao}</strong>.
                    </div>
                  )}

                  {historico.length > 0 && (
                    <div className="relative pl-5 border-l-2 border-purple-500/30 space-y-4 my-2">
                      {historico.slice(0, 15).map((h, i) => (
                        <div key={i} className="relative">
                          <span className="absolute -left-[27px] top-1 w-3 h-3 rounded-full bg-purple-500 ring-4 ring-purple-500/15" />
                          <div className="flex items-center gap-2">
                            <span className="text-[11px] font-bold text-purple-300">
                              {h.dataHora ? new Date(h.dataHora).toLocaleDateString('pt-BR') : 'Data não informada'}
                            </span>
                            {h.siglaOrgao && (
                              <span className="text-[10px] font-semibold px-1.5 py-0.2 rounded bg-muted text-muted-foreground">
                                {h.siglaOrgao}
                              </span>
                            )}
                          </div>
                          <p className="text-[13px] text-foreground font-medium mt-0.5 leading-snug">
                            {h.descricao}
                          </p>
                          {h.despacho && (
                            <p className="text-[12px] text-muted-foreground leading-relaxed mt-1 bg-black/20 p-2 rounded-lg border border-white/5">
                              {h.despacho}
                            </p>
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <div className="h-4" />
              </ScrollArea>

              {/* Botões de Ação no Rodapé do Modal */}
              <div className="p-3 sm:p-4 border-t border-border bg-card flex items-center gap-2">
                {selecionado.urlInteiroTeor ? (
                  <a
                    href={selecionado.urlInteiroTeor}
                    target="_blank"
                    rel="noreferrer"
                    className="flex-1 h-11 rounded-xl bg-purple-600 hover:bg-purple-500 text-white font-semibold text-xs sm:text-sm flex items-center justify-center gap-2 active:scale-[0.98] transition-[transform,opacity] shadow-lg shadow-purple-600/30"
                  >
                    <FileText className="w-4 h-4" />
                    <span>Abrir Inteiro Teor Oficial</span>
                    <ExternalLink className="w-3.5 h-3.5 ml-0.5 opacity-70" />
                  </a>
                ) : selecionado.urlTramitacao ? (
                  <a
                    href={selecionado.urlTramitacao}
                    target="_blank"
                    rel="noreferrer"
                    className="flex-1 h-11 rounded-xl bg-purple-600 hover:bg-purple-500 text-white font-semibold text-xs sm:text-sm flex items-center justify-center gap-2 active:scale-[0.98] transition-[transform,opacity] shadow-lg shadow-purple-600/30"
                  >
                    <Landmark className="w-4 h-4" />
                    <span>Ver no Portal do Congresso</span>
                    <ExternalLink className="w-3.5 h-3.5 ml-0.5 opacity-70" />
                  </a>
                ) : null}

                <Button
                  variant="outline"
                  onClick={fecharDetalhe}
                  className="h-11 rounded-xl text-xs sm:text-sm"
                >
                  Fechar
                </Button>
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>

      {/* Menu de Rodapé (Bottom Navigation bar) idêntico ao da Home */}
      <BottomNav forceVisible={true} />
    </div>
  );
}
