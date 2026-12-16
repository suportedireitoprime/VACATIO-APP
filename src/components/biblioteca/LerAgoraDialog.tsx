import {
  AlignLeft,
  BookOpen,
  Download,
  Monitor,
  X,
  Check,
  Loader2,
  Lock,
  Sun,
  Moon,
  ChevronRight,
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { createPortal } from 'react-dom';
import { Suspense, useEffect, useState } from 'react';
import { lazyWithRetry as lazy } from '@/lib/lazyWithRetry';
import { useSubscription } from '@/hooks/useSubscription';
import { haptic } from '@/lib/nativeHaptics';
import { syncUserPreference } from '@/lib/userPreferencesSync';
import { useEscapeKey } from '@/hooks/useEscapeKey';
import { Capacitor } from '@capacitor/core';

// Gate premium fora do chunk do diálogo: o card de opções abre sem
// esperar esse código, ele só baixa se a pessoa sem assinatura tocar.
const PremiumGate = lazy(() => import('@/components/PremiumGate'));

export type LerModo = 'nativa' | 'pdf' | 'online' | 'download' | 'desktop';
export type PdfEdicaoTema = 'claro' | 'escuro';
export type PdfNavegacaoModo = 'folhear' | 'scrollar';

export interface PdfLeituraOpcoes {
  edicao: PdfEdicaoTema;
  navegacao: PdfNavegacaoModo;
}

const PDF_PREFS_KEY = 'biblioteca_pdf_reader_prefs';

export function readSavedPdfPrefs(): PdfLeituraOpcoes {
  if (typeof window === 'undefined') {
    return { edicao: 'escuro', navegacao: 'folhear' };
  }
  try {
    const raw = localStorage.getItem(PDF_PREFS_KEY);
    if (!raw) return { edicao: 'escuro', navegacao: 'folhear' };
    const parsed = JSON.parse(raw);
    return {
      edicao: parsed?.edicao === 'claro' ? 'claro' : 'escuro',
      navegacao: parsed?.navegacao === 'scrollar' ? 'scrollar' : 'folhear',
    };
  } catch {
    return { edicao: 'escuro', navegacao: 'folhear' };
  }
}

export function savePdfPrefs(next: PdfLeituraOpcoes): void {
  try {
    localStorage.setItem(PDF_PREFS_KEY, JSON.stringify(next));
    syncUserPreference(PDF_PREFS_KEY, next);
  } catch {
    /* ignore */
  }
}

interface Props {
  open: boolean;
  onClose: () => void;
  onSelect: (modo: LerModo, pdfOpts?: PdfLeituraOpcoes) => void;
  hasPdf: boolean;
  hasOnline: boolean;
  /** true quando a obra possui tanto Versão Clara quanto Versão Escura em PDF */
  hasDualEdition?: boolean;
  /** true se o PDF da edição selecionada já foi baixado para offline no dispositivo */
  pdfCached?: boolean;
  /** progresso de download em %, null quando não está baixando */
  downloadProgress?: number | null;
  /** Disparado quando o usuário gratuito quer ver um exemplo prático */
  onSelectExample?: (modo: LerModo, pdfOpts?: PdfLeituraOpcoes) => void;
  /** Notifica mudança de edição selecionada para atualizar status de cache offline */
  onEdicaoChange?: (edicao: PdfEdicaoTema) => void;
}

const LerAgoraDialog = ({
  open,
  onClose,
  onSelect,
  onSelectExample,
  hasPdf,
  hasOnline,
  hasDualEdition = false,
  pdfCached,
  downloadProgress,
  onEdicaoChange,
}: Props) => {
  useEscapeKey(open, onClose);
  const isDownloading = downloadProgress != null;
  const { isPremium } = useSubscription();
  const [showPremiumGate, setShowPremiumGate] = useState(false);
  const [attemptedModo, setAttemptedModo] = useState<LerModo | null>(null);
  const [prefs, setPrefs] = useState<PdfLeituraOpcoes>(() => readSavedPdfPrefs());

  useEffect(() => {
    if (open) {
      const saved = readSavedPdfPrefs();
      const effectiveEdicao: PdfEdicaoTema = hasDualEdition ? saved.edicao : 'claro';
      setPrefs({ edicao: effectiveEdicao, navegacao: saved.navegacao });
      onEdicaoChange?.(effectiveEdicao);
    }
  }, [open, hasDualEdition]);

  const updateEdicao = (edicao: PdfEdicaoTema) => {
    haptic.selection();
    const next = { ...prefs, edicao };
    setPrefs(next);
    savePdfPrefs(next);
    onEdicaoChange?.(edicao);
  };

  const updateNavegacao = (navegacao: PdfNavegacaoModo) => {
    haptic.selection();
    const next = { ...prefs, navegacao };
    setPrefs(next);
    savePdfPrefs(next);
  };

  // Mobile e tela estreita: PDF só rola, sem opção de folhear.
  // A preferência salva do desktop não é apagada, só não vale aqui.
  const telaEstreita =
    Capacitor.isNativePlatform() ||
    (typeof window !== 'undefined' && window.innerWidth < 1024);
  const effectiveOpts: PdfLeituraOpcoes = {
    edicao: hasDualEdition ? prefs.edicao : 'claro',
    navegacao: telaEstreita ? 'scrollar' : prefs.navegacao,
  };

  const handleSelect = (modo: LerModo) => {
    if (!isPremium) {
      setAttemptedModo(modo);
      setShowPremiumGate(true);
      return;
    }
    onSelect(modo, effectiveOpts);
  };

  if (typeof document === 'undefined') return null;

  return createPortal(
    <>
      <AnimatePresence>
        {open && (
          <motion.div
            key="ler-agora-overlay"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.15 }}
            className="fixed inset-0 z-[1250] bg-black/70 flex items-end justify-center"
            onClick={onClose}
          >
            <motion.div
              initial={{ y: 32 }}
              animate={{ y: 0 }}
              exit={{ y: 32 }}
              transition={{ type: 'tween', duration: 0.28, ease: [0.32, 0.72, 0, 1] }}
              onClick={(e) => e.stopPropagation()}
              role="dialog"
              aria-modal="true"
              aria-labelledby="ler-agora-title"
              className="relative w-full max-w-md rounded-t-3xl bg-[#121215] border-x border-t border-white/10 shadow-2xl overflow-hidden max-h-[92dvh] flex flex-col will-change-transform"
              style={{ paddingBottom: 'env(safe-area-inset-bottom, 0px)' }}
            >
              <div className="flex items-center justify-between px-5 pt-4 pb-1 shrink-0">
                <h3 id="ler-agora-title" className="font-display text-base font-bold text-white">
                  Como quer ler?
                </h3>
                <button
                  onClick={onClose}
                  className="w-9 h-9 -mr-1 rounded-full bg-white/10 hover:bg-white/15 flex items-center justify-center transition-colors"
                  aria-label="Fechar"
                >
                  <X className="w-4 h-4 text-white" />
                </button>
              </div>

              <div className="px-5 pt-2 pb-5 overflow-y-auto overscroll-contain">
                {hasPdf ? (
                  <>
                    {/* As duas escolhas, direto, sem etapa antes */}
                    <div className="space-y-2.5">
                      <button
                        type="button"
                        onClick={() => handleSelect('pdf')}
                        className="w-full min-h-[64px] rounded-2xl bg-primary text-primary-foreground px-4 py-3 text-left flex items-center gap-3.5 shadow-lg shadow-primary/25 hover:brightness-110 active:scale-[0.99] transition"
                      >
                        <span className="w-11 h-11 rounded-xl bg-white/15 flex items-center justify-center shrink-0">
                          <BookOpen className="w-5 h-5 text-white" strokeWidth={2.2} />
                        </span>
                        <span className="flex-1 min-w-0">
                          <span className="font-display font-bold text-[15px] text-white flex items-center gap-1.5">
                            PDF
                            {!isPremium && <Lock className="w-3.5 h-3.5 text-white/80" />}
                          </span>
                          <span className="block text-xs text-white/85 mt-0.5">
                            Páginas originais do livro
                          </span>
                        </span>
                        <ChevronRight className="w-5 h-5 text-white/70 shrink-0" />
                      </button>

                      <button
                        type="button"
                        onClick={() => handleSelect('nativa')}
                        className="w-full min-h-[64px] rounded-2xl bg-white/[0.06] hover:bg-white/[0.09] border border-white/10 px-4 py-3 text-left flex items-center gap-3.5 active:scale-[0.99] transition"
                      >
                        <span className="w-11 h-11 rounded-xl bg-white/[0.06] flex items-center justify-center shrink-0">
                          <AlignLeft className="w-5 h-5 text-white/90" strokeWidth={2} />
                        </span>
                        <span className="flex-1 min-w-0">
                          <span className="font-display font-bold text-[15px] text-white flex items-center gap-1.5">
                            Leitura nativa
                            {!isPremium && <Lock className="w-3.5 h-3.5 text-white/60" />}
                          </span>
                          <span className="block text-xs text-white/55 mt-0.5">
                            Texto ajustado à tela, com busca
                          </span>
                        </span>
                        <ChevronRight className="w-5 h-5 text-white/40 shrink-0" />
                      </button>
                    </div>

                    {/* Ajustes do PDF, compactos, só quem tem escolha */}
                    <div className="mt-4 space-y-2">
                      {hasDualEdition && (
                        <Segmented
                          label="Edição"
                          value={prefs.edicao}
                          onChange={(v) => updateEdicao(v as PdfEdicaoTema)}
                          options={[
                            { value: 'claro', label: 'Clara', icon: Sun },
                            { value: 'escuro', label: 'Escura', icon: Moon },
                          ]}
                        />
                      )}
                      {!telaEstreita && (
                        <Segmented
                          label="Navegação"
                          value={prefs.navegacao}
                          onChange={(v) => updateNavegacao(v as PdfNavegacaoModo)}
                          options={[
                            { value: 'folhear', label: 'Folhear' },
                            { value: 'scrollar', label: 'Rolar' },
                          ]}
                        />
                      )}
                    </div>

                    {/* Extras discretos */}
                    <div className="mt-4 pt-3 border-t border-white/[0.07] space-y-1">
                      {isDownloading ? (
                        <div className="px-1 py-2">
                          <div className="flex items-center gap-2.5 text-sm font-semibold text-white">
                            <Loader2 className="w-4 h-4 animate-spin text-primary" />
                            Baixando para offline, {downloadProgress}%
                          </div>
                          <div className="mt-2 h-1.5 bg-white/10 rounded-full overflow-hidden">
                            <div
                              className="h-full bg-primary transition-[transform,opacity]"
                              style={{ width: `${downloadProgress}%` }}
                            />
                          </div>
                        </div>
                      ) : pdfCached ? (
                        <ExtraRow
                          icon={Check}
                          title="Disponível offline"
                          onClick={() => handleSelect('pdf')}
                        />
                      ) : (
                        <ExtraRow
                          icon={Download}
                          title="Baixar para ler offline"
                          onClick={() => handleSelect('download')}
                          locked={!isPremium}
                        />
                      )}
                      <ExtraRow
                        icon={Monitor}
                        title="Continuar em outro dispositivo"
                        onClick={() => handleSelect('desktop')}
                        locked={!isPremium}
                      />
                    </div>
                  </>
                ) : !hasOnline ? (
                  <p className="text-sm text-white/60 text-center py-4">
                    Nenhum arquivo de leitura disponível para esta obra.
                  </p>
                ) : null}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {showPremiumGate && (
        <Suspense fallback={null}>
          <PremiumGate
            open={showPremiumGate}
            onClose={() => setShowPremiumGate(false)}
            feature="biblioteca"
            onLibraryExample={
              onSelectExample && attemptedModo && (attemptedModo === 'nativa' || attemptedModo === 'pdf')
                ? () => {
                    setShowPremiumGate(false);
                    onClose();
                    onSelectExample(attemptedModo, effectiveOpts);
                  }
                : undefined
            }
          />
        </Suspense>
      )}
    </>,
    document.body
  );
};

const Segmented = ({
  label,
  value,
  onChange,
  options,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  options: { value: string; label: string; icon?: typeof Sun }[];
}) => (
  <div className="flex items-center gap-3">
    <span className="w-[76px] shrink-0 text-xs font-semibold text-white/50">{label}</span>
    <div className="flex flex-1 rounded-full bg-white/[0.06] p-1" role="group" aria-label={label}>
      {options.map((opt) => {
        const active = value === opt.value;
        const Icon = opt.icon;
        return (
          <button
            key={opt.value}
            type="button"
            aria-pressed={active}
            onClick={() => onChange(opt.value)}
            className={`flex-1 min-h-[36px] rounded-full text-[13px] font-semibold flex items-center justify-center gap-1.5 transition ${
              active ? 'bg-primary text-primary-foreground shadow' : 'text-white/65 hover:text-white'
            }`}
          >
            {Icon && <Icon className="w-3.5 h-3.5" />}
            {opt.label}
          </button>
        );
      })}
    </div>
  </div>
);

const ExtraRow = ({
  icon: Icon,
  title,
  onClick,
  locked,
}: {
  icon: typeof BookOpen;
  title: string;
  onClick: () => void;
  locked?: boolean;
}) => (
  <button
    type="button"
    onClick={onClick}
    className="w-full min-h-[44px] rounded-xl px-2 py-2 text-left flex items-center gap-3 hover:bg-white/[0.05] active:scale-[0.99] transition"
  >
    <Icon className="w-[18px] h-[18px] text-white/70 shrink-0" strokeWidth={2} />
    <span className="flex-1 text-sm font-medium text-white/85 flex items-center gap-1.5">
      {title}
      {locked && <Lock className="w-3.5 h-3.5 text-white/45" />}
    </span>
    <ChevronRight className="w-4 h-4 text-white/35 shrink-0" />
  </button>
);

export default LerAgoraDialog;
