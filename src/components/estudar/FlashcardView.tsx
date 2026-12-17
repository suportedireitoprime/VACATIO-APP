import { useEffect, useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronLeft, ChevronRight, RotateCw, Sparkles, Lightbulb, Shuffle } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { PageHeader } from '@/components/vademecum/PageHeader';
import { Button } from '@/components/ui/button';
import GeracaoAnimacaoOverlay from '@/components/vademecum/GeracaoAnimacaoOverlay';
import { chaveArtigoCanonica, variantesChaveArtigo, variantesTabelaLei, preferirLinhaCanonica } from '@/lib/chaveArtigo';

interface Flashcard {
  frente: string;
  verso: string;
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


// Som de virar o cartão, sintetizado na hora, sem arquivo de áudio.
let flipCtx: AudioContext | null = null;
const tocarFlip = () => {
  try {
    const Ctx = window.AudioContext || (window as any).webkitAudioContext;
    if (!Ctx) return;
    flipCtx = flipCtx || new Ctx();
    if (flipCtx.state === 'suspended') void flipCtx.resume();
    const ctx = flipCtx; const t = ctx.currentTime;
    const dur = 0.28; const buf = ctx.createBuffer(1, ctx.sampleRate * dur, ctx.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * Math.sin((i / d.length) * Math.PI);
    const src = ctx.createBufferSource(); src.buffer = buf;
    const filtro = ctx.createBiquadFilter(); filtro.type = 'bandpass'; filtro.Q.value = 1.2;
    filtro.frequency.setValueAtTime(500, t);
    filtro.frequency.exponentialRampToValueAtTime(2400, t + dur * 0.55);
    filtro.frequency.exponentialRampToValueAtTime(700, t + dur);
    const ganho = ctx.createGain();
    ganho.gain.setValueAtTime(0.0001, t);
    ganho.gain.exponentialRampToValueAtTime(0.22, t + 0.05);
    ganho.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    src.connect(filtro).connect(ganho).connect(ctx.destination); src.start(t);
  } catch { /* sem som, o cartão vira igual */ }
};

const FlashcardView = ({ tabelaNome, artigoNumero, leiNome, artigoTexto, onBack, hideHeader }: Props) => {
  const [cards, setCards] = useState<Flashcard[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [index, setIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [regenerating, setRegenerating] = useState(false);

  const numLimpo = useMemo(() => chaveArtigoCanonica(artigoNumero), [artigoNumero]);

  const load = async (forceRegen = false) => {
    setLoading(true);
    setError(null);
    setFlipped(false);
    setIndex(0);

    const cacheKey1 = `vacatio_flashcards_v3_${(leiNome || tabelaNome).toLowerCase().replace(/\s+/g, '_')}_art_${numLimpo}`;
    const cacheKey2 = `vacatio_flashcards_v3_${(tabelaNome || leiNome).toLowerCase().replace(/\s+/g, '_')}_art_${numLimpo}`;

    try {
      if (!forceRegen) {
        // 1. Tenta carregar do Supabase (compartilhado entre todas as telas)
        const { data: cachedRows } = await supabase
          .from('study_flashcards' as any)
          .select('tabela_nome, artigo_numero, cards')
          .in('tabela_nome', variantesTabelaLei(tabelaNome, leiNome))
          .in('artigo_numero', variantesChaveArtigo(numLimpo));
        const cached = preferirLinhaCanonica(cachedRows as any[], numLimpo);

        if (cached && Array.isArray((cached as any).cards) && (cached as any).cards.length) {
          setCards((cached as any).cards as Flashcard[]);
          setLoading(false);
          return;
        }

        // 2. Tenta carregar do cache local
        try {
          const localData = [cacheKey1, cacheKey2, ...variantesChaveArtigo(numLimpo).flatMap((v) => [
            `vacatio_flashcards_v3_${(leiNome || tabelaNome).toLowerCase().replace(/\s+/g, '_')}_art_${v}`,
            `vacatio_flashcards_v3_${(tabelaNome || leiNome).toLowerCase().replace(/\s+/g, '_')}_art_${v}`,
          ])].map((k) => localStorage.getItem(k)).find(Boolean);
          if (localData) {
            const parsed = JSON.parse(localData);
            const lista = parsed?.cards || parsed?.flashcards || parsed;
            if (Array.isArray(lista) && lista.length) {
              setCards(lista as Flashcard[]);
              setLoading(false);
              return;
            }
          }
        } catch {
          // ignora falha de parse
        }
      }

      // 3. Invoca a Edge Function gerar-estudo compartilhada
      const { data, error: fnErr } = await supabase.functions.invoke('gerar-estudo', {
        body: {
          tabela_nome: tabelaNome,
          lei_nome: leiNome,
          artigo_numero: numLimpo,
          artigo_texto: artigoTexto,
          mode: 'flashcards'
        },
      });

      if (fnErr) {
        console.warn('Falha na invocação da Edge Function gerar-estudo:', fnErr);
      }

      const list = (data?.data || []) as Flashcard[];
      if (!list.length) {
        throw new Error('Não recebemos flashcards.');
      }

      // Salva no localStorage para sincronização imediata
      try {
        localStorage.setItem(cacheKey1, JSON.stringify(list));
      } catch {}

      setCards(list);
    } catch (e: any) {
      setError(e?.message || 'Erro ao carregar flashcards.');
    } finally {
      setLoading(false);
      setRegenerating(false);
    }
  };

  useEffect(() => {
    load(false);
  }, [tabelaNome, leiNome, numLimpo]);

  const next = () => { setFlipped(false); setIndex(i => Math.min(cards.length - 1, i + 1)); };
  const prev = () => { setFlipped(false); setIndex(i => Math.max(0, i - 1)); };
  const embaralhar = () => {
    setCards(prevCards => {
      const copia = [...prevCards];
      for (let i = copia.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [copia[i], copia[j]] = [copia[j], copia[i]];
      }
      return copia;
    });
    setIndex(0); setFlipped(false);
  };

  const current = cards[index];

  return (
    <div className={hideHeader ? "flex-1 w-full bg-background overflow-y-auto" : "min-h-dvh bg-background"}>
      {!hideHeader && (
        <PageHeader
          title="Flashcards"
          subtitle={`${leiNome} · Art. ${numLimpo}`}
          onBack={onBack}
          leading={
            <div className="w-10 h-10 rounded-full bg-red-500/15 flex items-center justify-center">
              <Sparkles className="w-5 h-5 text-red-300" />
            </div>
          }
        />
      )}

      <div className="max-w-xl mx-auto px-4 sm:px-6 py-4">
        <GeracaoAnimacaoOverlay
          open={loading}
          titulo="Gerando flashcards com IA"
          steps={["Lendo o artigo", "Criando flashcards", "Salvando", "Pronto"]}
          estTotalSec={35}
          onCancel={onBack}
          cancelLabel="Voltar"
        />
        {loading ? null : error ? (
          <div className="text-center py-16 space-y-3">
            <p className="text-sm text-destructive">{error}</p>
            <Button onClick={() => load(false)} variant="outline">Tentar novamente</Button>
          </div>
        ) : current ? (
          <>
            <div className="flex items-center justify-between mb-4">
              <span className="text-xs text-muted-foreground font-medium">
                {index + 1} / {cards.length}
              </span>
              <button onClick={embaralhar} className="text-xs text-muted-foreground hover:text-red-400 flex items-center gap-1.5">
                <Shuffle className="w-3.5 h-3.5" /> Embaralhar
              </button>
              <button
                onClick={() => { setRegenerating(true); load(true); }}
                disabled={regenerating}
                className="text-xs text-muted-foreground hover:text-primary flex items-center gap-1.5"
              >
                <RotateCw className={`w-3.5 h-3.5 ${regenerating ? 'animate-spin' : ''}`} />
                Gerar novos
              </button>
            </div>

            {/* Flip card */}
            <div
              className="relative w-full h-[330px] sm:h-[350px] cursor-pointer select-none"
              style={{ perspective: '1200px' }}
              onClick={() => { tocarFlip(); setFlipped(f => !f); }}
            >
              <motion.div
                className="relative w-full h-full"
                style={{ transformStyle: 'preserve-3d' }}
                animate={{ rotateY: flipped ? 180 : 0 }}
                transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
              >
                {/* Frente */}
                <div
                  className="absolute inset-0 rounded-3xl p-6 flex flex-col items-center justify-center text-center shadow-2xl border border-red-400/30 overflow-hidden" style={{ backfaceVisibility: 'hidden', background: 'linear-gradient(150deg, #7f1d1d 0%, #b91c1c 52%, #dc2626 100%)' }}
                >
                  <img src={`${import.meta.env.BASE_URL}images/hero-themis-v4.webp`} alt="" aria-hidden className="pointer-events-none absolute bottom-0 right-0 h-32 w-44 object-cover object-top opacity-35" style={{ maskImage: 'linear-gradient(to top, black 55%, transparent), linear-gradient(to left, black 55%, transparent)', WebkitMaskImage: 'linear-gradient(to top, black 55%, transparent)', maskComposite: 'intersect' }} />
                  <p className="relative text-[10px] uppercase tracking-widest text-white/70 mb-4">Pergunta</p>
                  <p className="relative text-xl md:text-2xl font-display font-bold text-white leading-snug">
                    {current.frente}
                  </p>
                  <p className="relative text-[11px] text-white/70 mt-6">Toque para ver a resposta</p>
                </div>

                {/* Verso */}
                <div
                  className="absolute inset-0 rounded-3xl border border-red-400/40 p-6 flex flex-col shadow-2xl overflow-y-auto bg-gradient-to-br from-red-950 via-zinc-950 to-zinc-900"
                  style={{ backfaceVisibility: 'hidden', transform: 'rotateY(180deg)' }}
                >
                  <p className="text-[10px] uppercase tracking-widest text-red-300 mb-2">Resposta</p>
                  <p className="text-[17px] md:text-lg font-medium text-foreground leading-[1.55] whitespace-pre-wrap">
                    {current.verso}
                  </p>
                  {current.exemplo_pratico && (
                    <div className="mt-4 pt-4 border-t border-border">
                      <div className="flex items-center gap-1.5 mb-1.5">
                        <Lightbulb className="w-3.5 h-3.5 text-red-300" />
                        <p className="text-[10px] uppercase tracking-widest text-red-300 font-semibold">
                          Exemplo prático
                        </p>
                      </div>
                      <p className="text-[16px] md:text-[17px] font-medium text-foreground/85 leading-[1.55] whitespace-pre-wrap">
                        {current.exemplo_pratico}
                      </p>
                    </div>
                  )}
                </div>
              </motion.div>
            </div>

            {/* Nav */}
            <div className="flex items-center justify-between mt-4 gap-3">
              <Button variant="outline" onClick={prev} disabled={index === 0} className="flex-1 h-11">
                <ChevronLeft className="w-4 h-4 mr-1" /> Voltar
              </Button>
              <Button onClick={next} disabled={index >= cards.length - 1} className="flex-1 h-11 bg-red-600 hover:bg-red-500 text-white">
                Próximo <ChevronRight className="w-4 h-4 ml-1" />
              </Button>
            </div>

            {/* Progresso */}
            <div className="mt-4 h-1.5 bg-muted rounded-full overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-red-700 to-red-500 transition-[transform,opacity]"
                style={{ width: `${((index + 1) / cards.length) * 100}%` }}
              />
            </div>
          </>
        ) : null}
      </div>
    </div>
  );
};

export default FlashcardView;