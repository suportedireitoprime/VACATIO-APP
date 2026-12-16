import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ChevronRight, Activity, ShieldCheck, ClipboardList, BookOpen,
  Gamepad2, Brain, BookA, MessageCircle, BellRing, Mic, Lightbulb, Building2,
  Rss, Palette, Users, GitBranch, Github, ImageIcon, KeyRound, Bug, Newspaper,
  Quote, Monitor, Send, RefreshCcw, Lock, Wrench, FileText, Crown, Search, Target, MapPin, PlayCircle,
  Sparkles, UserPlus, GraduationCap, Scale, Store, Mail, FileSignature, User, Server, NotebookText, Layers, Globe,
  Headphones, Route as RouteIcon,
} from 'lucide-react';
import { toast } from 'sonner';
import { Sheet, SheetContent, SheetHeader, SheetTitle } from '@/components/ui/sheet';
import { PageHeader } from '@/components/vademecum/PageHeader';
import { AdminHojeCards } from '@/components/admin/AdminHojeCards';


// Prefetch map
const PREFETCH: Record<string, () => Promise<unknown>> = {
  '/admin-rotas': () => import('./AdminRotas'),
  '/admin-tutorial': () => import('./AdminTutorial'),
  '/aulas': () => import('./Aulas'),
  '/admin-audio-aulas': () => import('./AdminAudioAulas'),
  '/audio-aulas': () => import('./AudioAulas'),
  '/admin-narracao-artigos': () => import('./AdminNarracaoArtigos'),
  '/admin-monitor': () => import('./AdminMonitor'),
  '/admin-monitor-usuarios': () => import('./AdminMonitorUsuarios'),
  '/admin-monitoramento': () => import('./AdminMonitoramento'),
  '/admin-monitor-apis': () => import('./AdminMonitorApis'),
  '/admin-push': () => import('./AdminPush'),
  '/admin-horus': () => import('./AdminHorus'),
  '/admin-triagem': () => import('./AdminTriagem'),
  '/admin-triagem-entrada': () => import('./AdminTriagemEntrada'),
  '/admin-laboratorio/triagem-cadastro': () => import('./AdminLaboratorioTriagem'),
  '/teste-push': () => import('./TestePush'),
  '/admin-secrets': () => import('./AdminSecretsDownload'),
  '/admin-blog-edicao': () => import('./AdminBlogEdicao'),
  '/admin-design-imagens': () => import('./AdminDesignImagens'),
  '/admin-hero-home': () => import('./AdminHeroHome'),
  '/admin-home-curiosidades': () => import('./AdminHomeCuriosidades'),
  '/admin-overlay-frases': () => import('./AdminOverlayFrases'),
  
  '/admin-funcoes-assinantes': () => import('./AdminFuncoesAssinantes'),
  '/admin-assinantes': () => import('./AdminAssinantes'),
  '/admin-boletins': () => import('./AdminBoletins'),
  '/admin-jurisprudencia': () => import('./AdminJurisprudencia'),
  '/admin-radares-leis': () => import('./AdminRadaresLeis'),
  '/admin-biblioteca-leis': () => import('./AdminBibliotecaLeis'),
  '/admin-buscador-leis': () => import('./AdminBuscadorLeis'),

  '/boletins': () => import('./BoletinsJuridicos'),
  
  '/admin-biblioteca-editar': () => import('./BibliotecaEditar'),
  '/admin-leitura-nativa': () => import('./AdminLeituraNativa'),
  '/narracao': () => import('./NarracaoLei'),
  '/explicacao-lei': () => import('./ExplicacaoLei'),
  '/radar/deputados': () => import('./RadarDeputados'),
  '/newsletter': () => import('./Newsletter'),
  '/configuracoes': () => import('./Configuracoes'),
  '/admin-omniroute': () => import('./AdminOmniRoute'),
  '/admin-fontes-legislacao': () => import('./AdminFontesLegislacao'),
  '/admin-aprender-aulas': () => import('./AdminAprenderAulas'),
  '/admin-aprender': () => import('./AdminAprender'),
  '/admin-aprender-leis': () => import('./AdminAprenderLeis'),
  '/admin-aprender-leis/laboratorio': () => import('./AdminAprenderLeisLaboratorio'),
  '/admin-aprender-leis/criar': () => import('./AdminAprenderLeisCriar'),
};
const prefetched = new Set<string>();
const prefetching = new Map<string, Promise<unknown>>();
const prefetch = (route?: string): Promise<unknown> => {
  const factory = route ? PREFETCH[route] : undefined;
  if (!route || !factory) return Promise.resolve();
  if (prefetched.has(route)) return Promise.resolve();
  const existing = prefetching.get(route);
  if (existing) return existing;
  const promise = factory()
    .then((result) => {
      prefetched.add(route);
      prefetching.delete(route);
      return result;
    })
    .catch((error) => {
      prefetching.delete(route);
      throw error;
    });
  prefetching.set(route, promise);
  return promise;
};

