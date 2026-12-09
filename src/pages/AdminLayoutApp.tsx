import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  ChevronLeft,
  ChevronRight,
  Search,
  Landmark,
  BookOpen,
  Scale,
  Gavel,
  Shield,
  Briefcase,
  FileText,
  Clock,
  Star,
  Sparkles,
  ArrowRight,
  ChevronDown,
  Flame,
  Layers,
  Bookmark,
  SlidersHorizontal,
} from 'lucide-react';

interface LeiMock {
  sigla: string;
  nome: string;
  tipo: string;
  artigos: number;
  cor: string;
  area: string;
  numero: string;
}

const LEIS: LeiMock[] = [
  { sigla: 'CF/88', nome: 'Constituição Federal', tipo: 'Constituição', artigos: 250, cor: '#10B981', area: 'Constitucional', numero: 'CF/1988' },
  { sigla: 'CPC', nome: 'Código de Processo Civil', tipo: 'Código', artigos: 1072, cor: '#2563EB', area: 'Processual Civil', numero: 'Lei 13.105/15' },
  { sigla: 'CC', nome: 'Código Civil', tipo: 'Código', artigos: 2046, cor: '#3B82F6', area: 'Civil', numero: 'Lei 10.406/02' },
  { sigla: 'CP', nome: 'Código Penal', tipo: 'Código', artigos: 361, cor: '#DC2626', area: 'Penal', numero: 'DL 2.848/40' },
  { sigla: 'CLT', nome: 'Consolidação das Leis do Trabalho', tipo: 'Código', artigos: 922, cor: '#0D9488', area: 'Trabalho', numero: 'DL 5.452/43' },
  { sigla: 'CPP', nome: 'Código de Processo Penal', tipo: 'Código', artigos: 811, cor: '#E11D48', area: 'Processual Penal', numero: 'DL 3.689/41' },
  { sigla: 'CTN', nome: 'Código Tributário Nacional', tipo: 'Código', artigos: 218, cor: '#D97706', area: 'Tributário', numero: 'Lei 5.172/66' },
  { sigla: 'CDC', nome: 'Código de Defesa do Consumidor', tipo: 'Código', artigos: 119, cor: '#0284C7', area: 'Consumidor', numero: 'Lei 8.078/90' },
  { sigla: 'ECA', nome: 'Estatuto da Criança e Adolescente', tipo: 'Estatuto', artigos: 267, cor: '#7C3AED', area: 'Criança/Idoso', numero: 'Lei 8.069/90' },
  { sigla: 'EOAB', nome: 'Estatuto da Advocacia e OAB', tipo: 'Estatuto', artigos: 87, cor: '#1D4ED8', area: 'OAB', numero: 'Lei 8.906/94' },
];

const CATEGORIAS = [
  { nome: 'Constituição', qtd: 8, cor: '#10B981', icon: Landmark },
  { nome: 'Códigos', qtd: 18, cor: '#2563EB', icon: BookOpen },
  { nome: 'Estatutos', qtd: 21, cor: '#7C3AED', icon: Shield },
  { nome: 'Leis Penais', qtd: 34, cor: '#DC2626', icon: Gavel },
  { nome: 'Súmulas', qtd: 4, cor: '#F59E0B', icon: Scale },
  { nome: 'OAB', qtd: 6, cor: '#0EA5E9', icon: Briefcase },
];

const AREAS = ['Todas', 'Constitucional', 'Civil', 'Penal', 'Trabalho', 'Processual Civil', 'Tributário', 'Consumidor'];

const LAYOUT_META = [
  { id: 1, nome: 'Busca First (Spotlight)', desc: 'Busca protagonista no topo com tags de acesso imediato e lista compacta.' },
  { id: 2, nome: 'Bento Grid Editorial', desc: 'Grade assimétrica estilo Apple Bento destacando CF/88 e principais códigos.' },
  { id: 3, nome: 'Estante Clássica (Lombadas)', desc: 'Leis exibidas como lombadas coloridas em prateleiras por categoria.' },
  { id: 4, nome: 'Lista Ultra-Rápida (Index)', desc: 'Foco máximo em velocidade: lista densa filtrável por pílulas.' },
  { id: 5, nome: 'Abas por Perfil', desc: 'OAB, Concursos, Advogado e Faculdade reorganizam as leis prioritárias.' },
  { id: 6, nome: 'Dashboard de Estudo', desc: 'Meta diária + Continuar Leitura em destaque + grade limpa de Códigos.' },
  { id: 7, nome: 'Cards Hero + Acordeão', desc: 'Carrossel de destaque no topo + categorias recolhíveis abaixo.' },
  { id: 8, nome: 'Minimalista Zen', desc: 'Zero poluição visual: saudação, busca fina e lista estilo Notion/Linear.' },
  { id: 9, nome: 'Meus Fixados + Explorar', desc: 'Atalhos fixados em grade 4x2 estilo ícones de app + catálogo abaixo.' },
  { id: 10, nome: 'Navegação por Áreas', desc: 'Chips de Áreas do Direito filtrando as leis instantaneamente.' },
  { id: 11, nome: 'Estilo Streaming', desc: 'Banner da lei em destaque + trilhos horizontais por coleção.' },
  { id: 12, nome: 'Recentes Primeiro', desc: 'Histórico visual das últimas leituras no topo + acesso às categorias.' },
  { id: 13, nome: 'Grade Compacta 3 Colunas', desc: 'As 9 leis mais consultadas visíveis de imediato sem precisar rolar.' },
  { id: 14, nome: 'Glassmorphism Rubro', desc: 'Cartões translúcidos sobre brilho rubro suave com hierarquia elegante.' },
  { id: 15, nome: 'Trilho de Categorias + Contagem', desc: 'Pílulas fixas + lista limpa mostrando quantidade exata de artigos.' },
  { id: 16, nome: 'Consulta Expressa (Lei + Artigo)', desc: 'Escolha a lei e digite o número do artigo direto na tela inicial.' },
  { id: 17, nome: 'Magazine Editorial', desc: 'Tipografia serifada clássica, destaque da CF/88 e grade 2 colunas limpa.' },
  { id: 18, nome: 'Cards Full-Color Vibrantes', desc: 'Cartões sólidos de alto contraste por cor de código, ultra escaneáveis.' },
  { id: 19, nome: 'Busca + Acordeão Inteligente', desc: 'Grupos expansíveis com preview das 3 principais leis em cada grupo.' },
  { id: 20, nome: 'Super App Modular', desc: 'Header compacto, busca, Continuar Leitura, 6 siglas rápidas e abas.' },
];

