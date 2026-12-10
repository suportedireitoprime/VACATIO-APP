import { useEffect, useMemo, useState } from 'react';
import { createPortal } from 'react-dom';
import { Scale, ChevronUp, ChevronDown, Calendar, Loader2 } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { PageHeader } from '@/components/vademecum/PageHeader';

interface ImpactoItem {
  id: string;
  artigo_numero: string | null;
  tipo: string;
  ato_ementa: string | null;
  resumo_ia: string | null;
  texto_antigo?: string | null;
  texto_novo?: string | null;
  created_at: string;
}

interface NovidadesLeiModalProps {
  open: boolean;
  onClose: () => void;
  leiId: string;
  leiNome: string;
  leiSigla?: string;
  ultimaConferencia?: string | null;
}

/** Diff simples por palavras para destacar trechos removidos (ANTES) e adicionados (AGORA). */
function computeWordDiff(oldText: string, newText: string) {
  const a = oldText.trim().split(/\s+/);
  const b = newText.trim().split(/\s+/);
  const setA = new Set(a);
  const setB = new Set(b);

  const oldTokens = a.map((w) => ({ word: w, removed: !setB.has(w) }));
  const newTokens = b.map((w) => ({ word: w, added: !setA.has(w) }));
  return { oldTokens, newTokens };
}

function formatBrDate(iso?: string | null): string {
  if (!iso) return new Date().toLocaleDateString('pt-BR');
  const d = new Date(iso);
  return isNaN(d.getTime()) ? new Date().toLocaleDateString('pt-BR') : d.toLocaleDateString('pt-BR');
}

