import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Bell,
  BookOpen,
  CalendarDays,
  CheckCircle2,
  Bot,
  Crown,
  Download,
  FileText,
  Gavel,
  Gift,
  GraduationCap,
  Heart,
  HelpCircle,
  Highlighter,
  Landmark,
  Layers,
  Library,
  Loader2,
  Lock,
  Map,
  MessageCircle,
  Network,
  Newspaper,
  Pause,
  Play,
  PlayCircle,
  Radar,
  RotateCw,
  Scale,
  ShieldCheck,
  Sparkles,
  StickyNote,
  Volume2,
  X,
  type LucideIcon,
} from 'lucide-react';
import { toast } from 'sonner';
import { useAuth } from '@/hooks/useAuth';
import { useSubscription } from '@/hooks/useSubscription';
import { track } from '@/lib/analyticsEvents';
import {
  FALLBACK_PRICES,
  getProducts,
  initBilling,
  isBillingAvailable,
  openManageSubscriptions,
  purchaseOffer,
  restorePurchases,
  selectPaywallOffer,
  type PaywallPlanId,
  type PlayProduct,
} from '@/lib/billing';
import { registrarFunil } from '@/lib/funilAssinatura';
import { haptic } from '@/lib/nativeHaptics';

export type PremiumFeatureKey =
  | 'narracao' | 'explicacao' | 'exemplo' | 'termos' | 'perguntar'
  | 'jurisprudencia' | 'videoaula' | 'aulas' | 'pilulas' | 'grafo' | 'mapa_mental' | 'lembretes'
  | 'baixar' | 'anotacoes' | 'grifo' | 'flashcards' | 'questoes'
  | 'praticar' | 'favorito' | 'ideia' | 'desdobramento' | 'historico' | 'pegadinhas'
  | 'radar' | 'blog' | 'biblioteca' | 'horus'
  | 'chat_juridico' | 'chat_web' | 'chat_anexo' | 'audioaula' | 'default';

type FeatureContext = {
  contextLine: string;
  headline: string;
  previewTitle: string;
  previewBody: string;
  previewFooter: string;
  icon: LucideIcon;
};

