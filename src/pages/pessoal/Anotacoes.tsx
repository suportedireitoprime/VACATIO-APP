import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { StickyNote, ChevronRight, Plus } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import PessoalListLayout from "./PessoalListLayout";
import NovaAnotacaoSheet from "@/components/anotacoes/NovaAnotacaoSheet";
import { supabase } from "@/integrations/supabase/client";
import { getCache, setCache } from "@/lib/pessoalCache";
import { getLeiByTabela } from "@/data/leisCatalog";
import { tipoToSlug, leiToSlug } from "@/lib/legislacaoSlugs";

type Anot = {
  id: string;
  tabela_codigo: string;
  numero_artigo: string;
  anotacao: string | null;
  updated_at: string;
};

const CK = "anotacoes";

export default function AnotacoesPage({ onClose }: { onClose?: () => void }) {
  const navigate = useNavigate();
  const [items, setItems] = useState<Anot[]>(() => getCache<Anot[]>(CK) ?? []);
  const [loading, setLoading] = useState(items.length === 0);
  const [offline, setOffline] = useState(!navigator.onLine);
  const [sheetOpen, setSheetOpen] = useState(false);

  const loadData = async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        const cached = getCache<Anot[]>(CK);
        if (cached) setItems(cached);
        setLoading(false);
        return;
      }
      const { data, error } = await supabase
        .from("artigos_anotacoes")
        .select("id, tabela_codigo, numero_artigo, anotacao, updated_at")
        .eq("user_id", user.id)
        .order("updated_at", { ascending: false });
      if (!error && data) {
        setItems(data as unknown as Anot[]);
        setCache(CK, data);
      }
    } catch {}
    setLoading(false);
  };

  useEffect(() => {
    const on = () => setOffline(false);
    const off = () => setOffline(true);
    window.addEventListener("online", on);
    window.addEventListener("offline", off);
    loadData();

    const onEvent = () => loadData();
    window.addEventListener("artigos:anotacoes:changed", onEvent);
    window.addEventListener("storage", onEvent);

    const channel = supabase
      .channel("pessoal_artigos_anotacoes_realtime")
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "artigos_anotacoes" },
        () => { loadData(); }
      )
      .subscribe();

    return () => {
      window.removeEventListener("online", on);
      window.removeEventListener("offline", off);
      window.removeEventListener("artigos:anotacoes:changed", onEvent);
      window.removeEventListener("storage", onEvent);
      supabase.removeChannel(channel);
    };
  }, []);

  const grupos = useMemo(() => {
    const m: Record<string, Anot[]> = {};
    for (const a of items) (m[a.tabela_codigo] ||= []).push(a);
    return m;
  }, [items]);

  const abrir = (a: Anot) => {
    const lei = getLeiByTabela(a.tabela_codigo);
    if (!lei) return;
    navigate(`/legislacao/${tipoToSlug(lei.tipo)}/${leiToSlug(lei)}/${encodeURIComponent(a.numero_artigo)}`);
  };

  return (
    <PessoalListLayout
      corPainel="#B45309"
      title="Minhas anotações"
      count={items.length}
      icon={StickyNote}
      accentClass="bg-amber-500/15 text-amber-500"
      loading={loading}
      isOffline={offline}
      emptyState={
        !loading && items.length === 0 ? (
          <div className="text-center py-20 space-y-3">
            <StickyNote className="w-12 h-12 mx-auto text-muted-foreground/40" />
            <p className="text-muted-foreground">Nenhuma anotação ainda.</p>
            <p className="text-xs text-muted-foreground">Toque no ícone de anotação em qualquer artigo para começar.</p>
          </div>
        ) : null
      }
      onClose={onClose}
    >
      {items.length > 0 && (
        <div className="space-y-6">
          {Object.entries(grupos).map(([tabela, arr]) => {
            const lei = getLeiByTabela(tabela);
            return (
              <section key={tabela}>
                <div className="sticky top-[calc(var(--app-header-height,3.5rem)+var(--sai-top,env(safe-area-inset-top,0px)))] z-20 -mx-4 px-4 py-2 bg-background/85 backdrop-blur">
                  <h2 className="font-display text-xs uppercase tracking-wider text-muted-foreground font-bold">
                    {lei?.nome || tabela} · {arr.length}
                  </h2>
                </div>
                <div className="space-y-2 mt-2">
                  {arr.map((a, i) => (
                    <motion.button
                      key={a.id}
                      initial={{ opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: i * 0.02 }}
                      onClick={() => abrir(a)}
                      className="w-full flex items-start gap-3 p-3.5 rounded-2xl bg-card border border-border text-left"
                    >
                      <div className="w-11 h-11 rounded-xl bg-amber-500/15 flex items-center justify-center shrink-0">
                        <StickyNote className="w-5 h-5 text-amber-500" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-semibold text-foreground">Art. {a.numero_artigo}</p>
                        {a.anotacao && (
                          <p className="text-[13px] text-muted-foreground leading-relaxed mt-1 line-clamp-3">
                            {a.anotacao}
                          </p>
                        )}
                        <p className="text-[10px] text-muted-foreground/70 mt-2 uppercase tracking-wider">
                          {new Date(a.updated_at).toLocaleDateString("pt-BR")}
                        </p>
                      </div>
                      <ChevronRight className="w-4 h-4 text-muted-foreground shrink-0 mt-2" />
                    </motion.button>
                  ))}
                </div>
              </section>
            );
          })}
        </div>
      )}

      {/* FAB (Floating Action Button) para criar nova anotação */}
      <AnimatePresence>
        {!sheetOpen && (
          <motion.button
            initial={{ scale: 0, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0, opacity: 0 }}
            onClick={() => setSheetOpen(true)}
            className="fixed bottom-24 right-5 w-14 h-14 bg-amber-500 hover:bg-amber-600 text-white rounded-full shadow-xl flex items-center justify-center transition-colors z-40 active:scale-95"
            aria-label="Nova anotação"
          >
            <Plus className="w-6 h-6" />
          </motion.button>
        )}
      </AnimatePresence>

      <NovaAnotacaoSheet
        open={sheetOpen}
        onClose={() => setSheetOpen(false)}
        onSaved={loadData}
      />
    </PessoalListLayout>
  );
}
