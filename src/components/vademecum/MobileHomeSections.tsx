import { useState, useEffect, useCallback, useMemo, memo } from 'react';
import HeroAnimatedWave from './HeroAnimatedWave';
import { createPortal } from 'react-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate, useLocation } from 'react-router-dom';
import { getRecentes, LEIS_RECENTES_EVENT, pushRecente, isUuidLike, cleanArtigoNumero, formatFriendlyLeiName } from '@/lib/leisRecentes';
import { getCachedArtigos } from '@/services/legislacaoService';
import {
  Accessibility, Baby, Banknote, BookMarked, Briefcase, BriefcaseBusiness, Building,
  Cannabis, Car, ChevronDown, ChevronRight, CircleDollarSign, Clock, Columns3, Cross, Drama,
  Droplets, Factory, FileCheck, FileLock, FilePlus, FileText, FileWarning, Flame, Gavel,
  Globe, GraduationCap, HandCoins, Handshake, HeartPulse, Hospital, House, IdCard,
  Landmark, LandPlot, LayoutGrid, Leaf, List, Map, Mic, MicOff, Network, NotebookPen,
  PiggyBank, Plane, PocketKnife, RadioTower, ReceiptText, Scale, Scroll, ScrollText, Search,
  Shield, ShieldAlert, ShieldCheck, ShieldX, Ship, ShoppingCart, Siren, Sprout, Stamp, Store,
  Tractor, TreePine, Users, Vote, Wallet, Wifi, X, MessageCircle, BookOpen, Heart, ArrowRight, Sparkles, Crown, History, type LucideIcon,
} from 'lucide-react';
import { LEIS_CATALOG } from '@/data/leisCatalog';
import { ESTADOS } from '@/pages/LegislacaoEstadual';

import { PillarIcon } from '@/components/icons/PillarIcon';
import { leiPath, tipoToSlug, leiToSlug } from '@/lib/legislacaoSlugs';
import { getLeiColor, shade } from '@/lib/leiTheme';

import { getFavoritos, toggleFavorito, LEIS_FAVORITOS_EVENT } from '@/lib/leisFavoritos';
import { useBlogPostsCache } from '@/hooks/useBlogPostsCache';
import { useVoiceInput } from '@/hooks/useVoiceInput';
import VoiceCaptureOverlay from './VoiceCaptureOverlay';

import HomeAtalhosLeisCarousel from './HomeAtalhosLeisCarousel';
import HomeCard from './HomeCard';
import JurisprudenciaSheet from './JurisprudenciaSheet';
import { bandeiraUF } from '@/data/estadoFlags';

interface Cat {
  id: string;
  label: string;
  sublabel: string;
  icon: LucideIcon;
  color: string;
}

const GRID_CATS: Cat[] = [
  { id: 'constituicao',    label: 'CONSTITUIÇÃO',    sublabel: 'CF/88',                     icon: Landmark,   color: '#FACC15' },
  { id: 'codigo',          label: 'CÓDIGOS',         sublabel: 'Civil, Penal, Processo…',   icon: Gavel,      color: '#F87171' },
  { id: 'estatuto',        label: 'ESTATUTOS',       sublabel: 'ECA, Idoso, OAB…',          icon: BookMarked, color: '#3B82F6' },
  { id: 'jurisprudencia',  label: 'JURISPRUDÊNCIA',  sublabel: 'STF, STJ, Vinculantes',     icon: ScrollText, color: '#EC4899' },
  { id: 'lei-ordinaria',   label: 'LEIS ORDINÁRIAS', sublabel: 'Federais complementares',   icon: Columns3,   color: '#38BDF8' },
  { id: 'lei-especial',    label: 'PENAL ESPECIAL',  sublabel: 'Leis penais extravagantes', icon: Scale,      color: '#FB923C' },
];

/** Estatutos em destaque */
const ESTATUTOS_LIST: Array<{
  id: string;
  leiId: string;
  label: string;
  sublabel: string;
  icon: LucideIcon;
  color: string;
}> = [
  { id: 'estatuto-eoab', leiId: 'eoab', label: 'OAB', sublabel: 'Estatuto da Advocacia · Lei 8.906/94', icon: Scale, color: '#F59E0B' },
  { id: 'estatuto-eca', leiId: 'eca', label: 'ECA', sublabel: 'Criança e Adolescente · Lei 8.069/90', icon: Baby, color: '#10B981' },
  { id: 'estatuto-ei', leiId: 'ei', label: 'IDOSO', sublabel: 'Estatuto da Pessoa Idosa · Lei 10.741/03', icon: HeartPulse, color: '#8B5CF6' },
  { id: 'estatuto-epd', leiId: 'epd', label: 'PCD', sublabel: 'Pessoa com Deficiência · Lei 13.146/15', icon: Accessibility, color: '#06B6D4' },
];

// Cards de "Outras normas" que apontam para o Radar 360 com filtro pré-selecionado
type RadarCat = Cat & { radarTipo: string; normaSlug: string };
const RADAR_CATS: RadarCat[] = [
  { id: 'radar-lei',       label: 'Ordinárias',          sublabel: 'Leis ordinárias publicadas no DOU',   icon: Scroll,     color: '#FACC15', radarTipo: 'Lei',                normaSlug: 'leis' },
  { id: 'radar-lc',        label: 'Complementares',      sublabel: 'Complementares à Constituição',       icon: ScrollText, color: '#F59E0B', radarTipo: 'Lei Complementar',   normaSlug: 'leis-complementares' },
  { id: 'radar-decreto',   label: 'Decretos',            sublabel: 'Regulamentos do Executivo',           icon: Stamp,      color: '#FBBF24', radarTipo: 'Decreto',            normaSlug: 'decretos' },
  { id: 'radar-mp',        label: 'Medidas Provisórias', sublabel: 'Editadas pelo Presidente',            icon: FileWarning,color: '#FB923C', radarTipo: 'Medida Provisória',  normaSlug: 'medidas-provisorias' },
];

const LIST_CATS: Cat[] = [
  { id: 'decreto',         label: 'Decretos (Coleção)', sublabel: 'Regulamentos do Executivo', icon: Stamp,      color: '#FBBF24' },
];

const ALL_CATS: Cat[] = [...GRID_CATS, ...LIST_CATS];

interface AreaCat extends Cat { leiIds: string[]; }

const AREA_CATS: AreaCat[] = [
  { id: 'area-penal',          label: 'Penal',          sublabel: 'Crimes e execução penal',             icon: ShieldAlert, color: '#EF4444', leiIds: ['cp','cpp','lep','lmp','ld','loc','laa','lcp','lch','ltort','lcsf','lpt','laa'] },
  { id: 'area-civil',          label: 'Civil',          sublabel: 'Pessoas, contratos e família',        icon: House,       color: '#3B82F6', leiIds: ['cc','li','lrp','lalim','lalp','lgpd','mci','ld','laa'] },
  { id: 'area-tributario',     label: 'Tributário',     sublabel: 'Tributos e finanças públicas',        icon: CircleDollarSign, color: '#10B981', leiIds: ['ctn','lrf','lrt'] },
  { id: 'area-constitucional', label: 'Constitucional', sublabel: 'Normas e direitos fundamentais',     icon: Landmark,    color: '#FACC15', leiIds: ['cf88','lindb','lpaf','lai','lap','lap','lmi','lms','lhd'] },
  { id: 'area-processual-civil',  label: 'Processual Civil',  sublabel: 'Prazos, recursos e ritos cíveis', icon: FileText,    color: '#F59E0B', leiIds: ['cpc','lje','lms','lmi','lhd'] },
  { id: 'area-processual-penal',  label: 'Processual Penal',  sublabel: 'Investigação, ritos e recursos',  icon: ShieldCheck, color: '#F97316', leiIds: ['cpp','lit','lpt','lms'] },
  { id: 'area-trabalho',       label: 'Trabalho',       sublabel: 'Relações de emprego e direitos',      icon: Briefcase,   color: '#8B5CF6', leiIds: ['clt'] },
  { id: 'area-empresarial',    label: 'Empresarial',    sublabel: 'Sociedades e direito empresarial',    icon: Store,       color: '#A855F7', leiIds: ['ccom','lsa','lf','la','lpi','lace','lcon','lppp','lmls','lda','eme','lfl'] },
  { id: 'area-administrativo', label: 'Administrativo', sublabel: 'Servidores e gestão pública',        icon: Building,    color: '#06B6D4', leiIds: ['lia','lpaf','nll','lai','lms','l8112','loman','lotcu','ces'] },
  { id: 'area-eleitoral',      label: 'Eleitoral',      sublabel: 'Partidos e processo eleitoral',       icon: Vote,        color: '#6366F1', leiIds: ['ce','lpp','lele','lfl','line'] },
  { id: 'area-previdenciario', label: 'Previdenciário', sublabel: 'Benefícios e seguridade social',     icon: HeartPulse,  color: '#14B8A6', leiIds: ['lbps','lcss','lpc','loas'] },
  { id: 'area-ambiental',      label: 'Ambiental',      sublabel: 'Meio ambiente e sustentabilidade',    icon: TreePine, color: '#16A34A', leiIds: ['cflor','lca','lbio'] },
  { id: 'area-consumidor',     label: 'Consumidor',     sublabel: 'Direitos e relações de consumo',      icon: ShoppingCart, color: '#EC4899', leiIds: ['cdc'] },
  { id: 'area-crianca-idoso',  label: 'Criança, Idoso e PCD', sublabel: 'Proteção integral e inclusão',  icon: Baby,        color: '#F43F5E', leiIds: ['eca','ei','epd'] },
  { id: 'area-militar',        label: 'Militar',        sublabel: 'Direito e processo penal militar',    icon: Shield,      color: '#64748B', leiIds: ['cpm','cppm','em'] },
  { id: 'area-internacional',  label: 'Internacional',  sublabel: 'Tratados e migração',                 icon: Globe,       color: '#0891B2', leiIds: ['emig','eref'] },
];