const FEATURE_CONTEXTS: Record<PremiumFeatureKey, FeatureContext> = {
  narracao: {
    contextLine: 'Ouvir a lei faz parte do plano completo.',
    headline: 'Ouça, até com a tela bloqueada',
    previewTitle: 'Art. 155  Furto',
    previewBody: 'Subtrair, para si ou para outrem, coisa alheia móvel: Pena, reclusão, de 1 (um) a 6 (seis) anos, e multa.',
    previewFooter: 'Artigo cento e cinquenta e cinco',
    icon: Volume2,
  },
  audioaula: {
    contextLine: 'Audioaulas fazem parte do plano completo.',
    headline: 'Aprenda ouvindo, onde estiver',
    previewTitle: 'Audioaulas completas',
    previewBody: 'Aulas práticas e doutrinárias organizadas por disciplina, prontas para ouvir no seu ritmo.',
    previewFooter: 'Continue de onde parou',
    icon: GraduationCap,
  },
  videoaula: {
    contextLine: 'Videoaulas fazem parte do plano completo.',
    headline: 'Veja a explicação completa',
    previewTitle: 'Videoaulas exclusivas',
    previewBody: 'Explicações aprofundadas dos principais temas e artigos da legislação.',
    previewFooter: 'Aula completa liberada no Premium',
    icon: PlayCircle,
  },
  aulas: {
    contextLine: 'Aulas do artigo fazem parte do plano completo.',
    headline: 'Entenda o artigo passo a passo',
    previewTitle: 'Aula do artigo',
    previewBody: 'Exemplo prático, texto da lei, explicação simples e resumo para fixar o conteúdo.',
    previewFooter: 'Aula completa liberada no Premium',
    icon: PlayCircle,
  },
  pilulas: {
    contextLine: 'Pílulas fazem parte do plano completo.',
    headline: 'Um artigo por vez, em poucos minutos',
    previewTitle: 'Pílula do artigo',
    previewBody: 'Áudio curto e direto para revisar o artigo e lembrar do que mais cai em prova.',
    previewFooter: 'Ouça a pílula completa',
    icon: Volume2,
  },
  biblioteca: {
    contextLine: 'A biblioteca completa faz parte do plano completo.',
    headline: 'Leia sem limite, no seu ritmo',
    previewTitle: 'Biblioteca digital completa',
    previewBody: 'Livros, manuais e obras jurídicas para ler no celular, tablet ou computador.',
    previewFooter: 'Continue a leitura de onde parou',
    icon: Library,
  },
  blog: {
    contextLine: 'O blog jurídico completo faz parte do plano completo.',
    headline: 'Leia a análise completa',
    previewTitle: 'Blog jurídico exclusivo',
    previewBody: 'Artigos, doutrina e jurisprudência comentada para aprofundar cada tema.',
    previewFooter: 'Artigo completo liberado no Premium',
    icon: Newspaper,
  },
  ideia: {
    contextLine: 'A ideia central faz parte do plano completo.',
    headline: 'Entenda a ideia em segundos',
    previewTitle: 'Ideia central do artigo',
    previewBody: 'A síntese do dispositivo legal em linguagem direta, sem juridiquês.',
    previewFooter: 'Síntese completa liberada no Premium',
    icon: Sparkles,
  },
  pegadinhas: {
    contextLine: 'As pegadinhas de prova fazem parte do plano completo.',
    headline: 'Não caia na confusão da banca',
    previewTitle: 'Pegadinhas de prova',
    previewBody: 'As confusões clássicas que as bancas cobram neste artigo, com a resposta certa em uma frase.',
    previewFooter: 'Pegadinhas liberadas no Premium',
    icon: HelpCircle,
  },
  explicacao: {
    contextLine: 'A explicação didática faz parte do plano completo.',
    headline: 'Sem juridiquês, direto ao ponto',
    previewTitle: 'Explicação didática',
    previewBody: 'O artigo traduzido em linguagem clara para qualquer nível de estudo.',
    previewFooter: 'Explicação completa liberada no Premium',
    icon: BookOpen,
  },
  desdobramento: {
    contextLine: 'O Raio-X do artigo faz parte do plano completo.',
    headline: 'Veja cada parte destrinchada',
    previewTitle: 'Raio-X esquematizado',
    previewBody: 'Caput, incisos e parágrafos separados com hipóteses, requisitos e consequências.',
    previewFooter: 'Raio-X completo liberado no Premium',
    icon: Scale,
  },
  exemplo: {
    contextLine: 'Exemplos práticos fazem parte do plano completo.',
    headline: 'Veja como cai na vida real',
    previewTitle: 'Exemplo prático',
    previewBody: 'Casos concretos do dia a dia para enxergar o artigo funcionando.',
    previewFooter: 'Exemplos completos liberados no Premium',
    icon: BookOpen,
  },
  termos: {
    contextLine: 'Os termos explicados fazem parte do plano completo.',
    headline: 'Nenhuma palavra técnica trava você',
    previewTitle: 'Termos jurídicos explicados',
    previewBody: 'Cada expressão técnica do artigo traduzida no contexto em que aparece.',
    previewFooter: 'Termos completos liberados no Premium',
    icon: FileText,
  },
  jurisprudencia: {
    contextLine: 'A jurisprudência faz parte do plano completo.',
    headline: 'Veja como os tribunais decidem',
    previewTitle: 'Jurisprudência do STF e STJ',
    previewBody: 'Súmulas, temas e acórdãos ligados diretamente a este artigo.',
    previewFooter: 'Jurisprudência completa liberada no Premium',
    icon: Scale,
  },
  historico: {
    contextLine: 'O histórico legislativo faz parte do plano completo.',
    headline: 'Veja o que mudou na lei',
    previewTitle: 'Histórico legislativo',
    previewBody: 'Redações anteriores, alterações, revogações e inclusões do dispositivo.',
    previewFooter: 'Histórico completo liberado no Premium',
    icon: Layers,
  },
  grifo: {
    contextLine: 'Grifos ilimitados fazem parte do plano completo.',
    headline: 'Marque o que mais importa',
    previewTitle: 'Grifar sem limite',
    previewBody: 'Grifo manual, por voz e com ajuda da IA para destacar requisitos e pegadinhas.',
    previewFooter: 'Grifos liberados no Premium',
    icon: Highlighter,
  },
  anotacoes: {
    contextLine: 'Anotações pessoais fazem parte do plano completo.',
    headline: 'Seu caderno dentro da lei',
    previewTitle: 'Anotações sincronizadas',
    previewBody: 'Escreva em cada artigo e revise depois no celular ou no computador.',
    previewFooter: 'Anotações liberadas no Premium',
    icon: StickyNote,
  },
  favorito: {
    contextLine: 'Favoritos ilimitados fazem parte do plano completo.',
    headline: 'Monte sua pasta pessoal',
    previewTitle: 'Favoritos ilimitados',
    previewBody: 'Salve leis e artigos para consultar de novo em um toque.',
    previewFooter: 'Favoritos liberados no Premium',
    icon: Heart,
  },
  praticar: {
    contextLine: 'O modo praticar faz parte do plano completo.',
    headline: 'Treine até fixar de verdade',
    previewTitle: 'Praticar e memorizar',
    previewBody: 'Flashcards, questões e quizzes gerados a partir do que você está estudando.',
    previewFooter: 'Treino completo liberado no Premium',
    icon: Layers,
  },
  flashcards: {
    contextLine: 'Flashcards ilimitados fazem parte do plano completo.',
    headline: 'Revise no momento certo',
    previewTitle: 'Flashcards inteligentes',
    previewBody: 'Cartões de memorização com repetição espaçada para prazos e exceções.',
    previewFooter: 'Flashcards liberados no Premium',
    icon: Layers,
  },
  questoes: {
    contextLine: 'Questões comentadas fazem parte do plano completo.',
    headline: 'Resolva como na prova',
    previewTitle: 'Questões OAB e concursos',
    previewBody: 'Exercícios sobre a lei que você está estudando, com gabarito comentado.',
    previewFooter: 'Questões liberadas no Premium',
    icon: HelpCircle,
  },
  chat_juridico: {
    contextLine: 'O chat jurídico faz parte do plano completo.',
    headline: 'Tire dúvidas com base na lei',
    previewTitle: 'Chat jurídico com IA',
    previewBody: 'Respostas fundamentadas na Constituição e nos principais códigos do Brasil.',
    previewFooter: 'Chat liberado no Premium',
    icon: MessageCircle,
  },
  chat_web: {
    contextLine: 'A pesquisa na web faz parte do plano completo.',
    headline: 'Consulte o que saiu hoje',
    previewTitle: 'Pesquisa jurídica na web',
    previewBody: 'Informações e julgados atualizados direto na conversa.',
    previewFooter: 'Pesquisa liberada no Premium',
    icon: Sparkles,
  },
  chat_anexo: {
    contextLine: 'Análise de documentos faz parte do plano completo.',
    headline: 'Envie e entenda o documento',
    previewTitle: 'Análise de documentos e áudio',
    previewBody: 'PDFs, petições, imagens e áudios resumidos e analisados para você.',
    previewFooter: 'Análise liberada no Premium',
    icon: FileText,
  },
  radar: {
    contextLine: 'O Radar Legislativo faz parte do plano completo.',
    headline: 'Nenhuma mudança escapa',
    previewTitle: 'Radar Legislativo',
    previewBody: 'Projetos, votações e mudanças no Congresso acompanhados em tempo real.',
    previewFooter: 'Radar liberado no Premium',
    icon: Radar,
  },
  horus: {
    contextLine: 'O Horus no WhatsApp faz parte do plano completo.',
    headline: 'Sua assistente no WhatsApp',
    previewTitle: 'Horus 24 horas',
    previewBody: 'Dúvidas jurídicas respondidas direto no seu WhatsApp particular.',
    previewFooter: 'Horus liberado no Premium',
    icon: Bot,
  },
  grafo: {
    contextLine: 'O grafo de conexões faz parte do plano completo.',
    headline: 'Veja como as normas se ligam',
    previewTitle: 'Grafo jurídico',
    previewBody: 'Conexões do artigo com súmulas, decretos e outras leis em um mapa visual.',
    previewFooter: 'Grafo liberado no Premium',
    icon: Network,
  },
  mapa_mental: {
    contextLine: 'Mapas mentais fazem parte do plano completo.',
    headline: 'Transforme artigo em esquema',
    previewTitle: 'Mapa mental com IA',
    previewBody: 'Esquemas visuais de memorização gerados a partir do artigo.',
    previewFooter: 'Mapas liberados no Premium',
    icon: Map,
  },
  lembretes: {
    contextLine: 'Lembretes de estudo fazem parte do plano completo.',
    headline: 'Revise na hora certa',
    previewTitle: 'Lembretes inteligentes',
    previewBody: 'Alertas por horário para voltar ao conteúdo antes de esquecer.',
    previewFooter: 'Lembretes liberados no Premium',
    icon: Bell,
  },
  baixar: {
    contextLine: 'Baixar em PDF faz parte do plano completo.',
    headline: 'Estude também fora do app',
    previewTitle: 'PDF e imagem do artigo',
    previewBody: 'Exporte o artigo comentado, grifado e esquematizado em alta resolução.',
    previewFooter: 'Download liberado no Premium',
    icon: Download,
  },
  perguntar: {
    contextLine: 'Perguntar ao artigo faz parte do plano completo.',
    headline: 'Converse com o texto da lei',
    previewTitle: 'Perguntas ao artigo',
    previewBody: 'Dúvidas específicas respondidas a partir do próprio dispositivo legal.',
    previewFooter: 'Perguntas liberadas no Premium',
    icon: MessageCircle,
  },
  default: {
    contextLine: 'Este recurso faz parte do plano completo.',
    headline: 'Estude sem limites',
    previewTitle: 'Vacatio Premium',
    previewBody: 'Leis, aulas, biblioteca, questões, IA jurídica e ferramentas de estudo em um plano só.',
    previewFooter: 'Tudo liberado no Premium',
    icon: Crown,
  },
};

