import {
  Sparkles,
  BookOpen,
  Download,
  Monitor,
  X,
  Check,
  Loader2,
  Lock,
  Sun,
  Moon,
  ScrollText,
  BookOpenCheck,
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { createPortal } from 'react-dom';
import { useEffect, useState } from 'react';
import PremiumGate from '@/components/PremiumGate';
import { useSubscription } from '@/hooks/useSubscription';
import { haptic } from '@/lib/nativeHaptics';
import { syncUserPreference } from '@/lib/userPreferencesSync';
import { useEscapeKey } from '@/hooks/useEscapeKey';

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

  const effectiveOpts: PdfLeituraOpcoes = {
    edicao: hasDualEdition ? prefs.edicao : 'claro',
    navegacao: prefs.navegacao,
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
            transition={{ duration: 0.18 }}
            className="fixed inset-0 z-[1250] bg-black/70 backdrop-blur-sm flex items-end justify-center"
            onClick={onClose}
          >
            <motion.div
              initial={{ opacity: 0, y: 36, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 24, scale: 0.98 }}
              transition={{ type: 'spring', stiffness: 340, damping: 30 }}
              onClick={(e) => e.stopPropagation()}
              role="dialog"
              aria-modal="true"
              aria-labelledby="ler-agora-title"
              className="relative w-full max-w-md rounded-t-3xl bg-[#121215] border-x border-t border-white/10 shadow-2xl overflow-hidden max-h-[92dvh] flex flex-col"
              style={{ paddingBottom: 'env(safe-area-inset-bottom, 0px)' }}
            >
              {/* Cabeçalho */}
              <div className="flex items-center justify-between px-5 pt-5 pb-2 shrink-0">
                <div>
                  <h3 id="ler-agora-title" className="font-display text-base font-bold text-white">
                    Como você quer ler?
                  </h3>
                  <p className="text-[11.5px] text-white/55 mt-0.5">
                    Leitura nativa ou PDF, você escolhe
                  </p>
                </div>
                <button
                  onClick={onClose}
                  className="w-9 h-9 rounded-full bg-white/10 hover:bg-white/15 flex items-center justify-center transition-colors"
                  aria-label="Fechar"
                >
                  <X className="w-4 h-4 text-white" />
                </button>
              </div>

              <div className="px-5 py-3 pb-5 space-y-4 overflow-y-auto overscroll-contain">
                {hasPdf && (
                  <>
                    {/* 1. Escolha entre Versão Clara ou Versão Escura */}
                    {hasDualEdition && (
                      <div>
                        <div className="text-[10px] uppercase tracking-[0.18em] text-white/55 font-bold mb-2">
                          1. Edição do PDF, clara ou escura
                        </div>
                        <div className="grid grid-cols-2 gap-2.5">
                          <button
                            type="button"
                            onClick={() => updateEdicao('claro')}
                            className={`relative rounded-2xl p-3 text-left transition-all border active:scale-[0.98] ${
                              prefs.edicao === 'claro'
                                ? 'bg-[#FAF6EE] text-zinc-900 border-amber-400 ring-2 ring-amber-400/50 shadow-lg'
                                : 'bg-[#1B1B20] text-white/80 border-white/10 hover:border-white/25'
                            }`}
                          >
                            <div className="flex items-center justify-between mb-2">
                              <div
                                className={`w-8 h-8 rounded-xl flex items-center justify-center ${
                                  prefs.edicao === 'claro'
                                    ? 'bg-amber-500/15 text-amber-600'
                                    : 'bg-white/10 text-amber-300'
                                }`}
                              >
                                <Sun className="w-4 h-4" />
                              </div>
                              {prefs.edicao === 'claro' && (
                                <span className="w-5 h-5 rounded-full bg-zinc-900 text-white flex items-center justify-center">
                                  <Check className="w-3 h-3" strokeWidth={3} />
                                </span>
                              )}
                            </div>
                            <div className="font-display font-bold text-xs leading-tight">
                              Versão Clara
                            </div>
                            <div
                              className={`text-[10.5px] mt-0.5 leading-snug ${
                                prefs.edicao === 'claro' ? 'text-zinc-600' : 'text-white/50'
                              }`}
                            >
                              Papel claro para leitura diurna
                            </div>
                          </button>

                          <button
                            type="button"
                            onClick={() => updateEdicao('escuro')}
                            className={`relative rounded-2xl p-3 text-left transition-all border active:scale-[0.98] ${
                              prefs.edicao === 'escuro'
                                ? 'bg-gradient-to-br from-[#23232B] to-[#15151A] text-white border-primary ring-2 ring-primary/50 shadow-lg'
                                : 'bg-[#1B1B20] text-white/80 border-white/10 hover:border-white/25'
                            }`}
                          >
                            <div className="flex items-center justify-between mb-2">
                              <div
                                className={`w-8 h-8 rounded-xl flex items-center justify-center ${
                                  prefs.edicao === 'escuro'
                                    ? 'bg-primary/25 text-primary'
                                    : 'bg-white/10 text-indigo-300'
                                }`}
                              >
                                <Moon className="w-4 h-4" />
                              </div>
                              {prefs.edicao === 'escuro' && (
                                <span className="w-5 h-5 rounded-full bg-primary text-primary-foreground flex items-center justify-center">
                                  <Check className="w-3 h-3" strokeWidth={3} />
                                </span>
                              )}
                            </div>
                            <div className="font-display font-bold text-xs leading-tight">
                              Versão Escura
                            </div>
                            <div className="text-[10.5px] text-white/55 mt-0.5 leading-snug">
                              Conforto visual à noite
                            </div>
                          </button>
                        </div>
                      </div>
                    )}

                    {/* 2. Escolha entre Folhear ou Scrollar */}
                    <div>
                      <div className="text-[10px] uppercase tracking-[0.18em] text-white/55 font-bold mb-2">
                        {hasDualEdition ? '2. Navegação no PDF' : 'Navegação no PDF'}
                      </div>
                      <div className="grid grid-cols-2 gap-2.5">
                        <button
                          type="button"
                          onClick={() => updateNavegacao('folhear')}
                          className={`rounded-2xl p-3 text-left transition-all border active:scale-[0.98] ${
                            prefs.navegacao === 'folhear'
                              ? 'bg-primary/15 border-primary text-white ring-1 ring-primary/50'
                              : 'bg-[#1B1B20] border-white/10 text-white/75 hover:border-white/25'
                          }`}
                        >
                          <div className="flex items-center justify-between mb-1.5">
                            <BookOpenCheck
                              className={`w-4 h-4 ${
                                prefs.navegacao === 'folhear' ? 'text-primary' : 'text-white/60'
                              }`}
                            />
                            {prefs.navegacao === 'folhear' && (
                              <span className="text-[9.5px] font-bold uppercase tracking-wider text-primary">
                                Ativo
                              </span>
                            )}
                          </div>
                          <div className="font-display font-bold text-xs">Folhear</div>
                          <div className="text-[10.5px] text-white/50 mt-0.5 leading-snug">
                            Animação 3D de virar página
                          </div>
                        </button>

                        <button
                          type="button"
                          onClick={() => updateNavegacao('scrollar')}
                          className={`rounded-2xl p-3 text-left transition-all border active:scale-[0.98] ${
                            prefs.navegacao === 'scrollar'
                              ? 'bg-primary/15 border-primary text-white ring-1 ring-primary/50'
                              : 'bg-[#1B1B20] border-white/10 text-white/75 hover:border-white/25'
                          }`}
                        >
                          <div className="flex items-center justify-between mb-1.5">
                            <ScrollText
                              className={`w-4 h-4 ${
                                prefs.navegacao === 'scrollar' ? 'text-primary' : 'text-white/60'
                              }`}
                            />
                            {prefs.navegacao === 'scrollar' && (
                              <span className="text-[9.5px] font-bold uppercase tracking-wider text-primary">
                                Ativo
                              </span>
                            )}
                          </div>
                          <div className="font-display font-bold text-xs">Scrollar</div>
                          <div className="text-[10.5px] text-white/50 mt-0.5 leading-snug">
                            Rolagem contínua vertical
                          </div>
                        </button>
                      </div>
                    </div>

                    {/* Botão Principal — Leitor Nativo de PDF em Alta Definição */}
                    <button
                      type="button"
                      onClick={() => handleSelect('pdf')}
                      className="w-full min-h-[60px] rounded-2xl bg-gradient-to-r from-primary to-rose-600 text-primary-foreground px-4 py-3.5 text-left flex items-center gap-3.5 shadow-lg shadow-primary/25 hover:brightness-110 active:scale-[0.99] transition-all"
                    >
                      <div className="w-11 h-11 rounded-xl bg-white/15 flex items-center justify-center shrink-0 border border-white/20">
                        <BookOpen className="w-5 h-5 text-white" strokeWidth={2.2} />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="font-display font-bold text-sm text-white flex items-center gap-1.5">
                          PDF
                          {!isPremium && <Lock className="w-3.5 h-3.5 text-white/80" />}
                        </div>
                        <div className="text-[11px] text-white/85 leading-tight mt-0.5">
                          {hasDualEdition
                            ? `${prefs.edicao === 'claro' ? 'Versão Clara' : 'Versão Escura'} • Modo ${
                                prefs.navegacao === 'folhear' ? 'Folhear' : 'Scrollar'
                              }`
                            : `Páginas originais do livro • Modo ${
                                prefs.navegacao === 'folhear' ? 'Folhear' : 'Scrollar'
                              }`}
                        </div>
                      </div>
                    </button>

                    <button
                      type="button"
                      onClick={() => handleSelect('nativa')}
                      className="w-full min-h-[60px] rounded-2xl bg-[#1B1B20] hover:bg-[#23232A] border border-white/10 px-4 py-3.5 text-left flex items-center gap-3.5 active:scale-[0.99] transition-all"
                    >
                      <div className="w-11 h-11 rounded-xl bg-white/5 flex items-center justify-center shrink-0 border border-white/10">
                        <Sparkles className="w-5 h-5 text-white/85" strokeWidth={2} />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="font-display font-bold text-sm text-white flex items-center gap-1.5">
                          Leitura nativa
                          {!isPremium && <Lock className="w-3.5 h-3.5 text-white/60" />}
                        </div>
                        <div className="text-[11px] text-white/55 leading-tight mt-0.5">
                          Texto refluído estilo Kindle, com busca e assistente IA
                        </div>
                      </div>
                    </button>

                    {/* Outras opções compactas */}
                    <div className="pt-1">
                      <div className="text-[10px] uppercase tracking-[0.18em] text-white/45 font-bold mb-2">
                        Recursos adicionais
                      </div>
                      <div className="space-y-2">
                        {isDownloading ? (
                          <div className="w-full rounded-2xl bg-white/5 p-3 border border-white/10">
                            <div className="flex items-center gap-3">
                              <Loader2 className="w-4 h-4 animate-spin text-primary" />
                              <div className="flex-1 text-sm font-semibold text-white">
                                Baixando PDF ({hasDualEdition ? (prefs.edicao === 'claro' ? 'Clara' : 'Escura') : 'HD'})…{' '}
                                {downloadProgress}%
                              </div>
                            </div>
                            <div className="mt-2 h-1.5 bg-black/40 rounded-full overflow-hidden">
                              <div
                                className="h-full bg-primary transition-all"
                                style={{ width: `${downloadProgress}%` }}
                              />
                            </div>
                          </div>
                        ) : pdfCached ? (
                          <OptionRow
                            icon={Check}
                            title="Disponível offline neste aparelho"
                            desc="Edição salva para leitura sem internet"
                            onClick={() => handleSelect('pdf')}
                            isPremium={isPremium}
                          />
                        ) : (
                          <OptionRow
                            icon={Download}
                            title="Baixar PDF para offline"
                            desc={
                              hasDualEdition
                                ? `Salva a ${prefs.edicao === 'claro' ? 'Versão Clara' : 'Versão Escura'} no aparelho`
                                : 'Salva o PDF no aparelho para ler sem internet'
                            }
                            onClick={() => handleSelect('download')}
                            isPremium={isPremium}
                          />
                        )}


                        <OptionRow
                          icon={Monitor}
                          title="Continuar em outro dispositivo"
                          desc="Compartilhar link direto desta obra"
                          onClick={() => handleSelect('desktop')}
                          isPremium={isPremium}
                        />
                      </div>
                    </div>
                  </>
                )}

                {!hasPdf && !hasOnline && (
                  <p className="text-sm text-white/60 text-center py-4">
                    Nenhum arquivo de leitura disponível para esta obra.
                  </p>
                )}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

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
    </>,
    document.body
  );
};

const OptionRow = ({
  icon: Icon,
  title,
  desc,
  onClick,
  isPremium,
}: {
  icon: typeof BookOpen;
  title: string;
  desc: string;
  onClick: () => void;
  isPremium: boolean;
}) => (
  <button
    type="button"
    onClick={onClick}
    className="w-full min-h-[52px] rounded-2xl bg-[#1B1B20] hover:bg-[#23232A] active:scale-[0.99] p-3 text-left flex items-center gap-3 transition-all border border-white/10"
  >
    <div className="w-9 h-9 rounded-xl bg-white/5 flex items-center justify-center shrink-0 border border-white/10">
      <Icon className="w-4 h-4 text-white/85" strokeWidth={2} />
    </div>
    <div className="flex-1 min-w-0">
      <div className="font-body font-semibold text-xs sm:text-sm text-white flex items-center gap-1.5">
        {title} {!isPremium && <Lock className="w-3.5 h-3.5 text-white/50" />}
      </div>
      <div className="text-[11px] text-white/50 leading-tight mt-0.5">{desc}</div>
    </div>
  </button>
);

export default LerAgoraDialog;