interface CategoriaFormal extends Cat { route?: string; leiIds?: string[]; }

const CATEGORIA_CATS: CategoriaFormal[] = [
  { id: 'cat-federais',      label: 'Leis Federais',      sublabel: 'Constituição, códigos e estatutos', icon: ScrollText, color: '#FACC15', leiIds: LEIS_CATALOG.map(l => l.id) },
  { id: 'cat-estadual',      label: 'Legislação Estadual', sublabel: '27 unidades federativas',           icon: Map,        color: '#38BDF8', route: '/legislacao-estadual' },
  { id: 'cat-jurisprudencia',label: 'Jurisprudência',      sublabel: 'Súmulas e precedentes',             icon: Gavel,      color: '#EC4899' },
  { id: 'cat-oab',           label: 'OAB',                 sublabel: 'Estatuto, ética e advocacia',       icon: Scale,      color: '#1D4ED8' },
  { id: 'cat-decretos',      label: 'Decretos',            sublabel: 'Regulamentos do Poder Executivo',   icon: Stamp,      color: '#FBBF24', route: '/normas/decretos' },
];

/** Metadados enriquecidos para as Constituições do Brasil */
const CONSTITUICAO_META: Record<string, { ano: string; titulo: string; subtitulo: string; isAtual?: boolean }> = {
  cf88: {
    ano: '1988',
    titulo: 'Constituição de 1988',
    subtitulo: 'Constituição Cidadã · Promulgada em 5 de outubro',
    isAtual: true,
  },
  cf1969: {
    ano: '1969',
    titulo: 'Constituição de 1969',
    subtitulo: 'Emenda Constitucional nº 1/1969 · Regime Militar',
  },
  cf1967: {
    ano: '1967',
    titulo: 'Constituição de 1967',
    subtitulo: 'Constituição do Brasil de 1967 · Regime Militar',
  },
  cf1946: {
    ano: '1946',
    titulo: 'Constituição de 1946',
    subtitulo: 'Estados Unidos do Brasil · Redemocratização',
  },
  cf1937: {
    ano: '1937',
    titulo: 'Constituição de 1937',
    subtitulo: 'A "Polaca" · Estado Novo de Getúlio Vargas',
  },
  cf1934: {
    ano: '1934',
    titulo: 'Constituição de 1934',
    subtitulo: 'Segunda República · Voto feminino e direitos sociais',
  },
  cf1891: {
    ano: '1891',
    titulo: 'Constituição de 1891',
    subtitulo: 'Primeira República · Marechal Deodoro da Fonseca',
  },
  cf1824: {
    ano: '1824',
    titulo: 'Constituição de 1824',
    subtitulo: 'Constituição Política do Império · Dom Pedro I',
  },
};

const CATEGORIA_CARDS: AreaCat[] = [
  {
    id: 'cat-cf',
    label: 'Constituição',
    sublabel: 'Constituições do Brasil (1824 a 1988)',
    icon: Landmark,
    color: '#FACC15',
    leiIds: LEIS_CATALOG.filter(l => l.tipo === 'constituicao').map(l => l.id),
  },
  { id: 'cat-codigo', label: 'Códigos', sublabel: 'Principais códigos nacionais', icon: BookOpen, color: '#3B82F6', leiIds: LEIS_CATALOG.filter(l => l.tipo === 'codigo').map(l => l.id) },
  { id: 'cat-estatuto', label: 'Estatutos', sublabel: 'Principais estatutos nacionais', icon: Shield, color: '#10B981', leiIds: LEIS_CATALOG.filter(l => l.tipo === 'estatuto').map(l => l.id) },
  { id: 'cat-oab', label: 'OAB & Advocacia', sublabel: 'Normas e ética da advocacia', icon: Scale, color: '#1D4ED8', leiIds: ['ced2015', 'ced1995', 'eoab', 'reg_oab', 'prov205', 'prov188', 'prov112', 'prov144', 'res02', 'res01'] },
  { id: 'cat-lei', label: 'Ordinárias', sublabel: 'Legislação ordinária federal', icon: FileText, color: '#F59E0B', leiIds: LEIS_CATALOG.filter(l => l.tipo === 'lei-especial' && !l.descricao.includes('Decreto') && !l.descricao.includes('Complementar') && !l.descricao.includes('LC')).map(l => l.id) },
  { id: 'cat-lei-complementar', label: 'Complementares', sublabel: 'Legislação complementar federal', icon: FilePlus, color: '#8B5CF6', leiIds: LEIS_CATALOG.filter(l => l.descricao.includes('Complementar') || l.descricao.includes('LC nº')).map(l => l.id) },
  { id: 'cat-decreto', label: 'Decretos', sublabel: 'Regulamentos do Poder Executivo', icon: Stamp, color: '#06B6D4', leiIds: LEIS_CATALOG.filter(l => l.descricao.includes('Decreto nº') && !l.descricao.includes('Decreto-Lei')).map(l => l.id) },
  { id: 'cat-decreto-lei', label: 'Decretos-Leis', sublabel: 'Atos com força de lei', icon: Stamp, color: '#F97316', leiIds: LEIS_CATALOG.filter(l => l.descricao.includes('Decreto-Lei')).map(l => l.id) },
  { id: 'cat-mp', label: 'Medidas Provisórias', sublabel: 'Medidas do Poder Executivo', icon: FileWarning, color: '#EF4444', leiIds: LEIS_CATALOG.filter(l => l.descricao.includes('Medida Provisória') || l.descricao.includes('MPv')).map(l => l.id) },
  { id: 'cat-leis-especiais', label: 'Leis Especiais', sublabel: 'Legislação extravagante e especial', icon: BookMarked, color: '#EC4899', leiIds: LEIS_CATALOG.filter(l => l.tipo === 'lei-especial' || l.tipo === 'previdenciario').map(l => l.id) },
];

const OAB_CARDS: AreaCat[] = [
  {
    id: 'oab-codigos',
    label: 'Códigos',
    sublabel: 'Código de Ética e Disciplina',
    icon: Scale,
    color: '#EF4444',
    leiIds: ['ced2015', 'ced1995'],
  },
  {
    id: 'oab-estatuto',
    label: 'Estatuto',
    sublabel: 'Estatuto da Advocacia e da OAB',
    icon: Landmark,
    color: '#2563EB',
    leiIds: ['eoab'],
  },
  {
    id: 'oab-regulamentos',
    label: 'Regulamentos',
    sublabel: 'Regulamento Geral da OAB',
    icon: ScrollText,
    color: '#10B981',
    leiIds: ['reg_oab'],
  },
  {
    id: 'oab-provimentos',
    label: 'Provimentos',
    sublabel: 'Provimentos do Conselho Federal',
    icon: FileText,
    color: '#F59E0B',
    leiIds: ['prov205', 'prov188', 'prov112', 'prov144'],
  },
  {
    id: 'oab-resolucoes',
    label: 'Resoluções',
    sublabel: 'Resoluções e regimento interno',
    icon: Stamp,
    color: '#8B5CF6',
    leiIds: ['res02', 'res01'],
  },
];