export interface PlanoCompletoPaywallProps {
  feature?: PremiumFeatureKey;
  title?: string;
  description?: string;
  usageLabel?: string;
  onClose: () => void;
  onPurchaseSuccess?: (plan: PaywallPlanId) => void;
  /** Web e desktop: recebe o plano escolhido e abre o checkout Asaas. */
  onWebCheckout?: (plan: PaywallPlanId) => void;
  onListenExample?: () => void;
  onLibraryExample?: () => void;
  /** A página de assinatura já registra tela e planos vistos. */
  trackFunnel?: boolean;
  /** Só para captura e teste visual, sem chamar a loja. */
  previewProducts?: PlayProduct[];
}

function formatMoney(value: number, currencyCode = 'BRL') {
  try {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: currencyCode || 'BRL',
    }).format(value);
  } catch {
    return `R$ ${value.toFixed(2).replace('.', ',')}`;
  }
}

const PREMIUM_AUDIO_URL =
  'https://pub-0c1a0e4ebbdd44dfa883dd36c269f19f.r2.dev/premium/premium-beneficios.mp3';

const WAVE_BARS = [10, 18, 12, 22, 14, 26, 16, 11, 20, 13, 24, 15, 10, 19, 12, 23, 14, 17, 11, 21, 13, 18, 10, 16, 12, 20, 14, 11];

