import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { PageHeader } from "@/components/vademecum/PageHeader";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { CheckCircle2, Clock3, Send, CalendarClock, BarChart3, Stethoscope, History, BellRing, Smartphone, MousePointerClick, TriangleAlert, RefreshCw } from "lucide-react";

const GRADE = [
  { hora: 7, tipo: "Leis novas do DOU", canal: "Push" },
  { hora: 9, tipo: "Blog", canal: "Push" },
  { hora: 11, tipo: "Pílula para escutar", canal: "Push + local" },
  { hora: 13, tipo: "Boletim de notícias", canal: "Push" },
  { hora: 15, tipo: "Livro para ler", canal: "Push + local" },
  { hora: 17, tipo: "Pílula para escutar", canal: "Push + local" },
  { hora: 19, tipo: "Blog", canal: "Push" },
  { hora: 21, tipo: "Fechamento do dia", canal: "Push" },
];

const SECOES = [
  { path: "/admin-push/programadas", title: "Programação", desc: "Grade do dia, automações e agendadas", icon: CalendarClock },
  { path: "/admin-push/enviar", title: "Push manual", desc: "Compor, prévia no celular e disparar", icon: Send },
  { path: "/admin-push/dashboard", title: "Dashboard", desc: "Enviados, abertos, clicados e erros", icon: BarChart3 },
  { path: "/admin-push/historico", title: "Histórico", desc: "Para quem foi, quem abriu, falhas", icon: History },
  { path: "/admin-push/diagnostico", title: "Diagnóstico", desc: "Tokens, permissão, canal e teste", icon: Stethoscope },
];