const prefetchAllAdminRoutes = () => {
  const routes = Array.from(new Set(CATEGORIES.flatMap((cat) => cat.items.map((item) => item.route).filter(Boolean)))) as string[];
  routes.forEach(prefetch);
};

type Item = {
  id: string;
  label: string;
  desc: string;
  icon: any;
  route?: string;
};

type Category = {
  id: string;
  title: string;
  desc: string;
  icon: any;
  items: Item[];
  route?: string;
  color?: string;
};

const CATEGORIES: Category[] = [
  {
    id: 'laboratorio',
    title: 'Laboratório',
    desc: 'Prévias em teste, só admin vê',
    icon: Sparkles,
    color: '#E61942',
    items: [
      { id: 'laboratorio-triagem-cadastro', label: 'Triagem de cadastro', icon: UserPlus, desc: 'Professor e Luna, perguntas e planos, sem cadastrar nada', route: '/admin-laboratorio/triagem-cadastro' },
    ],
  },
  {
    id: 'aulas-admin',
    title: 'Aulas',
    desc: 'Aula do artigo em ajuste, só admin vê por enquanto',
    icon: GraduationCap,
    color: '#E61942',
    items: [
      { id: 'aulas', label: 'Aulas', icon: GraduationCap, desc: 'Um exemplo prático e o artigo destrinchado, em ajuste', route: '/aulas' },
    ],
  },
  {
    id: 'tutorial-admin',
    title: 'Tutorial',
    desc: 'Prévias dos tutoriais do aplicativo, só admin vê',
    icon: PlayCircle,
    color: '#E61942',
    items: [
      { id: 'admin-tutorial', label: 'Tutorial', icon: PlayCircle, desc: 'Playlist dos 33 tutoriais e prévia jogável em código', route: '/admin-tutorial' },
    ],
  },
  {
    id: 'rotas',
    title: 'Rotas',
    desc: 'Todas as rotas para conferir uma a uma, desktop e mobile',
    icon: RouteIcon,
    color: '#E61942',
    items: [
      { id: 'admin-rotas', label: 'Rotas', icon: RouteIcon, desc: 'Antigas, duplicadas, internas e quebradas, marcar Sai, Fica ou Depois', route: '/admin-rotas' },
    ],
  },
  {
    id: 'push',
    title: 'Notificações Push',
    desc: 'Campanhas, agendamento e métricas',
    icon: Send,
    color: '#8b5cf6',
    items: [
      { id: 'admin-push', label: 'Painel de Push', icon: BellRing, desc: 'Compor, agendar, campanhas e métricas', route: '/admin-push' },
    ],
  },
  {
    id: 'cadastros',
    title: 'Cadastro',
    desc: 'Usuários cadastrados, gráficos e respostas da triagem',
    icon: Users,
    color: '#E61942',
    items: [
      { id: 'admin-cadastros', label: 'Cadastros & Triagem', icon: Users, desc: 'Ver respostas da triagem e gráficos', route: '/admin-cadastros' },
    ],
  },
  {
    id: 'omniroute',
    title: 'OmniRoute Gateway',
    desc: 'Configurar roteador LLM unificado local/remoto',
    icon: Server,
    color: '#10b981',
    items: [
      { id: 'admin-omniroute', label: 'OmniRoute Gateway', icon: Server, desc: 'Configurar roteador LLM', route: '/admin-omniroute' },
    ],
  },
  {
    id: 'legislacao-editar',
    title: 'Legislação Editar',
    desc: 'Extrair leis do Planalto, verificar novidades e gerenciar Vade Mecum',
    icon: BookOpen,
    color: '#3b82f6',
    items: [
      { id: 'admin-legislacao-editar', label: 'Legislação Editar', icon: Search, desc: 'Extrair leis e ver atualizações em ordem cronológica', route: '/admin-legislacao-editar' },
    ],
  },
  {
    id: 'lembretes',
    title: 'Lembretes',
    desc: 'Funções do app que oferecem lembretes ao usuário',
    icon: BellRing,
    color: '#f59e0b',
    route: '/admin-lembretes',
    items: [
      { id: 'admin-lembretes-biblioteca', label: 'Biblioteca', icon: BookOpen, desc: 'Lembretes de leitura: métricas, canais e disparos', route: '/admin-lembretes/biblioteca' },
    ],
  },
  {
    id: 'jurisprudencia',
    title: 'Jurisprudência',
    desc: 'Mapear leis do Vade Mecum ao Corpus927 (Enfam/STJ)',
    icon: Scale,
    color: '#6366f1',
    route: '/admin-jurisprudencia',
    items: [
      { id: 'admin-jurisprudencia', label: 'Mapeamento de leis', icon: Scale, desc: 'Cadastra o ID Corpus927 de cada lei; acompanha cache de artigos', route: '/admin-jurisprudencia' },
    ],
  },
  {
    id: 'triagem',
    title: 'Triagem',
    desc: 'Intro do app e triagem de cadastro',
    icon: Sparkles,
    color: '#d946ef',
    route: '/admin-triagem-hub',
    items: [
      { id: 'admin-triagem-entrada', label: 'Triagem de Entrada', icon: Sparkles, desc: 'Intro Vade Mecum · Vacatio ao abrir o app (MP4 Remotion)', route: '/admin-triagem-entrada' },
      { id: 'admin-triagem-cadastro', label: 'Triagem de Cadastro', icon: UserPlus, desc: 'Apresentação Remotion no primeiro cadastro do usuário', route: '/admin-triagem' },
    ],
  },
  {
    id: 'feedbacks',
    title: 'Feedback e Suporte',
    desc: 'Mensagens e opiniões dos usuários',
    icon: MessageCircle,
    color: '#f97316',
    items: [
      { id: 'admin-feedbacks', label: 'Ver Feedbacks e Suporte', icon: MessageCircle, desc: 'Acompanhe as opiniões e suporte solicitados', route: '/admin-feedbacks' },
    ],
  },
  {
    id: 'radares-admin',
    title: 'Radares',
    desc: 'Radar de Leis, cron e histórico',
    icon: Rss,
    color: '#eab308',
    items: [
      { id: 'admin-radares-leis', label: 'Radar de Leis (Editar)', icon: Rss, desc: 'Cron 10h e 20h, histórico das raspagens, reenvio de push', route: '/admin-radares-leis' },
      { id: 'admin-legislacao-editar', label: 'Legislação Editar', icon: BookOpen, desc: 'Gestão detalhada, Raspagem, Histórico de Atualização', route: '/admin-legislacao-editar' },
    ],
  },
  {
    id: 'boletins-juridicos',
    title: 'Boletins Jurídicos',
    desc: 'Geração diária de boletins em áudio e vídeo',
    icon: Mic,
    color: '#f97316',
    items: [
      { id: 'admin-boletins', label: 'Boletins (Admin)', icon: Mic, desc: 'Gerar, renderizar MP4 e configurar cron 9h', route: '/admin-boletins' },
      { id: 'boletins-player', label: 'Player de Boletins', icon: Rss, desc: 'Visualizar boletins publicados no app', route: '/boletins' },
    ],
  },
  {
    id: 'monetizacao',
    title: 'Monetização & Paywall',
    desc: 'Limites free por função (editável)',
    icon: Crown,
    color: '#f59e0b',
    items: [
      { id: 'admin-funcoes-assinantes', label: 'Funções Assinantes', icon: Crown, desc: 'Limite de uso free por função (blog, narração, biblioteca, IA…)', route: '/admin-funcoes-assinantes' },
      { id: 'admin-assinantes', label: 'Assinantes Play', icon: Users, desc: 'Métricas do Google Play + lista de quem assinou', route: '/admin-assinantes' },
    ],
  },
  {
    id: 'configuracoes',
    title: 'Configurações',
    desc: 'Paleta, tema e preferências',
    icon: Wrench,
    color: '#64748b',
    items: [
      { id: 'paleta-cores', label: 'Paleta de Cores', icon: Palette, desc: 'Configurações visuais', route: '/configuracoes' },
    ],
  },
];

