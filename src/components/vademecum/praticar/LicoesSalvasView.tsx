import React, { useEffect, useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { CheckCircle2, XCircle, Trophy, RotateCcw, Puzzle, PenTool, Scale, Briefcase, AlertTriangle } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { chaveArtigoCanonica, variantesChaveArtigo } from '@/lib/chaveArtigo';

export interface Desafio {
  tipo: 'complete' | 'monte' | 'certo_errado' | 'caso' | 'identifique_erro';
  titulo: string;
  enunciado: string;
  opcoes?: string[];
  correta?: number | boolean;
  fragmentos?: string[];
  ordem?: number[];
  comentario: string;
}

const ICONES: Record<string, React.ElementType> = {
  complete: PenTool,
  monte: Puzzle,
  certo_errado: Scale,
  caso: Briefcase,
  identifique_erro: AlertTriangle,
};

const ROTULOS: Record<string, string> = {
  complete: 'Complete o artigo',
  monte: 'Monte o artigo',
  certo_errado: 'Certo ou errado',
  caso: 'Caso prático',
  identifique_erro: 'Identifique o erro',
};

export function useLicoesSalvas(tabelaCodigo?: string, artigoNumero?: string) {
  const [desafios, setDesafios] = useState<Desafio[] | null>(null);
  const [carregando, setCarregando] = useState(true);
  useEffect(() => {
    let vivo = true;
    (async () => {
      if (!tabelaCodigo || !artigoNumero) { setCarregando(false); return; }
      const { data } = await supabase
        .from('artigo_ai_cache' as any)
        .select('numero_artigo, conteudo')
        .eq('tabela_codigo', tabelaCodigo)
        .eq('tipo', 'licoes')
        .in('numero_artigo', variantesChaveArtigo(artigoNumero));
      if (!vivo) return;
      const canonica = chaveArtigoCanonica(artigoNumero);
      const linha = (data as any[])?.find((r) => String(r.numero_artigo) === canonica) || (data as any[])?.[0];
      try {
        const parsed = typeof linha?.conteudo === 'string' ? JSON.parse(linha.conteudo) : linha?.conteudo;
        const lista = parsed?.desafios || parsed;
        if (Array.isArray(lista) && lista.length) setDesafios(lista);
      } catch { /* sem lição salva, cai nas etapas antigas */ }
      setCarregando(false);
    })();
    return () => { vivo = false; };
  }, [tabelaCodigo, artigoNumero]);
  return { desafios, carregando };
}

export const LicoesSalvasView: React.FC<{ desafios: Desafio[]; artigoNumero: string; onVoltar: () => void }> = ({ desafios, artigoNumero, onVoltar }) => {
  const [index, setIndex] = useState(0);
  const [selecionado, setSelecionado] = useState<number | boolean | null>(null);
  const [ordemTocada, setOrdemTocada] = useState<number[]>([]);
  const [respondido, setRespondido] = useState(false);
  const [acertos, setAcertos] = useState(0);
  const [fim, setFim] = useState(false);

  const atual = desafios[index];
  const Icone = ICONES[atual?.tipo] || PenTool;

  const acertou = useMemo(() => {
    if (!atual || !respondido) return false;
    if (atual.tipo === 'monte') return JSON.stringify(ordemTocada) === JSON.stringify(atual.ordem);
    return selecionado === atual.correta;
  }, [atual, respondido, selecionado, ordemTocada]);

  const podeResponder = atual?.tipo === 'monte'
    ? ordemTocada.length === (atual.fragmentos?.length || 0)
    : selecionado !== null;

  const responder = () => {
    if (!podeResponder || respondido) return;
    setRespondido(true);
    const ok = atual.tipo === 'monte'
      ? JSON.stringify(ordemTocada) === JSON.stringify(atual.ordem)
      : selecionado === atual.correta;
    if (ok) setAcertos((a) => a + 1);
  };

  const proxima = () => {
    if (index < desafios.length - 1) {
      setIndex(index + 1);
      setSelecionado(null);
      setOrdemTocada([]);
      setRespondido(false);
    } else {
      setFim(true);
    }
  };

  const refazer = () => {
    setIndex(0); setSelecionado(null); setOrdemTocada([]); setRespondido(false); setAcertos(0); setFim(false);
  };

  if (fim) {
    return (
      <div className="flex flex-col items-center justify-center text-center p-6 sm:p-8 space-y-5 h-full">
        <div className="w-20 h-20 rounded-3xl bg-gradient-to-br from-red-600 to-red-900 border border-amber-400/40 flex items-center justify-center shadow-2xl">
          <Trophy className="w-10 h-10 text-amber-300" />
        </div>
        <div>
          <p className="text-3xl font-extrabold">{acertos} / {desafios.length}</p>
          <p className="text-sm text-muted-foreground mt-1">
            {Math.round((acertos / desafios.length) * 100)}% de acerto nas lições do Art. {artigoNumero}
          </p>
        </div>
        <div className="flex gap-2 w-full max-w-sm">
          <Button variant="outline" onClick={refazer} className="flex-1 h-11"><RotateCcw className="w-4 h-4 mr-2" /> Refazer</Button>
          <Button onClick={onVoltar} className="flex-1 h-11">Voltar</Button>
        </div>
      </div>
    );
  }

  const opcoes: { valor: number | boolean; texto: string }[] = atual.tipo === 'certo_errado'
    ? [{ valor: true, texto: 'Certo' }, { valor: false, texto: 'Errado' }]
    : (atual.opcoes || []).map((texto, i) => ({ valor: i, texto }));

  return (
    <div className="max-w-2xl mx-auto w-full px-4 sm:px-6 py-5">
      <div className="flex items-center justify-between mb-3">
        <span className="text-xs font-semibold text-muted-foreground">Desafio {index + 1} de {desafios.length}</span>
        <span className="text-xs font-bold text-amber-400">{acertos} acertos</span>
      </div>
      <div className="h-1.5 rounded-full bg-muted overflow-hidden mb-5">
        <motion.div className="h-full bg-gradient-to-r from-red-600 to-amber-400" animate={{ width: `${((index + (respondido ? 1 : 0)) / desafios.length) * 100}%` }} />
      </div>

      <AnimatePresence mode="wait">
        <motion.div key={index} initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} transition={{ duration: 0.22 }}>
          <div className="rounded-3xl border border-amber-400/25 p-5 sm:p-6 shadow-2xl mb-4" style={{ background: 'radial-gradient(120% 120% at 15% 0%, rgba(250,204,21,0.16), transparent 55%), linear-gradient(150deg, #2a0a10, #171717 60%)' }}>
            <div className="flex items-center gap-2 mb-3">
              <Icone className="w-5 h-5 text-amber-400" />
              <span className="text-[11px] font-bold uppercase tracking-widest text-amber-400">{ROTULOS[atual.tipo]}</span>
            </div>
            <h4 className="font-bold text-base sm:text-lg mb-2">{atual.titulo}</h4>
            <p className="text-sm sm:text-base leading-relaxed text-foreground/90">{atual.enunciado}</p>
            {atual.tipo === 'monte' && (
              <p className="text-xs text-muted-foreground mt-3">Toque nos fragmentos na ordem certa do artigo.</p>
            )}
          </div>

          {atual.tipo === 'monte' ? (
            <div className="space-y-2">
              {(atual.fragmentos || []).map((frag, i) => {
                const pos = ordemTocada.indexOf(i);
                const tocado = pos >= 0;
                return (
                  <button
                    key={i}
                    disabled={respondido}
                    onClick={() => setOrdemTocada((prev) => tocado ? prev.filter((x) => x !== i) : [...prev, i])}
                    className={`w-full flex items-center gap-3 p-3.5 rounded-xl border text-left text-sm transition ${tocado ? 'bg-amber-400/10 border-amber-400' : 'bg-card border-border hover:border-amber-400/50'}`}
                  >
                    <span className={`w-7 h-7 rounded-lg flex items-center justify-center font-bold text-xs shrink-0 ${tocado ? 'bg-amber-400 text-black' : 'bg-muted text-muted-foreground'}`}>
                      {tocado ? pos + 1 : '·'}
                    </span>
                    <span className="flex-1">{frag}</span>
                  </button>
                );
              })}
            </div>
          ) : (
            <div className="space-y-2">
              {opcoes.map(({ valor, texto }, i) => {
                const sel = selecionado === valor;
                const certa = respondido && valor === atual.correta;
                const errada = respondido && sel && valor !== atual.correta;
                return (
                  <motion.button
                    key={i}
                    whileTap={{ scale: 0.98 }}
                    disabled={respondido}
                    onClick={() => setSelecionado(valor)}
                    className={`w-full flex items-start gap-3 p-3.5 rounded-xl border text-left text-sm transition ${certa ? 'bg-emerald-500/10 border-emerald-500/60' : errada ? 'bg-rose-500/10 border-rose-500/60' : sel ? 'bg-amber-400/10 border-amber-400 shadow-[0_0_0_1px_rgba(250,204,21,0.5)]' : 'bg-card border-border hover:border-amber-400/50'}`}
                  >
                    <span className={`w-7 h-7 rounded-lg flex items-center justify-center font-bold text-xs shrink-0 ${certa ? 'bg-emerald-500 text-white' : errada ? 'bg-rose-500 text-white' : sel ? 'bg-amber-400 text-black' : 'bg-muted text-muted-foreground'}`}>
                      {certa ? <CheckCircle2 className="w-4 h-4" /> : errada ? <XCircle className="w-4 h-4" /> : String.fromCharCode(65 + i)}
                    </span>
                    <span className="flex-1 leading-relaxed">{texto}</span>
                  </motion.button>
                );
              })}
            </div>
          )}

          <AnimatePresence>
            {respondido && (
              <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ type: 'spring', stiffness: 260, damping: 26 }} className={`mt-4 p-4 rounded-xl border ${acertou ? 'bg-emerald-500/10 border-emerald-500/40' : 'bg-rose-500/10 border-rose-500/40'}`}>
                <p className={`text-xs font-bold uppercase tracking-wider mb-1.5 ${acertou ? 'text-emerald-400' : 'text-rose-400'}`}>
                  {acertou ? 'Você acertou!' : 'Você errou.'}
                </p>
                <p className="text-sm leading-relaxed">{atual.comentario}</p>
              </motion.div>
            )}
          </AnimatePresence>

          <AnimatePresence mode="wait">
            {!respondido && podeResponder && (
              <motion.div key="r" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
                <Button onClick={responder} className="w-full mt-4 h-12 text-base font-bold bg-red-600 hover:bg-red-500 text-white">Responder</Button>
              </motion.div>
            )}
            {respondido && (
              <motion.div key="p" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
                <Button onClick={proxima} className="w-full mt-4 h-12 text-base font-bold">{index < desafios.length - 1 ? 'Próximo desafio' : 'Ver resultado'}</Button>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>
      </AnimatePresence>
    </div>
  );
};