export default function AdminPush() {
  const navigate = useNavigate();
  const [tokens, setTokens] = useState({ total: 0, android: 0, ios: 0, web: 0 });
  const [met, setMet] = useState<any>(null);
  const [erro, setErro] = useState("");
  const [loading, setLoading] = useState(true);
  const [detalhe, setDetalhe] = useState<string | null>(null);
  const agora = new Date(new Date().toLocaleString("en-US", { timeZone: "America/Sao_Paulo" }));
  const horaAtual = agora.getHours();

  async function load() {
    setLoading(true);
    const { data } = await supabase.from("device_tokens").select("platform,invalidated_at");
    const t = { total: 0, android: 0, ios: 0, web: 0 };
    (data ?? []).forEach((r: any) => {
      if (r.invalidated_at) return;
      t.total++;
      if (r.platform === "android") t.android++;
      else if (r.platform === "ios") t.ios++;
      else t.web++;
    });
    setTokens(t);
    const { data: m, error } = await (supabase as any).rpc("admin_push_metricas_14d");
    if (error) setErro(error.message); else { setMet(m); setErro(""); }
    setLoading(false);
  }
  useEffect(() => { load(); }, []);

  const r = met?.resumo ?? {};
  const kpis = [
    { label: "Aparelhos válidos", value: tokens.total, icon: Smartphone },
    { label: "Enviados 14 dias", value: r.enviados ?? 0, icon: BellRing },
    { label: "Clicaram", value: r.clicaram ?? 0, icon: MousePointerClick },
    { label: "Erros", value: r.erros ?? 0, icon: TriangleAlert },
  ];

  return (
    <div className="min-h-dvh bg-background pb-[calc(5.5rem+var(--sai-bottom,0px))] lg:pb-8 overflow-x-clip">
      <PageHeader title="Admin Push" subtitle="Push, notificação local e grade do dia" onBack={() => navigate("/admin-funcoes")} />
      <main className="mx-auto w-full max-w-6xl px-4 sm:px-6 lg:px-8 py-4 space-y-4">
        <div className="flex items-center justify-between gap-3">
          <p className="text-sm text-muted-foreground">Hoje, horário de Brasília. Toque numa seção para configurar.</p>
          <Button size="sm" variant="ghost" onClick={load} disabled={loading}>
            <RefreshCw className={`w-4 h-4 mr-1 ${loading ? "animate-spin" : ""}`} />Atualizar
          </Button>
        </div>

        <section className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          {kpis.map((k) => { const Icon = k.icon; return (
            <button key={k.label} onClick={() => setDetalhe(k.label)} className="text-left"><Card className="p-4 h-full hover:border-primary transition-colors">
              <Icon className="w-5 h-5 text-primary mb-2" />
              <div className="text-2xl font-bold leading-none">{k.value}</div>
              <div className="text-[11px] uppercase tracking-wide text-muted-foreground mt-1">{k.label}</div>
            </Card></button>); })}
        </section>
        <p className="text-xs text-muted-foreground">Android {tokens.android} · iOS {tokens.ios} · Web {tokens.web}{erro ? ` · Métricas aguardando: ${erro}` : ""}</p>

        <section>
          <h2 className="font-semibold mb-2">Programação de hoje</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {GRADE.map((g) => {
              const passou = horaAtual > g.hora;
              const agoraSlot = horaAtual === g.hora;
              const slotStats = (met?.por_horario ?? []).find((x: any) => String(x.slot).includes(`${g.hora}h`));
              const enviadosSlot = slotStats?.enviados ?? 0;
              const abertosSlot = slotStats?.abertos ?? 0;
              const enviado = enviadosSlot > 0;
              return (
                <Card key={g.hora} className={`p-4 ${agoraSlot ? "border-primary" : ""}`}>
                  <div className="flex items-center justify-between">
                    <span className="text-xl font-bold">{g.hora}h</span>
                    <Badge variant={enviado ? "default" : "secondary"} className={enviado ? "bg-emerald-600" : ""}>{enviado ? "enviado" : agoraSlot ? "agora" : passou ? "pendente" : "hoje"}</Badge>
                  </div>
                  <div className="text-sm font-medium mt-2">{g.tipo}</div>
                  <div className="text-xs text-muted-foreground">{g.canal}</div>
                  <div className="flex items-center gap-2 mt-3 text-xs">
                    {enviado ? <CheckCircle2 className="w-5 h-5 text-emerald-500" /> : <Clock3 className="w-5 h-5 text-muted-foreground" />}
                    <span>{enviadosSlot} enviadas · {abertosSlot} abriram</span>
                  </div>
                  <div className="mt-3 rounded-xl bg-zinc-900 text-white p-3">
                    <div className="text-[10px] uppercase text-zinc-400">Vacatio · {g.hora}h</div>
                    <div className="text-sm font-semibold mt-1">{g.tipo}</div>
                    <div className="text-xs text-zinc-300 mt-1">Toque para abrir direto no conteúdo.</div>
                    <div className="flex gap-2 mt-2 text-[11px]"><span className="rounded-full bg-white/10 px-2 py-1">Abrir</span><span className="rounded-full bg-white/10 px-2 py-1">Mais tarde</span></div>
                  </div>
                </Card>
              );
            })}
          </div>
        </section>

        <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {SECOES.map((c) => { const Icon = c.icon; return (
            <button key={c.path} onPointerDown={() => navigate(c.path)} onClick={() => navigate(c.path)}
              className="text-left rounded-2xl border border-border/60 bg-secondary/30 p-4 min-h-[112px] flex gap-3 hover:bg-secondary/60 active:bg-secondary transition-colors">
              <span className="w-11 h-11 rounded-xl bg-background flex items-center justify-center text-primary shrink-0"><Icon className="w-6 h-6" /></span>
              <span className="min-w-0">
                <span className="block font-semibold leading-tight">{c.title}</span>
                <span className="block text-xs text-muted-foreground mt-1">{c.desc}</span>
              </span>
            </button>); })}
        </section>
      <Dialog open={!!detalhe} onOpenChange={(o) => !o && setDetalhe(null)}>
          <DialogContent className="max-h-[85dvh] overflow-y-auto">
            <DialogHeader><DialogTitle>{detalhe}</DialogTitle></DialogHeader>
            {detalhe === "Aparelhos válidos" && <div className="text-sm space-y-2"><p>Android {tokens.android}</p><p>iOS {tokens.ios}</p><p>Web {tokens.web}</p><p className="text-muted-foreground">Só tokens sem invalidação entram na grade.</p></div>}
            {detalhe === "Clicaram" && <div className="space-y-2">{(met?.quem_clicou ?? []).map((x: any, i: number) => <div key={i} className="text-sm border-b border-border/40 pb-2">{x.nome || x.user_id} · {x.tipo} · {x.titulo || ""} · {x.tempo_seg || 0}s{x.completed_at ? " · concluiu" : ""}{x.returned_at ? " · voltou" : ""}</div>)}{!(met?.quem_clicou ?? []).length && <p className="text-sm text-muted-foreground">Ninguém clicou ainda.</p>}</div>}
            {detalhe === "Erros" && <div className="space-y-2">{(met?.erros_por_codigo ?? []).map((x: any, i: number) => <div key={i} className="text-sm border-b border-border/40 pb-2">{x.codigo}: {x.total}</div>)}{(met?.logs ?? []).filter((x: any) => x.error_code || x.error_message).slice(0, 30).map((x: any, i: number) => <div key={`l${i}`} className="text-xs text-muted-foreground">{new Date(x.created_at).toLocaleString("pt-BR")} · {x.slot || ""} · {x.error_code || ""} {x.error_message || ""}</div>)}{!(met?.erros_por_codigo ?? []).length && <p className="text-sm text-muted-foreground">Sem erros registrados.</p>}</div>}
            {detalhe === "Enviados 14 dias" && <div className="space-y-2">{(met?.por_dia ?? []).map((x: any, i: number) => <div key={i} className="text-sm border-b border-border/40 pb-2">{x.dia}: {x.enviados} enviados · {x.abertos} abertos · {x.erros} erros</div>)}{!(met?.por_dia ?? []).length && <p className="text-sm text-muted-foreground">Sem envios ainda.</p>}</div>}
          </DialogContent>
        </Dialog>
      </main>
    </div>
  );
}