const JURI_OPCOES = [
  { id: 'STF_VINCULANTE', nome: 'Súmulas Vinculantes', desc: 'Efeito vinculante para o Judiciário' },
  { id: 'STF',            nome: 'Súmulas do STF',      desc: 'Supremo Tribunal Federal' },
  { id: 'STJ',            nome: 'Súmulas do STJ',      desc: 'Superior Tribunal de Justiça' },
];

const LAW_ICON_MAP: Record<string, LucideIcon> = {
  cf: Crown,
  cf88: Crown,
  constituicao: Crown,
  'constituicao-federal': Crown,
  ced2015: Scale,
  ced1995: Scale,
  reg_oab: ScrollText,
  prov205: FileText,
  prov188: FileText,
  prov112: FileText,
  prov144: FileText,
  res02: Stamp,
  res01: Stamp,
  cp: PocketKnife,
  cc: House,
  cpc: FileText,
  cpp: ShieldCheck,
  ctn: CircleDollarSign,
  cdc: ShoppingCart,
  clt: Briefcase,
  ctb: Car,
  ce: Vote,
  cpm: Shield,
  cppm: ShieldAlert,
  cflor: TreePine,
  ccom: BriefcaseBusiness,
  cba: Plane,
  cagua: Droplets,
  cmin: LandPlot,
  ctel: RadioTower,
  eca: Baby,
  ei: HeartPulse,
  epd: Accessibility,
  eir: Users,
  ec: Building,
  ed: ShieldX,
  eoab: Scale,
  et: Drama,
  ej: GraduationCap,
  em: Shield,
  eind: Leaf,
  eterra: Tractor,
  emig: Globe,
  eref: Handshake,
  emet: Map,
  emus: Landmark,
  eme: Factory,
  epc: Cross,
  lep: ShieldAlert,
  lmp: ShieldCheck,
  ld: Cannabis,
  loc: Network,
  laa: Gavel,
  lit: RadioTower,
  l8112: IdCard,
  lia: FileWarning,
  nll: ReceiptText,
  lms: FileCheck,
  lacp: Users,
  lje: Handshake,
  lgpd: FileLock,
  mci: Wifi,
  lf: PiggyBank,
  la: Scale,
  li: House,
  lrp: NotebookPen,
  lindb: Scroll,
  ldb: GraduationCap,
  lsus: Hospital,
  lbio: Sprout,
  lrf: Wallet,
  lai: FileText,
  lap: Banknote,
  lpp: Vote,
  lele: Vote,
  lfl: Vote,
  lsa: BriefcaseBusiness,
  lpi: HandCoins,
  loman: Gavel,
  lat: ShieldAlert,
  lch: ShieldAlert,
  ltort: ShieldAlert,
  lca: TreePine,
  lrac: Users,
  llav: CircleDollarSign,
  lpaf: FileText,
  lcp: ShieldAlert,
  lomp: Landmark,
  lda: NotebookPen,
  lace: ShieldAlert,
  lcon: Building,
  lppp: Handshake,
  lhd: FileLock,
  lmi: FileCheck,
  lcsf: PiggyBank,
  lpt: ShieldCheck,
  lpsu: LandPlot,
  lalp: Baby,
  lalim: HeartPulse,
  lcade: Scale,
  lci: RadioTower,
  line: Vote,
  lotcu: Landmark,
  lle: CircleDollarSign,
  ces: IdCard,
  lmls: Store,
  lrt: ReceiptText,
  // Leis Especiais — Extravagantes Federais
  'lei-desapropriacao': House,
  'lei-identificacao-criminal': IdCard,
  'lei-adpf': Landmark,
  'lei-adi-adc': Scale,
  'lei-juizados-fazenda': Building,
  'lei-juizados-federais': Scale,
  'lei-crimes-responsabilidade': Gavel,
  'lei-crimes-tributario': CircleDollarSign,
  'lei-defensoria': Scale,
  'lei-governo-digital': Globe,
  'lei-residuos-solidos': TreePine,
  'lei-superendividamento': CircleDollarSign,
  'lei-greve': Users,
  'lei-prisao-temporaria': ShieldAlert,
  'lei-pacote-anticrime': ShieldCheck,
  'lei-meio-ambiente': TreePine,
  'lei-recursos-hidricos': Droplets,
  'lei-mediacao': Handshake,
  'lei-execucao-fiscal': ReceiptText,
  'lei-henry-borel': Baby,
  'lei-escuta-protegida': Shield,
  'lei-sinase': GraduationCap,
  'lei-oscip': Building,
  // Previdenciário
  lbps: HeartPulse,
  lcss: HandCoins,
  lpc: PiggyBank,
  loas: HeartPulse,
};

const normalizeSearch = (value: string) =>
  value
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');

const CHAT_HINTS = [
  'Tire dúvidas sobre lei seca em segundos',
  'Resolva casos complexos com IA avançada',
  'Sua pesquisa jurídica muito mais rápida',
  'Encontre jurisprudências em um clique',
  'Descomplique termos jurídicos na hora',
  'Seu assistente virtual 24 horas por dia',
  'Analise contratos de forma eficiente',
  'Obtenha teses jurídicas fundamentadas',
  'Ganhe tempo na rotina de estudos',
  'Consulte a constituição sem complicação'
];

function formatParouNoArtigo(artigoNumero?: string | null): string {
  if (!artigoNumero || isUuidLike(artigoNumero)) return '';
  const clean = artigoNumero.trim();
  if (!clean) return '';
  if (/^(?:art|adct)/i.test(clean)) {
    return `Parou no ${clean}`;
  }
  return `Parou no Art. ${clean}`;
}

function TypewriterText({ hints }: { hints: string[] }) {
  const [text, setText] = useState('');
  const [hintIndex, setHintIndex] = useState(0);
  const [phase, setPhase] = useState<'typing' | 'paused' | 'erasing'>('typing');

  useEffect(() => {
    const current = hints[hintIndex];
    let timer: ReturnType<typeof setTimeout>;

    if (phase === 'typing') {
      if (text.length < current.length) {
        timer = setTimeout(() => setText(current.slice(0, text.length + 1)), 50);
      } else {
        timer = setTimeout(() => setPhase('paused'), 2000);
      }
    } else if (phase === 'paused') {
      timer = setTimeout(() => setPhase('erasing'), 50);
    } else if (phase === 'erasing') {
      if (text.length > 0) {
        timer = setTimeout(() => setText(text.slice(0, text.length - 1)), 25);
      } else {
        setHintIndex((i) => (i + 1) % hints.length);
        setPhase('typing');
      }
    }
    return () => clearTimeout(timer);
  }, [text, hintIndex, phase, hints]);

  return (
    <span className="inline-flex items-center min-h-[15px]">
      {text}
      <span className="ml-[1px] inline-block w-[1.5px] h-[12px] bg-black/80 animate-pulse" />
    </span>
  );
}

function resolveUltimaLeiSnapshot(): ReturnType<typeof getRecentes>[0] | null {
  try {
    const recentes = getRecentes();
    if (recentes.length > 0) {
      const top = { ...recentes[0] };
      const cleanTop = cleanArtigoNumero(top.artigoNumero);
      if (!cleanTop) {
        top.artigoNumero = undefined;
        const salvo = localStorage.getItem(`ultimo_artigo_numero_${top.tabela_nome || top.leiId}`) ||
                      localStorage.getItem(`ultimo_artigo_numero_${top.leiId}`);
        const cleanSalvo = cleanArtigoNumero(salvo);
        if (cleanSalvo) {
          top.artigoNumero = cleanSalvo;
        } else {
          const raw = localStorage.getItem(`recentes_artigos_${top.tabela_nome || top.leiId}`);
          if (raw) {
            const arr = JSON.parse(raw);
            if (arr && arr[0]) {
              const first = String(arr[0]);
              const cleanFirst = cleanArtigoNumero(first);
              if (cleanFirst) {
                top.artigoNumero = cleanFirst;
              } else if (isUuidLike(first) && top.tabela_nome) {
                const cached = getCachedArtigos(top.tabela_nome);
                const hit = cached?.find(a => a.id === first);
                if (hit?.numero) {
                  const cleanHit = cleanArtigoNumero(hit.numero);
                  if (cleanHit) top.artigoNumero = cleanHit;
                }
              }
            }
          }
        }
      } else {
        top.artigoNumero = cleanTop;
      }
      return top;
    }
  } catch {}
  return null;
}

interface Props {
  onTabChange?: (tab: string) => void;
  onNewsOpenChange?: (open: boolean) => void;
}

