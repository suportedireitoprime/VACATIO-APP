import { useState, useEffect, Suspense, useMemo, useCallback } from 'react';
import { lazyWithRetry as lazy } from '@/lib/lazyWithRetry';
import { useNavigate, useLocation } from 'react-router-dom';
import { useHotkeys } from 'react-hotkeys-hook';
import {
  Search,
  Bell,
  Heart,
  Clock,
  ChevronRight,
  BookOpen,
} from 'lucide-react';
import { useProfileSummary } from '@/hooks/useProfileSummary';
import HomeAmbientGlow from '@/components/vademecum/home/HomeAmbientGlow';
import HomeMaisAcessadosGrid from '@/components/vademecum/home/HomeMaisAcessadosGrid';
import HomeExplorarCatalogo from '@/components/vademecum/home/HomeExplorarCatalogo';
import HomeAreasDireitoSection from '@/components/vademecum/home/HomeAreasDireitoSection';
import FerramentasHomeCarousel from '@/components/vademecum/FerramentasHomeCarousel';
import NotificationsSheet, { useUnreadNotifCount } from '@/components/vademecum/NotificationsSheet';
import MenuFlutuanteInicio from '@/components/desktop/MenuFlutuanteInicio';
import ProfessorOverlay from '@/components/desktop/ProfessorOverlay';
import { HOME_SEARCH_TITLES } from '@/components/vademecum/home/homeConstants';
import { getLeiColor } from '@/lib/leiTheme';
import { LEIS_CATALOG } from '@/data/leisCatalog';
import {
  pushRecente,
  getRecentes,
  LEIS_RECENTES_EVENT,
  isUuidLike,
  type LeiRecente,
  formatFriendlyLeiName,
} from '@/lib/leisRecentes';
import { leiPath, leiToSlug, tipoToSlug } from '@/lib/legislacaoSlugs';
import { prefetchAllArtigos } from '@/services/legislacaoService';
import { prefetchResenha } from '@/services/atualizacaoService';
import { prefetchNoticias } from '@/services/noticiasService';
import { warmCoverCache } from '@/lib/coverLoader';
import { pickAsset } from '@/lib/assetUrl';
import logoVacatioAsset from '@/assets/logo-vacatio-v2.png.asset.json';
import logoVacatioBundled from '@/assets/bundled/logo-vacatio-v2.webp';

const logoVacatio = pickAsset(logoVacatioBundled, logoVacatioAsset.url);

const SearchOverlay = lazy(() => import('@/components/vademecum/SearchOverlay'));
const AssistenteOverlay = lazy(() => import('@/components/vademecum/AssistenteOverlay'));

const PERFIL_TIPO_LABELS: Record<string, string> = {
  faculdade: 'Estudante de Direito',
  oab: 'Concurseiro OAB',
  concurso: 'Concurseiro',
  advogado: 'Advogado(a)',
};

const DESKTOP_SEARCH_TITLE =
  HOME_SEARCH_TITLES[0] || 'Tudo do Direito, em segundos';

function formatParouNoArtigo(artigoNumero?: string | number | null): string {
  if (artigoNumero === null || artigoNumero === undefined) return '';
  const clean = String(artigoNumero).trim();
  if (!clean || isUuidLike(clean)) return '';
  if (/^(?:art|adct)/i.test(clean)) {
    return `Parou no ${clean}`;
  }
  return `Parou no Art. ${clean}`;
}