const REPO_STORAGE_KEY = 'admin_github_repo';
const DEFAULT_REPO = 'WN7CORP/lexi-guide';

const AdminFuncoes = () => {
  const navigate = useNavigate();
  const [openCat, setOpenCat] = useState<Category | null>(null);

  useEffect(() => {
    const run = () => prefetchAllAdminRoutes();
    if (typeof window !== 'undefined' && 'requestIdleCallback' in window) {
      const id = (window as any).requestIdleCallback(run, { timeout: 600 });
      return () => { try { (window as any).cancelIdleCallback?.(id); } catch {} };
    }
    const t = globalThis.setTimeout(run, 250);
    return () => globalThis.clearTimeout(t);
  }, []);

  const handleClick = async (item: Item) => {
    if (item.id === 'github-abrir') {
      const repo = (typeof window !== 'undefined' && localStorage.getItem(REPO_STORAGE_KEY)) || DEFAULT_REPO;
      window.open(`https://github.com/${repo}`, '_blank');
      return;
    }
    if (item.id === 'crashlytics-test') {
      try {
        const m = await import('@/lib/nativeCrashlytics');
        toast.info('Disparando crash em 2s… reabra o app para enviar o relatório.');
        setTimeout(() => { void m.forceNativeCrash().catch((e) => toast.error(String(e?.message || e))); }, 2000);
      } catch (e: any) {
        toast.error(String(e?.message || e));
      }
      return;
    }
    if (item.route) {
      try { await prefetch(item.route); } catch {}
      setOpenCat(null);
      navigate(item.route);
    }
  };

  return (
    <div className="min-h-dvh bg-background pb-[calc(3.5rem+var(--sai-bottom,0px))]">
      <PageHeader title="Funções Admin" onBack={() => navigate('/')} />

      <div className="p-4">
        <AdminHojeCards />
        <p className="font-body text-[12px] text-muted-foreground mb-3 px-1">
          Toque em uma categoria para ver as funções disponíveis.
        </p>

        <div className="rounded-2xl border border-border/60 bg-secondary/30 divide-y divide-border/50 overflow-hidden">
          {CATEGORIES.map((cat) => {
            const Icon = cat.icon;
            return (
              <button
                key={cat.id}
                onClick={() => {
                  if (cat.route) {
                    void prefetch(cat.route).finally(() => navigate(cat.route!));
                    return;
                  }
                  if (cat.items.length === 1 && cat.items[0].route) {
                    void prefetch(cat.items[0].route).finally(() => navigate(cat.items[0].route!));
                  } else {
                    setOpenCat(cat);
                  }
                }}
                onPointerDown={() => {
                  if (cat.route) prefetch(cat.route);
                  cat.items.forEach(i => prefetch(i.route));
                }}
                className="w-full flex items-center gap-4 px-4 py-5 min-h-[84px] text-left hover:bg-secondary/60 active:bg-secondary transition-colors"
              >
                <div className="w-12 h-12 flex items-center justify-center shrink-0">
                  <Icon className="w-6 h-6" style={{ color: cat.color }} />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="font-body text-base font-semibold text-foreground truncate">
                    {cat.title}
                  </div>
                  <div className="font-body text-[12px] text-muted-foreground truncate mt-0.5">
                    {cat.desc} · {cat.items.length} {cat.items.length === 1 ? 'função' : 'funções'}
                  </div>
                </div>
                <ChevronRight className="w-5 h-5 text-muted-foreground shrink-0" />
              </button>
            );
          })}
        </div>
      </div>

      {/* Sheet de baixo pra cima com os itens da categoria */}
      <Sheet open={!!openCat} onOpenChange={(v) => !v && setOpenCat(null)}>
        <SheetContent
          side="bottom"
          className="rounded-t-2xl max-h-[85vh] overflow-y-auto p-0 bg-background border-border"
        >
          <SheetHeader className="px-4 pt-5 pb-3 border-b border-border/50">
            <div className="flex items-center gap-3">
              {openCat && (
                <div className="w-10 h-10 rounded-xl bg-secondary flex items-center justify-center text-primary">
                  <openCat.icon className="w-5 h-5" />
                </div>
              )}
              <div className="flex-1 min-w-0 text-left">
                <SheetTitle className="font-display text-base font-bold text-foreground">
                  {openCat?.title}
                </SheetTitle>
                <p className="font-body text-[11.5px] text-muted-foreground mt-0.5">
                  {openCat?.desc}
                </p>
              </div>
            </div>
          </SheetHeader>

          {openCat && (
              <div className="p-3">
                <div className="rounded-2xl border border-border/60 bg-secondary/30 divide-y divide-border/50 overflow-hidden">
                  {openCat.items.map(item => {
                    const Icon = item.icon;
                    const disabled = !item.route && item.id !== 'github-abrir' && item.id !== 'crashlytics-test';
                    return (
                      <button
                        key={item.id}
                        onClick={() => handleClick(item)}
                        onPointerDown={() => prefetch(item.route)}
                        disabled={disabled}
                        className="w-full flex items-center gap-3 px-4 py-3 text-left hover:bg-secondary/60 active:bg-secondary transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                      >
                        <div className="w-10 h-10 rounded-xl bg-background flex items-center justify-center text-primary shrink-0">
                          <Icon className="w-5 h-5" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="font-body text-sm font-semibold text-foreground truncate">
                            {item.label}
                          </div>
                          <div className="font-body text-[11px] text-muted-foreground truncate">
                            {item.desc}
                          </div>
                        </div>
                        {!disabled && <ChevronRight className="w-4 h-4 text-muted-foreground shrink-0" />}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
        </SheetContent>
      </Sheet>
    </div>
  );
};

export default AdminFuncoes;