export default function AdminLayoutApp() {
  const navigate = useNavigate();
  const [selected, setSelected] = useState(1);
  const [perfilTab, setPerfilTab] = useState<'OAB' | 'Concursos' | 'Advogado' | 'Faculdade'>('OAB');
  const [areaFilter, setAreaFilter] = useState('Todas');
  const [openAcc, setOpenAcc] = useState<string>('Códigos');
  const [expressLei, setExpressLei] = useState('CPC');
  const [expressArt, setExpressArt] = useState('319');

  const meta = LAYOUT_META[selected - 1];

  const renderLayout = () => {
    switch (selected) {
      /* 01 — Busca First (Spotlight) */
      case 1:
        return (
          <div className="space-y-4">
            <div className="rounded-3xl bg-[#18181B] border border-white/10 p-4 space-y-3">
              <p className="text-xs uppercase tracking-widest text-primary font-bold">Vade Mecum</p>
              <h2 className="text-xl font-bold text-white leading-tight">O que você quer consultar agora?</h2>
              <div className="flex items-center gap-2.5 rounded-full bg-[#0D0D0F] border border-white/15 px-3.5 py-3">
                <span className="w-7 h-7 rounded-full bg-primary flex items-center justify-center shrink-0">
                  <Search className="w-3.5 h-3.5 text-white" />
                </span>
                <span className="text-sm text-white/60">Digite lei, artigo ou tema...</span>
              </div>
              <div className="flex flex-wrap gap-1.5 pt-1">
                {['Art. 5º CF', 'CPC 319', 'CP 121', 'CLT 482', 'Súmula 331'].map((tag) => (
                  <span key={tag} className="px-2.5 py-1 rounded-full bg-white/5 border border-white/10 text-[11px] text-white/80">
                    {tag}
                  </span>
                ))}
              </div>
            </div>
            <div className="space-y-2">
              <p className="text-xs font-bold uppercase tracking-wider text-white/50 px-1">Acesso Instantâneo</p>
              {LEIS.slice(0, 6).map((l) => (
                <div key={l.sigla} className="flex items-center justify-between p-3 rounded-2xl bg-[#1C1C1E] border border-white/5">
                  <div className="flex items-center gap-3 min-w-0">
                    <span className="w-11 h-9 rounded-xl flex items-center justify-center text-xs font-extrabold text-white shrink-0" style={{ backgroundColor: l.cor }}>
                      {l.sigla}
                    </span>
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-white truncate">{l.nome}</p>
                      <p className="text-[11px] text-white/50">{l.numero}</p>
                    </div>
                  </div>
                  <ChevronRight className="w-4 h-4 text-white/40 shrink-0" />
                </div>
              ))}
            </div>
          </div>
        );

      /* 02 — Bento Grid Editorial */
      case 2:
        return (
          <div className="space-y-3">
            <div className="flex items-center justify-between px-1">
              <h2 className="font-serif italic text-xl font-bold text-white">Vade Mecum</h2>
              <span className="w-9 h-9 rounded-full bg-[#1C1C1E] border border-white/10 flex items-center justify-center">
                <Search className="w-4 h-4 text-white" />
              </span>
            </div>
            <div className="grid grid-cols-2 gap-2.5">
              <div className="col-span-2 rounded-3xl p-4 bg-gradient-to-br from-emerald-600 to-emerald-900 border border-white/15 flex items-end justify-between min-h-[120px]">
                <div>
                  <span className="text-[10px] font-bold uppercase tracking-widest text-emerald-200">Carta Magna</span>
                  <h3 className="text-2xl font-extrabold text-white">CF/88</h3>
                  <p className="text-xs text-white/80">Constituição Federal</p>
                </div>
                <Landmark className="w-12 h-12 text-white/25" />
              </div>
              <div className="rounded-3xl p-3.5 bg-gradient-to-br from-blue-600 to-blue-900 border border-white/10 min-h-[110px] flex flex-col justify-between">
                <BookOpen className="w-6 h-6 text-white/80" />
                <div>
                  <p className="text-lg font-extrabold text-white">CPC</p>
                  <p className="text-[11px] text-white/75">Processo Civil</p>
                </div>
              </div>
              <div className="rounded-3xl p-3.5 bg-gradient-to-br from-red-600 to-red-900 border border-white/10 min-h-[110px] flex flex-col justify-between">
                <Gavel className="w-6 h-6 text-white/80" />
                <div>
                  <p className="text-lg font-extrabold text-white">CP</p>
                  <p className="text-[11px] text-white/75">Código Penal</p>
                </div>
              </div>
              <div className="col-span-2 rounded-2xl p-3.5 bg-[#1C1C1E] border border-white/10 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <span className="w-10 h-10 rounded-xl bg-teal-600/20 text-teal-400 flex items-center justify-center font-bold text-xs">CLT</span>
                  <div>
                    <p className="text-[10px] uppercase font-bold text-teal-400">Continuar Leitura</p>
                    <p className="text-sm font-semibold text-white">CLT · Art. 13</p>
                  </div>
                </div>
                <ArrowRight className="w-4 h-4 text-white/60" />
              </div>
              {CATEGORIAS.slice(2, 6).map((c) => {
                const Icon = c.icon;
                return (
                  <div key={c.nome} className="rounded-2xl p-3 bg-[#1C1C1E] border border-white/10 flex items-center gap-2.5">
                    <span className="w-8 h-8 rounded-xl flex items-center justify-center" style={{ backgroundColor: `${c.cor}22`, color: c.cor }}>
                      <Icon className="w-4 h-4" />
                    </span>
                    <span className="text-xs font-semibold text-white">{c.nome}</span>
                  </div>
                );
              })}
            </div>
          </div>
        );

      /* 03 — Estante Clássica (Lombadas) */
      case 3:
        return (
          <div className="space-y-4">
            <div className="flex items-center justify-between px-1">
              <div>
                <p className="text-[10px] uppercase tracking-widest text-primary font-bold">Estante Jurídica</p>
                <h2 className="text-lg font-bold text-white">Seus Códigos na Palma da Mão</h2>
              </div>
              <Search className="w-5 h-5 text-white/80" />
            </div>
            <div>
              <p className="text-xs font-bold text-white/60 mb-2 px-1">Códigos Principais</p>
              <div className="flex gap-2 overflow-x-auto pb-2 no-scrollbar">
                {LEIS.slice(0, 7).map((l) => (
                  <div
                    key={l.sigla}
                    className="w-[74px] h-[140px] shrink-0 rounded-xl p-2.5 flex flex-col justify-between border border-white/15 shadow-lg relative overflow-hidden"
                    style={{ background: `linear-gradient(180deg, ${l.cor} 0%, #111 100%)` }}
                  >
                    <div className="w-full h-1 rounded-full bg-white/40" />
                    <div>
                      <p className="text-sm font-black text-white leading-none">{l.sigla}</p>
                      <p className="text-[9px] text-white/75 mt-1 line-clamp-2 leading-tight">{l.nome}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
            <div className="grid grid-cols-2 gap-2">
              {CATEGORIAS.map((c) => (
                <div key={c.nome} className="p-3 rounded-2xl bg-[#1C1C1E] border border-white/10 flex items-center justify-between">
                  <span className="text-xs font-semibold text-white">{c.nome}</span>
                  <span className="text-[10px] px-2 py-0.5 rounded-full bg-white/10 text-white/70">{c.qtd}</span>
                </div>
              ))}
            </div>
          </div>
        );

      /* 04 — Lista Ultra-Rápida (Index) */
      case 4:
        return (
          <div className="space-y-3">
            <div className="flex items-center gap-2 rounded-xl bg-[#1C1C1E] border border-white/10 px-3 py-2.5">
              <Search className="w-4 h-4 text-primary" />
              <span className="text-xs text-white/60">Filtrar legislação rapidamente...</span>
            </div>
            <div className="flex gap-1.5 overflow-x-auto no-scrollbar">
              {['Todos', 'Códigos', 'Estatutos', 'Constituição', 'Súmulas'].map((t, i) => (
                <span key={t} className={`px-3 py-1 rounded-full text-xs font-semibold shrink-0 ${i === 0 ? 'bg-primary text-white' : 'bg-[#1C1C1E] text-white/70'}`}>
                  {t}
                </span>
              ))}
            </div>
            <div className="rounded-2xl bg-[#1C1C1E] border border-white/10 divide-y divide-white/5 overflow-hidden">
              {LEIS.map((l) => (
                <div key={l.sigla} className="flex items-center justify-between px-3 py-2.5">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span className="w-2 h-6 rounded-full shrink-0" style={{ backgroundColor: l.cor }} />
                    <span className="text-xs font-black text-white w-11 shrink-0">{l.sigla}</span>
                    <span className="text-xs text-white/80 truncate">{l.nome}</span>
                  </div>
                  <span className="text-[10px] text-white/40 shrink-0 ml-2">{l.artigos} arts</span>
                </div>
              ))}
            </div>
          </div>
        );

      /* 05 — Abas por Perfil */
      case 5:
        return (
          <div className="space-y-4">
            <div className="grid grid-cols-4 gap-1 p-1 rounded-2xl bg-[#1C1C1E] border border-white/10">
              {(['OAB', 'Concursos', 'Advogado', 'Faculdade'] as const).map((p) => (
                <button
                  key={p}
                  onClick={() => setPerfilTab(p)}
                  className={`py-2 rounded-xl text-[11px] font-bold transition-all ${perfilTab === p ? 'bg-primary text-white shadow' : 'text-white/65'}`}
                >
                  {p}
                </button>
              ))}
            </div>
            <div className="rounded-2xl p-3.5 bg-gradient-to-r from-primary/25 to-transparent border border-primary/30">
              <p className="text-[10px] font-bold uppercase text-primary">Trilha {perfilTab}</p>
              <p className="text-sm font-semibold text-white mt-0.5">
                {perfilTab === 'OAB' && 'Ética OAB, CF/88, CPC e CP priorizados para 1ª e 2ª fase.'}
                {perfilTab === 'Concursos' && 'CF/88, Direito Administrativo, Penal e Tributário no topo.'}
                {perfilTab === 'Advogado' && 'CPC, CC, CLT e Súmulas com acesso imediato para petições.'}
                {perfilTab === 'Faculdade' && 'Códigos base organizados por semestre e área.'}
              </p>
            </div>
            <div className="grid grid-cols-2 gap-2.5">
              {LEIS.slice(0, 6).map((l) => (
                <div key={l.sigla} className="p-3 rounded-2xl bg-[#1C1C1E] border border-white/10">
                  <span className="text-xs font-extrabold px-2 py-0.5 rounded-md text-white" style={{ backgroundColor: l.cor }}>{l.sigla}</span>
                  <p className="text-xs font-semibold text-white mt-2 truncate">{l.nome}</p>
                  <p className="text-[10px] text-white/50 mt-0.5">{l.area}</p>
                </div>
              ))}
            </div>
          </div>
        );

      /* 06 — Dashboard de Estudo */
      case 6:
        return (
          <div className="space-y-3.5">
            <div className="grid grid-cols-3 gap-2">
              <div className="p-3 rounded-2xl bg-[#1C1C1E] border border-white/10 text-center">
                <Flame className="w-4 h-4 text-primary mx-auto mb-1" />
                <p className="text-base font-extrabold text-white">7 dias</p>
                <p className="text-[10px] text-white/50">Sequência</p>
              </div>
              <div className="p-3 rounded-2xl bg-[#1C1C1E] border border-white/10 text-center">
                <Clock className="w-4 h-4 text-emerald-400 mx-auto mb-1" />
                <p className="text-base font-extrabold text-white">42 min</p>
                <p className="text-[10px] text-white/50">Lido hoje</p>
              </div>
              <div className="p-3 rounded-2xl bg-[#1C1C1E] border border-white/10 text-center">
                <Bookmark className="w-4 h-4 text-amber-400 mx-auto mb-1" />
                <p className="text-base font-extrabold text-white">18</p>
                <p className="text-[10px] text-white/50">Favoritos</p>
              </div>
            </div>
            <div className="p-3.5 rounded-2xl bg-teal-600/20 border border-teal-500/35 flex items-center justify-between">
              <div>
                <p className="text-[10px] font-bold uppercase text-teal-300">Retomar agora</p>
                <p className="text-sm font-bold text-white">CLT — Art. 13</p>
              </div>
              <span className="px-3 py-1.5 rounded-full bg-teal-500 text-black text-xs font-bold">Abrir</span>
            </div>
            <div className="grid grid-cols-2 gap-2">
              {LEIS.slice(0, 4).map((l) => (
                <div key={l.sigla} className="p-3 rounded-2xl bg-[#1C1C1E] border border-white/10 flex items-center gap-2.5">
                  <span className="w-9 h-9 rounded-xl flex items-center justify-center text-xs font-black text-white shrink-0" style={{ backgroundColor: l.cor }}>{l.sigla}</span>
                  <span className="text-xs font-semibold text-white truncate">{l.nome}</span>
                </div>
              ))}
            </div>
          </div>
        );

      /* 07 — Cards Hero + Acordeão */
      case 7:
        return (
          <div className="space-y-4">
            <div className="flex gap-2.5 overflow-x-auto pb-1 no-scrollbar">
              {LEIS.slice(0, 4).map((l) => (
                <div key={l.sigla} className="w-[210px] shrink-0 rounded-3xl p-4 border border-white/15" style={{ background: `linear-gradient(135deg, ${l.cor}CC, #111)` }}>
                  <span className="text-[10px] uppercase font-bold text-white/80">{l.tipo}</span>
                  <h3 className="text-xl font-black text-white mt-1">{l.sigla}</h3>
                  <p className="text-xs text-white/85 truncate">{l.nome}</p>
                </div>
              ))}
            </div>
            <div className="space-y-2">
              {['Códigos', 'Estatutos', 'Constituição'].map((grp) => (
                <div key={grp} className="rounded-2xl bg-[#1C1C1E] border border-white/10 overflow-hidden">
                  <button
                    onClick={() => setOpenAcc(openAcc === grp ? '' : grp)}
                    className="w-full px-4 py-3 flex items-center justify-between text-sm font-bold text-white"
                  >
                    <span>{grp}</span>
                    <ChevronDown className={`w-4 h-4 transition-transform ${openAcc === grp ? 'rotate-180' : ''}`} />
                  </button>
                  {openAcc === grp && (
                    <div className="px-3 pb-3 grid grid-cols-2 gap-2">
                      {LEIS.slice(0, 4).map((l) => (
                        <div key={l.sigla} className="px-3 py-2 rounded-xl bg-black/40 text-xs text-white/90 font-medium">
                          {l.sigla} · {l.area}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        );

      /* 08 — Minimalista Zen */
      case 8:
        return (
          <div className="space-y-5 py-1">
            <div className="space-y-1">
              <p className="text-xs text-white/45">Vacatio · Vade Mecum</p>
              <h2 className="text-2xl font-semibold tracking-tight text-white">Legislação</h2>
            </div>
            <div className="border-b border-white/15 pb-2.5 flex items-center gap-2 text-white/50">
              <Search className="w-4 h-4" />
              <span className="text-sm">Buscar por número ou palavra...</span>
            </div>
            <div className="space-y-1">
              {LEIS.slice(0, 7).map((l) => (
                <div key={l.sigla} className="flex items-center justify-between py-2.5 border-b border-white/5">
                  <div className="flex items-center gap-3">
                    <span className="text-xs font-mono font-bold text-primary w-11">{l.sigla}</span>
                    <span className="text-sm text-white/90">{l.nome}</span>
                  </div>
                  <ArrowRight className="w-3.5 h-3.5 text-white/30" />
                </div>
              ))}
            </div>
          </div>
        );

      /* 09 — Meus Fixados + Explorar */
      case 9:
        return (
          <div className="space-y-4">
            <div>
              <div className="flex items-center justify-between mb-2 px-1">
                <p className="text-xs font-bold uppercase text-white/60">Meus Fixados</p>
                <span className="text-[11px] text-primary font-semibold">Editar</span>
              </div>
              <div className="grid grid-cols-4 gap-2">
                {LEIS.slice(0, 8).map((l) => (
                  <div key={l.sigla} className="flex flex-col items-center gap-1.5">
                    <div className="w-14 h-14 rounded-2xl flex items-center justify-center text-xs font-black text-white shadow-md border border-white/15" style={{ backgroundColor: l.cor }}>
                      {l.sigla}
                    </div>
                    <span className="text-[10px] text-white/75 truncate w-full text-center">{l.area}</span>
                  </div>
                ))}
              </div>
            </div>
            <div className="space-y-2">
              <p className="text-xs font-bold uppercase text-white/60 px-1">Explorar Catálogo</p>
              <div className="grid grid-cols-2 gap-2">
                {CATEGORIAS.map((c) => (
                  <div key={c.nome} className="p-3 rounded-2xl bg-[#1C1C1E] border border-white/10 text-xs font-semibold text-white flex items-center justify-between">
                    <span>{c.nome}</span>
                    <ChevronRight className="w-3.5 h-3.5 text-white/40" />
                  </div>
                ))}
              </div>
            </div>
          </div>
        );

      /* 10 — Navegação por Áreas */
      case 10:
        return (
          <div className="space-y-3.5">
            <h2 className="text-base font-bold text-white px-1">Filtrar por Área do Direito</h2>
            <div className="flex gap-1.5 overflow-x-auto pb-1 no-scrollbar">
              {AREAS.map((a) => (
                <button
                  key={a}
                  onClick={() => setAreaFilter(a)}
                  className={`px-3 py-1.5 rounded-full text-xs font-semibold shrink-0 transition-all ${areaFilter === a ? 'bg-primary text-white' : 'bg-[#1C1C1E] text-white/70 border border-white/10'}`}
                >
                  {a}
                </button>
              ))}
            </div>
            <div className="space-y-2">
              {LEIS.filter((l) => areaFilter === 'Todas' || l.area === areaFilter).map((l) => (
                <div key={l.sigla} className="p-3.5 rounded-2xl bg-[#1C1C1E] border border-white/10 flex items-center justify-between">
                  <div>
                    <span className="text-[10px] font-bold uppercase" style={{ color: l.cor }}>{l.area}</span>
                    <p className="text-sm font-bold text-white">{l.sigla} — {l.nome}</p>
                  </div>
                  <ArrowRight className="w-4 h-4 text-white/40 shrink-0" />
                </div>
              ))}
            </div>
          </div>
        );

      /* 11 — Estilo Streaming */
      case 11:
        return (
          <div className="space-y-4">
            <div className="rounded-3xl p-5 bg-gradient-to-t from-black via-primary/40 to-primary/80 border border-white/15 min-h-[145px] flex flex-col justify-end">
              <span className="text-[10px] font-bold uppercase tracking-widest text-white/80">Em Destaque Hoje</span>
              <h2 className="text-2xl font-black text-white">Constituição Federal</h2>
              <div className="flex items-center gap-2 mt-2">
                <span className="px-3.5 py-1.5 rounded-full bg-white text-black text-xs font-bold">Ler agora</span>
                <span className="px-3 py-1.5 rounded-full bg-white/15 text-white text-xs font-semibold">Art. 5º</span>
              </div>
            </div>
            {['Mais Consultadas', 'Estatutos Essenciais'].map((trilho, idx) => (
              <div key={trilho}>
                <p className="text-xs font-bold text-white mb-2 px-1">{trilho}</p>
                <div className="flex gap-2.5 overflow-x-auto pb-1 no-scrollbar">
                  {(idx === 0 ? LEIS.slice(1, 6) : LEIS.slice(6, 10)).map((l) => (
                    <div key={l.sigla} className="w-[125px] h-[82px] shrink-0 rounded-2xl p-3 flex flex-col justify-between border border-white/10" style={{ background: `linear-gradient(135deg, ${l.cor}AA, #161618)` }}>
                      <span className="text-sm font-black text-white">{l.sigla}</span>
                      <span className="text-[10px] text-white/80 truncate">{l.nome}</span>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        );

      /* 12 — Recentes Primeiro */
      case 12:
        return (
          <div className="space-y-4">
            <p className="text-xs font-bold uppercase tracking-wider text-primary px-1">Suas Últimas Leituras</p>
            <div className="space-y-2">
              {[
                { l: LEIS[4], art: 'Art. 13', tempo: 'Há 5 min' },
                { l: LEIS[0], art: 'Art. 5º, LV', tempo: 'Ontem' },
                { l: LEIS[1], art: 'Art. 319', tempo: 'Há 2 dias' },
              ].map((item) => (
                <div key={item.l.sigla} className="p-3 rounded-2xl bg-[#1C1C1E] border border-white/10 flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl flex items-center justify-center text-xs font-black text-white" style={{ backgroundColor: item.l.cor }}>
                      {item.l.sigla}
                    </div>
                    <div>
                      <p className="text-sm font-bold text-white">{item.l.nome}</p>
                      <p className="text-[11px] text-white/60">Parou em {item.art} · {item.tempo}</p>
                    </div>
                  </div>
                  <ArrowRight className="w-4 h-4 text-white/40" />
                </div>
              ))}
            </div>
            <div className="grid grid-cols-3 gap-2">
              {CATEGORIAS.map((c) => (
                <div key={c.nome} className="p-2.5 rounded-xl bg-[#1C1C1E] border border-white/10 text-center text-xs font-semibold text-white">
                  {c.nome}
                </div>
              ))}
            </div>
          </div>
        );

      /* 13 — Grade Compacta 3 Colunas */
      case 13:
        return (
          <div className="space-y-3">
            <div className="flex items-center justify-between px-1">
              <h2 className="text-sm font-bold uppercase tracking-wider text-white">Acesso Direto (9 Principais)</h2>
              <Search className="w-4 h-4 text-primary" />
            </div>
            <div className="grid grid-cols-3 gap-2">
              {LEIS.slice(0, 9).map((l) => (
                <div
                  key={l.sigla}
                  className="aspect-square rounded-2xl p-2.5 flex flex-col items-center justify-center text-center border border-white/10 bg-[#1C1C1E]"
                >
                  <span className="w-9 h-9 rounded-full flex items-center justify-center text-[11px] font-black text-white mb-1.5" style={{ backgroundColor: l.cor }}>
                    {l.sigla}
                  </span>
                  <span className="text-[10px] text-white/80 line-clamp-2 leading-tight">{l.nome}</span>
                </div>
              ))}
            </div>
          </div>
        );

      /* 14 — Glassmorphism Rubro */
      case 14:
        return (
          <div className="relative rounded-3xl p-4 overflow-hidden border border-primary/25 bg-gradient-to-b from-primary/20 via-[#121214] to-[#0D0D0F] space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-widest text-white/90">Vacatio Prime</span>
              <Sparkles className="w-4 h-4 text-primary" />
            </div>
            <div className="rounded-2xl bg-white/10 backdrop-blur-xl border border-white/20 p-3 flex items-center gap-2.5">
              <Search className="w-4 h-4 text-white" />
              <span className="text-xs text-white/80">Pesquisar em toda a legislação...</span>
            </div>
            <div className="grid grid-cols-2 gap-2.5">
              {LEIS.slice(0, 6).map((l) => (
                <div key={l.sigla} className="rounded-2xl bg-white/[0.06] backdrop-blur-md border border-white/15 p-3">
                  <p className="text-base font-black text-white">{l.sigla}</p>
                  <p className="text-[11px] text-white/70 truncate">{l.nome}</p>
                </div>
              ))}
            </div>
          </div>
        );

      /* 15 — Trilho de Categorias + Contagem */
      case 15:
        return (
          <div className="space-y-3">
            <div className="flex gap-2 overflow-x-auto pb-1 no-scrollbar">
              {CATEGORIAS.map((c, i) => (
                <span key={c.nome} className={`px-3.5 py-2 rounded-2xl text-xs font-bold shrink-0 ${i === 0 ? 'bg-primary text-white' : 'bg-[#1C1C1E] text-white/75 border border-white/10'}`}>
                  {c.nome} ({c.qtd})
                </span>
              ))}
            </div>
            <div className="space-y-2">
              {LEIS.slice(0, 7).map((l) => (
                <div key={l.sigla} className="flex items-center justify-between p-3 rounded-2xl bg-[#1C1C1E] border border-white/10">
                  <div>
                    <p className="text-sm font-bold text-white">{l.nome}</p>
                    <p className="text-[11px] text-white/50">{l.sigla} · {l.artigos} artigos atualizados</p>
                  </div>
                  <span className="text-[11px] font-bold px-2.5 py-1 rounded-full bg-primary/15 text-primary">Ler</span>
                </div>
              ))}
            </div>
          </div>
        );

      /* 16 — Consulta Expressa (Lei + Artigo) */
      case 16:
        return (
          <div className="space-y-4">
            <div className="rounded-3xl bg-[#1C1C1E] border border-white/15 p-4 space-y-3">
              <div className="flex items-center gap-2">
                <SlidersHorizontal className="w-4 h-4 text-primary" />
                <h2 className="text-sm font-bold text-white">Ir Direto ao Artigo</h2>
              </div>
              <div className="flex gap-1.5 overflow-x-auto no-scrollbar">
                {['CF/88', 'CPC', 'CC', 'CP', 'CLT', 'CPP'].map((s) => (
                  <button
                    key={s}
                    onClick={() => setExpressLei(s)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-bold shrink-0 ${expressLei === s ? 'bg-primary text-white' : 'bg-black/40 text-white/70'}`}
                  >
                    {s}
                  </button>
                ))}
              </div>
              <div className="flex gap-2">
                <input
                  value={expressArt}
                  onChange={(e) => setExpressArt(e.target.value)}
                  placeholder="Nº do artigo"
                  className="flex-1 rounded-xl bg-black/50 border border-white/15 px-3 py-2.5 text-sm text-white outline-none"
                />
                <button className="px-4 py-2.5 rounded-xl bg-primary text-white text-xs font-bold shrink-0">
                  Abrir {expressLei} {expressArt}
                </button>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-2">
              {CATEGORIAS.slice(0, 4).map((c) => (
                <div key={c.nome} className="p-3 rounded-2xl bg-[#1C1C1E] border border-white/10 text-xs font-bold text-white">
                  {c.nome}
                </div>
              ))}
            </div>
          </div>
        );

      /* 17 — Magazine Editorial */
      case 17:
        return (
          <div className="space-y-4">
            <div className="border-b border-white/15 pb-3">
              <p className="text-[10px] uppercase tracking-[0.25em] text-primary font-bold">Edição 2026</p>
              <h2 className="font-serif italic text-3xl font-bold text-white">Vade Mecum</h2>
            </div>
            <div className="rounded-2xl p-4 bg-[#1C1C1E] border-l-4 border-primary space-y-1">
              <p className="font-serif italic text-base text-white">"Todos são iguais perante a lei, sem distinção de qualquer natureza..."</p>
              <p className="text-[11px] text-white/55">Constituição Federal · Art. 5º</p>
            </div>
            <div className="grid grid-cols-2 gap-3">
              {LEIS.slice(0, 6).map((l) => (
                <div key={l.sigla} className="border-t border-white/15 pt-2.5">
                  <p className="text-[10px] font-bold uppercase text-primary">{l.tipo}</p>
                  <p className="font-serif text-base font-bold text-white">{l.sigla}</p>
                  <p className="text-[11px] text-white/60 truncate">{l.nome}</p>
                </div>
              ))}
            </div>
          </div>
        );

      /* 18 — Cards Full-Color Vibrantes */
      case 18:
        return (
          <div className="space-y-3">
            <div className="grid grid-cols-2 gap-2.5">
              {LEIS.slice(0, 8).map((l) => (
                <div
                  key={l.sigla}
                  className="rounded-2xl p-3.5 text-white shadow-lg flex flex-col justify-between min-h-[86px]"
                  style={{ backgroundColor: l.cor }}
                >
                  <div className="flex items-center justify-between">
                    <span className="text-lg font-black">{l.sigla}</span>
                    <ArrowRight className="w-4 h-4 opacity-80" />
                  </div>
                  <p className="text-[11px] font-medium opacity-90 truncate">{l.nome}</p>
                </div>
              ))}
            </div>
          </div>
        );

      /* 19 — Busca + Acordeão Inteligente */
      case 19:
        return (
          <div className="space-y-3">
            <div className="rounded-full bg-[#1C1C1E] border border-white/15 px-4 py-3 flex items-center gap-2.5">
              <Search className="w-4 h-4 text-primary" />
              <span className="text-xs text-white/70">Pesquisar em 290 leis e códigos...</span>
            </div>
            {[
              { titulo: 'Códigos Nacionais', itens: LEIS.slice(1, 5) },
              { titulo: 'Constituição & Estatutos', itens: [LEIS[0], LEIS[8], LEIS[9]] },
              { titulo: 'Tributário & Consumo', itens: [LEIS[6], LEIS[7]] },
            ].map((g) => (
              <div key={g.titulo} className="rounded-2xl bg-[#1C1C1E] border border-white/10 p-3 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold uppercase tracking-wider text-white">{g.titulo}</span>
                  <span className="text-[11px] text-primary font-semibold">Ver tudo</span>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {g.itens.map((l) => (
                    <span key={l.sigla} className="px-3 py-1.5 rounded-xl bg-black/45 border border-white/10 text-xs font-bold text-white flex items-center gap-1.5">
                      <span className="w-2 h-2 rounded-full" style={{ backgroundColor: l.cor }} />
                      {l.sigla}
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        );

      /* 20 — Super App Modular */
      default:
        return (
          <div className="space-y-3.5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="w-8 h-8 rounded-full bg-primary flex items-center justify-center font-serif font-bold text-white text-sm">V</span>
                <div>
                  <p className="text-sm font-bold text-white leading-none">Vade Mecum</p>
                  <p className="text-[10px] text-white/50">Acesso rápido</p>
                </div>
              </div>
              <span className="px-2.5 py-1 rounded-full bg-[#1C1C1E] border border-white/10 text-[11px] text-white/80 flex items-center gap-1">
                <Star className="w-3 h-3 text-primary" /> Favoritos
              </span>
            </div>
            <div className="rounded-full bg-[#1C1C1E] border border-white/15 px-3.5 py-2.5 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <span className="w-7 h-7 rounded-full bg-primary flex items-center justify-center">
                  <Search className="w-3.5 h-3.5 text-white" />
                </span>
                <span className="text-xs text-white/80">Pesquisar leis, artigos, súmulas...</span>
              </div>
              <ArrowRight className="w-3.5 h-3.5 text-white/50" />
            </div>
            <div className="p-3 rounded-2xl bg-teal-600/15 border border-teal-500/30 flex items-center justify-between">
              <div>
                <p className="text-[10px] font-bold uppercase text-teal-300">Continuar Leitura</p>
                <p className="text-xs font-bold text-white">CLT · Parou no Art. 13</p>
              </div>
              <ArrowRight className="w-4 h-4 text-teal-300" />
            </div>
            <div className="grid grid-cols-3 gap-2">
              {LEIS.slice(0, 6).map((l) => (
                <div key={l.sigla} className="py-2.5 px-2 rounded-xl bg-[#1C1C1E] border border-white/10 text-center">
                  <p className="text-sm font-black text-white">{l.sigla}</p>
                  <p className="text-[10px] text-white/50 truncate">{l.area}</p>
                </div>
              ))}
            </div>
            <div className="grid grid-cols-2 gap-2">
              {CATEGORIAS.slice(0, 4).map((c) => (
                <div key={c.nome} className="p-2.5 rounded-xl bg-[#1C1C1E] border border-white/10 flex items-center justify-between text-xs font-semibold text-white">
                  <span>{c.nome}</span>
                  <ChevronRight className="w-3.5 h-3.5 text-white/40" />
                </div>
              ))}
            </div>
          </div>
        );
    }
  };

  return (
    <div className="min-h-dvh bg-background text-foreground pb-24">
      {/* Header fixo */}
      <header className="sticky top-0 z-30 bg-[#121214]/95 backdrop-blur-xl border-b border-white/10 pt-[var(--sai-top,0px)]">
        <div className="px-4 py-3 flex items-center justify-between gap-2">
          <button
            onClick={() => navigate('/admin-funcoes')}
            className="w-10 h-10 rounded-full bg-[#1C1C1E] border border-white/10 flex items-center justify-center text-white"
            aria-label="Voltar"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div className="text-center min-w-0">
            <h1 className="font-display text-sm font-bold uppercase tracking-wider text-white flex items-center justify-center gap-1.5">
              <Layers className="w-4 h-4 text-primary" />
              layoutApp ({String(selected).padStart(2, '0')}/20)
            </h1>
            <p className="text-[11px] text-white/60 truncate">{meta.nome}</p>
          </div>
          <div className="flex items-center gap-1">
            <button
              onClick={() => setSelected((s) => (s > 1 ? s - 1 : 20))}
              className="w-9 h-9 rounded-full bg-[#1C1C1E] border border-white/10 flex items-center justify-center text-white"
              aria-label="Layout anterior"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              onClick={() => setSelected((s) => (s < 20 ? s + 1 : 1))}
              className="w-9 h-9 rounded-full bg-primary flex items-center justify-center text-white"
              aria-label="Próximo layout"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Seletor rápido 01..20 */}
        <div className="px-3 pb-2.5 flex gap-1.5 overflow-x-auto no-scrollbar">
          {LAYOUT_META.map((item) => (
            <button
              key={item.id}
              onClick={() => setSelected(item.id)}
              className={`px-3 py-1 rounded-full text-xs font-bold shrink-0 transition-all ${
                selected === item.id
                  ? 'bg-primary text-white shadow-sm'
                  : 'bg-[#1C1C1E] text-white/65 border border-white/10'
              }`}
            >
              {String(item.id).padStart(2, '0')}
            </button>
          ))}
        </div>
      </header>

      {/* Descrição do layout selecionado */}
      <div className="px-4 pt-3 pb-2 max-w-md mx-auto">
        <div className="rounded-2xl bg-[#1C1C1E] border border-white/10 px-3.5 py-2.5 flex items-start gap-2.5">
          <span className="px-2 py-0.5 rounded-md bg-primary text-white text-[10px] font-black shrink-0 mt-0.5">
            #{String(meta.id).padStart(2, '0')}
          </span>
          <div className="min-w-0">
            <p className="text-xs font-bold text-white">{meta.nome}</p>
            <p className="text-[11px] text-white/65 leading-snug">{meta.desc}</p>
          </div>
        </div>
      </div>

      {/* Preview da Tela Inicial */}
      <main className="px-4 pt-2 max-w-md mx-auto">
        <div className="rounded-[28px] border border-white/15 bg-[#0D0D0F] p-4 shadow-2xl min-h-[520px]">
          {renderLayout()}
        </div>
      </main>
    </div>
  );
}
