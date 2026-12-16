import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { PageHeader } from "@/components/vademecum/PageHeader";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { Send, CalendarClock, BarChart3, Stethoscope, History, BellRing, Smartphone, MousePointerClick, TriangleAlert, RefreshCw } from "lucide-react";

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
            <Card key={k.label} className="p-4">
              <Icon className="w-5 h-5 text-primary mb-2" />
              <div className="text-2xl font-bold leading-none">{k.value}</div>
              <div className="text-[11px] uppercase tracking-wide text-muted-foreground mt-1">{k.label}</div>
            </Card>); })}
        </section>
        <p className="text-xs text-muted-foreground">Android {tokens.android} · iOS {tokens.ios} · Web {tokens.web}{erro ? ` · Métricas aguardando: ${erro}` : ""}</p>

        <section>
          <h2 className="font-semibold mb-2">Programação de hoje</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {GRADE.map((g) => {
              const passou = horaAtual > g.hora;
              const agoraSlot = horaAtual === g.hora;
              return (
                <Card key={g.hora} className={`p-4 ${agoraSlot ? "border-primary" : ""}`}>
                  <div className="flex items-center justify-between">
                    <span className="text-xl font-bold">{g.hora}h</span>
                    <Badge variant={agoraSlot ? "default" : "secondary"}>{agoraSlot ? "agora" : passou ? "passou" : "hoje"}</Badge>
                  </div>
                  <div className="text-sm font-medium mt-2">{g.tipo}</div>
                  <div className="text-xs text-muted-foreground">{g.canal}</div>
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
      </main>
    </div>
  );
}
