import { useState, useEffect, useRef, useMemo, lazy, Suspense } from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { Bell, Menu as MenuIcon, Layers, Clock, Eye, Lightbulb, ScrollText, Quote, Search, ArrowRight, Scale, Gavel, Landmark } from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';
import { useProfileSummary } from '@/hooks/useProfileSummary';
import heroEstudanteImg from '@/assets/covers/hero-advogados-tribunal.webp';
import HeroAnimatedWave from './HeroAnimatedWave';
import HomeBrandBanner from './HomeBrandBanner';

import NotificationsSheet, { useUnreadNotifCount } from './NotificationsSheet';
import SearchOverlay from './SearchOverlay';
import RecentesOverlay from './RecentesOverlay';
import { pushRecente, getRecentes, LEIS_RECENTES_EVENT, formatFriendlyLeiName } from '@/lib/leisRecentes';
import { leiToSlug, tipoToSlug, leiPath } from '@/lib/legislacaoSlugs';
import { getLeiColor, shade } from '@/lib/leiTheme';
import { prefetchHeroRoutesIdle } from '@/lib/routePrefetch';
import { LEIS_CATALOG } from '@/data/leisCatalog';
import { useHomeCuriosidades } from '@/hooks/useHomeCuriosidades';

const SideMenu = lazy(() => import('./SideMenu'));

interface HomeHeaderHeroProps {
  onSearchOpenChange?: (open: boolean) => void;
  onOpenMenu?: () => void;
  onOpenSearch?: () => void;
}