const MobileHomeSections = ({ onNewsOpenChange }: Props = {}) => {
  const navigate = useNavigate();
  const location = useLocation();
  const [activeTab, setActiveTab] = useState('categorias');
  const [juriOpen, setJuriOpen] = useState(false);
  const [categoryOpen, setCategoryOpen] = useState<Cat | AreaCat | CategoriaFormal | null>(null);
  const [sheetAnimationComplete, setSheetAnimationComplete] = useState(false);
  const [categorySearch, setCategorySearch] = useState('');
  const [listFilter, setListFilter] = useState<'todos' | 'favoritos'>('todos');
  const [favoriteIds, setFavoriteIds] = useState<Set<string>>(() => {
    try {
      return new Set(getFavoritos().map(f => f.leiId));
    } catch {
      return new Set();
    }
  });

  const openCategory = useCallback((cat: Cat | AreaCat | CategoriaFormal) => {
    setCategorySearch('');
    setListFilter('todos');
    setSheetAnimationComplete(false);
    setCategoryOpen(cat);
  }, []);

  const closeCategory = useCallback(() => {
    setSheetAnimationComplete(false);
    setCategoryOpen(null);
  }, []);

  // #41 — Continuar Leitura: inicialização síncrona imediata (zero layout shift na abertura)
  const [ultimaLei, setUltimaLei] = useState<ReturnType<typeof getRecentes>[0] | null>(resolveUltimaLeiSnapshot);
  const [catalogoPage, setCatalogoPage] = useState<0 | 1>(0);
  const [catalogoSheetOpen, setCatalogoSheetOpen] = useState(false);
  const { posts: blogPosts } = useBlogPostsCache();
  useEffect(() => {
    const carregarUltima = () => {
      setUltimaLei(resolveUltimaLeiSnapshot());
    };

    carregarUltima();

    window.addEventListener('storage', carregarUltima);
    window.addEventListener(LEIS_RECENTES_EVENT, carregarUltima);
    window.addEventListener('focus', carregarUltima);
    const onVisibility = () => {
      if (!document.hidden) carregarUltima();
    };
    document.addEventListener('visibilitychange', onVisibility);

    return () => {
      window.removeEventListener('storage', carregarUltima);
      window.removeEventListener(LEIS_RECENTES_EVENT, carregarUltima);
      window.removeEventListener('focus', carregarUltima);
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, [location.pathname]);

  useEffect(() => {
    if (!categoryOpen) {
      setSheetAnimationComplete(false);
      return;
    }
    const update = () => setFavoriteIds(new Set(getFavoritos().map(f => f.leiId)));
    window.addEventListener(LEIS_FAVORITOS_EVENT, update);
    // Dispara reflexo nos ícones com segurança após a subida completa (duração da transição 320ms)
    const timer = setTimeout(() => {
      setSheetAnimationComplete(true);
    }, 340);
    return () => {
      clearTimeout(timer);
      window.removeEventListener(LEIS_FAVORITOS_EVENT, update);
    };
  }, [categoryOpen]);

  const handleVoiceSearch = useCallback((text: string) => {
    setCategorySearch(text);
  }, []);
  const voiceSearch = useVoiceInput(handleVoiceSearch);

  const handle = useCallback((id: string) => {
    if (id === 'jurisprudencia') { navigate('/jurisprudencia'); return; }
    const cat = ALL_CATS.find(c => c.id === id);
    if (cat) {
      const leisDaCategoria = LEIS_CATALOG.filter(l => l.tipo === id);
      if (leisDaCategoria.length > 1) {
        openCategory(cat);
        return;
      }
      if (leisDaCategoria.length === 1) {
        navigate(leiPath(leisDaCategoria[0]));
        return;
      }
      navigate(`/legislacao/${tipoToSlug(id)}`);
      return;
    }
    navigate(`/legislacao/${tipoToSlug(id)}`);
  }, [navigate, openCategory]);

  useEffect(() => {
    // Pré-carrega o chunk da legislação para navegação instantânea (0ms)
    const t = setTimeout(() => {
      import('@/pages/CategoriaLegislacao').catch(() => {});
    }, 400);
    return () => clearTimeout(t);
  }, []);

  const handleOpenLei = useCallback((leiId: string) => {
    const lei = LEIS_CATALOG.find(l => l.id === leiId);
    if (!lei) return;
    navigate(leiPath(lei));
  }, [navigate]);

  // Memoize the derived lei lists so voice-input keystrokes and unrelated
  // parent re-renders don't reshape/refilter the entire catalog every tick.
  const categoryItems = useMemo(() => {
    if (!categoryOpen) return [] as typeof LEIS_CATALOG;
    if ('leiIds' in categoryOpen) {
      const ids = new Set((categoryOpen as AreaCat).leiIds);
      return LEIS_CATALOG.filter(l => ids.has(l.id));
    }
    return LEIS_CATALOG.filter(l => l.tipo === categoryOpen.id);
  }, [categoryOpen]);

  const filteredCategoryItems = useMemo(() => {
    let base = categoryItems;
    if (listFilter === 'favoritos' && categoryOpen?.id !== 'cat-cf') {
      base = base.filter(l => favoriteIds.has(l.id));
    }
    const term = categorySearch.trim();
    if (!term) return base;
    const needle = normalizeSearch(term);
    return base.filter((lei) => {
      const constMeta = CONSTITUICAO_META[lei.id];
      const extraMeta = constMeta ? `${constMeta.ano} ${constMeta.titulo} ${constMeta.subtitulo} ${constMeta.isAtual ? 'atual vigente' : 'historica'}` : '';
      const haystack = normalizeSearch(`${lei.nome} ${lei.sigla} ${lei.descricao} ${(lei.tags || []).join(' ')} ${extraMeta}`);
      return haystack.includes(needle);
    });
  }, [categoryItems, categorySearch, listFilter, favoriteIds, categoryOpen]);
  const CategorySheetIcon = categoryOpen?.icon || BookMarked;

  // Lock background scroll while any bottom sheet is open
  useEffect(() => {
    const anyOpen = !!categoryOpen || juriOpen;
    if (!anyOpen) return;
    const prevOverflow = document.body.style.overflow;
    const prevTouch = document.body.style.touchAction;
    document.body.style.overflow = 'hidden';
    document.body.style.touchAction = 'none';
    return () => {
      document.body.style.overflow = prevOverflow;
      document.body.style.touchAction = prevTouch;
    };
  }, [categoryOpen, juriOpen]);

  return (
    <div className="space-y-6 pt-2">

      {/* Bloco #01 — Busca First (Spotlight) com onda cinza fluida */}
      <div className="relative overflow-hidden -mx-4 sm:-mx-6 -mt-10 px-4 sm:px-6 pt-12 pb-5 space-y-2.5 bg-[#141416] rounded-b-[2rem]">
        <div className="absolute inset-0 pointer-events-none overflow-hidden z-0">
          <div className="absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-white/10 via-white/5 to-transparent" />
          <motion.div
            animate={{ opacity: [0.35, 0.75, 0.35], scaleX: [0.95, 1.05, 0.95] }}
            transition={{ duration: 4.2, repeat: Infinity, ease: 'easeInOut' }}
            className="absolute inset-x-6 bottom-0 h-[2px] rounded-full bg-gradient-to-r from-transparent via-white/50 to-transparent shadow-[0_0_16px_3px_rgba(255,255,255,0.25)]"
          />
          <motion.div
            animate={{ opacity: [0.15, 0.35, 0.15], x: [-12, 12, -12] }}
            transition={{ duration: 6.5, repeat: Infinity, ease: 'easeInOut' }}
            className="absolute -bottom-8 left-[12%] w-36 h-52 bg-gradient-to-t from-white/15 via-white/5 to-transparent rotate-[20deg] blur-xl"
          />
          <motion.div
            animate={{ opacity: [0.12, 0.3, 0.12], x: [10, -10, 10] }}
            transition={{ duration: 7.5, repeat: Infinity, ease: 'easeInOut' }}
            className="absolute -bottom-8 right-[16%] w-32 h-48 bg-gradient-to-t from-zinc-300/15 via-white/5 to-transparent -rotate-[18deg] blur-xl"
          />
          {[
            { Icon: Scale, left: '15%', delay: 0.3, dur: 5.8, size: 24, color: 'rgba(228, 228, 231, 0.45)' },
            { Icon: Gavel, left: '48%', delay: 1.6, dur: 6.4, size: 22, color: 'rgba(212, 212, 216, 0.4)' },
            { Icon: Landmark, left: '80%', delay: 0.9, dur: 6.0, size: 24, color: 'rgba(228, 228, 231, 0.42)' },
          ].map(({ Icon, left, delay, dur, size, color }, idx) => (
            <motion.div
              key={`search-legal-icon-${idx}`}
              initial={{ y: 16, opacity: 0, rotate: -6 }}
              animate={{ y: [-2, -78], opacity: [0, 0.85, 0], rotate: [-6, 6] }}
              transition={{ duration: dur, delay, repeat: Infinity, ease: 'easeOut' }}
              style={{ left, bottom: '6px', color, filter: 'drop-shadow(0 0 8px rgba(255,255,255,0.3))' }}
              className="absolute"
            >
              <Icon style={{ width: size, height: size }} strokeWidth={1.1} />
            </motion.div>
          ))}
          {[
            { left: '18%', size: 3.5, delay: 0.2, dur: 4.0 },
            { left: '36%', size: 3, delay: 1.1, dur: 4.6 },
            { left: '58%', size: 3.5, delay: 0.6, dur: 4.2 },
            { left: '74%', size: 3, delay: 1.7, dur: 4.8 },
            { left: '88%', size: 2.5, delay: 0.9, dur: 4.3 },
          ].map((p, idx) => (
            <motion.span
              key={`search-ember-${idx}`}
              initial={{ y: 16, opacity: 0 }}
              animate={{ y: [-4, -90], opacity: [0, 0.85, 0] }}
              transition={{ duration: p.dur, delay: p.delay, repeat: Infinity, ease: 'easeOut' }}
              style={{
                left: p.left,
                bottom: '4px',
                width: p.size,
                height: p.size,
                backgroundColor: '#e4e4e7',
                boxShadow: '0 0 8px 2px rgba(255,255,255,0.45)',
              }}
              className="absolute rounded-full"
            />
          ))}
        </div>
        <h2 className="relative z-10 font-card text-[15px] sm:text-base font-semibold tracking-tight text-white/95 text-center leading-snug">
          Encontre sua lei em segundos
        </h2>
        <button
          type="button"
          onClick={() => window.dispatchEvent(new CustomEvent('vacatio:open-search'))}
          aria-label="Pesquisar leis, artigos ou temas"
          className="relative z-10 overflow-hidden w-full flex items-center gap-3 px-4 py-3.5 rounded-full bg-[#1C1C1E] border border-white/15 shadow-lg text-left hover:bg-[#252528] active:scale-[0.98] transition-all cursor-pointer"
        >
          <motion.span
            initial={{ x: '-120%' }}
            animate={{ x: '240%' }}
            transition={{ duration: 1.15, delay: 0.25, ease: 'easeInOut' }}
            className="pointer-events-none absolute inset-y-0 left-0 w-1/2 -skew-x-12 bg-gradient-to-r from-transparent via-white/20 to-transparent"
          />
          className="relative z-10 w-full flex items-center gap-3 rounded-full bg-[#0D0D0F]/95 border border-white/15 px-3.5 py-3 text-left hover:border-white/25 active:scale-[0.98] transition-all cursor-pointer"
        >
          <span className="w-8 h-8 rounded-full bg-primary flex items-center justify-center shrink-0 shadow-sm">
            <Search className="w-4 h-4 text-primary-foreground" strokeWidth={2.4} />
          </span>
          <span className="font-body text-sm text-white/65 truncate">
            Digite lei, artigo ou tema...
          </span>
        </button>
      </div>

      {/* Bloco #09 — Mais Acessados (4x2) */}
      <div>
        <div className="flex items-center justify-between mb-2.5 px-1">
          <h3 className="font-display text-foreground text-[18px] font-bold uppercase flex items-center gap-2">
            <span className="w-1 h-5 rounded-full bg-primary shrink-0" />
            <span className="truncate">Mais Acessados</span>
          </h3>
        </div>
        <div className="grid grid-cols-4 gap-2.5">
          {[
            { sigla: 'CF/88', area: 'Constitucional', cor: '#10B981', to: '/legislacao/constituicao/constituicao-federal' },
            { sigla: 'CPC', area: 'Proc. Civil', cor: '#2563EB', to: '/legislacao/codigo/codigo-de-processo-civil' },
            { sigla: 'CC', area: 'Civil', cor: '#3B82F6', to: '/legislacao/codigo/codigo-civil' },
            { sigla: 'CP', area: 'Penal', cor: '#DC2626', to: '/legislacao/codigo/codigo-penal' },
            { sigla: 'CLT', area: 'Trabalho', cor: '#0D9488', to: '/legislacao/codigo/clt' },
            { sigla: 'CPP', area: 'Proc. Penal', cor: '#E11D48', to: '/legislacao/codigo/codigo-de-processo-penal' },
            { sigla: 'CTN', area: 'Tributário', cor: '#D97706', to: '/legislacao/codigo/codigo-tributario-nacional' },
            { sigla: 'CDC', area: 'Consumidor', cor: '#0284C7', to: '/legislacao/codigo/codigo-de-defesa-do-consumidor' },
          ].map((item, idx) => (
            <button
              key={item.sigla}
              type="button"
              onClick={() => navigate(item.to)}
              className="flex flex-col items-center gap-1.5 group active:scale-95 transition-transform cursor-pointer"
            >
              <div
                className="relative w-14 h-14 rounded-2xl flex items-center justify-center text-sm sm:text-base font-black text-white shadow-[0_8px_18px_rgba(0,0,0,0.45),inset_0_1px_1px_rgba(255,255,255,0.35)] border border-white/20 overflow-hidden group-hover:brightness-110 transition-all"
                style={{
                  background: `linear-gradient(155deg, ${shade(item.cor, -0.05)} 0%, ${shade(item.cor, -0.22)} 48%, ${shade(item.cor, -0.58)} 100%)`,
                }}
              >
                <span className="pointer-events-none absolute inset-x-0 top-0 h-1/2 bg-gradient-to-b from-white/20 to-transparent" />
                <span
                  className="pointer-events-none absolute inset-x-0 bottom-0 h-7"
                  style={{
                    background: `linear-gradient(to top, ${shade(item.cor, 0.5)}77, transparent)`,
                  }}
                />
                <motion.span
                  animate={{ opacity: [0.45, 0.95, 0.45], scaleX: [0.85, 1.08, 0.85] }}
                  transition={{ duration: 2.6, delay: idx * 0.15, repeat: Infinity, ease: 'easeInOut' }}
                  style={{
                    background: `linear-gradient(to right, transparent, ${shade(item.cor, 0.7)}, transparent)`,
                    boxShadow: `0 0 10px 2px ${shade(item.cor, 0.55)}`,
                  }}
                  className="pointer-events-none absolute inset-x-1.5 bottom-0 h-[2px] rounded-full"
                />
                <motion.span
                  animate={{ opacity: [0.15, 0.45, 0.15], x: [-6, 6, -6] }}
                  transition={{ duration: 3.4, delay: idx * 0.2, repeat: Infinity, ease: 'easeInOut' }}
                  style={{
                    background: `linear-gradient(to top, ${shade(item.cor, 0.5)}55, transparent)`,
                  }}
                  className="pointer-events-none absolute -bottom-2 left-1/4 w-6 h-10 rotate-[20deg] blur-sm"
                />
                {[
                  { left: '24%', size: 2, delay: idx * 0.2, dur: 2.4 },
                  { left: '52%', size: 2.5, delay: idx * 0.2 + 0.7, dur: 2.8 },
                  { left: '76%', size: 2, delay: idx * 0.2 + 1.3, dur: 2.6 },
                ].map((p, pIdx) => (
                  <motion.span
                    key={pIdx}
                    animate={{ y: [14, -44], opacity: [0, 0.9, 0] }}
                    transition={{
                      duration: p.dur,
                      delay: p.delay,
                      repeat: Infinity,
                      ease: 'easeOut',
                    }}
                    style={{
                      left: p.left,
                      bottom: '2px',
                      width: p.size,
                      height: p.size,
                      backgroundColor: shade(item.cor, 0.75),
                      boxShadow: `0 0 8px 2px ${shade(item.cor, 0.6)}`,
                    }}
                    className="pointer-events-none absolute rounded-full"
                  />
                ))}
                <span className="relative z-10 tracking-tight drop-shadow-[0_2px_4px_rgba(0,0,0,0.45)]">
                  {item.sigla}
                </span>
              </div>
              <span className="text-[11.5px] sm:text-xs font-medium text-white/80 truncate w-full text-center">
                {item.area}
              </span>
            </button>
          ))}
        </div>
      </div>

      <div className="h-px bg-white/10 mx-1" />

      {/* Explorar Catálogo (Carrossel 2 páginas com indicadores + Ver todos) */}
      <div className="space-y-4">
        <div className="flex items-center justify-between px-1">
          <h3 className="font-display text-foreground text-[18px] font-bold uppercase flex items-center gap-2">
            <span className="w-1 h-5 rounded-full bg-primary shrink-0" />
            <span className="truncate">Explorar Catálogo</span>
          </h3>
          <button
            type="button"
            onClick={() => setCatalogoSheetOpen(true)}
            className="bg-primary text-primary-foreground rounded-full px-3 py-1 text-[11px] font-semibold shadow-sm hover:brightness-110 active:scale-95 transition-all cursor-pointer"
          >
            Ver todos
          </button>
        </div>
        <div
          onScroll={(e) => {
            const el = e.currentTarget;
            const page = el.scrollLeft > el.clientWidth * 0.4 ? 1 : 0;
            if (page !== catalogoPage) setCatalogoPage(page);
          }}
          className="flex overflow-x-auto snap-x snap-mandatory no-scrollbar gap-3"
        >
          {[
            [
              { nome: 'Constituição', to: '/legislacao/constituicao' },
              { nome: 'Códigos', to: '/legislacao/codigo' },
              { nome: 'Estatutos', to: '/legislacao/estatuto' },
              { nome: 'Leis Penais', to: '/legislacao/lei-penal-especial' },
              { nome: 'Súmulas', to: '/jurisprudencia' },
              { nome: 'OAB', to: '/legislacao/oab' },
            ],
            [
              { nome: 'Ordinárias', to: '/legislacao/lei-ordinaria' },
              { nome: 'Complementares', to: '/legislacao/lei-complementar' },
              { nome: 'Decretos', to: '/legislacao/decreto' },
              { nome: 'Decretos-Leis', to: '/legislacao/decreto-lei' },
              { nome: 'Medidas Provisórias', to: '/legislacao/medida-provisoria' },
              { nome: 'Leis Especiais', to: '/legislacao/lei-especial' },
            ],
          ].map((pagina, pIdx) => (
            <div key={pIdx} className="w-full shrink-0 snap-start grid grid-cols-2 gap-2">
              {pagina.map((c) => (
                <button
                  key={c.nome}
                  type="button"
                  onClick={() => navigate(c.to)}
                  className="px-4 py-4 rounded-2xl bg-[#1C1C1E] border border-white/10 font-card text-[13.5px] font-medium text-white flex items-center justify-between hover:bg-[#252528] active:scale-[0.98] transition-all cursor-pointer"
                >
                  <span className="truncate">{c.nome}</span>
                  <ChevronRight className="w-3.5 h-3.5 text-white/40 shrink-0" />
                </button>
              ))}
            </div>
          ))}
        </div>
        <div className="flex items-center justify-center gap-1.5 pt-0.5">
          {[0, 1].map((idx) => (
            <span
              key={idx}
              className={`h-1.5 rounded-full transition-all duration-300 ${
                catalogoPage === idx ? 'w-5 bg-primary' : 'w-1.5 bg-white/30'
              }`}
            />
          ))}
        </div>
      </div>

      {/* Bottom Sheet: Explorar Catálogo completo (de baixo para cima, via Portal acima do rodapé) */}
      {typeof document !== 'undefined' &&
        createPortal(
          <AnimatePresence>
            {catalogoSheetOpen && (
              <div className="fixed inset-0 z-[999] flex items-end justify-center">
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.2 }}
                  onClick={() => setCatalogoSheetOpen(false)}
                  className="fixed inset-0 bg-black/75 backdrop-blur-sm"
                />
                <motion.div
                  initial={{ y: '100%' }}
                  animate={{ y: 0 }}
                  exit={{ y: '100%' }}
                  transition={{ type: 'spring', damping: 28, stiffness: 300 }}
                  className="relative z-10 w-full max-w-lg rounded-t-3xl bg-[#18181B] border-t border-white/10 p-5 pb-8 max-h-[90vh] flex flex-col shadow-2xl"
                >
                  <div className="w-10 h-1 rounded-full bg-white/20 mx-auto mb-4 shrink-0" />
                  <div className="flex items-center justify-between mb-4 shrink-0">
                    <h3 className="font-display text-base font-bold uppercase tracking-wider text-white flex items-center gap-2">
                      <span className="w-1 h-5 rounded-full bg-primary shrink-0" />
                      <span>Explorar Catálogo</span>
                    </h3>
                    <button
                      type="button"
                      aria-label="Fechar"
                      onClick={() => setCatalogoSheetOpen(false)}
                      className="w-8 h-8 rounded-full bg-white/10 flex items-center justify-center text-white/80 hover:bg-white/15 active:scale-95 transition-all cursor-pointer"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                  <div className="overflow-y-auto space-y-2 pr-1">
                    {[
                      { nome: 'Constituição', to: '/legislacao/constituicao', icon: Landmark, color: '#10B981' },
                      { nome: 'Códigos', to: '/legislacao/codigo', icon: BookOpen, color: '#3B82F6' },
                      { nome: 'Estatutos', to: '/legislacao/estatuto', icon: ScrollText, color: '#F59E0B' },
                      { nome: 'Leis Penais', to: '/legislacao/lei-penal-especial', icon: Gavel, color: '#EF4444' },
                      { nome: 'Súmulas', to: '/jurisprudencia', icon: Scale, color: '#8B5CF6' },
                      { nome: 'OAB', to: '/legislacao/oab', icon: GraduationCap, color: '#EC4899' },
                      { nome: 'Ordinárias', to: '/legislacao/lei-ordinaria', icon: FileText, color: '#06B6D4' },
                      { nome: 'Complementares', to: '/legislacao/lei-complementar', icon: BookMarked, color: '#6366F1' },
                      { nome: 'Decretos', to: '/legislacao/decreto', icon: Stamp, color: '#14B8A6' },
                      { nome: 'Decretos-Leis', to: '/legislacao/decreto-lei', icon: FileCheck, color: '#F97316' },
                      { nome: 'Medidas Provisórias', to: '/legislacao/medida-provisoria', icon: Clock, color: '#A855F7' },
                      { nome: 'Leis Especiais', to: '/legislacao/lei-especial', icon: Sparkles, color: '#E11D48' },
                    ].map((c) => {
                      const Icone = c.icon;
                      return (
                        <button
                          key={c.nome}
                          type="button"
                          onClick={() => {
                            setCatalogoSheetOpen(false);
                            navigate(c.to);
                          }}
                          className="w-full px-4 py-3.5 rounded-2xl bg-[#222226] border border-white/10 font-card text-[14px] font-medium text-white flex items-center justify-between hover:bg-[#2A2A2F] active:scale-[0.98] transition-all cursor-pointer"
                        >
                          <div className="flex items-center gap-3.5 min-w-0">
                            <Icone className="w-6 h-6 shrink-0" style={{ color: c.color }} />
                            <span className="truncate">{c.nome}</span>
                          </div>
                          <ChevronRight className="w-4 h-4 text-white/45 shrink-0" />
                        </button>
                      );
                    })}
                  </div>
                </motion.div>
              </div>
            )}
          </AnimatePresence>,
          document.body
        )}

      <div className="h-px bg-white/10 mx-1" />

      {/* 1. NO LUGAR DE NOTÍCIAS: CARROSSEL DO EM ALTA (Cards vermelhos com degradê + Personalizar) */}
      <HomeAtalhosLeisCarousel onOpenLei={handleOpenLei} />


      <div className="h-px bg-white/10 mx-1" />

      {/* 2. BLOG — LISTA DE 10 ARTIGOS COM CAPA À ESQUERDA + VER TODOS */}
      <section className="space-y-3 px-1 pt-1 pb-12 sm:pb-16">
        <div className="flex items-center justify-between">
          <h3 className="font-display text-foreground text-[18px] font-bold uppercase flex items-center gap-2">
            <span className="w-1 h-5 rounded-full bg-primary shrink-0" />
            <span className="truncate">Blog</span>
          </h3>
          <button
            type="button"
            onClick={() => navigate('/blog')}
            className="bg-primary text-primary-foreground rounded-full px-3 py-1 text-[11px] font-semibold shadow-sm hover:brightness-110 active:scale-95 transition-all cursor-pointer"
          >
            Ver todos
          </button>
        </div>

        <div className="space-y-2.5">
          {blogPosts.slice(0, 10).map((post) => (
            <button
              key={post.id}
              type="button"
              onClick={() => navigate(`/blog/${post.id}`)}
              className="w-full flex items-center gap-3 p-2.5 rounded-2xl bg-[#1C1C1E] border border-white/10 text-left hover:bg-[#242428] active:scale-[0.99] transition-all cursor-pointer"
            >
              <div className="w-24 h-20 rounded-xl overflow-hidden bg-white/5 shrink-0 border border-white/10">
                {post.imagem_url ? (
                  <img
                    src={post.imagem_url}
                    alt={post.titulo}
                    loading="lazy"
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-white/30">
                    <BookOpen className="w-6 h-6" />
                  </div>
                )}
              </div>
              <div className="min-w-0 flex-1 space-y-1">
                {post.categoria && (
                  <span className="inline-block text-[10px] font-bold uppercase tracking-wider text-primary">
                    {post.categoria}
                  </span>
                )}
                <p className="font-card text-[13.5px] font-semibold text-white line-clamp-2 leading-snug">
                  {post.titulo}
                </p>
                {post.tempo_leitura_min && (
                  <p className="text-[11px] text-white/55 flex items-center gap-1">
                    <Clock className="w-3 h-3" />
                    <span>{post.tempo_leitura_min} min de leitura</span>
                  </p>
                )}
              </div>
              <ChevronRight className="w-4 h-4 text-white/35 shrink-0" />
            </button>
          ))}
        </div>
      </section>

      {/* ESTATUTOS E CARROSSEL ACABARAM AQUI */}

      {/* Category bottom sheet — opens categories from bottom to top */}
      {createPortal(
      <AnimatePresence>
        {categoryOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              onClick={closeCategory}
              className="fixed inset-0 z-[1400] bg-black/85"
            />
            <motion.div
              initial={{ y: '100%' }}
              animate={{ y: 0 }}
              exit={{ y: '100%' }}
              transition={{ duration: 0.32, ease: [0.16, 1, 0.3, 1] }}
              onAnimationComplete={(def) => {
                if (def === 'animate' || (typeof def === 'object' && def !== null && (def as any).y === 0) || categoryOpen) {
                  setSheetAnimationComplete(true);
                }
              }}
              style={{
                willChange: 'transform',
                transform: 'translateZ(0)',
                WebkitBackfaceVisibility: 'hidden',
                backfaceVisibility: 'hidden',
              }}
              className="fixed inset-0 z-[1401] flex h-[100dvh] w-full flex-col bg-background pt-[calc(var(--sai-top,env(safe-area-inset-top,0px))+0.75rem)] pb-[calc(1rem+var(--sai-bottom,env(safe-area-inset-bottom,0px)))]"
            >
              <div className="flex items-center justify-center pt-1 pb-3 shrink-0">
                <div className="w-10 h-1.5 rounded-full bg-muted-foreground/35" />
              </div>
              <div className="flex items-center justify-between px-4 pb-3.5 pt-1.5 sm:pt-2 gap-3 shrink-0">
                {/* Lado esquerdo: Ícone da categoria (sem fundo cinza) + Título e Subtítulo */}
                <div className="flex items-center gap-3 min-w-0 flex-1">
                  <CategorySheetIcon
                    className="w-7 h-7 sm:w-8 sm:h-8 shrink-0 drop-shadow-sm"
                    style={{ color: categoryOpen.color, filter: 'saturate(1.3) brightness(1.1)' }}
                    strokeWidth={1.5}
                  />
                  <div className="min-w-0 flex-1">
                    <h3 className="font-card text-[18px] sm:text-[20px] text-foreground font-bold leading-tight truncate tracking-tight">
                      {categoryOpen.label}
                    </h3>
                    <p className="text-muted-foreground text-[12px] sm:text-[13px] font-body leading-tight mt-0.5 truncate">
                      {categoryOpen.sublabel}
                    </p>
                  </div>
                </div>

                {/* Lado direito: Botão de abaixar a tela (ChevronDown), tamanho padrão Apple/Google */}
                <button
                  type="button"
                  onClick={closeCategory}
                  aria-label="Abaixar e fechar"
                  className="w-11 h-11 sm:w-12 sm:h-12 min-h-[44px] min-w-[44px] rounded-full bg-secondary/80 hover:bg-secondary active:scale-95 flex items-center justify-center shrink-0 transition-all text-foreground shadow-sm cursor-pointer"
                >
                  <ChevronDown className="w-6 h-6 text-foreground" strokeWidth={2.2} />
                </button>
              </div>

              <div className="px-4 pb-3">
                <div className="w-full relative flex items-center gap-2.5 rounded-2xl border border-border/60 bg-secondary/45 pl-3.5 pr-1.5 h-12 transition-colors focus-within:border-primary/50 focus-within:bg-secondary/60">
                  <Search className="w-4.5 h-4.5 text-muted-foreground shrink-0" />
                  <input
                    value={categorySearch}
                    onChange={(event) => setCategorySearch(event.target.value)}
                    placeholder={
                      categoryOpen && 'leiIds' in categoryOpen
                        ? 'Pesquisar nesta área'
                        : 'Pesquisar nesta categoria'
                    }
                    className="min-w-0 flex-1 bg-transparent font-body text-[14px] text-foreground placeholder:text-muted-foreground outline-none"
                  />
                  {categorySearch && (
                    <button
                      type="button"
                      onClick={() => setCategorySearch('')}
                      aria-label="Limpar texto"
                      className="p-1 rounded-full text-muted-foreground hover:text-foreground transition-colors mr-1 cursor-pointer"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  )}
                  {/* Botão de Gravar Áudio / Busca por Voz dentro da barra com animação de reflexo */}
                  <button
                    type="button"
                    onClick={voiceSearch.toggle}
                    aria-label={voiceSearch.listening ? 'Parar gravação' : 'Pesquisar por voz'}
                    className={`btn-mic-shine relative overflow-hidden shrink-0 w-9 h-9 sm:w-10 sm:h-10 rounded-full flex items-center justify-center shadow-md active:scale-95 transition-all select-none cursor-pointer ${
                      voiceSearch.listening
                        ? 'bg-red-500 text-white animate-pulse shadow-red-500/40'
                        : 'bg-primary text-primary-foreground shadow-primary/30'
                    }`}
                  >
                    {voiceSearch.listening ? (
                      <MicOff className="w-4.5 h-4.5 sm:w-5 sm:h-5 relative z-[2]" strokeWidth={2.2} />
                    ) : (
                      <Mic className="w-4.5 h-4.5 sm:w-5 sm:h-5 relative z-[2]" strokeWidth={2.2} />
                    )}
                  </button>
                </div>
              </div>

              {categoryOpen?.id !== 'cat-estadual' && categoryOpen?.id !== 'cat-cf' && (
                <div className="px-4 pb-2">
                  <div className="inline-flex w-full sm:w-auto p-1 rounded-xl bg-secondary/50 border border-border/40 gap-1">
                    <button
                      type="button"
                      onClick={() => setListFilter('todos')}
                      className={`flex-1 sm:flex-initial sm:min-w-[120px] h-8 px-4 rounded-lg text-[12.5px] font-medium transition-all flex items-center justify-center gap-1.5 ${
                        listFilter === 'todos' ? 'bg-primary text-white shadow-sm font-semibold' : 'text-muted-foreground hover:text-white'
                      }`}
                    >
                      Todos
                    </button>
                    <button
                      type="button"
                      onClick={() => setListFilter('favoritos')}
                      className={`flex-1 sm:flex-initial sm:min-w-[120px] h-8 px-4 rounded-lg text-[12.5px] font-medium transition-all flex items-center justify-center gap-1.5 ${
                        listFilter === 'favoritos' ? 'bg-primary text-white shadow-sm font-semibold' : 'text-muted-foreground hover:text-white'
                      }`}
                    >
                      Favoritos
                    </button>
                  </div>
                </div>
              )}

              <div key={categoryOpen?.id} className="flex-1 overflow-y-auto px-4 pb-4">
                {categoryOpen?.id === 'cat-estadual' ? (
                  (() => {
                    const q = normalizeSearch(categorySearch.trim());
                    const estados = [...ESTADOS].sort((a, b) => a.nome.localeCompare(b.nome, 'pt-BR'));
                    const filtered = q
                      ? estados.filter(e => normalizeSearch(`${e.nome} ${e.uf} ${e.capital}`).includes(q))
                      : estados;
                    return (
                      <div className="space-y-2">
                        {filtered.map((estado) => (
                          <button
                            key={estado.uf}
                            type="button"
                            onClick={() => {
                              closeCategory();
                              navigate(`/legislacao-estadual/${estado.uf.toLowerCase()}`);
                            }}
                            className="w-full flex items-center gap-4 p-4 min-h-[76px] rounded-2xl bg-secondary/40 border border-border/50 active:scale-[0.99] transition cursor-pointer"
                          >
                            <div className="w-12 h-12 shrink-0 rounded-xl bg-secondary/80 border border-border/60 flex items-center justify-center overflow-hidden">
                              <img
                                src={bandeiraUF(estado.uf, 96) || ''}
                                alt={`Bandeira de ${estado.nome}`}
                                loading="lazy"
                                decoding="async"
                                className="w-full h-full object-cover"
                                onError={(e) => {
                                  const el = e.currentTarget as HTMLImageElement;
                                  el.style.display = 'none';
                                  if (el.parentElement) {
                                    el.parentElement.innerHTML = `<span class="font-display text-[15px] font-bold text-foreground tracking-wider">${estado.uf}</span>`;
                                  }
                                }}
                              />
                            </div>
                            <div className="flex-1 min-w-0 text-left">
                              <p className="font-card text-foreground text-[15px] sm:text-[15.5px] font-medium leading-snug line-clamp-1 tracking-[-0.01em]">
                                {estado.nome}
                              </p>
                              <p className="font-body text-muted-foreground text-[12.5px] leading-snug mt-1 line-clamp-1">
                                {estado.capital} · {estado.regiao}
                              </p>
                            </div>
                            <ChevronRight className="w-5 h-5 text-muted-foreground shrink-0" />
                          </button>
                        ))}
                        {filtered.length === 0 && (
                          <div className="py-8 text-center font-body text-sm text-muted-foreground">
                            Nenhum estado encontrado.
                          </div>
                        )}
                      </div>
                    );
                  })()
                ) : (
                <div className="space-y-2">
                  {filteredCategoryItems.map((lei, i) => {
                    const isConstituicaoCat = categoryOpen?.id === 'cat-cf';
                    const isCf88 = lei.id === 'cf88';
                    const isFirstHistorica = isConstituicaoCat && !isCf88 && (i === 1 || filteredCategoryItems[i - 1]?.id === 'cf88');

                    const LawIcon = isCf88 ? Crown : (LAW_ICON_MAP[lei.id] || (CategorySheetIcon === Sparkles ? BookMarked : CategorySheetIcon));
                    const iconColor = isCf88 ? '#FACC15' : (lei.iconColor || categoryOpen.color);
                    
                    const constMeta = CONSTITUICAO_META[lei.id];
                    let displayLabel = lei.nome;
                    let displaySublabel = lei.descricao;
                    let badge = null;
                    
                    if (constMeta) {
                      displayLabel = constMeta.titulo;
                      displaySublabel = constMeta.subtitulo;
                      if (constMeta.isAtual) {
                        badge = (
                          <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10.5px] font-semibold bg-emerald-500/15 text-emerald-400 border border-emerald-500/30 shrink-0 shadow-xs">
                            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                            Atual
                          </span>
                        );
                      }
                    } else if (lei.tipo === 'estatuto') {
                      if (lei.id === 'eca') {
                        displayLabel = 'ECA';
                      } else if (lei.id === 'epd') {
                        displayLabel = 'PCD';
                      } else {
                        displayLabel = lei.nome.replace(/^Estatuto (da|do|de|dos|das|nacional da) /i, '').trim();
                      }
                      displaySublabel = lei.descricao;
                    } else if (lei.tipo === 'oab' || lei.id === 'eoab') {
                      displayLabel = lei.sigla ? `${lei.sigla} · ${lei.nome}` : lei.nome;
                      displaySublabel = lei.descricao;
                    }

                    const isFav = favoriteIds.has(lei.id);

                    return (
                    <div key={lei.id} className="space-y-2">
                      {isFirstHistorica && (
                        <div className="pt-4 pb-1.5 px-1">
                          <div className="flex items-center gap-2.5">
                            <div className="h-px flex-1 bg-border/60" />
                            <span className="text-[11.5px] font-bold tracking-wider uppercase text-muted-foreground/80 font-card flex items-center gap-1.5">
                              <History className="w-3.5 h-3.5 text-muted-foreground/70" />
                              Demais Constituições
                            </span>
                            <div className="h-px flex-1 bg-border/60" />
                          </div>
                        </div>
                      )}

                      <div
                        role="button"
                        tabIndex={0}
                        onClick={() => {
                          closeCategory();
                          navigate(leiPath(lei));
                        }}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' || e.key === ' ') {
                            e.preventDefault();
                            closeCategory();
                            navigate(leiPath(lei));
                          }
                        }}
                        className="w-full flex items-center gap-3 sm:gap-4 p-3.5 sm:p-4 min-h-[82px] rounded-2xl bg-secondary/40 hover:bg-secondary/60 border border-border/50 active:scale-[0.99] transition cursor-pointer select-none"
                      >
                        <div className="relative overflow-hidden rounded-xl shrink-0">
                          <LawIcon
                            className="w-8 h-8 relative"
                            style={{
                              color: iconColor,
                              filter: isCf88
                                ? 'saturate(1.7) brightness(1.3) drop-shadow(0 2px 10px rgba(250,204,21,0.5))'
                                : 'saturate(1.5) brightness(1.2) drop-shadow(0 2px 8px rgba(0,0,0,0.5))',
                            }}
                            strokeWidth={isCf88 ? 1.6 : 1.3}
                          />
                          {sheetAnimationComplete && (
                            <span
                              aria-hidden
                              className="pointer-events-none absolute inset-0 icon-shine"
                              style={{
                                animationDelay: `${Math.min(i * 60, 480)}ms`,
                              }}
                            />
                          )}
                        </div>

                        <div className="flex-1 min-w-0 text-left">
                          <div className="flex items-center gap-2 flex-wrap">
                            <p className="font-card text-foreground font-medium text-[15px] sm:text-[15.5px] leading-snug line-clamp-1 tracking-[-0.01em]">
                              {displayLabel}
                            </p>
                            {badge}
                          </div>
                          <p className="font-body text-muted-foreground text-[12px] leading-snug mt-1 line-clamp-1 truncate">
                            {displaySublabel}
                          </p>
                        </div>

                        {/* Ações à direita: Botão de Favoritar (exceto em Constituição) + Chevron */}
                        <div className="flex items-center gap-0.5 shrink-0">
                          {!isConstituicaoCat && (
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                toggleFavorito({
                                  leiId: lei.id,
                                  nome: lei.nome,
                                  descricao: lei.descricao,
                                  tipo: lei.tipo,
                                  tabela_nome: lei.tabela_nome,
                                });
                              }}
                              aria-label={isFav ? 'Remover dos favoritos' : 'Adicionar aos favoritos'}
                              title={isFav ? 'Remover dos favoritos' : 'Adicionar aos favoritos'}
                              className="w-10 h-10 min-h-[44px] min-w-[44px] -mr-1 flex items-center justify-center rounded-full hover:bg-white/10 active:scale-90 transition-all cursor-pointer"
                            >
                              <Heart
                                className={`w-5 h-5 transition-all duration-200 ${
                                  isFav
                                    ? 'fill-red-500 text-red-500 scale-110 drop-shadow-[0_2px_8px_rgba(239,68,68,0.4)]'
                                    : 'text-muted-foreground/45 hover:text-red-400 hover:scale-105'
                                }`}
                                strokeWidth={isFav ? 2 : 1.7}
                              />
                            </button>
                          )}
                          <ChevronRight className="w-5 h-5 text-muted-foreground/60 shrink-0" />
                        </div>
                      </div>
                    </div>
                  );})}
                  {filteredCategoryItems.length === 0 && (
                    <div className="py-8 text-center font-body text-sm text-muted-foreground">
                      Nenhuma lei encontrada.
                    </div>
                  )}
                </div>
                )}
              </div>

            </motion.div>
          </>
        )}
      </AnimatePresence>,
      document.body
      )}




      {/* Jurisprudência bottom sheet */}
      <AnimatePresence>
        {juriOpen && (
          <JurisprudenciaSheet open={juriOpen} onClose={() => setJuriOpen(false)} />
        )}
      </AnimatePresence>


      {/* Voice capture full-screen overlay (ChatGPT Live style) */}
      <VoiceCaptureOverlay
        open={voiceSearch.listening}
        partial={voiceSearch.partial}
        onStop={voiceSearch.stop}
      />
    </div>

  );
};

// Parent (IndexMobile) re-renders on scroll/tab state — memo prevents the
// whole 700-line section tree from re-rendering when its props are unchanged.
export default memo(MobileHomeSections);
