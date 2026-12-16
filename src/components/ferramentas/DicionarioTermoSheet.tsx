import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Sheet, SheetContent } from "@/components/ui/sheet";
import {
  X,
  Copy,
  Share2,
  BookOpenText,
  Scale,
  Sparkles,
  Flame,
  Play,
  Pause,
  Square,
  Volume2,
  VolumeX,
} from "lucide-react";
import { toast } from "sonner";
import { Capacitor } from "@capacitor/core";
import { TextToSpeech } from "@capacitor-community/text-to-speech";
import type { DicionarioTermo } from "@/hooks/useDicionarioJuridico";
import {
  categoriasDoTermo,
  labelCategoria,
  aplicacaoNoDireito,
  termosRelacionados,
} from "@/lib/dicionarioCategorias";
import { dividirFrases, montarSegmentosNarracao } from "@/lib/dicionarioNarracao";
import { listarVozes } from "@/lib/aulaNarrator";
import { acquireScrollLock } from "@/lib/overlayStack";
import { supabase } from "@/integrations/supabase/client";

interface Props {
  termo: DicionarioTermo | null;
  todos: DicionarioTermo[];
  onClose: () => void;
  onSelectRelated: (t: DicionarioTermo) => void;
  emAltaClicks?: number;
}

type EstadoNarracao = "parado" | "falando" | "pausado";

const VELOCIDADES = [1, 1.25] as const;