const HomeHeaderHero = ({ onSearchOpenChange, onOpenMenu, onOpenSearch }: HomeHeaderHeroProps = {}) => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { data: profileSummary } = useProfileSummary();
  const [menuOpen, setMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [recentesOpen, setRecentesOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const unreadCount = useUnreadNotifCount();

  const perfilLabel = useMemo(() => {
    const summary = profileSummary as any;
    if (summary?.perfilContexto) return String(summary.perfilContexto);
    if (Array.isArray(summary?.perfilTipos) && summary.perfilTipos.length > 0) {
      const mapa: Record<string, string> = {
        faculdade: 'Estudante de Direito',
        oab: 'Concurseiro OAB',
        concurso: 'Concurseiro',
        advogado: 'Advogado(a)',
      };
      return mapa[summary.perfilTipos[0]] || 'Estudante de Direito';
    }
    return '';
  }, [profileSummary]);

  useEffect(() => {
    prefetchHeroRoutesIdle();
  }, []);

  useEffect(() => {
    onSearchOpenChange?.(searchOpen);
  }, [searchOpen, onSearchOpenChange]);

  const handleOpenMenu = () => {
    if (onOpenMenu) {
      onOpenMenu();
    } else {
      setMenuOpen(true);
    }
  };

  const handleOpenSearch = () => {
    if (onOpenSearch) {
      onOpenSearch();
    } else {
      setSearchOpen(true);
    }
  };

  useEffect(() => {
    const onOpen = () => handleOpenSearch();
    window.addEventListener('vacatio:open-search', onOpen);
    return () => window.removeEventListener('vacatio:open-search', onOpen);
  }, []);

  return (
    <>
      {/* Shell sólido, opaco e com blindagem contra culling e overscroll — amarelo ouro elegante */}
      <div
        className="bg-hero-panel-yellow relative overflow-hidden rounded-b-[2rem] pt-[var(--sai-top,0px)] flex flex-col z-20 shadow-xl min-h-[calc(250px+var(--sai-top,0px))] sm:min-h-[calc(265px+var(--sai-top,0px))]"
        style={{
          transform: 'translateZ(0)',
          backgroundColor: '#1C1C1E',
        }}
      >
        {/* Blindagem de overscroll superior contra vazamento do fundo */}
        <div
          className="pointer-events-none absolute -top-[1200px] left-0 right-0 h-[1200px] z-0"
          style={{ backgroundColor: '#1C1C1E' }}
          aria-hidden="true"
        />

        {/* Imagem de Capa do Painel do Início (imagem inteira) */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none z-0">
          <img
            src="/images/hero-themis-v4.jpg"
            alt=""
            aria-hidden="true"
            loading="eager"
            decoding="async"
            fetchPriority="high"
            className="w-full h-full object-cover object-right-top select-none"
          />
        </div>

        {/* Feixes de luz volumétricos, brasas luminosas e horizonte carmesim no lugar da onda */}
        <div className="absolute inset-0 pointer-events-none overflow-hidden z-[5]">
          {/* Brilho de horizonte carmesim intenso na base */}
          <div
            className="absolute inset-x-0 bottom-0 h-32 bg-gradient-to-t from-[#e61942]/75 via-[#870a20]/35 to-transparent"
          />
          <motion.div
            animate={{ opacity: [0.65, 1, 0.65], scaleX: [0.95, 1.05, 0.95] }}
            transition={{ duration: 3.8, repeat: Infinity, ease: 'easeInOut' }}
            className="absolute inset-x-4 bottom-0 h-[3px] rounded-full bg-gradient-to-r from-transparent via-[#ff4d6d] to-transparent shadow-[0_0_24px_6px_rgba(230,25,66,0.85)]"
          />

          {/* Feixes de luz diagonais impactantes */}
          <motion.div
            animate={{ opacity: [0.28, 0.55, 0.28], x: [-14, 14, -14] }}
            transition={{ duration: 6.5, repeat: Infinity, ease: 'easeInOut' }}
            className="absolute -bottom-8 left-[10%] w-44 h-64 bg-gradient-to-t from-[#ff2e58]/45 via-[#fb7185]/20 to-transparent rotate-[20deg] blur-xl"
          />
          <motion.div
            animate={{ opacity: [0.22, 0.48, 0.22], x: [12, -12, 12] }}
            transition={{ duration: 7.5, repeat: Infinity, ease: 'easeInOut' }}
            className="absolute -bottom-8 right-[14%] w-40 h-60 bg-gradient-to-t from-[#f59e0b]/35 via-[#e61942]/20 to-transparent -rotate-[18deg] blur-xl"
          />

          {/* Ícones jurídicos com traços finos e posições variadas subindo no brilho da base */}
          {[
            { Icon: Scale, left: '11%', drift: 10, delay: 0.1, dur: 6.2, size: 26, color: '#ff4d6d' },
            { Icon: Gavel, left: '31%', drift: -12, delay: 1.9, dur: 6.8, size: 24, color: '#fbbf24' },
            { Icon: Landmark, left: '53%', drift: 8, delay: 0.7, dur: 6.4, size: 26, color: '#fda4af' },
            { Icon: ScrollText, left: '72%', drift: -10, delay: 2.6, dur: 7.0, size: 24, color: '#fbbf24' },
            { Icon: Scale, left: '88%', drift: -8, delay: 1.3, dur: 6.5, size: 22, color: '#fda4af' },
          ].map(({ Icon, left, drift, delay, dur, size, color }, idx) => (
            <motion.div
              key={`legal-icon-${idx}`}
              initial={{ y: 18, x: 0, opacity: 0, rotate: -6, scale: 0.85 }}
              animate={{
                y: [-2, -92],
                x: [0, drift, -drift * 0.5],
                opacity: [0, 0.9, 0],
                rotate: [-6, 6],
                scale: [0.85, 1.02, 0.92],
              }}
              transition={{
                duration: dur,
                delay,
                repeat: Infinity,
                ease: 'easeOut',
              }}
              style={{
                left,
                bottom: '8px',
                color,
                filter: `drop-shadow(0 0 10px ${color})`,
              }}
              className="absolute"
            >
              <Icon style={{ width: size, height: size }} strokeWidth={1.1} />
            </motion.div>
          ))}

          {/* Partículas / brasas luminosas subindo */}
          {[
            { left: '12%', size: 4, delay: 0, dur: 3.8, color: '#fda4af' },
            { left: '24%', size: 3.5, delay: 0.9, dur: 4.4, color: '#fbbf24' },
            { left: '38%', size: 4.5, delay: 0.4, dur: 4.0, color: '#fb7185' },
            { left: '52%', size: 3.5, delay: 1.4, dur: 4.8, color: '#fde68a' },
            { left: '66%', size: 4, delay: 0.7, dur: 4.1, color: '#fda4af' },
            { left: '78%', size: 3.5, delay: 1.9, dur: 4.5, color: '#fbbf24' },
            { left: '89%', size: 3, delay: 1.2, dur: 4.2, color: '#fb7185' },
          ].map((p, idx) => (
            <motion.span
              key={idx}
              initial={{ y: 20, opacity: 0 }}
              animate={{ y: [-4, -110], opacity: [0, 0.95, 0] }}
              transition={{
                duration: p.dur,
                delay: p.delay,
                repeat: Infinity,
                ease: 'easeOut',
              }}
              style={{
                left: p.left,
                bottom: '6px',
                width: p.size,
                height: p.size,
                backgroundColor: p.color,
                boxShadow: `0 0 8px 2px ${p.color}`,
              }}
              className="absolute rounded-full"
            />
          ))}
        </div>

        {/* Botões de Notificação e Menu flutuantes no topo direito */}
        <header className="absolute top-0 right-0 left-0 z-20 pt-[calc(0.75rem+var(--sai-top,var(--sai-top)))] md:pt-[calc(1rem+var(--sai-top,var(--sai-top)))] lg:pt-[calc(1.5rem+var(--sai-top,var(--sai-top)))] pointer-events-none">
          <div className="pointer-events-auto px-4 pb-2 pt-2 flex justify-end">
            <button
              onClick={handleOpenMenu}
              aria-label="Abrir menu"
              className="grid w-11 h-11 sm:w-12 sm:h-12 shrink-0 place-items-center rounded-full bg-[#4a0512]/80 border border-[#ff4d6d]/30 text-white backdrop-blur-md shadow-lg transition-colors hover:bg-[#690718]/90 active:scale-95"
            >
              <MenuIcon className="w-5 h-5 sm:w-6 sm:h-6" strokeWidth={2.2} />
            </button>
          </div>
        </header>

        {/* Botão de Notificação alinhado na parte de baixo do painel */}
        <button
          onClick={() => setNotifOpen(true)}
          aria-label={`Abrir notificações${unreadCount > 0 ? ` (${unreadCount} não lidas)` : ''}`}
          className="absolute bottom-6 right-4 z-20 grid w-11 h-11 sm:w-12 sm:h-12 shrink-0 place-items-center rounded-full bg-[#4a0512]/80 border border-[#ff4d6d]/30 text-white backdrop-blur-md shadow-lg transition-colors hover:bg-[#690718]/90 active:scale-95"
        >
          <Bell className="w-5 h-5 sm:w-6 sm:h-6" strokeWidth={2.2} />
          {unreadCount > 0 && (
            <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-primary text-white text-[10px] font-bold leading-none flex items-center justify-center border border-neutral-900 shadow">
              {unreadCount > 99 ? '99+' : unreadCount}
            </span>
          )}
        </button>

        {/* Conteúdo: Logo e Marca à esquerda */}
        <div className="relative z-10 pt-8 sm:pt-10 pb-6 flex-1 flex flex-col justify-start min-h-[100px]">
          <HomeBrandBanner perfilLabel={perfilLabel} />
        </div>
      </div>

      <Suspense fallback={null}>
        {!onOpenMenu && menuOpen && <SideMenu open={menuOpen} onClose={() => setMenuOpen(false)} />}
        {notifOpen && <NotificationsSheet open={notifOpen} onClose={() => setNotifOpen(false)} />}
        {!onOpenSearch && (
          <SearchOverlay
            open={searchOpen}
            onClose={() => setSearchOpen(false)}
            onSelectLei={(lei) => {
              setSearchOpen(false);
              const slug = leiToSlug({ id: lei.leiId, nome: lei.nome });
              const base = `/legislacao/${tipoToSlug(lei.tipo)}/${slug}`;
              navigate(lei.artigoNumero ? `${base}/${encodeURIComponent(lei.artigoNumero)}` : base);
            }}
          />
        )}
        <RecentesOverlay
          open={recentesOpen}
          onClose={() => setRecentesOpen(false)}
          onSelectLei={(lei) => {
            setRecentesOpen(false);
            pushRecente(lei);
            navigate(`/legislacao/${tipoToSlug(lei.tipo)}/${leiToSlug({ id: lei.leiId, nome: lei.nome })}`);
          }}
        />
      </Suspense>
    </>
  );
};

export const TIME_KEY = 'tempo_no_app_segundos';
export const DAILY_GOAL_SECONDS = 60 * 60;

export type CardItem =
  | {
      type: 'stat';
      icon: React.ElementType;
      label: string;
      getValue: () => string;
      subtitle: string;
    }
  | {
      type: 'quote';
      icon: React.ElementType;
      label: string;
      frase: string;
      autor: string;
    }
  | {
      type: 'curiosity';
      icon: React.ElementType;
      label: string;
      texto: string;
    }
  | {
      type: 'termo';
      icon: React.ElementType;
      label: string;
      termo: string;
      significado: string;
    }
  | {
      type: 'db-curiosity';
      icon: React.ElementType;
      label: string;
      texto: string;
      cor: string;
      imagem_url: string | null;
    };

export const PHILOSOPHER_QUOTES = [
  { frase: 'Onde não há lei, não há liberdade.', autor: 'Aristóteles' },
  { frase: 'A justiça é a alma da sociedade.', autor: 'Platão' },
  { frase: 'A justiça é a constante vontade de dar a cada um o que lhe é devido.', autor: 'Ulpiano' },
  { frase: 'A lei deve ser a razão do governo.', autor: 'Montesquieu' },
  { frase: 'Justiça é a virtude que ordena a sociedade.', autor: 'Cícero' },
  { frase: 'Sem justiça, o Estado não passa de uma grande quadrilha.', autor: 'Santo Agostinho' },
  { frase: 'O direito é a vontade geral manifestada nas leis.', autor: 'Rousseau' },
  { frase: 'A liberdade consiste em fazer tudo o que as leis permitem.', autor: 'Montesquieu' },
  { frase: 'A injustiça em qualquer lugar é uma ameaça à justiça em todo lugar.', autor: 'Martin Luther King' },
  { frase: 'A justiça atrasada não é justiça, senão injustiça qualificada e manifesta.', autor: 'Rui Barbosa' },
  { frase: 'O direito não socorre aos que dormem.', autor: 'Brocardo latino' },
  { frase: 'Dura lex, sed lex — a lei é dura, mas é a lei.', autor: 'Ulpiano' },
  { frase: 'Fiat justitia, ruat caelum — faça-se justiça, ainda que caiam os céus.', autor: 'Sêneca' },
  { frase: 'Todo poder emana do povo.', autor: 'Rousseau' },
  { frase: 'O homem é um animal político por natureza.', autor: 'Aristóteles' },
  { frase: 'A pena deve ser proporcional ao crime.', autor: 'Beccaria' },
  { frase: 'É melhor prevenir os crimes do que puni-los.', autor: 'Cesare Beccaria' },
  { frase: 'Não há crime sem lei anterior que o defina.', autor: 'Feuerbach' },
  { frase: 'A liberdade de um termina onde começa a do outro.', autor: 'John Stuart Mill' },
  { frase: 'A propriedade é um roubo.', autor: 'Proudhon' },
];

export const LEGAL_CURIOSITIES = [
  { texto: 'A Constituição Federal de 1988 é a 7ª da história do Brasil.' },
  { texto: 'O Código Civil brasileiro atual tem 2.046 artigos e entrou em vigor em 2003.' },
  { texto: 'A OAB foi criada em 1930, meses antes da Revolução.' },
  { texto: 'O Código Penal vigente foi sancionado em 1940 por Getúlio Vargas.' },
  { texto: 'O STF foi criado em 1891, junto com a primeira República.' },
  { texto: 'A Lei Maria da Penha leva o nome da farmacêutica Maria da Penha Maia Fernandes.' },
  { texto: 'A CLT foi assinada em 1º de maio de 1943 e ainda está em vigor.' },
  { texto: 'A Constituição de 1988 é chamada de "Constituição Cidadã" por Ulysses Guimarães.' },
  { texto: 'Habeas Corpus significa literalmente "que tenhas o teu corpo".' },
  { texto: 'O Brasil já teve 7 Constituições: 1824, 1891, 1934, 1937, 1946, 1967 e 1988.' },
  { texto: 'A Lei Áurea (1888) tem apenas 2 artigos — uma das mais curtas do Brasil.' },
  { texto: 'O júri popular está previsto na Constituição desde 1822.' },
  { texto: 'O Código de Defesa do Consumidor é de 1990 (Lei 8.078).' },
  { texto: 'A Lei da Ficha Limpa (2010) surgiu por iniciativa popular com 1,6 milhão de assinaturas.' },
  { texto: 'O voto feminino no Brasil foi conquistado em 1932.' },
  { texto: 'A pena de morte é proibida no Brasil, salvo em caso de guerra declarada.' },
  { texto: 'O Marco Civil da Internet (Lei 12.965/2014) foi pioneiro no mundo.' },
  { texto: 'O Estatuto da Criança e do Adolescente (ECA) é de 1990.' },
  { texto: 'A Lei de Introdução às Normas do Direito Brasileiro (LINDB) é de 1942.' },
  { texto: 'O CPC atual entrou em vigor em 2016, substituindo o de 1973.' },
  { texto: 'Rui Barbosa é chamado de "Águia de Haia" por sua atuação na Conferência da Paz de 1907.' },
  { texto: 'A LGPD (Lei Geral de Proteção de Dados) entrou em vigor em 2020.' },
  { texto: 'O Tribunal do Júri no Brasil julga apenas crimes dolosos contra a vida.' },
  { texto: 'A Lei Seca brasileira (Lei 11.705/2008) reduziu em 40% as mortes no trânsito.' },
  { texto: 'A Constituição de 1824 foi outorgada por Dom Pedro I e durou 65 anos.' },
];

export const TERMOS_JURIDICOS = [
  { termo: 'Ab initio', significado: 'Desde o início.' },
  { termo: 'Ad hoc', significado: 'Para uma finalidade específica.' },
  { termo: 'Data venia', significado: 'Com o devido respeito.' },
  { termo: 'De cujus', significado: 'Pessoa falecida cuja sucessão se discute.' },
  { termo: 'Erga omnes', significado: 'Que produz efeitos contra todos.' },
  { termo: 'Ex tunc', significado: 'Efeito retroativo, desde então.' },
  { termo: 'Ex nunc', significado: 'Efeito a partir de agora, sem retroagir.' },
  { termo: 'Habeas Data', significado: 'Ação para acessar/corrigir informações pessoais em registros públicos.' },
  { termo: 'In dubio pro reo', significado: 'Na dúvida, decide-se em favor do réu.' },
  { termo: 'Inter partes', significado: 'Efeito que vale apenas entre as partes envolvidas.' },
  { termo: 'Litispendência', significado: 'Existência de duas ações idênticas em curso.' },
  { termo: 'Mandado de Segurança', significado: 'Ação que protege direito líquido e certo contra ato de autoridade.' },
  { termo: 'Nulla poena sine lege', significado: 'Não há pena sem lei anterior que a defina.' },
  { termo: 'Pacta sunt servanda', significado: 'Os pactos devem ser cumpridos.' },
  { termo: 'Res judicata', significado: 'Coisa julgada — decisão da qual não cabe mais recurso.' },
  { termo: 'Sub judice', significado: 'Assunto que ainda está sendo julgado.' },
  { termo: 'Ubi lex non distinguit', significado: 'Onde a lei não distingue, não cabe ao intérprete distinguir.' },
  { termo: 'Vacatio legis', significado: 'Período entre a publicação e a entrada em vigor da lei.' },
  { termo: 'Amicus curiae', significado: '"Amigo da corte" — terceiro que auxilia o tribunal.' },
  { termo: 'Bis in idem', significado: 'Punir alguém duas vezes pelo mesmo fato.' },
  { termo: 'Caput', significado: 'Cabeça do artigo — parte principal antes dos parágrafos.' },
  { termo: 'Culpa in vigilando', significado: 'Culpa por falta de vigilância.' },
  { termo: 'Dolo', significado: 'Vontade consciente de praticar o ato ilícito.' },
  { termo: 'Fumus boni iuris', significado: 'Fumaça do bom direito — plausibilidade do direito alegado.' },
  { termo: 'Periculum in mora', significado: 'Perigo na demora — risco de dano pelo atraso.' },
];

export const RotatingStatCard = ({ wide = false }: { wide?: boolean } = {}) => {
  const { items: dbCuriosidades } = useHomeCuriosidades();
  const [seconds, setSeconds] = useState<number>(() => {
    if (typeof window === 'undefined') return 0;
    const raw = Number(localStorage.getItem(TIME_KEY) || '0');
    return Number.isFinite(raw) && raw > 0 ? raw : 0;
  });
  const secondsRef = useRef(seconds);
  secondsRef.current = seconds;

  useEffect(() => {
    const tick = setInterval(() => setSeconds((s) => s + 1), 1000);
    const persist = setInterval(() => {
      try { localStorage.setItem(TIME_KEY, String(secondsRef.current)); } catch {}
    }, 5000);
    const flush = () => { try { localStorage.setItem(TIME_KEY, String(secondsRef.current)); } catch {} };
    const onVis = () => { if (document.visibilityState === 'hidden') flush(); };
    document.addEventListener('visibilitychange', onVis);
    window.addEventListener('beforeunload', flush);
    return () => {
      clearInterval(tick);
      clearInterval(persist);
      document.removeEventListener('visibilitychange', onVis);
      window.removeEventListener('beforeunload', flush);
      flush();
    };
  }, []);

  const totalMinutes = Math.floor(seconds / 60);
  const displayTime =
    totalMinutes < 60
      ? `${totalMinutes}:${(seconds % 60).toString().padStart(2, '0')}`
      : `${Math.floor(totalMinutes / 60)}h ${(totalMinutes % 60).toString().padStart(2, '0')}min`;
  const pct = Math.min(100, (seconds / DAILY_GOAL_SECONDS) * 100);

  const totalLeis = LEIS_CATALOG.length.toLocaleString('pt-BR');

  const [artigosVistos, setArtigosVistos] = useState(() => {
    if (typeof window === 'undefined') return 0;
    return Number(localStorage.getItem('artigos_vistos') || '0');
  });
  useEffect(() => {
    const sync = () => setArtigosVistos(Number(localStorage.getItem('artigos_vistos') || '0'));
    const t = setInterval(sync, 3000);
    window.addEventListener('focus', sync);
    return () => { clearInterval(t); window.removeEventListener('focus', sync); };
  }, []);

  const artigosSubtitle =
    artigosVistos === 0
      ? 'Abra um artigo para começar'
      : artigosVistos < 10
        ? 'Bom começo, continue!'
        : artigosVistos < 50
          ? 'Você está evoluindo 🔥'
          : artigosVistos < 200
            ? 'Estudante dedicado'
            : 'Referência em conhecimento';

  const baseItems: CardItem[] = [
    {
      type: 'stat',
      icon: Layers,
      label: 'Leis no acervo',
      getValue: () => totalLeis,
      subtitle: 'sempre atualizadas',
    },
    {
      type: 'stat',
      icon: Clock,
      label: 'Tempo de estudo',
      getValue: () => displayTime,
      subtitle: 'meta diária 1h',
    },
    {
      type: 'stat',
      icon: Eye,
      label: 'Artigos visualizados',
      getValue: () => artigosVistos.toLocaleString('pt-BR'),
      subtitle: artigosSubtitle,
    },
    ...PHILOSOPHER_QUOTES.map((q): CardItem => ({
      type: 'quote',
      icon: Quote,
      label: 'Pensamento jurídico',
      frase: q.frase,
      autor: q.autor,
    })),
    ...LEGAL_CURIOSITIES.map((c): CardItem => ({
      type: 'curiosity',
      icon: Lightbulb,
      label: 'Curiosidade jurídica',
      texto: c.texto,
    })),
    ...TERMOS_JURIDICOS.map((t): CardItem => ({
      type: 'termo',
      icon: ScrollText,
      label: 'Termo jurídico',
      termo: t.termo,
      significado: t.significado,
    })),
    ...dbCuriosidades.map((c): CardItem => ({
      type: 'db-curiosity',
      icon: Lightbulb,
      label: 'Curiosidade',
      texto: c.texto,
      cor: c.cor,
      imagem_url: c.imagem_url,
    })),
  ];

  const items = baseItems;

  const IDX_KEY = 'home_stat_card_idx';
  const [idx, setIdx] = useState(() => {
    if (typeof window === 'undefined') return 0;
    const raw = Number(localStorage.getItem(IDX_KEY) || '0');
    const next = (Number.isFinite(raw) ? raw : 0) % baseItems.length;
    try { localStorage.setItem(IDX_KEY, String((next + 1) % baseItems.length)); } catch {}
    return next;
  });
  useEffect(() => {
    const it = setInterval(() => setIdx((i) => {
      const n = (i + 1) % items.length;
      try { localStorage.setItem(IDX_KEY, String((n + 1) % items.length)); } catch {}
      return n;
    }), 10000);
    return () => clearInterval(it);
  }, [items.length]);

  const renderCard = (item: CardItem, i: number, keyed = false) => {
    const Icon = item.icon;
    const isStat = item.type === 'stat';
    const isTempo = isStat && item.label === 'Tempo de estudo';
    const isDbCur = item.type === 'db-curiosity';
    const accent = isDbCur ? item.cor : undefined;
    return (
      <div
        key={keyed ? i : undefined}
        className={`relative ${wide ? 'min-h-[160px]' : 'w-[220px] sm:w-[245px] md:w-[280px] lg:w-[300px] aspect-[4/3.6]'} rounded-2xl bg-card border border-white/10 p-3.5 sm:p-4 md:p-5 backdrop-blur-md overflow-hidden shadow-xl shadow-black/40`}
        style={isDbCur ? { borderColor: `${accent}55` } : undefined}
      >
        <div
          className="absolute inset-0 bg-gradient-to-br from-primary/15 via-white/[0.03] to-transparent pointer-events-none"
          style={isDbCur ? { background: `linear-gradient(135deg, ${accent}20, transparent 60%)` } : undefined}
        />
        <div className="absolute -top-8 -right-8 w-28 h-28 rounded-full bg-primary/10 blur-2xl pointer-events-none" />
        <div className="absolute -bottom-10 -left-6 w-24 h-24 rounded-full bg-primary/5 blur-2xl pointer-events-none" />
        {isDbCur && item.imagem_url ? (
          <img
            src={item.imagem_url}
            alt=""
            aria-hidden
            className="absolute inset-0 w-full h-full object-contain object-right opacity-[0.28] pointer-events-none mix-blend-screen"
          />
        ) : (
          <Icon className="absolute -right-3 -bottom-3 w-24 h-24 text-primary/[0.06] pointer-events-none" strokeWidth={1.5} />
        )}

        <div className="relative h-full flex flex-col">
          <div className="flex items-center gap-2.5">
            <div className="relative w-10 h-10 shrink-0">
              {isTempo ? (
                <>
                  <svg viewBox="0 0 36 36" className="w-full h-full -rotate-90">
                    <circle cx="18" cy="18" r="15.5" fill="none" stroke="rgba(255,255,255,0.10)" strokeWidth="3" />
                    <circle
                      cx="18" cy="18" r="15.5" fill="none"
                      stroke="hsl(var(--primary))" strokeWidth="3" strokeLinecap="round"
                      strokeDasharray={`${pct * 0.97} 100`}
                      style={{ transition: 'stroke-dasharray 0.8s linear' }}
                    />
                  </svg>
                  <div className="absolute inset-0 flex items-center justify-center">
                    <Icon className="w-4 h-4 text-primary" />
                  </div>
                </>
              ) : isDbCur ? (
                <div
                  className="w-full h-full rounded-xl border flex items-center justify-center"
                  style={{ background: `${accent}22`, borderColor: `${accent}55` }}
                >
                  <Icon className="w-5 h-5" style={{ color: accent }} />
                </div>
              ) : (
                <div className="w-full h-full rounded-xl bg-primary/15 border border-primary/30 flex items-center justify-center">
                  <Icon className="w-5 h-5 text-primary" />
                </div>
              )}
            </div>
            <p
              className="font-body text-white/70 text-[10px] uppercase tracking-[0.14em] leading-tight flex-1 min-w-0"
              style={isDbCur ? { color: `${accent}dd` } : undefined}
            >
              {item.label}
            </p>
          </div>

          <div className="flex-1 flex flex-col justify-center min-w-0 mt-1">
            {isStat ? (
              <>
                <p className="font-display text-white text-[26px] sm:text-[28px] font-bold leading-none tabular-nums truncate">
                  {item.getValue()}
                </p>
                <p className="font-body text-white/60 text-[11px] leading-snug mt-1.5 line-clamp-2">
                  {item.subtitle}
                </p>
              </>
            ) : item.type === 'quote' ? (
              <div className="space-y-1">
                <p className="font-body text-white text-[13px] sm:text-[14px] leading-snug line-clamp-3">
                  “{item.frase}”
                </p>
                <p className="font-body text-primary/80 text-[11px] leading-tight">
                  — {item.autor}
                </p>
              </div>
            ) : item.type === 'termo' ? (
              <div className="space-y-1">
                <p className="font-display text-primary text-[15px] sm:text-[16px] font-bold leading-tight truncate">
                  {item.termo}
                </p>
                <p className="font-body text-white/85 text-[11.5px] leading-snug line-clamp-3">
                  {item.significado}
                </p>
              </div>
            ) : item.type === 'db-curiosity' ? (
              <p
                className="font-body text-white text-[13px] sm:text-[14px] leading-snug line-clamp-4 drop-shadow-[0_1px_4px_rgba(0,0,0,0.7)]"
                style={{ textShadow: `0 0 20px ${accent}22` }}
              >
                {item.texto}
              </p>
            ) : (
              <p className="font-body text-white text-[13px] sm:text-[14px] leading-snug line-clamp-4">
                {item.texto}
              </p>
            )}
          </div>

          <div className="flex items-end justify-between gap-2 mt-1">
            <div className="flex items-center gap-1.5 min-w-0">
              <ScrollText className="w-3 h-3 text-primary/70 shrink-0" />
              <p className="font-body text-white/50 text-[9px] sm:text-[10px] leading-tight truncate">
                {totalLeis} leis disponíveis
              </p>
            </div>
          </div>
        </div>
      </div>
    );
  };

  if (wide) {
    const looped = [...items, ...items];
    return (
      <div
        className="-mx-4 pl-10 pr-4 flex gap-3 overflow-x-auto snap-x snap-mandatory scroll-smooth [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        style={{ scrollPaddingLeft: '2.5rem', scrollPaddingRight: '1rem' }}
      >
        {looped.map((item, i) => (
          <div key={i} className="snap-start shrink-0 w-[82%]">
            {renderCard(item, i)}
          </div>
        ))}
      </div>
    );
  }

  const current = items[idx];
  return (
    <div key={idx} className="animate-in fade-in slide-in-from-right-3 duration-500">
      {renderCard(current, idx)}
    </div>
  );
};

export default HomeHeaderHero;