export default function PlanoCompletoPaywall({
  feature = 'default',
  title,
  description,
  usageLabel,
  onClose,
  onPurchaseSuccess,
  onWebCheckout,
  onListenExample,
  onLibraryExample,
  trackFunnel = true,
  previewProducts,
}: PlanoCompletoPaywallProps) {
  const navigate = useNavigate();
  const { session } = useAuth();
  const subscription = useSubscription();
  const { refresh: refreshSubscription } = subscription;
  const nativeBilling = isBillingAvailable() || !!previewProducts;
  const context = FEATURE_CONTEXTS[feature] ?? FEATURE_CONTEXTS.default;
  const PreviewIcon = context.icon;

  const [selectedPlan, setSelectedPlan] = useState<PaywallPlanId>('anual');
  const [products, setProducts] = useState<PlayProduct[]>(previewProducts ?? []);
  const [loadingProducts, setLoadingProducts] = useState(nativeBilling && !previewProducts);
  const [productsError, setProductsError] = useState<string | null>(null);
  const [purchasing, setPurchasing] = useState(false);
  const [restoring, setRestoring] = useState(false);
  const [success, setSuccess] = useState<{ plan: PaywallPlanId; trial: boolean } | null>(null);
  const completedRef = useRef(false);

  // Áudio real dos benefícios, mulher narrando, tocando do R2.
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [audioPlaying, setAudioPlaying] = useState(false);
  const [audioProgress, setAudioProgress] = useState(0);

  const toggleAudio = useCallback(async () => {
    const audio = audioRef.current;
    if (!audio) return;
    haptic.selection();
    try {
      if (audio.paused) {
        await audio.play();
        setAudioPlaying(true);
      } else {
        audio.pause();
        setAudioPlaying(false);
      }
    } catch {
      setAudioPlaying(false);
      toast.error('O áudio não carregou agora. Confira a conexão e tente de novo.');
    }
  }, []);

  useEffect(() => () => {
    audioRef.current?.pause();
  }, []);

  const loadProducts = useCallback(async () => {
    if (!isBillingAvailable()) return [] as PlayProduct[];
    setLoadingProducts(true);
    setProductsError(null);
    try {
      await initBilling(() => {
        completedRef.current = true;
        refreshSubscription();
      });
      const list = await getProducts();
      setProducts(list);
      if (!selectPaywallOffer(list, 'anual') && !selectPaywallOffer(list, 'mensal')) {
        setProductsError('Os planos não foram encontrados na Google Play agora.');
      }
      return list;
    } catch (error: any) {
      setProductsError('Não foi possível confirmar os planos na Google Play agora.');
      return [] as PlayProduct[];
    } finally {
      setLoadingProducts(false);
    }
  }, [refreshSubscription]);

  useEffect(() => {
    if (nativeBilling && !previewProducts) void loadProducts();
  }, [loadProducts, nativeBilling, previewProducts]);

  useEffect(() => {
    if (!trackFunnel) return;
    registrarFunil('assinatura_tela', { feature, metodo: nativeBilling ? 'play' : 'web' });
    registrarFunil('assinatura_plano_visto', { plano: 'mensal', feature });
    registrarFunil('assinatura_plano_visto', { plano: 'anual', feature });
    return () => {
      if (!completedRef.current) {
        registrarFunil('assinatura_abandonou', { etapa: 'plano_completo', feature });
      }
    };
    // Registra uma vez por abertura da tela.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const annualOffer = useMemo(() => selectPaywallOffer(products, 'anual'), [products]);
  const monthlyOffer = useMemo(() => selectPaywallOffer(products, 'mensal'), [products]);
  const trialAvailable = !!annualOffer?.hasFreeTrial;
  const selectedOffer = selectedPlan === 'anual' ? annualOffer : monthlyOffer;

  const annualValue = annualOffer?.price || FALLBACK_PRICES.anual.value;
  const monthlyValue = monthlyOffer?.price || FALLBACK_PRICES.mensal.value;
  const currencyCode = annualOffer?.currencyCode || monthlyOffer?.currencyCode || 'BRL';
  const annualLabel = annualOffer?.priceString || FALLBACK_PRICES.anual.label;
  const monthlyLabel = monthlyOffer?.priceString || FALLBACK_PRICES.mensal.label;
  const monthlyYearValue = monthlyValue * 12;
  const savings = Math.max(0, monthlyYearValue - annualValue);
  const discount = monthlyYearValue > 0 ? Math.round((savings / monthlyYearValue) * 100) : 0;

  const selectPlan = (plan: PaywallPlanId) => {
    setSelectedPlan(plan);
    haptic.selection();
    registrarFunil('assinatura_plano_clicado', { plano: plan, feature, metodo: nativeBilling ? 'play' : 'web' });
  };

  const finishSuccess = useCallback((plan: PaywallPlanId) => {
    completedRef.current = true;
    registrarFunil('assinatura_concluiu', { plano: plan, metodo: 'play', feature });
    window.dispatchEvent(new Event('vacatio:assinatura-concluiu'));
    track('subscription_completed', { plano: plan, metodo: 'play' });
    refreshSubscription();
    setSuccess({ plan, trial: plan === 'anual' && trialAvailable });
  }, [feature, refreshSubscription, trialAvailable]);

  const handlePurchase = async () => {
    if (purchasing) return;
    haptic.selection();

    if (!session) {
      onClose();
      navigate(`/auth?redirect=${encodeURIComponent(`/assinatura?feature=${feature}&plano=${selectedPlan}`)}`);
      return;
    }

    if (!nativeBilling) {
      registrarFunil('assinatura_checkout', { plano: selectedPlan, feature, metodo: 'web' });
      track('subscription_started', { plano: selectedPlan, metodo: 'web', source: 'plano_completo' });
      if (onWebCheckout) onWebCheckout(selectedPlan);
      else navigate(`/assinatura?feature=${feature}&plano=${selectedPlan}&checkout=1`);
      return;
    }

    setPurchasing(true);
    registrarFunil('assinatura_checkout', { plano: selectedPlan, feature, metodo: 'play' });
    registrarFunil('assinatura_pagamento_iniciado', { plano: selectedPlan, feature, metodo: 'play' });
    track('subscription_payment_started', { plano: selectedPlan, metodo: 'play', source: 'plano_completo' });

    try {
      let offer = selectedOffer;
      if (!offer) {
        const fresh = await loadProducts();
        offer = selectPaywallOffer(fresh, selectedPlan);
      }
      if (!offer) {
        registrarFunil('assinatura_falhou', { plano: selectedPlan, feature, metodo: 'play', motivo: 'plano_nao_encontrado' });
        toast.error('Plano não encontrado na Google Play agora. Tente de novo em instantes.');
        return;
      }
      // Se a consulta nova mudou a elegibilidade do teste, atualiza a tela
      // e pede um novo toque, para nunca cobrar diferente do exibido.
      if (selectedPlan === 'anual' && offer.hasFreeTrial !== trialAvailable) {
        toast.info('A oferta da Google Play foi atualizada. Confira e toque de novo.');
        return;
      }
      const result = await purchaseOffer(offer);
      if (result.ok) {
        finishSuccess(selectedPlan);
        return;
      }
      registrarFunil('assinatura_falhou', {
        plano: selectedPlan,
        feature,
        metodo: 'play',
        motivo: result.cancelled ? 'cancelado_pela_pessoa' : 'erro_compra',
      });
      track('subscription_payment_failed', {
        plano: selectedPlan,
        metodo: 'play',
        erro: result.cancelled ? 'cancelado' : result.error ?? 'unknown',
      });
      if (!result.cancelled) toast.error(result.error ?? 'Falha na compra.');
    } finally {
      setPurchasing(false);
    }
  };

  const handleRestore = async () => {
    if (restoring || !nativeBilling) return;
    setRestoring(true);
    try {
      const result = await restorePurchases();
      if (result.ok && result.restored > 0) {
        completedRef.current = true;
        refreshSubscription();
        setSuccess({ plan: selectedPlan, trial: false });
      } else if (result.ok) {
        toast.info('Nenhuma compra anterior encontrada nesta conta da Google Play.');
      } else {
        toast.error(result.error ?? 'Falha ao restaurar.');
      }
    } finally {
      setRestoring(false);
    }
  };

  const annualSelected = selectedPlan === 'anual';
  const ctaLabel = purchasing
    ? 'Abrindo a Google Play...'
    : loadingProducts
      ? 'Confirmando planos...'
      : annualSelected && trialAvailable
        ? 'Iniciar 3 dias gratuitos'
        : annualSelected
          ? `Assinar anual por ${annualLabel}`
          : `Assinar mensal por ${monthlyLabel}`;

  const legalText = annualSelected && trialAvailable
    ? `3 dias gratuitos, depois ${annualLabel} por ano, com renovação automática. Cancele na loja antes do fim do teste e nada é cobrado.`
    : annualSelected
      ? `${annualLabel} por ano, com renovação automática. Cancele na loja quando quiser e mantenha o acesso até o fim do período pago.`
      : `${monthlyLabel} por mês, com renovação automática. Cancele na loja quando quiser e mantenha o acesso até o fim do período pago.`;


  // Assinante ativo e compra recém aprovada veem a tela de assinante,
  // nunca a oferta de novo.
  const showSubscriber = !!success || subscription.isPremium;
  if (showSubscriber) {
    const planId: PaywallPlanId =
      success?.plan ??
      (/mensal|month/i.test(subscription.plano ?? '') ? 'mensal' : 'anual');
    const planLabel = planId === 'anual' ? 'Premium Anual' : 'Premium Mensal';
    const inTrial = subscription.isInTrial || !!success?.trial;
    const trialEnd = subscription.trialEndsAt
      ? new Date(subscription.trialEndsAt)
      : success?.trial
        ? new Date(Date.now() + 3 * 24 * 60 * 60 * 1000)
        : null;
    const validity = subscription.expiresAt
      ? new Date(subscription.expiresAt)
      : trialEnd ??
        new Date(Date.now() + (planId === 'anual' ? 365 : 30) * 24 * 60 * 60 * 1000);
    const fmtDate = (date: Date) =>
      date.toLocaleDateString('pt-BR', { day: '2-digit', month: 'long', year: 'numeric' });
    const remainingMs = trialEnd ? trialEnd.getTime() - Date.now() : 0;
    const remainingDays = Math.floor(remainingMs / (24 * 60 * 60 * 1000));
    const remainingHours = Math.floor((remainingMs % (24 * 60 * 60 * 1000)) / (60 * 60 * 1000));
    const remainingLabel =
      remainingDays > 0
        ? `${remainingDays} ${remainingDays === 1 ? 'dia' : 'dias'}${remainingHours > 0 ? ` e ${remainingHours} ${remainingHours === 1 ? 'hora' : 'horas'}` : ''}`
        : `${Math.max(1, remainingHours)} ${remainingHours === 1 ? 'hora' : 'horas'}`;
    const chargeLabel = planId === 'anual' ? annualLabel : monthlyLabel;
    const finish = () => {
      if (success && onPurchaseSuccess) onPurchaseSuccess(success.plan);
      else onClose();
    };
    const manageInStore = () => {
      if (isBillingAvailable()) void openManageSubscriptions();
      else window.open('https://play.google.com/store/account/subscriptions', '_blank');
    };

    return (
      <div className="h-full min-h-0 overflow-y-auto overscroll-contain bg-[#0d0505] text-white font-body">
        <div className="relative mx-auto flex min-h-full w-full max-w-[460px] flex-col overflow-hidden bg-[#0d0505] shadow-[0_0_60px_rgba(0,0,0,0.55)]">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-0 h-[54%] overflow-hidden bg-[radial-gradient(120%_90%_at_85%_0%,rgba(224,35,31,0.38),transparent_55%),linear-gradient(180deg,#991b1b_0%,#7f1d1d_48%,#2a0605_88%,rgba(13,5,5,0)_100%)]"
          >
            <div className="hero-sheen absolute inset-0" />
            <Scale className="hero-legal-icon float-a absolute right-6 top-16 h-14 w-14 text-white/15" />
            <Landmark className="hero-legal-icon float-b absolute right-24 top-40 h-10 w-10 text-white/10" />
            <Gavel className="hero-legal-icon float-c absolute left-5 top-44 h-9 w-9 text-white/10" />
          </div>

          <div className="relative z-10 flex flex-1 flex-col px-[18px] pb-[max(1rem,var(--sai-bottom,0px))] pt-[max(0.75rem,var(--sai-top,0px))] sm:px-6">
            <header className="flex items-center justify-between gap-4 pt-1">
              <p className="text-[19px] font-semibold tracking-tight">Plano completo</p>
              <button
                type="button"
                onClick={finish}
                aria-label="Fechar"
                className="-mr-1 flex h-10 w-10 items-center justify-center rounded-full text-white transition hover:bg-white/10 active:scale-95"
              >
                <X className="h-6 w-6" strokeWidth={2.2} />
              </button>
            </header>

            <div className="mt-10 flex flex-col items-center text-center">
              <span className="flex h-20 w-20 items-center justify-center rounded-full bg-[#e0231f] shadow-[0_18px_45px_rgba(224,35,31,0.4)]">
                <Crown className="h-10 w-10 text-white" />
              </span>
              <h1 className="mt-5 font-display text-[28px] font-extrabold leading-tight tracking-tight">
                {success ? 'Agora você é Premium' : 'Você já é Premium'}
              </h1>
              <p className="mt-2 max-w-[340px] text-[15px] leading-relaxed text-white/85">
                {inTrial
                  ? 'Seu teste gratuito está ativo e tudo já está liberado.'
                  : 'Sua assinatura está ativa e tudo já está liberado.'}
              </p>
            </div>

            <section aria-label="Dados da assinatura" className="mt-8 space-y-3 rounded-[22px] bg-[#1a0d0d]/95 p-4 shadow-[0_18px_45px_rgba(0,0,0,0.35)]">
              <div className="flex items-center justify-between gap-3">
                <span className="text-[13px] font-semibold uppercase tracking-wide text-white/60">Plano</span>
                <span className="font-display text-[16px] font-extrabold">{planLabel}</span>
              </div>
              <div className="flex items-center justify-between gap-3">
                <span className="text-[13px] font-semibold uppercase tracking-wide text-white/60">Estado</span>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-[#e0231f]/15 px-3 py-1 text-[13px] font-bold text-[#fca5a5]">
                  <CheckCircle2 className="h-4 w-4" />
                  {inTrial ? 'Teste gratuito ativo' : 'Assinatura ativa'}
                </span>
              </div>
              {inTrial && trialEnd ? (
                <>
                  <div className="flex items-center justify-between gap-3">
                    <span className="inline-flex items-center gap-1.5 text-[13px] font-semibold uppercase tracking-wide text-white/60">
                      <CalendarDays className="h-4 w-4" /> Tempo de teste restante
                    </span>
                    <span className="font-display text-[16px] font-extrabold">{remainingLabel}</span>
                  </div>
                  <div className="flex items-center justify-between gap-3">
                    <span className="text-[13px] font-semibold uppercase tracking-wide text-white/60">Primeira cobrança</span>
                    <span className="text-right font-display text-[16px] font-extrabold">
                      {chargeLabel}
                      <span className="block text-[12px] font-semibold text-white/65">em {fmtDate(trialEnd)}</span>
                    </span>
                  </div>
                  <p className="flex items-start gap-2 rounded-2xl bg-white/[0.06] px-3 py-2.5 text-[13px] leading-relaxed text-white/80">
                    <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[#fca5a5]" />
                    Cancele na Google Play antes do fim do teste e nada é cobrado. Se não cancelar, a cobrança de {chargeLabel} entra sozinha e o plano segue por um ano.
                  </p>
                </>
              ) : (
                <div className="flex items-center justify-between gap-3">
                  <span className="inline-flex items-center gap-1.5 text-[13px] font-semibold uppercase tracking-wide text-white/60">
                    <CalendarDays className="h-4 w-4" /> Válido até
                  </span>
                  <span className="font-display text-[16px] font-extrabold">{fmtDate(validity)}</span>
                </div>
              )}
              {subscription.isAdminOverride && (
                <p className="text-center text-[13px] font-semibold text-white/70">
                  Premium liberado pela equipe Vacatio.
                </p>
              )}
            </section>

            <div className="mt-auto pt-6">
              <button
                type="button"
                onClick={finish}
                className="flex h-[54px] w-full items-center justify-center rounded-[18px] bg-[#e0231f] px-4 font-display text-[17px] font-extrabold text-white shadow-[0_14px_34px_rgba(224,35,31,0.32)] transition hover:brightness-105 active:scale-[0.99]"
              >
                Começar a usar o Premium
              </button>
              {!subscription.isAdminOverride && (
                <button
                  type="button"
                  onClick={manageInStore}
                  className="mt-2 w-full py-2 text-center text-[13.5px] font-semibold text-white/80 underline-offset-4 hover:text-white hover:underline"
                >
                  {inTrial ? 'Cancelar ou gerenciar na Google Play' : 'Gerenciar ou cancelar na Google Play'}
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="h-full min-h-0 overflow-y-auto overscroll-contain bg-[#0d0505] text-white font-body">
      <div className="relative mx-auto flex min-h-full w-full max-w-[460px] flex-col overflow-hidden bg-[#0d0505] shadow-[0_0_60px_rgba(0,0,0,0.55)]">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-[54%] overflow-hidden bg-[radial-gradient(120%_90%_at_85%_0%,rgba(224,35,31,0.38),transparent_55%),linear-gradient(180deg,#991b1b_0%,#7f1d1d_48%,#2a0605_88%,rgba(13,5,5,0)_100%)]"
        >
          <div className="hero-sheen absolute inset-0" />
          <Scale className="hero-legal-icon float-a absolute right-6 top-16 h-14 w-14 text-white/15" />
          <Landmark className="hero-legal-icon float-b absolute right-24 top-36 h-10 w-10 text-white/10" />
          <Gavel className="hero-legal-icon float-c absolute left-5 top-40 h-9 w-9 text-white/10" />
          <BookOpen className="hero-legal-icon float-a absolute right-10 top-56 h-8 w-8 text-white/10" />
        </div>

        <div className="relative z-10 flex flex-1 flex-col px-[18px] pb-[max(1rem,var(--sai-bottom,0px))] pt-[max(0.75rem,var(--sai-top,0px))] sm:px-6 [@media(max-height:780px)]:pb-3">
          <header className="flex items-center justify-between gap-4 pt-1">
            <p className="text-[19px] font-semibold tracking-tight">Plano completo</p>
            <button
              type="button"
              onClick={onClose}
              aria-label="Fechar"
              className="-mr-1 flex h-10 w-10 items-center justify-center rounded-full text-white transition hover:bg-white/10 active:scale-95"
            >
              <X className="h-6 w-6" strokeWidth={2.2} />
            </button>
          </header>

          <p className="mt-3 text-[15px] font-medium leading-snug text-white/95 [@media(max-height:780px)]:mt-2">
            {title ? `${title} faz parte do plano completo.` : context.contextLine}
          </p>

          <div aria-hidden="true" className="mt-3 flex gap-1.5">
            {Array.from({ length: 8 }).map((_, index) => (
              <span key={index} className="h-[3px] flex-1 overflow-hidden rounded-full bg-white/25">
                <span
                  className="block h-full rounded-full bg-white"
                  style={{ width: index < 2 ? '100%' : index === 2 ? '45%' : '0%' }}
                />
              </span>
            ))}
          </div>

          <h1 className="mt-4 font-display text-[27px] font-extrabold leading-[1.08] tracking-tight sm:text-[30px] [@media(max-height:780px)]:mt-3 [@media(max-height:780px)]:text-[24px]">
            {context.headline}
          </h1>

          {usageLabel && (
            <p className="mt-3 inline-flex w-fit items-center gap-2 rounded-full border border-white/15 bg-black/25 px-3 py-1.5 text-xs font-semibold text-white/90">
              <span className="h-2 w-2 rounded-full bg-[#e0231f]" />
              {usageLabel}
            </p>
          )}

          <section aria-label="Prévia do recurso" className="mt-4 rounded-[22px] bg-[#1a0d0d]/95 p-4 shadow-[0_18px_45px_rgba(0,0,0,0.35)] [@media(max-height:780px)]:mt-3 [@media(max-height:780px)]:p-3">
            <div>
              <div className="flex items-center gap-2.5">
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-[#e0231f]/15 text-[#f87171]">
                  <PreviewIcon className="h-4.5 w-4.5" />
                </span>
                <h2 className="font-display text-[18px] font-extrabold leading-tight">{context.previewTitle}</h2>
              </div>
              <p className="mt-2 text-[14px] leading-relaxed text-white/88 [@media(max-height:780px)]:text-[13px] [@media(max-height:780px)]:leading-snug">
                {description && feature === 'default' ? description : context.previewBody}
              </p>
            </div>

            <div className="mt-3 flex items-center gap-3 rounded-2xl bg-white/[0.07] px-3 py-2.5 [@media(max-height:780px)]:mt-2 [@media(max-height:780px)]:py-2">
              <audio
                ref={audioRef}
                src={PREMIUM_AUDIO_URL}
                preload="none"
                onTimeUpdate={(event) => {
                  const el = event.currentTarget;
                  if (el.duration > 0) setAudioProgress(el.currentTime / el.duration);
                }}
                onEnded={() => { setAudioPlaying(false); setAudioProgress(0); }}
                onPause={() => setAudioPlaying(false)}
                onPlay={() => setAudioPlaying(true)}
              />
              <button
                type="button"
                onClick={() => void toggleAudio()}
                aria-label={audioPlaying ? 'Pausar áudio dos benefícios' : 'Ouvir os benefícios do Premium'}
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#e0231f] text-white transition active:scale-95"
              >
                {audioPlaying
                  ? <Pause className="h-5 w-5 fill-current" />
                  : <Play className="ml-0.5 h-5 w-5 fill-current" />}
              </button>
              <div className="min-w-0 flex-1">
                <p className="truncate text-[12px] font-semibold tracking-tight text-white/92">
                  {audioPlaying ? 'Ouvindo os benefícios do Premium' : 'Ouça os benefícios do Premium'}
                </p>
                <div aria-hidden="true" className="mt-1.5 flex h-6 items-center gap-[3px] overflow-hidden">
                  {WAVE_BARS.map((height, index) => (
                    <span
                      key={index}
                      className={`w-[3px] shrink-0 rounded-full transition-colors ${
                        audioProgress > 0 && index / WAVE_BARS.length <= audioProgress
                          ? 'bg-[#e0231f]'
                          : 'bg-white/35'
                      }`}
                      style={{ height }}
                    />
                  ))}
                </div>
              </div>
              <Volume2 className="h-5 w-5 shrink-0 text-white/75" />
            </div>
          </section>

          <div className="mt-6 space-y-2.5 [@media(max-height:780px)]:mt-5">
            <button
              type="button"
              onClick={() => selectPlan('anual')}
              aria-pressed={annualSelected}
              className={`relative w-full rounded-[20px] border-2 py-3.5 pl-[52px] pr-4 text-left transition active:scale-[0.995] ${
                annualSelected
                  ? 'border-[#e0231f] bg-[linear-gradient(135deg,rgba(153,27,27,0.72),rgba(42,6,5,0.92))]'
                  : 'border-white/15 bg-white/[0.04]'
              }`}
            >
              {trialAvailable && (
                <span className="absolute -top-3 left-9 inline-flex items-center gap-1.5 rounded-full border border-[#e0231f]/50 bg-[#450a0a] px-3 py-1 text-[13px] font-bold text-white shadow-lg">
                  <Gift className="h-3.5 w-3.5" />
                  3 dias grátis
                </span>
              )}
              <span
                aria-hidden="true"
                className={`absolute left-4 top-1/2 flex h-6 w-6 -translate-y-1/2 items-center justify-center rounded-full border-2 ${
                  annualSelected ? 'border-[#e0231f]' : 'border-white/45'
                }`}
              >
                {annualSelected && <span className="h-3 w-3 rounded-full bg-[#e0231f]" />}
              </span>
              <span className="flex items-center gap-3">
                <span className="min-w-0 flex-1">
                  <span className="flex flex-nowrap items-center gap-2">
                    <span className="font-display text-[19px] font-extrabold">Anual</span>
                    {discount > 0 && (
                      <span className="whitespace-nowrap rounded-md bg-[#e0231f] px-1.5 py-0.5 text-[11px] font-extrabold text-[#ffffff]">
                        {discount}% de desconto
                      </span>
                    )}
                  </span>
                  {savings > 0 && (
                    <span className="mt-1 block text-[14px] font-semibold leading-snug text-[#fca5a5]">
                      Economize {formatMoney(savings, currencyCode)} por ano
                    </span>
                  )}
                  <span className="mt-0.5 block text-[13px] text-white/72">
                    Equivale a {formatMoney(annualValue / 12, currencyCode)} por mês
                  </span>
                </span>
                <span className="shrink-0 text-right">
                  {monthlyYearValue > annualValue && (
                    <span className="block text-[13px] font-semibold text-white/55 line-through">
                      {formatMoney(monthlyYearValue, currencyCode)}
                    </span>
                  )}
                  <span className="block whitespace-nowrap font-display text-[25px] font-extrabold leading-none tracking-tight">
                    {annualLabel}
                  </span>
                  <span className="mt-1 block text-[12px] text-white/65">por ano</span>
                </span>
              </span>
            </button>

            <button
              type="button"
              onClick={() => selectPlan('mensal')}
              aria-pressed={!annualSelected}
              className={`w-full rounded-[20px] border-2 px-4 py-3 text-left transition active:scale-[0.995] ${
                !annualSelected
                  ? 'border-[#e0231f] bg-[linear-gradient(135deg,rgba(153,27,27,0.55),rgba(42,6,5,0.92))]'
                  : 'border-white/15 bg-white/[0.04]'
              }`}
            >
              <span className="flex items-center gap-3">
                <span
                  aria-hidden="true"
                  className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full border-2 ${
                    !annualSelected ? 'border-[#e0231f]' : 'border-white/45'
                  }`}
                >
                  {!annualSelected && <span className="h-3 w-3 rounded-full bg-[#e0231f]" />}
                </span>
                <span className="flex-1 font-display text-[18px] font-bold">Mensal</span>
                <span className="shrink-0 text-right">
                  <span className="block font-display text-[26px] font-extrabold leading-none tracking-tight">
                    {monthlyLabel}
                  </span>
                  <span className="mt-1 block text-[12px] text-white/65">por mês</span>
                </span>
              </span>
            </button>
          </div>

          {nativeBilling && loadingProducts && (
            <p className="mt-3 flex items-center justify-center gap-2 text-center text-xs text-white/65">
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
              Confirmando preço e teste na Google Play...
            </p>
          )}
          {nativeBilling && productsError && !loadingProducts && (
            <button
              type="button"
              onClick={() => void loadProducts()}
              className="mt-3 text-center text-xs font-semibold text-[#fca5a5] underline-offset-4 hover:underline"
            >
              {productsError} Toque para tentar de novo.
            </button>
          )}

          <div className="mt-auto pt-4 [@media(max-height:780px)]:pt-3">
            {(onListenExample || onLibraryExample) && (
              <button
                type="button"
                onClick={onListenExample ?? onLibraryExample}
                className="mb-3 w-full py-1 text-center text-[13px] font-semibold text-white/80 underline-offset-4 hover:underline"
              >
                {onListenExample ? 'Ouvir demonstração gratuita' : 'Ler demonstração gratuita'}
              </button>
            )}

            <button
              type="button"
              onClick={() => void handlePurchase()}
              disabled={purchasing || loadingProducts}
              className="flex h-[54px] w-full [@media(max-height:780px)]:h-[50px] items-center justify-center gap-2 rounded-[18px] bg-[#e0231f] px-4 font-display text-[17px] font-extrabold text-[#ffffff] shadow-[0_14px_34px_rgba(224,35,31,0.32)] transition hover:brightness-105 active:scale-[0.99] disabled:cursor-wait disabled:opacity-70"
            >
              {purchasing || loadingProducts ? <Loader2 className="h-5 w-5 animate-spin" /> : null}
              {ctaLabel}
            </button>

            <p className="mx-auto mt-2 max-w-[390px] text-center text-[12px] leading-relaxed text-white/72">
              {legalText}
            </p>

            {nativeBilling && (
              <div className="mt-2 flex items-center justify-center gap-5 text-[12.5px] font-semibold text-white/72">
                <button
                  type="button"
                  onClick={() => void handleRestore()}
                  disabled={restoring}
                  className="inline-flex items-center gap-1.5 py-1 underline-offset-4 hover:text-white hover:underline disabled:opacity-60"
                >
                  {restoring ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <RotateCw className="h-3.5 w-3.5" />}
                  Restaurar compras
                </button>
                <button
                  type="button"
                  onClick={() => void openManageSubscriptions()}
                  className="py-1 underline-offset-4 hover:text-white hover:underline"
                >
                  Gerenciar assinatura
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
