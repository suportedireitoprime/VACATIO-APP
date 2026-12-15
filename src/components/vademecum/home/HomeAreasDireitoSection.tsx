import { memo, useEffect, useMemo, useState } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import {
  Baby,
  BookMarked,
  Briefcase,
  Building,
  ChevronRight,
  CircleDollarSign,
  FileText,
  Globe,
  HeartPulse,
  House,
  Landmark,
  Search,
  Shield,
  ShieldAlert,
  ShieldCheck,
  ShoppingCart,
  Store,
  TreePine,
  Vote,
  X,
  type LucideIcon,
} from 'lucide-react';
import { LEIS_CATALOG } from '@/data/leisCatalog';
import { leiPath } from '@/lib/legislacaoSlugs';
import { LeiLidaTag, useLeisLidas } from '../LeiLidaTag';

interface AreaItem {
  id: string;
  label: string;
  sublabel: string;
  icon: LucideIcon;
  color: string;
  leiIds: string[];
}

const AREAS_DO_DIREITO: readonly AreaItem[] = [
  { id: 'area-penal', label: 'Penal', sublabel: 'Crimes e execução penal', icon: ShieldAlert, color: '#EF4444', leiIds: ['cp', 'cpp', 'lep', 'lmp', 'ld', 'loc', 'laa', 'lcp', 'lch', 'ltort', 'lcsf', 'lpt'] },
  { id: 'area-civil', label: 'Civil', sublabel: 'Pessoas, contratos e família', icon: House, color: '#3B82F6', leiIds: ['cc', 'li', 'lrp', 'lalim', 'lalp', 'lgpd', 'mci', 'ld', 'laa'] },
  { id: 'area-tributario', label: 'Tributário', sublabel: 'Tributos e finanças públicas', icon: CircleDollarSign, color: '#10B981', leiIds: ['ctn', 'lrf', 'lrt'] },
  { id: 'area-constitucional', label: 'Constitucional', sublabel: 'Normas e direitos fundamentais', icon: Landmark, color: '#FACC15', leiIds: ['cf88', 'lindb', 'lpaf', 'lai', 'lap', 'lmi', 'lms', 'lhd'] },
  { id: 'area-processual-civil', label: 'Processual Civil', sublabel: 'Prazos, recursos e ritos cíveis', icon: FileText, color: '#F59E0B', leiIds: ['cpc', 'lje', 'lms', 'lmi', 'lhd'] },
  { id: 'area-processual-penal', label: 'Processual Penal', sublabel: 'Investigação, ritos e recursos', icon: ShieldCheck, color: '#F97316', leiIds: ['cpp', 'lit', 'lpt', 'lms'] },
  { id: 'area-trabalho', label: 'Trabalho', sublabel: 'Relações de emprego e direitos', icon: Briefcase, color: '#8B5CF6', leiIds: ['clt'] },
  { id: 'area-empresarial', label: 'Empresarial', sublabel: 'Sociedades e direito empresarial', icon: Store, color: '#A855F7', leiIds: ['ccom', 'lsa', 'lf', 'la', 'lpi', 'lace', 'lcon', 'lppp', 'lmls', 'lda', 'eme', 'lfl'] },
  { id: 'area-administrativo', label: 'Administrativo', sublabel: 'Servidores e gestão pública', icon: Building, color: '#06B6D4', leiIds: ['lia', 'lpaf', 'nll', 'lai', 'lms', 'l8112', 'loman', 'lotcu', 'ces'] },
  { id: 'area-eleitoral', label: 'Eleitoral', sublabel: 'Partidos e processo eleitoral', icon: Vote, color: '#6366F1', leiIds: ['ce', 'lpp', 'lele', 'lfl', 'line'] },
  { id: 'area-previdenciario', label: 'Previdenciário', sublabel: 'Benefícios e seguridade social', icon: HeartPulse, color: '#14B8A6', leiIds: ['lbps', 'lcss', 'lpc', 'loas'] },
  { id: 'area-ambiental', label: 'Ambiental', sublabel: 'Meio ambiente e sustentabilidade', icon: TreePine, color: '#16A34A', leiIds: ['cflor', 'lca', 'lbio'] },
  { id: 'area-consumidor', label: 'Consumidor', sublabel: 'Direitos e relações de consumo', icon: ShoppingCart, color: '#EC4899', leiIds: ['cdc'] },
  { id: 'area-crianca-idoso', label: 'Criança, Idoso e PCD', sublabel: 'Proteção integral e inclusão', icon: Baby, color: '#F43F5E', leiIds: ['eca', 'ei', 'epd'] },
  { id: 'area-militar', label: 'Militar', sublabel: 'Direito e processo penal militar', icon: Shield, color: '#64748B', leiIds: ['cpm', 'cppm', 'em'] },
  { id: 'area-internacional', label: 'Internacional', sublabel: 'Tratados e migração', icon: Globe, color: '#0891B2', leiIds: ['emig', 'eref'] },
];

