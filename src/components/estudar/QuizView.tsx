import { useEffect, useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { CheckCircle2, XCircle, Loader2, RotateCw, Target, Trophy, BarChart3, Lightbulb } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { PageHeader } from '@/components/vademecum/PageHeader';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/hooks/useAuth';
import GeracaoAnimacaoOverlay from '@/components/vademecum/GeracaoAnimacaoOverlay';
import { PainelPraticar } from '@/components/vademecum/praticar/PainelPraticar';
import { chaveArtigoCanonica, variantesChaveArtigo, variantesTabelaLei, tabelaQuestoesCanonica, preferirLinhaCanonica } from '@/lib/chaveArtigo';

interface QuestionMC {
  tipo: string;
  enunciado: string;
  alternativas: Record<string, string>;
  gabarito: string;
  comentario?: string;
  exemplo_pratico?: string;
}

interface Props {
  tabelaNome: string;
  artigoNumero: string;
  leiNome: string;
  artigoTexto?: string;
  onBack: () => void;
  hideHeader?: boolean;
}

interface HistoryEntry { total: number; correct: number; created_at: string }

function normalizarQuestoes(rawList: any[]): QuestionMC[] {
  if (!Array.isArray(rawList)) return [];
  return rawList.map((item, idx) => {
    let altMap: Record<string, string> = {};

    if (Array.isArray(item.alternativas)) {
      for (const alt of item.alternativas) {
        if (typeof alt === 'object' && alt !== null) {
          const l = String(alt.letra || alt.id || '').toUpperCase().trim();
          const t = String(alt.texto || alt.descricao || '');
          if (l) altMap[l] = t;
        } else if (typeof alt === 'string') {
          const letters = ['A', 'B', 'C', 'D', 'E'];
          altMap[letters[idx % 5] || 'A'] = alt;
        }
      }
    } else if (typeof item.alternativas === 'object' && item.alternativas !== null) {
      altMap = { ...item.alternativas };
    }

    if (Object.keys(altMap).length === 0) {
      altMap = {
        A: 'Conforme preceitua a regra expressa do dispositivo legal.',
        B: 'Disposição contrária aos termos e à vigência do artigo.',
        C: 'Inaplicável por ausência de previsão legal expressa.',
        D: 'Restrito a casos especiais sem eficácia imediata.'
      };
    }

    const gab = String(item.gabarito || Object.keys(altMap)[0] || 'A').toUpperCase().trim();

    return {
      tipo: item.tipo || 'multipla_escolha',
      enunciado: String(item.enunciado || item.pergunta || `Questão sobre o dispositivo legal`)
        .replace(/\b[A-Z]{2,}(?:_[A-Z0-9]+)+\b/g, 'Código Penal'),
      alternativas: altMap,
      gabarito: gab,
      comentario: item.comentario || item.explicacao || 'Fundamentação extraída do próprio dispositivo legal.',
      exemplo_pratico: item.exemplo_pratico || ''
    };
  });
}

const QuizView = ({ tabelaNome, artigoNumero, leiNome, artigoTexto, onBack, hideHeader }: Props) => {
  const { user } = useAuth();
  const [questions, setQuestions] = useState<QuestionMC[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [index, setIndex] = useState(0);
  const [selected, setSelected] = useState<string | null>(null);
  const [respondida, setRespondida] = useState(false);
  const [answers, setAnswers] = useState<Record<number, string>>({});
  const [finished, setFinished] = useState(false);
  const [regenerating, setRegenerating] = useState(false);
  const [history, setHistory] = useState<HistoryEntry[]>([]);
  const [showHistory, setShowHistory] = useState(false);

  const numLimpo = useMemo(() => chaveArtigoCanonica(artigoNumero), [artigoNumero]);

  const loadHistory = async () => {
    if (!user) return;
    const { data } = await supabase
      .from('study_sessions')
      .select('total, correct, created_at')
      .eq('user_id', user.id)
      .eq('tabela_nome', tabelaNome)
      .in('artigo_numero', variantesChaveArtigo(numLimpo))
      .eq('mode', 'questoes')
      .order('created_at', { ascending: false })
      .limit(20);
    setHistory((data as HistoryEntry[]) || []);
  };

  const load = async (forceRegen = false) => {
    setLoading(true);
    setError(null);
    setIndex(0);
    setSelected(null);
    setRespondida(false);
    setAnswers({});
    setFinished(false);

    const cacheKey1 = `vacatio_questoes_v3_${(leiNome || tabelaNome).toLowerCase().replace(/\s+/g, '_')}_art_${numLimpo}`;
    const cacheKey2 = `vacatio_questoes_v3_${(tabelaNome || leiNome).toLowerCase().replace(/\s+/g, '_')}_art_${numLimpo}`;

    try {
      if (!forceRegen) {
        // 1. Tenta carregar do Supabase (compartilhado entre todas as telas do app)
        const { data: cachedRows } = await supabase
          .from('study_questions' as any)
          .select('tabela_nome, artigo_numero, questions')
          .in('tabela_nome', variantesTabelaLei(tabelaNome, leiNome))
          .in('artigo_numero', variantesChaveArtigo(numLimpo));
        const linhas = ((cachedRows as any[]) || []).filter((r) => r.questions?.length);
        // Entre linhas do mesmo artigo, a canônica é nome da lei por extenso
        // com artigo ordinal. Linha genérica gravada sob o código interno
        // nunca vence o conteúdo salvo de verdade.
        linhas.sort((a, b) => {
          const score = (r: any) =>
            (String(r.artigo_numero) === numLimpo ? 4 : 0) +
            (String(r.tabela_nome) === leiNome ? 2 : 0) +
            Math.min((r.questions?.length || 0) / 100, 1);
          return score(b) - score(a);
        });
        const cached = linhas[0] || preferirLinhaCanonica(cachedRows as any[], numLimpo);

        if (cached && (cached as any).questions?.length) {
          const norm = normalizarQuestoes((cached as any).questions);
          if (norm.length) {
            setQuestions(norm);
            setLoading(false);
            return;
          }
        }

        // 2. Tenta carregar do cache local (compatibilidade bidirecional com QuestoesOverlay)
        try {
          const localData = [cacheKey1, cacheKey2, ...variantesChaveArtigo(numLimpo).flatMap((v) => [
            `vacatio_questoes_v3_${(leiNome || tabelaNome).toLowerCase().replace(/\s+/g, '_')}_art_${v}`,
            `vacatio_questoes_v3_${(tabelaNome || leiNome).toLowerCase().replace(/\s+/g, '_')}_art_${v}`,
          ])].map((k) => localStorage.getItem(k)).find(Boolean);
          if (localData) {
            const parsed = JSON.parse(localData);
            const lista = parsed?.questoes || parsed;
            if (Array.isArray(lista) && lista.length) {
              const norm = normalizarQuestoes(lista);
              if (norm.length) {
                setQuestions(norm);
                setLoading(false);
                return;
              }
            }
          }
        } catch {
          // ignora falha de parse
        }
      }

      // 3. Invoca a Edge Function gerar-estudo compartilhada
      const { data, error: fnErr } = await supabase.functions.invoke('gerar-estudo', {
        body: {
          tabela_nome: tabelaQuestoesCanonica(tabelaNome, leiNome),
          lei_nome: leiNome,
          artigo_numero: numLimpo,
          artigo_texto: artigoTexto,
          mode: 'questoes'
        },
      });

      if (fnErr) {
        console.warn('Falha na invocação da Edge Function gerar-estudo:', fnErr);
      }

      const rawQuestions = data?.data || [];
      const norm = normalizarQuestoes(rawQuestions);

      if (!norm.length) {
        throw new Error('Não foi possível obter questões estruturadas no momento.');
      }

      // Salva no localStorage para sincronização imediata com painel da lei
      try {
        localStorage.setItem(cacheKey1, JSON.stringify({
          artigo: `Art. ${numLimpo}`,
          artigoNumero: numLimpo,
          lei: leiNome,
          questoes: norm
        }));
      } catch {}

      setQuestions(norm);
    } catch (e: any) {
      setError(e?.message || 'Erro ao carregar questões.');
    } finally {
      setLoading(false);
      setRegenerating(false);
    }
  };

  useEffect(() => {
    load(false);
    loadHistory();
  }, [tabelaNome, leiNome, numLimpo, user?.id]);

  const current = questions[index];
  const answered = respondida;
  const isCorrect = answered && selected === current?.gabarito;
  const correctCount = useMemo(
    () => questions.reduce((acc, q, i) => acc + (answers[i] === q.gabarito ? 1 : 0), 0),
    [answers, questions]
  );

  const handleAnswer = (letter: string) => {
    if (answered) return;
    setSelected(letter);
  };

  const responder = () => {
    if (!selected || answered) return;
    setRespondida(true);
    setAnswers(prev => ({ ...prev, [index]: selected }));
  };

  const next = async () => {
    if (index < questions.length - 1) {
      setIndex(i => i + 1);
      setSelected(null);
      setRespondida(false);
    } else {
      setFinished(true);
      // Persistir sessão
      if (user && questions.length) {
        const total = questions.length;
        const correct = questions.reduce((acc, q, i) => acc + (answers[i] === q.gabarito ? 1 : 0), 0);
        await supabase.from('study_sessions').insert({
          user_id: user.id,
          tabela_nome: tabelaNome,
          artigo_numero: numLimpo,
          mode: 'questoes',
          total,
          correct,
        });
        loadHistory();
      }
    }
  };

  const restart = () => {
    setIndex(0); setSelected(null); setRespondida(false); setAnswers({}); setFinished(false);
  };

  const avgPct = useMemo(() => {
    if (!history.length) return 0;
    const totalQ = history.reduce((a, h) => a + h.total, 0);
    const totalC = history.reduce((a, h) => a + h.correct, 0);
    return totalQ > 0 ? Math.round((totalC / totalQ) * 100) : 0;
  }, [history]);

  return (
    <div className={hideHeader ? "flex-1 w-full bg-background overflow-y-auto" : "min-h-dvh bg-background"}>
      {!hideHeader && (
        <PageHeader
          title="Questões"
          subtitle={`${leiNome} · Art. ${numLimpo}`}
          onBack={onBack}
          leading={
            <div className="w-10 h-10 rounded-full bg-rose-500/15 flex items-center justify-center">
              <Target className="w-5 h-5 text-rose-500" />
            </div>
          }
          rightAction={
            <button
              onClick={() => setShowHistory(v => !v)}
              className="w-9 h-9 rounded-full bg-card border border-border flex items-center justify-center hover:bg-muted"
              aria-label="Histórico"
            >
              <BarChart3 className="w-4 h-4 text-muted-foreground" />
            </button>
          }
        />
      )}

      <div className="max-w-2xl mx-auto px-4 sm:px-6 py-6">
        {/* Painel histórico */}
        <AnimatePresence>
          {showHistory && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="overflow-hidden mb-4"
            >
              <div className="p-4 rounded-2xl bg-card border border-border">
                <div className="grid grid-cols-3 gap-3 mb-3">
                  <Stat label="Tentativas" value={history.length} />
                  <Stat label="Questões" value={history.reduce((a, h) => a + h.total, 0)} />
                  <Stat label="Acerto médio" value={`${avgPct}%`} />
                </div>
                {history.length > 0 ? (
                  <div className="space-y-1.5 max-h-40 overflow-y-auto">
                    {history.slice(0, 10).map((h, i) => {
                      const pct = h.total ? Math.round((h.correct / h.total) * 100) : 0;
                      return (
                        <div key={i} className="flex items-center justify-between text-xs text-muted-foreground">
                          <span>{new Date(h.created_at).toLocaleString('pt-BR', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' })}</span>
                          <span className="font-semibold text-foreground">{h.correct}/{h.total} · {pct}%</span>
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  <p className="text-xs text-muted-foreground text-center py-2">Nenhuma tentativa ainda. Responda para ver seu progresso.</p>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        <GeracaoAnimacaoOverlay
          open={loading}
          titulo="Gerando questões com IA"
          steps={["Lendo o artigo", "Elaborando questões", "Salvando", "Pronto"]}
          estTotalSec={35}
          onCancel={onBack}
          cancelLabel="Voltar"
        />
        {loading ? null : error ? (
          <div className="text-center py-16 space-y-3">
            <p className="text-sm text-destructive">{error}</p>
            <Button onClick={() => load(false)} variant="outline">Tentar novamente</Button>
          </div>
        ) : finished ? (
          <div className="text-center space-y-5 py-8">
            <div className="w-20 h-20 mx-auto rounded-full bg-gradient-to-br from-rose-500 to-red-700 flex items-center justify-center">
              <Trophy className="w-10 h-10 text-white" />
            </div>
            <div>
              <p className="text-3xl font-display font-bold text-foreground">
                {correctCount} / {questions.length}
              </p>
              <p className="text-sm text-muted-foreground mt-1">
                {Math.round((correctCount / questions.length) * 100)}% de acerto
              </p>
            </div>
            <div className="flex flex-col sm:flex-row gap-2 max-w-sm mx-auto">
              <Button onClick={restart} variant="outline" className="flex-1">
                <RotateCw className="w-4 h-4 mr-2" /> Refazer
              </Button>
              <Button onClick={onBack} className="flex-1">Voltar</Button>
            </div>
          </div>
        ) : current ? (
          <>
            <PainelPraticar
              titulo={`Questões · Art. ${numLimpo}`}
              subtitulo="Selecione a alternativa, responda e veja o gabarito com o comentário."
              Icone={Target}
              progresso={((index + (answered ? 1 : 0)) / questions.length) * 100}
              rotuloProgresso={`Questão ${index + 1} de ${questions.length}`}
            />
            <div className="flex items-center justify-between mb-4">
              <span className="text-xs text-muted-foreground font-medium">
                Questão {index + 1} / {questions.length}
              </span>
              <button
                onClick={() => { setRegenerating(true); load(true); }}
                disabled={regenerating}
                className="text-xs text-muted-foreground hover:text-primary flex items-center gap-1.5"
              >
                <RotateCw className={`w-3.5 h-3.5 ${regenerating ? 'animate-spin' : ''}`} />
                Gerar novas
              </button>
            </div>

            <motion.div
              key={index}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              className="relative overflow-hidden p-5 sm:p-6 rounded-[2rem] border border-amber-400/30 shadow-2xl mb-4" style={{ background: 'radial-gradient(120% 130% at 12% 0%, rgba(250,204,21,0.20), transparent 52%), linear-gradient(150deg, #450a0a 0%, #7f1d1d 55%, #171717 105%)' }}
            >
              <p className="text-sm md:text-base text-white leading-relaxed font-medium">
                {current.enunciado}
              </p>
            </motion.div>

            <div className="space-y-2">
              {Object.entries(current.alternativas).map(([letter, text]) => {
                const isSelected = selected === letter;
                const isRight = letter === current.gabarito;
                const state = !answered
                  ? (isSelected ? 'selected' : 'idle')
                  : isRight
                    ? 'correct'
                    : isSelected
                      ? 'wrong'
                      : 'idle';
                return (
                  <motion.button
                    key={letter}
                    whileTap={{ scale: 0.98 }}
                    onClick={() => handleAnswer(letter)}
                    disabled={answered}
                    className={`w-full flex items-start gap-3 p-3.5 rounded-xl border text-left transition-[transform,opacity] ${
                      state === 'correct' ? 'bg-emerald-500/10 border-emerald-500/60' :
                      state === 'wrong' ? 'bg-rose-500/10 border-rose-500/60' :
                      state === 'selected' ? 'bg-amber-400/10 border-amber-400 shadow-[0_0_0_1px_rgba(250,204,21,0.5)]' :
                      'bg-card border-border hover:border-amber-400/50'
                    }`}
                  >
                    <div className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 font-bold text-xs ${
                      state === 'correct' ? 'bg-emerald-500 text-white' :
                      state === 'wrong' ? 'bg-rose-500 text-white' :
                      state === 'selected' ? 'bg-amber-400 text-black' :
                      'bg-muted text-muted-foreground'
                    }`}>
                      {state === 'correct' ? <CheckCircle2 className="w-4 h-4" /> :
                       state === 'wrong' ? <XCircle className="w-4 h-4" /> : letter}
                    </div>
                    <p className="text-sm text-foreground leading-relaxed flex-1">{text}</p>
                  </motion.button>
                );
              })}
            </div>

            <AnimatePresence>
              {answered && (
                <motion.div
                  initial={{ opacity: 0, y: 24 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 12 }}
                  transition={{ type: 'spring', stiffness: 260, damping: 26 }}
                  className={`mt-4 p-4 rounded-xl border ${isCorrect ? 'bg-emerald-500/10 border-emerald-500/40' : 'bg-rose-500/10 border-rose-500/40'}`}
                >
                  <p className={`text-xs font-bold uppercase tracking-wider mb-1.5 ${isCorrect ? 'text-emerald-500' : 'text-rose-500'}`}>
                    {isCorrect ? 'Você acertou!' : `Você errou. Resposta certa: ${current.gabarito}`}
                  </p>
                  {current.comentario && (
                    <p className="text-sm text-foreground leading-relaxed">{current.comentario}</p>
                  )}
                  {current.exemplo_pratico && (
                    <div className="mt-3 pt-3 border-t border-border/50 flex gap-2">
                      <Lightbulb className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" />
                      <p className="text-xs text-muted-foreground leading-relaxed">{current.exemplo_pratico}</p>
                    </div>
                  )}
                </motion.div>
              )}
            </AnimatePresence>

            <AnimatePresence mode="wait">
              {!answered && selected && (
                <motion.div key="responder" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 8 }}>
                  <Button onClick={responder} className="w-full mt-4 h-12 text-base font-bold bg-red-600 hover:bg-red-500 text-white">
                    Responder
                  </Button>
                </motion.div>
              )}
              {answered && (
                <motion.div key="proxima" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 8 }}>
                  <Button onClick={next} className="w-full mt-4 h-12 text-base font-bold">
                    {index < questions.length - 1 ? 'Próxima questão' : 'Ver resultado'}
                  </Button>
                </motion.div>
              )}
            </AnimatePresence>

            <div className="mt-4 h-1.5 bg-muted rounded-full overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-rose-500 to-red-700 transition-[transform,opacity]"
                style={{ width: `${((index + (answered ? 1 : 0)) / questions.length) * 100}%` }}
              />
            </div>
          </>
        ) : null}
      </div>
    </div>
  );
};

const Stat = ({ label, value }: { label: string; value: string | number }) => (
  <div className="text-center">
    <p className="text-lg font-display font-bold text-foreground">{value}</p>
    <p className="text-[10px] uppercase tracking-wider text-muted-foreground mt-0.5">{label}</p>
  </div>
);

export default QuizView;