/** Detalhe do termo no padrão novo: faixa azul da área, fundo grafite, respiro lateral. */
export default function DicionarioTermoSheet({ termo, todos, onClose, onSelectRelated, emAltaClicks }: Props) {
  const open = !!termo;

  useEffect(() => {
    if (!termo) return;
    supabase.rpc("increment_dicionario_click", { p_palavra: termo.palavra }).then(() => {});
  }, [termo?.palavra]);

  // Fundo travado enquanto a folha está aberta: rola só por dentro dela.
  useEffect(() => {
    if (!open) return;
    return acquireScrollLock();
  }, [open]);

  const cats = useMemo(() => (termo ? categoriasDoTermo(termo) : []), [termo]);
  const relacionados = useMemo(
    () => (termo ? termosRelacionados(termo, todos) : []),
    [termo, todos],
  );
  const aplicacao = useMemo(() => (termo ? aplicacaoNoDireito(termo) : ""), [termo]);

  // ---------------------------------------------------------------- narração
  const suportado =
    typeof window !== "undefined" &&
    (Capacitor.isNativePlatform() || "speechSynthesis" in window);
  const segmentos = useMemo(() => (termo ? montarSegmentosNarracao(termo) : []), [termo]);
  const frasesDefinicao = useMemo(() => dividirFrases(termo?.significado || ""), [termo]);
  const frasesExemplo = useMemo(() => dividirFrases(termo?.exemplo_pratico || ""), [termo]);

  const [estado, setEstado] = useState<EstadoNarracao>("parado");
  const [atual, setAtual] = useState(-1);
  const [velocidade, setVelocidade] = useState<number>(1);
  const [aviso, setAviso] = useState("");
  const geracaoRef = useRef(0);
  const velocidadeRef = useRef(velocidade);
  velocidadeRef.current = velocidade;
  const scrollRef = useRef<HTMLDivElement | null>(null);
  const fraseRefs = useRef(new Map<string, HTMLElement>());

  const cancelarVoz = useCallback(() => {
    try {
      if (Capacitor.isNativePlatform()) void TextToSpeech.stop().catch(() => {});
      else if ("speechSynthesis" in window) window.speechSynthesis.cancel();
    } catch {
      /* voz já parada */
    }
  }, []);

  const parar = useCallback(() => {
    geracaoRef.current += 1;
    cancelarVoz();
    setEstado("parado");
    setAtual(-1);
  }, [cancelarVoz]);

  // Trocar de termo, fechar ou sair da tela para a voz na hora.
  useEffect(() => {
    parar();
    setAviso("");
    if (scrollRef.current) scrollRef.current.scrollTop = 0;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [termo?.palavra]);
  useEffect(() => () => {
    geracaoRef.current += 1;
    cancelarVoz();
  }, [cancelarVoz]);

  const rolarParaFrase = useCallback((chave: string) => {
    const caixa = scrollRef.current;
    const el = fraseRefs.current.get(chave);
    if (!caixa || !el) return;
    const delta = el.getBoundingClientRect().top - caixa.getBoundingClientRect().top;
    caixa.scrollTo({
      top: caixa.scrollTop + delta - caixa.clientHeight / 3,
      behavior: "smooth",
    });
  }, []);

  const falarFrase = useCallback((fala: string, rate: number): Promise<void> => {
    if (Capacitor.isNativePlatform()) {
      return TextToSpeech.speak({
        text: fala,
        lang: "pt-BR",
        rate,
        pitch: 1.0,
        volume: 1.0,
        category: "playback",
      }).then(() => undefined);
    }
    return new Promise<void>((resolve) => {
      const u = new SpeechSynthesisUtterance(fala);
      const vozes = window.speechSynthesis.getVoices();
      const [preferida] = listarVozes();
      const voz = preferida ? vozes.find((v) => v.voiceURI === preferida.id) : undefined;
      if (voz) {
        u.voice = voz;
        u.lang = voz.lang;
      } else {
        u.lang = "pt-BR";
      }
      u.rate = rate;
      u.onend = () => resolve();
      u.onerror = () => resolve();
      window.speechSynthesis.speak(u);
    });
  }, []);

  const narrarDe = useCallback(
    async (inicio: number) => {
      if (!suportado || segmentos.length === 0) return;
      const geracao = ++geracaoRef.current;
      cancelarVoz();
      setAviso("");
      setEstado("falando");
      for (let i = inicio; i < segmentos.length; i++) {
        if (geracaoRef.current !== geracao) return;
        const seg = segmentos[i];
        setAtual(i);
        if (seg.indiceNaParte >= 0 && seg.parte !== "Termo") {
          rolarParaFrase(`${seg.parte}-${seg.indiceNaParte}`);
        }
        try {
          await falarFrase(seg.fala, velocidadeRef.current);
        } catch {
          if (geracaoRef.current !== geracao) return;
          setEstado("parado");
          setAtual(-1);
          setAviso("A narração não conseguiu começar neste aparelho.");
          return;
        }
        if (geracaoRef.current !== geracao) return;
        // Respiração curta entre frases.
        await new Promise((r) => setTimeout(r, 180));
      }
      if (geracaoRef.current === geracao) {
        setEstado("parado");
        setAtual(-1);
      }
    },
    [suportado, segmentos, cancelarVoz, falarFrase, rolarParaFrase],
  );

  // Pausa por cancelamento guardando a frase: pause e resume da Web Speech
  // são falhos no Android e no WebView, retomar da frase é confiável.
  const pausar = useCallback(() => {
    geracaoRef.current += 1;
    cancelarVoz();
    setEstado("pausado");
  }, [cancelarVoz]);

  const trocarVelocidade = useCallback(
    (v: number) => {
      setVelocidade(v);
      velocidadeRef.current = v;
      if (estado === "falando" && atual >= 0) void narrarDe(atual);
    },
    [estado, atual, narrarDe],
  );

  const segmentoAtual = atual >= 0 ? segmentos[atual] : null;
  const progresso = segmentos.length > 0 && atual >= 0 ? ((atual + 1) / segmentos.length) * 100 : 0;

  const copy = async () => {
    if (!termo) return;
    try {
      await navigator.clipboard.writeText(`${termo.palavra}\n\n${termo.significado}`);
      toast.success("Copiado");
    } catch {
      toast.error("Não foi possível copiar");
    }
  };

  const share = async () => {
    if (!termo) return;
    const nav = navigator as Navigator & { share?: (data: ShareData) => Promise<void> };
    if (nav.share) {
      try {
        await nav.share({ title: termo.palavra, text: `${termo.palavra}: ${termo.significado}` });
      } catch {
        /* cancelado */
      }
    } else {
      copy();
    }
  };

  const fechar = () => {
    parar();
    onClose();
  };

  const fraseDestacada = (parte: string, indice: number) =>
    estado !== "parado" &&
    segmentoAtual?.parte === parte &&
    segmentoAtual?.indiceNaParte === indice;

  return (
    <Sheet open={open} onOpenChange={(v) => !v && fechar()}>
      <SheetContent
        side="bottom"
        hideCloseButton
        className="flex h-[92dvh] flex-col overflow-hidden overscroll-contain rounded-t-[2rem] border-white/10 bg-[#0B0B0D] p-0 lg:inset-x-6 lg:mx-auto lg:max-w-[860px]"
      >
        {termo && (
          <>
            {/* Faixa da área, igual ao painel da página */}
            <div className="relative shrink-0 overflow-hidden rounded-t-[2rem] px-6 pb-6 pt-3 sm:px-8">
              <div
                className="absolute inset-0"
                style={{ background: "linear-gradient(135deg, #1E3A8A 0%, #2563EB 60%, #0B1B3A 100%)" }}
              />
              <div className="absolute -right-10 -top-10 h-40 w-40 rounded-full border-[22px] border-white/10" aria-hidden="true" />
              <div className="relative z-10">
                <div className="flex items-center justify-between">
                  <span className="h-1.5 w-10 rounded-full bg-white/40" aria-hidden="true" />
                  <button
                    type="button"
                    onClick={fechar}
                    aria-label="Fechar"
                    className="grid h-9 w-9 place-items-center rounded-full border border-white/30 bg-black/35 text-white active:scale-95"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
                <span className="mt-4 block font-serif text-[30px] font-bold italic leading-none text-[#BFDBFE]" aria-hidden="true">
                  {termo.letra || termo.palavra.charAt(0).toUpperCase()}
                </span>
                <h2
                  className={`mt-2 w-fit rounded-xl font-serif text-[30px] font-bold italic leading-[1.08] text-white transition-colors sm:text-[36px] ${
                    fraseDestacada("Termo", 0) ? "bg-white/20 px-2" : ""
                  }`}
                >
                  {termo.palavra}
                </h2>
                <div className="mt-3 flex flex-wrap gap-1.5">
                  {cats.length === 0 && (
                    <span className="rounded-full bg-white/15 px-2.5 py-1 text-[11px] font-semibold text-white">
                      Vocabulário geral
                    </span>
                  )}
                  {cats.map((c) => (
                    <span key={c} className="rounded-full bg-white/15 px-2.5 py-1 text-[11px] font-semibold text-white">
                      {labelCategoria(c)}
                    </span>
                  ))}
                  {typeof emAltaClicks === "number" && emAltaClicks > 0 && (
                    <span className="inline-flex items-center gap-1 rounded-full bg-orange-500/25 px-2.5 py-1 text-[11px] font-semibold text-orange-100">
                      <Flame className="h-3 w-3" /> {emAltaClicks} consultas
                    </span>
                  )}
                </div>
              </div>
            </div>

            {/* Player de narração, fixo abaixo da faixa enquanto o texto rola */}
            <div className="shrink-0 border-b border-white/10 bg-[#0E1220] px-6 py-3 sm:px-8" data-testid="player-narracao">
              {!suportado ? (
                <p className="flex items-center gap-2 text-xs font-semibold text-white/60">
                  <VolumeX className="h-4 w-4 shrink-0" />
                  Narração não disponível neste aparelho.
                </p>
              ) : estado === "parado" ? (
                <button
                  type="button"
                  onClick={() => void narrarDe(0)}
                  className="flex min-h-[48px] w-full items-center justify-center gap-2 rounded-full bg-gradient-to-r from-[#1D4ED8] to-[#3B82F6] text-sm font-bold text-white shadow-lg shadow-blue-950/50 active:scale-[0.98]"
                >
                  <Volume2 className="h-5 w-5" /> Ouvir narração
                </button>
              ) : (
                <div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => (estado === "falando" ? pausar() : void narrarDe(Math.max(atual, 0)))}
                      aria-label={estado === "falando" ? "Pausar narração" : "Retomar narração"}
                      className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-[#2563EB] text-white active:scale-95"
                    >
                      {estado === "falando" ? <Pause className="h-5 w-5" /> : <Play className="h-5 w-5" />}
                    </button>
                    <button
                      type="button"
                      onClick={parar}
                      aria-label="Parar narração"
                      className="grid h-11 w-11 shrink-0 place-items-center rounded-full border border-white/15 bg-[#141416] text-white active:scale-95"
                    >
                      <Square className="h-4 w-4" />
                    </button>
                    <span className="flex h-6 items-center gap-[3px]" aria-hidden="true">
                      {[0, 1, 2, 3, 4].map((i) => (
                        <span
                          key={i}
                          className="w-[3px] origin-center rounded-full bg-[#60A5FA]"
                          style={{
                            height: `${10 + ((i * 7) % 14)}px`,
                            animation: "waveform 0.9s ease-in-out infinite",
                            animationDelay: `${i * 0.12}s`,
                            animationPlayState: estado === "falando" ? "running" : "paused",
                          }}
                        />
                      ))}
                    </span>
                    <span className="min-w-0 flex-1 truncate text-xs font-bold text-white/80">
                      {estado === "pausado" ? "Pausado. " : ""}
                      {segmentoAtual ? segmentoAtual.parte : ""}
                      {segmentos.length > 0 && atual >= 0 ? `, frase ${atual + 1} de ${segmentos.length}` : ""}
                    </span>
                    <span className="flex shrink-0 overflow-hidden rounded-full border border-white/15">
                      {VELOCIDADES.map((v) => (
                        <button
                          key={v}
                          type="button"
                          onClick={() => trocarVelocidade(v)}
                          aria-label={`Velocidade ${String(v).replace(".", ",")}x`}
                          className={`min-h-[36px] px-2.5 text-[11px] font-bold ${
                            velocidade === v ? "bg-[#2563EB] text-white" : "bg-[#141416] text-white/60"
                          }`}
                        >
                          {String(v).replace(".", ",")}x
                        </button>
                      ))}
                    </span>
                  </div>
                  <div className="mt-2.5 h-1.5 overflow-hidden rounded-full bg-white/10" aria-hidden="true">
                    <div
                      className="h-full rounded-full bg-[#3B82F6] transition-all duration-500"
                      style={{ width: `${progresso}%` }}
                    />
                  </div>
                </div>
              )}
              {aviso && <p className="mt-2 text-xs font-semibold text-orange-200">{aviso}</p>}
            </div>

            <div
              ref={scrollRef}
              data-testid="folha-termo-rolagem"
              className="flex-1 overflow-y-auto overscroll-contain px-6 pb-[calc(2rem+env(safe-area-inset-bottom,0px))] pt-5 [touch-action:pan-y] sm:px-8"
            >
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={copy}
                  className="inline-flex min-h-[44px] flex-1 items-center justify-center gap-2 rounded-full border border-white/15 bg-[#141416] text-xs font-bold text-white active:scale-95"
                >
                  <Copy className="h-3.5 w-3.5" /> Copiar
                </button>
                <button
                  type="button"
                  onClick={share}
                  className="inline-flex min-h-[44px] flex-1 items-center justify-center gap-2 rounded-full bg-[#2563EB] text-xs font-bold text-white active:scale-95"
                >
                  <Share2 className="h-3.5 w-3.5" /> Compartilhar
                </button>
              </div>

              <Section icon={<BookOpenText className="h-4 w-4" />} title="Definição">
                <p className="text-[15px] leading-relaxed text-white/90">
                  {frasesDefinicao.map((frase, i) => (
                    <span
                      key={i}
                      ref={(el) => {
                        if (el) fraseRefs.current.set(`Definição-${i}`, el);
                      }}
                      className={`rounded-md transition-colors duration-300 ${
                        fraseDestacada("Definição", i) ? "bg-[#2563EB]/30 px-1 text-white" : ""
                      }`}
                    >
                      {frase}{" "}
                    </span>
                  ))}
                </p>
              </Section>

              {termo.exemplo_pratico && (
                <Section icon={<Sparkles className="h-4 w-4" />} title="Exemplo prático">
                  <div className="rounded-2xl border border-[#3B82F6]/25 bg-[#3B82F6]/10 p-4">
                    <p className="text-sm italic leading-relaxed text-white/85">
                      {frasesExemplo.map((frase, i) => (
                        <span
                          key={i}
                          ref={(el) => {
                            if (el) fraseRefs.current.set(`Exemplo prático-${i}`, el);
                          }}
                          className={`rounded-md transition-colors duration-300 ${
                            fraseDestacada("Exemplo prático", i) ? "bg-[#2563EB]/35 px-1 text-white" : ""
                          }`}
                        >
                          {frase}{" "}
                        </span>
                      ))}
                    </p>
                  </div>
                </Section>
              )}

              <Section icon={<Scale className="h-4 w-4" />} title="Aplicação no Direito">
                <p className="text-sm leading-relaxed text-white/70">{aplicacao}</p>
              </Section>

              {relacionados.length > 0 && (
                <Section title="Termos relacionados">
                  <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                    {relacionados.map((r) => (
                      <button
                        key={`${r.letra}-${r.palavra}`}
                        type="button"
                        onClick={() => {
                          parar();
                          onSelectRelated(r);
                        }}
                        className="rounded-2xl border border-white/10 bg-[#141416] p-3.5 text-left transition-colors hover:border-[#3B82F6]/50 active:scale-[0.99]"
                      >
                        <span className="block truncate text-sm font-bold text-[#93C5FD]">{r.palavra}</span>
                        <span className="mt-0.5 line-clamp-2 block text-[11.5px] leading-snug text-white/55">
                          {r.significado}
                        </span>
                      </button>
                    ))}
                  </div>
                </Section>
              )}
            </div>
          </>
        )}
      </SheetContent>
    </Sheet>
  );
}

function Section({
  title,
  icon,
  children,
}: {
  title: string;
  icon?: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <div className="mt-6">
      <div className="mb-2 flex items-center gap-2">
        {icon && <span className="text-[#60A5FA]">{icon}</span>}
        <h3 className="text-xs font-bold uppercase tracking-wider text-white/45">{title}</h3>
      </div>
      {children}
    </div>
  );
}