const HomeAreasDireitoSection = () => {
  const leisLidas = useLeisLidas();
  const navigate = useNavigate();
  const [selectedArea, setSelectedArea] = useState<AreaItem | null>(null);
  const [search, setSearch] = useState('');

  useEffect(() => {
    if (!selectedArea) return;
    const prevOverflow = document.body.style.overflow;
    const prevTouch = document.body.style.touchAction;
    document.body.style.overflow = 'hidden';
    document.body.style.touchAction = 'none';

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setSelectedArea(null);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      document.body.style.touchAction = prevTouch;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [selectedArea]);

  const areaLeis = useMemo(() => {
    if (!selectedArea) return [];
    const ids = new Set(selectedArea.leiIds);
    const list = LEIS_CATALOG.filter((l) => ids.has(l.id));
    const q = search.trim().toLowerCase();
    if (!q) return list;
    return list.filter(
      (l) =>
        l.nome.toLowerCase().includes(q) ||
        l.sigla.toLowerCase().includes(q) ||
        l.descricao.toLowerCase().includes(q),
    );
  }, [selectedArea, search]);

  return (
    <section aria-labelledby="home-areas-heading" className="space-y-3.5 px-1 pt-1 pb-12 sm:pb-16 lg:pb-10">
      <div className="flex items-center justify-between">
        <h3
          id="home-areas-heading"
          className="font-display text-foreground text-[18px] font-bold uppercase flex items-center gap-2"
        >
          <span className="w-1 h-5 rounded-full bg-primary shrink-0" />
          <span className="truncate">Áreas do Direito</span>
        </h3>
      </div>

      {/* Mobile / Tablet: Lista única agrupada */}
      <div className="lg:hidden rounded-2xl bg-[#1C1C1E] border border-white/10 divide-y divide-white/10 overflow-hidden">
        {AREAS_DO_DIREITO.map((area) => {
          const Icone = area.icon;
          return (
            <button
              key={area.id}
              type="button"
              onClick={() => {
                setSearch('');
                setSelectedArea(area);
              }}
              className="w-full min-h-[64px] px-4 py-3.5 flex items-center justify-between gap-3 text-left hover:bg-white/[0.04] active:bg-white/[0.08] transition-colors cursor-pointer"
            >
              <div className="flex items-center gap-3.5 min-w-0">
                <Icone
                  className="w-6 h-6 shrink-0"
                  strokeWidth={1.25}
                  style={{ color: area.color }}
                />
                <div className="min-w-0">
                  <p className="font-card text-[15px] font-medium text-white truncate">
                    {area.label}
                  </p>
                  <p className="font-body text-[12px] text-white/55 truncate">
                    {area.sublabel}
                  </p>
                </div>
              </div>
              <ChevronRight className="w-4 h-4 text-white/40 shrink-0" />
            </button>
          );
        })}
      </div>

      {/* Desktop: Grid expandido em 2 / 3 colunas com cartões grafite e ícones finos coloridos */}
      <div className="hidden lg:grid lg:grid-cols-2 xl:grid-cols-3 gap-3">
        {AREAS_DO_DIREITO.map((area) => {
          const Icone = area.icon;
          return (
            <button
              key={area.id}
              type="button"
              onClick={() => {
                setSearch('');
                setSelectedArea(area);
              }}
              className="min-h-[70px] px-4 py-3.5 rounded-2xl bg-[#161618] border border-white/[0.08] hover:border-white/20 hover:bg-[#1C1C20] flex items-center justify-between gap-3 text-left active:scale-[0.99] transition-all cursor-pointer group"
            >
              <div className="flex items-center gap-3.5 min-w-0">
                <Icone
                  className="w-6 h-6 shrink-0 transition-transform duration-200 group-hover:scale-110"
                  strokeWidth={1.4}
                  style={{ color: area.color }}
                />
                <div className="min-w-0">
                  <p className="font-card text-[14.5px] font-semibold text-white truncate">
                    {area.label}
                  </p>
                  <p className="font-body text-[12px] text-white/50 truncate mt-0.5">
                    {area.sublabel}
                  </p>
                </div>
              </div>
              <ChevronRight className="w-4 h-4 text-white/35 group-hover:text-white/65 shrink-0 transition-colors" />
            </button>
          );
        })}
      </div>

      {typeof document !== 'undefined' &&
        createPortal(
          <AnimatePresence>
            {selectedArea && (
              <div
                role="dialog"
                aria-modal="true"
                aria-label={selectedArea.label}
                className="fixed inset-0 z-[1200] flex items-end lg:items-center justify-center lg:p-6"
              >
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.2 }}
                  onClick={() => setSelectedArea(null)}
                  className="fixed inset-0 bg-black/75 backdrop-blur-sm"
                />
                <motion.div
                  initial={{ y: '100%' }}
                  animate={{ y: 0 }}
                  exit={{ y: '100%' }}
                  transition={{ type: 'tween', duration: 0.28, ease: [0.32, 0.72, 0, 1] }}
                  className="relative z-10 w-full max-w-lg lg:max-w-xl rounded-t-3xl lg:rounded-3xl bg-[#121214] border-t lg:border border-white/10 p-5 pb-[calc(2rem+var(--sai-bottom,0px))] lg:pb-5 max-h-[90vh] lg:max-h-[82vh] flex flex-col shadow-2xl"
                >
                  <div className="w-10 h-1 rounded-full bg-white/20 mx-auto mb-4 shrink-0 lg:hidden" />
                  <div className="flex items-center justify-between mb-3 shrink-0">
                    <div className="flex items-center gap-3 min-w-0">
                      <selectedArea.icon
                        className="w-6 h-6 shrink-0"
                        strokeWidth={1.4}
                        style={{ color: selectedArea.color }}
                      />
                      <div className="min-w-0">
                        <h3 className="font-display text-base font-bold uppercase tracking-wider text-white truncate">
                          {selectedArea.label}
                        </h3>
                        <p className="font-body text-xs text-white/55 truncate">
                          {selectedArea.sublabel}
                        </p>
                      </div>
                    </div>
                    <button
                      type="button"
                      aria-label="Fechar área"
                      onClick={() => setSelectedArea(null)}
                      className="w-10 h-10 rounded-full bg-white/10 flex items-center justify-center text-white/85 hover:bg-white/15 active:scale-95 transition-all cursor-pointer shrink-0"
                    >
                      <X className="w-5 h-5" strokeWidth={1.75} />
                    </button>
                  </div>

                  <div className="relative mb-3 shrink-0">
                    <Search className="w-4 h-4 text-white/45 absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      value={search}
                      onChange={(e) => setSearch(e.target.value)}
                      placeholder="Filtrar leis desta área..."
                      className="w-full h-11 pl-10 pr-4 rounded-xl bg-[#1C1C1E] border border-white/10 text-sm text-white placeholder:text-white/40 outline-none focus:border-primary/50"
                    />
                  </div>

                  <div className="overflow-y-auto pr-1">
                    <div className="rounded-2xl bg-[#161618] border border-white/10 divide-y divide-white/10 overflow-hidden">
                      {areaLeis.map((lei) => (
                        <button
                          key={lei.id}
                          type="button"
                          onClick={() => {
                            setSelectedArea(null);
                            navigate(leiPath(lei));
                          }}
                          className="w-full min-h-[60px] px-4 py-3.5 flex items-center justify-between gap-3 text-left hover:bg-white/[0.04] active:bg-white/[0.08] transition-colors cursor-pointer"
                        >
                          <div className="flex items-center gap-3.5 min-w-0">
                            <BookMarked
                              className="w-5 h-5 shrink-0"
                              strokeWidth={1.4}
                              style={{ color: lei.iconColor || selectedArea.color }}
                            />
                            <div className="min-w-0">
                              <p className="font-card text-[14.5px] font-medium text-white truncate">
                                {lei.nome}
                              </p>
                              <p className="font-body text-[12px] text-white/55 truncate">
                                {lei.descricao}
                              </p>
                            </div>
                          </div>
                          <span className="flex items-center gap-2 shrink-0">
                            <LeiLidaTag leiId={lei.id} lidas={leisLidas} compact />
                            <ChevronRight className="w-4 h-4 text-white/40 shrink-0" />
                          </span>
                        </button>
                      ))}
                      {areaLeis.length === 0 && (
                        <p className="py-8 text-center text-sm text-white/50">
                          Nenhuma lei encontrada.
                        </p>
                      )}
                    </div>
                  </div>
                </motion.div>
              </div>
            )}
          </AnimatePresence>,
          document.body,
        )}
    </section>
  );
};

export default memo(HomeAreasDireitoSection);