const IndexDesktop = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { data: profileSummary } = useProfileSummary();
  const unreadCount = useUnreadNotifCount();

  const [searchOpen, setSearchOpen] = useState(false);
  const [assistenteOpen, setAssistenteOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [professorOpen, setProfessorOpen] = useState(false);
  const [recentes, setRecentes] = useState<LeiRecente[]>([]);

  const perfilLabel = useMemo(() => {
    const summary = profileSummary as
      | { perfilContexto?: string; perfilTipos?: string[] }
      | undefined;
    if (summary?.perfilContexto) return String(summary.perfilContexto);
    if (Array.isArray(summary?.perfilTipos) && summary.perfilTipos.length > 0) {
      return PERFIL_TIPO_LABELS[summary.perfilTipos[0]] || 'Uso Profissional';
    }
    return 'Uso Profissional';
  }, [profileSummary]);

  useEffect(() => {
    // Só troca o estado se a lista mudou de verdade. Sem isso, voltar
    // para o início re-renderizava a Home inteira (catálogo, carrossel
    // e áreas) no mesmo frame da reexibição, somando à travada.
    const carregar = () =>
      setRecentes((prev) => {
        const next = getRecentes();
        return JSON.stringify(prev) === JSON.stringify(next) ? prev : next;
      });
    carregar();
    window.addEventListener(LEIS_RECENTES_EVENT, carregar);
    window.addEventListener('storage', carregar);
    window.addEventListener('focus', carregar);
    return () => {
      window.removeEventListener(LEIS_RECENTES_EVENT, carregar);
      window.removeEventListener('storage', carregar);
      window.removeEventListener('focus', carregar);
    };
  }, [location.pathname]);

  const handleOpenSearch = useCallback(() => {
    setSearchOpen(true);
  }, []);

  useEffect(() => {
    window.addEventListener('vacatio:open-search', handleOpenSearch);
    return () => window.removeEventListener('vacatio:open-search', handleOpenSearch);
  }, [handleOpenSearch]);

  // Limita a até 3 leis recentes únicas
  const ultimasRecentes = useMemo(() => {
    const seen = new Set<string>();
    const unique: LeiRecente[] = [];
    for (const r of recentes) {
      if (!r.leiId || seen.has(r.leiId)) continue;
      seen.add(r.leiId);
      unique.push(r);
      if (unique.length >= 3) break;
    }
    return unique;
  }, [recentes]);

  useHotkeys(
    'mod+k',
    (e) => {
      e.preventDefault();
      setSearchOpen(true);
    },
    { enableOnFormTags: true }
  );
  useHotkeys('escape', () => {
    setSearchOpen(false);
    setAssistenteOpen(false);
  });

  useEffect(() => {
    warmCoverCache();
  }, []);

  useEffect(() => {
    const win = window as unknown as {
      requestIdleCallback?: (cb: () => void, options?: { timeout: number }) => number;
      cancelIdleCallback?: (id: number) => void;
    };
    const ric: (cb: () => void) => number = win.requestIdleCallback
      ? (cb) => win.requestIdleCallback!(cb, { timeout: 6000 })
      : (cb) => window.setTimeout(cb, 4000);
    const id = ric(() => {
      prefetchAllArtigos(2, true);
      prefetchResenha();
      prefetchNoticias();
    });
    return () => {
      const cic = win.cancelIdleCallback;
      if (cic) cic(id);
      else window.clearTimeout(id);
    };
  }, []);

  const handleSearchSelectLei = (lei: {
    tipo: string;
    leiId: string;
    nome: string;
    descricao: string;
    tabela_nome: string;
    artigoNumero?: string;
  }) => {
    pushRecente({
      tipo: lei.tipo,
      leiId: lei.leiId,
      nome: lei.nome,
      descricao: lei.descricao,
      tabela_nome: lei.tabela_nome,
    });
    const slug = leiToSlug({ id: lei.leiId, nome: lei.nome });
    const base = `/legislacao/${tipoToSlug(lei.tipo)}/${slug}`;
    navigate(lei.artigoNumero ? `${base}/${encodeURIComponent(lei.artigoNumero)}` : base);
  };

  const handleOpenLei = useCallback(
    (leiId: string) => {
      const lei = LEIS_CATALOG.find((l) => l.id === leiId);
      if (!lei) return;
      pushRecente({
        tipo: lei.tipo,
        leiId: lei.id,
        nome: lei.nome,
        descricao: lei.descricao,
        tabela_nome: lei.tabela_nome,
      });
      navigate(leiPath(lei));
    },
    [navigate]
  );

  return (
    <div className="min-h-dvh bg-[#09090B] text-foreground flex flex-col">
      {/* 1. CABEÇALHO ÚNICO VERMELHO (Mesma identidade visual do app mobile, expandida para desktop) */}
      <header className="relative overflow-hidden bg-hero-panel-yellow min-h-[215px] max-h-[235px] flex items-center z-20 shadow-[0_14px_34px_rgba(0,0,0,0.55)]">
        {/* Arte Themis à direita com máscara suave à esquerda para leitura cristalina */}
        <div className="absolute inset-0 pointer-events-none z-0">
          <img
            src={`${import.meta.env.BASE_URL}images/hero-pillars-desktop.webp`}
            alt=""
            aria-hidden="true"
            width={1440}
            height={240}
            loading="eager"
            decoding="async"
            fetchPriority="high"
            className="w-full h-full object-cover object-top select-none opacity-95"
          />
          <div
            className="absolute inset-0"
            style={{
              background:
                'linear-gradient(90deg, rgba(64,6,18,0.96) 0%, rgba(92,9,26,0.88) 38%, rgba(74,5,18,0.45) 72%, rgba(28,4,10,0.65) 100%)',
            }}
          />
        </div>

        <HomeAmbientGlow variant="crimson" active={true} className="z-[5]" />

        <div className="relative z-10 w-full max-w-[1360px] mx-auto px-8 py-6 flex items-center justify-between gap-6">
          {/* Identidade Institucional à esquerda */}
          <div className="flex items-center gap-5">
            <div className="relative w-[74px] h-[74px] rounded-full border-2 border-white/90 bg-primary flex items-center justify-center overflow-hidden shadow-[0_10px_26px_rgba(0,0,0,0.55)] logo-shine shrink-0">
              <img
                src={logoVacatio}
                alt="Vade Mecum"
                width={74}
                height={74}
                loading="eager"
                className="w-full h-full rounded-full object-cover scale-[1.08]"
              />
            </div>

            <div className="flex flex-col">
              <div className="flex items-center gap-3">
                <h1 className="font-serif italic text-white text-[28px] xl:text-[31px] leading-none font-semibold tracking-tight drop-shadow-[0_2px_8px_rgba(0,0,0,0.6)]">
                  Vade Mecum
                </h1>
                <span className="px-2.5 py-0.5 rounded-full bg-black/30 border border-white/20 text-[10px] font-bold tracking-[0.22em] uppercase text-white/90">
                  {perfilLabel}
                </span>
              </div>

              <div className="mt-2.5 flex items-center gap-2.5">
                <span className="w-[2px] h-5 bg-white/45 rounded-full shrink-0" />
                <p className="font-serif italic text-white/85 text-[14px] leading-snug drop-shadow-[0_2px_4px_rgba(0,0,0,0.75)]">
                  A força da lei na palma da sua mão. Legislação seca, jurisprudência e estudo integrado.
                </p>
              </div>
            </div>
          </div>

          {/* Botões circulares idênticos ao painel do aplicativo */}
          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => setNotifOpen(true)}
              title="Notificações"
              aria-label={`Abrir notificações${unreadCount > 0 ? ` (${unreadCount} não lidas)` : ''}`}
              className="relative grid w-12 h-12 shrink-0 place-items-center rounded-full bg-[#4a0512]/90 border border-[#ff4d6d]/35 text-white shadow-lg transition-[transform,opacity] hover:bg-[#690718] hover:scale-105 active:scale-95 cursor-pointer"
            >
              <Bell className="w-5 h-5" strokeWidth={2.1} />
              {unreadCount > 0 && (
                <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-primary text-white text-[10px] font-bold leading-none flex items-center justify-center border border-neutral-900 shadow">
                  {unreadCount > 99 ? '99+' : unreadCount}
                </span>
              )}
            </button>

            <button
              type="button"
              onClick={() => navigate('/pessoal/favoritos')}
              title="Favoritos"
              aria-label="Favoritos"
              className="grid w-12 h-12 shrink-0 place-items-center rounded-full bg-[#4a0512]/90 border border-[#ff4d6d]/35 text-white shadow-lg transition-[transform,opacity] hover:bg-[#690718] hover:scale-105 active:scale-95 cursor-pointer"
            >
              <Heart className="w-5 h-5" strokeWidth={2.1} />
            </button>
          </div>
        </div>
      </header>

      {/* 2. BLOCO GRAFITE DE PESQUISA SPOTLIGHT (Sem vermelho, foco e contraste neutro igual ao app) */}
      <div className="relative bg-[#141416] border-b border-white/[0.06] overflow-hidden">
        <HomeAmbientGlow variant="silver" active className="z-0" />
        <div className="relative z-10 max-w-[1360px] mx-auto px-8 py-5 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <h2 className="font-body font-medium text-[16px] text-white/95 tracking-wide">
              {DESKTOP_SEARCH_TITLE}
            </h2>
            <p className="font-body text-[12.5px] text-white/50 mt-0.5">
              Busque rapidamente por número do artigo, sigla do código ou palavra-chave
            </p>
          </div>

          <button
            type="button"
            onClick={() => setSearchOpen(true)}
            aria-label="Pesquisar leis, artigos ou temas"
            className="w-full md:max-w-[520px] flex items-center justify-between gap-3 px-4 py-3 rounded-full bg-[#09090B] border border-white/15 hover:border-white/30 shadow-lg text-left transition-[transform,opacity] cursor-pointer group"
          >
            <div className="flex items-center gap-3 min-w-0">
              <span className="w-8 h-8 rounded-full bg-primary flex items-center justify-center shrink-0 shadow-sm group-hover:scale-105 transition-transform">
                <Search className="w-4 h-4 text-primary-foreground" strokeWidth={2.4} />
              </span>
              <span className="font-body text-[13.5px] text-white/60 group-hover:text-white/80 truncate transition-colors">
                Digite lei, artigo ou tema...
              </span>
            </div>
            <span className="text-[11px] font-mono text-white/45 bg-white/[0.06] border border-white/10 px-2.5 py-1 rounded-full shrink-0">
              Ctrl + K
            </span>
          </button>
        </div>
      </div>

      {/* 3. CONTEÚDO PRINCIPAL EM FUNDO ESCURO NEUTRO (#09090B) COM A PALETA MULTICOR DO APLICATIVO */}
      <main className="flex-1 w-full max-w-[1360px] mx-auto px-8 pt-8 pb-36 space-y-9">
        {/* Dia a Dia, 8 Leis com a paleta multicor original */}
        <HomeMaisAcessadosGrid shouldAnimate={true} />

        {/* Continuar de onde parou, Cards compactos com a cor individual de cada lei */}
        {ultimasRecentes.length > 0 && (
          <section className="space-y-3.5">
            <div className="flex items-center justify-between px-1">
              <h3 className="font-home-title text-foreground text-[22px] uppercase flex items-center gap-2">
                <span className="w-1 h-5 rounded-full bg-amber-400 shrink-0" />
                <span>Continuar de onde parou</span>
              </h3>
              <span className="inline-flex items-center gap-1.5 text-[11px] text-emerald-400/90 bg-emerald-500/10 border border-emerald-500/20 px-2.5 py-1 rounded-full font-medium">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                Sincronizado
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
              {ultimasRecentes.map((rec) => {
                const catalogItem = LEIS_CATALOG.find((l) => l.id === rec.leiId);
                const accent = getLeiColor(rec.leiId, rec.tipo);
                const parouLabel = formatParouNoArtigo(rec.artigoNumero);
                const displayName = formatFriendlyLeiName(rec.nome || catalogItem?.nome || rec.leiId);

                return (
                  <button
                    key={rec.leiId}
                    type="button"
                    onClick={() => {
                      const slug = leiToSlug({ id: rec.leiId, nome: rec.nome });
                      const base = `/legislacao/${tipoToSlug(rec.tipo)}/${slug}`;
                      navigate(
                        rec.artigoNumero && !isUuidLike(rec.artigoNumero)
                          ? `${base}/${encodeURIComponent(rec.artigoNumero)}`
                          : base
                      );
                    }}
                    className="relative overflow-hidden rounded-2xl bg-[#161618] border border-white/[0.08] hover:border-white/20 hover:bg-[#1C1C20] px-4 py-3.5 flex items-center justify-between gap-3.5 text-left transition-[transform,opacity] cursor-pointer group"
                  >
                    <span
                      className="absolute left-0 inset-y-0 w-1"
                      style={{ backgroundColor: accent }}
                    />
                    <div className="flex items-center gap-3.5 min-w-0 pl-1">
                      <span
                        className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0 border border-white/10"
                        style={{ backgroundColor: `${accent}1F` }}
                      >
                        <BookOpen className="w-5 h-5" style={{ color: accent }} strokeWidth={1.7} />
                      </span>
                      <div className="min-w-0">
                        <p className="font-card font-semibold text-[14px] text-white truncate">
                          {displayName}
                        </p>
                        <p className="font-body text-[12px] text-white/55 truncate mt-0.5 flex items-center gap-1.5">
                          <Clock className="w-3 h-3 shrink-0" style={{ color: accent }} />
                          <span>{parouLabel || rec.descricao || 'Retomar leitura'}</span>
                        </p>
                      </div>
                    </div>
                    <ChevronRight className="w-4 h-4 text-white/35 group-hover:text-white/70 shrink-0 transition-colors" />
                  </button>
                );
              })}
            </div>
          </section>
        )}

        <hr className="border-white/[0.06]" />

        {/* Explorar Catálogo, Todos os cards visíveis em grid no desktop */}
        <HomeExplorarCatalogo />

        <hr className="border-white/[0.06]" />

        {/* Ferramentas, mesmo carrossel do antigo Em Alta, funcoes com elemento animado */}
        <FerramentasHomeCarousel />

        <hr className="border-white/[0.06]" />

        {/* Áreas do Direito, Grid de 2/3 colunas com ícones finos coloridos */}
        <HomeAreasDireitoSection />
      </main>

      <MenuFlutuanteInicio
        unreadCount={unreadCount}
        onNotificacoes={() => setNotifOpen(true)}
        onProfessor={() => setProfessorOpen(true)}
      />
      <ProfessorOverlay open={professorOpen} onClose={() => setProfessorOpen(false)} />

      {/* Modais e Overlays Globais */}
      <NotificationsSheet open={notifOpen} onClose={() => setNotifOpen(false)} />

      <Suspense fallback={null}>
        {searchOpen && (
          <SearchOverlay
            open={searchOpen}
            onClose={() => setSearchOpen(false)}
            onSelectLei={handleSearchSelectLei}
          />
        )}
        {assistenteOpen && (
          <AssistenteOverlay
            open={assistenteOpen}
            onClose={() => setAssistenteOpen(false)}
          />
        )}
      </Suspense>
    </div>
  );
};

export default IndexDesktop;
