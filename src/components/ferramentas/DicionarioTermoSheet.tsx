import { useMemo, useEffect } from "react";
import { Sheet, SheetContent } from "@/components/ui/sheet";
import { X, Copy, Share2, BookOpenText, Scale, Sparkles, Flame } from "lucide-react";
import { toast } from "sonner";
import type { DicionarioTermo } from "@/hooks/useDicionarioJuridico";
import {
  categoriasDoTermo,
  labelCategoria,
  aplicacaoNoDireito,
  termosRelacionados,
} from "@/lib/dicionarioCategorias";
import { supabase } from "@/integrations/supabase/client";

interface Props {
  termo: DicionarioTermo | null;
  todos: DicionarioTermo[];
  onClose: () => void;
  onSelectRelated: (t: DicionarioTermo) => void;
  emAltaClicks?: number;
}

/** Detalhe do termo no padrão novo: faixa azul da área, fundo grafite, respiro lateral. */
export default function DicionarioTermoSheet({ termo, todos, onClose, onSelectRelated, emAltaClicks }: Props) {
  const open = !!termo;

  useEffect(() => {
    if (!termo) return;
    supabase.rpc("increment_dicionario_click", { p_palavra: termo.palavra }).then(() => {});
  }, [termo?.palavra]);

  const cats = useMemo(() => (termo ? categoriasDoTermo(termo) : []), [termo]);
  const relacionados = useMemo(
    () => (termo ? termosRelacionados(termo, todos) : []),
    [termo, todos],
  );
  const aplicacao = useMemo(() => (termo ? aplicacaoNoDireito(termo) : ""), [termo]);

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

  return (
    <Sheet open={open} onOpenChange={(v) => !v && onClose()}>
      <SheetContent
        side="bottom"
        className="flex h-[92dvh] flex-col rounded-t-[2rem] border-white/10 bg-[#0B0B0D] p-0 lg:inset-x-6 lg:mx-auto lg:max-w-[860px]"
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
                    onClick={onClose}
                    aria-label="Fechar"
                    className="grid h-9 w-9 place-items-center rounded-full border border-white/30 bg-black/35 text-white active:scale-95"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
                <span className="mt-4 block font-serif text-[30px] font-bold italic leading-none text-[#BFDBFE]" aria-hidden="true">
                  {termo.letra || termo.palavra.charAt(0).toUpperCase()}
                </span>
                <h2 className="mt-2 font-serif text-[30px] font-bold italic leading-[1.08] text-white sm:text-[36px]">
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

            <div className="flex-1 overflow-y-auto px-6 pb-[calc(2rem+env(safe-area-inset-bottom,0px))] pt-5 sm:px-8">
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
                <p className="whitespace-pre-line text-[15px] leading-relaxed text-white/90">{termo.significado}</p>
              </Section>

              {termo.exemplo_pratico && (
                <Section icon={<Sparkles className="h-4 w-4" />} title="Exemplo prático">
                  <div className="rounded-2xl border border-[#3B82F6]/25 bg-[#3B82F6]/10 p-4">
                    <p className="whitespace-pre-line text-sm italic leading-relaxed text-white/85">
                      {termo.exemplo_pratico}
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
                        onClick={() => onSelectRelated(r)}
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