export default function NovidadesLeiModal({
  open,
  onClose,
  leiId,
  leiNome,
  leiSigla,
  ultimaConferencia,
}: NovidadesLeiModalProps) {
  const [tab, setTab] = useState<'lei' | 'app'>('lei');
  const [loading, setLoading] = useState(true);
  const [impactos, setImpactos] = useState<ImpactoItem[]>([]);
  const [expanded, setExpanded] = useState<Record<string, boolean>>({});

  useEffect(() => {
    if (!open || !leiId) return;
    let cancelled = false;
    setLoading(true);
    (async () => {
      const { data } = await (supabase as any)
        .from('radar_impactos_leis')
        .select('id, artigo_numero, tipo, ato_ementa, resumo_ia, texto_antigo, texto_novo, created_at')
        .eq('lei_id', leiId)
        .order('created_at', { ascending: false })
        .limit(30);
      if (cancelled) return;
      const list = (data as ImpactoItem[]) || [];
      setImpactos(list);
      if (list[0]) setExpanded({ [list[0].id]: true });
      setLoading(false);
    })();
    return () => {
      cancelled = true;
    };
  }, [open, leiId]);

  const dataConferencia = useMemo(
    () => formatBrDate(ultimaConferencia || impactos[0]?.created_at),
    [ultimaConferencia, impactos],
  );

  if (!open || typeof document === 'undefined') return null;

  return createPortal(
    <div className="fixed inset-0 z-[1250] bg-[#0B0C0F] text-white flex flex-col overflow-hidden">
      <PageHeader title="Novidades" onBack={onClose} />

      {/* Abas: Na lei | No app */}
      <div className="grid grid-cols-2 border-b border-white/10 bg-[#0B0C0F] shrink-0">
        <button
          type="button"
          onClick={() => setTab('lei')}
          className={`py-3 text-sm font-semibold border-b-2 transition-colors ${
            tab === 'lei' ? 'border-sky-400 text-white' : 'border-transparent text-white/50'
          }`}
        >
          Na lei {impactos.length > 0 ? `· ${impactos.length}` : ''}
        </button>
        <button
          type="button"
          onClick={() => setTab('app')}
          className={`py-3 text-sm font-semibold border-b-2 transition-colors ${
            tab === 'app' ? 'border-sky-400 text-white' : 'border-transparent text-white/50'
          }`}
        >
          No app
        </button>
      </div>

      <div className="flex-1 overflow-y-auto px-4 py-4 space-y-4 max-w-2xl w-full mx-auto pb-12">
        {tab === 'lei' ? (
          <>
            {/* Card LEI EM DIA */}
            <div className="rounded-2xl p-4 bg-gradient-to-br from-[#12263F] via-[#101C2E] to-[#0D131D] border border-sky-400/20 shadow-lg">
              <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-amber-300">
                <Scale className="w-3.5 h-3.5" />
                <span>LEI EM DIA</span>
              </div>
              <h2 className="font-serif text-xl font-bold text-white mt-1.5">
                Conferida em {dataConferencia}
              </h2>
              <p className="text-[13px] text-white/80 leading-relaxed mt-1">
                Texto igual ao do site do Planalto.{' '}
                {impactos.length > 0
                  ? `${impactos.length} ${impactos.length === 1 ? 'mudança registrada' : 'mudanças registradas'} no radar.`
                  : 'Nenhuma alteração pendente para esta lei.'}
              </p>
            </div>

            {/* Sub-barra */}
            <div className="flex items-center justify-between text-xs text-white/60 px-1">
              <div className="flex items-center gap-2 min-w-0">
                {leiSigla && (
                  <span className="px-2 py-0.5 rounded bg-emerald-500/15 text-emerald-300 font-bold text-[11px] shrink-0">
                    {leiSigla}
                  </span>
                )}
                <span className="font-medium text-white/85 truncate">{leiNome}</span>
              </div>
              <span className="shrink-0 tabular-nums">
                {impactos.length} {impactos.length === 1 ? 'mudança' : 'mudanças'}
              </span>
            </div>

            {loading ? (
              <div className="py-12 flex items-center justify-center text-white/60 gap-2 text-sm">
                <Loader2 className="w-4 h-4 animate-spin" /> Carregando novidades...
              </div>
            ) : impactos.length === 0 ? (
              <div className="rounded-2xl border border-white/10 bg-[#141519] p-6 text-center text-sm text-white/60">
                Esta lei está em dia e sem alterações recentes registradas.
              </div>
            ) : (
              <div className="space-y-3">
                {impactos.map((imp) => {
                  const isOpen = !!expanded[imp.id];
                  const { oldTokens, newTokens } =
                    imp.texto_antigo && imp.texto_novo
                      ? computeWordDiff(imp.texto_antigo, imp.texto_novo)
                      : { oldTokens: [], newTokens: [] };

                  return (
                    <div
                      key={imp.id}
                      className="rounded-2xl border border-white/10 bg-[#141519] overflow-hidden"
                    >
                      <button
                        type="button"
                        onClick={() => setExpanded((p) => ({ ...p, [imp.id]: !p[imp.id] }))}
                        className="w-full px-4 py-3.5 flex items-start justify-between gap-3 text-left"
                      >
                        <div className="min-w-0 flex-1">
                          <div className="font-serif text-[16px] font-bold text-white leading-snug">
                            {imp.artigo_numero ? `Art. ${imp.artigo_numero}` : 'Atualização legislativa'}
                          </div>
                          <div className="flex items-center gap-1.5 text-[11.5px] text-white/55 mt-1">
                            <Calendar className="w-3.5 h-3.5 shrink-0" />
                            <span className="truncate">
                              {imp.ato_ementa || `Conferido em ${formatBrDate(imp.created_at)}`}
                            </span>
                          </div>
                        </div>
                        {isOpen ? (
                          <ChevronUp className="w-4 h-4 text-white/50 shrink-0 mt-1" />
                        ) : (
                          <ChevronDown className="w-4 h-4 text-white/50 shrink-0 mt-1" />
                        )}
                      </button>

                      {isOpen && (
                        <div className="px-4 pb-4 space-y-3 border-t border-white/5 pt-3">
                          <span className="inline-block px-2.5 py-0.5 rounded-md bg-white/10 text-[11px] font-medium text-white/85">
                            {imp.tipo || 'Nova redação'}
                          </span>

                          {imp.resumo_ia && (
                            <p className="text-[13.5px] text-white/85 leading-relaxed">
                              {imp.resumo_ia}
                            </p>
                          )}

                          {oldTokens.length > 0 && (
                            <div className="space-y-1">
                              <div className="text-[10px] font-bold uppercase tracking-widest text-white/45">
                                ANTES
                              </div>
                              <p className="text-[13px] leading-relaxed text-white/75">
                                {oldTokens.map((t, i) => (
                                  <span
                                    key={i}
                                    className={
                                      t.removed
                                        ? 'line-through bg-rose-500/20 text-rose-200 px-0.5 rounded'
                                        : ''
                                    }
                                  >
                                    {t.word}{' '}
                                  </span>
                                ))}
                              </p>
                            </div>
                          )}

                          {newTokens.length > 0 && (
                            <div className="space-y-1">
                              <div className="text-[10px] font-bold uppercase tracking-widest text-white/45">
                                AGORA
                              </div>
                              <p className="text-[13px] leading-relaxed text-white/95">
                                {newTokens.map((t, i) => (
                                  <span
                                    key={i}
                                    className={
                                      t.added
                                        ? 'bg-amber-400/25 text-amber-200 font-medium px-0.5 rounded'
                                        : ''
                                    }
                                  >
                                    {t.word}{' '}
                                  </span>
                                ))}
                              </p>
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </>
        ) : (
          <div className="rounded-2xl border border-white/10 bg-[#141519] p-5 space-y-2">
            <h3 className="text-sm font-semibold text-white">Atualizações do aplicativo</h3>
            <p className="text-xs text-white/65 leading-relaxed">
              Leitor de PDF em alta definição (Versão Clara/Escura e modo Folhear/Scrollar),
              busca numérica otimizada e conferência diária automática com o Planalto.
            </p>
          </div>
        )}
      </div>
    </div>,
    document.body,
  );
}
