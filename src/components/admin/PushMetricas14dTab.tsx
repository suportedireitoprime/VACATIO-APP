import { useEffect, useState } from "react";
import { Card } from "@/components/ui/card";
import { supabase } from "@/integrations/supabase/client";

export default function PushMetricas14dTab() {
  const [d, setD] = useState<any>(null);
  const [err, setErr] = useState("");
  useEffect(() => {
    (supabase as any).rpc("admin_push_metricas_14d").then(({ data, error }: any) => {
      if (error) setErr(error.message); else setD(data);
    });
  }, []);
  if (err) return <Card className="p-4 text-sm">Métricas 14 dias aguardando migration na VPS: {err}</Card>;
  if (!d) return <Card className="p-4 text-sm">Carregando métricas de 14 dias...</Card>;
  const r = d.resumo || {};
  const cards = [
    ["Enviados", r.enviados], ["Erros", r.erros], ["Taxa de erro", `${r.taxa_erro ?? 0}%`],
    ["Clicaram", r.clicaram], ["Concluíram", r.concluiram], ["Voltaram", r.voltaram],
    ["Tempo médio", `${r.tempo_medio_seg ?? 0}s`],
  ];
  const Table = ({ title, rows, cols }: any) => (
    <Card className="p-3 overflow-x-auto">
      <div className="font-semibold text-sm mb-2">{title}</div>
      <table className="w-full text-xs"><thead><tr>{cols.map((c: string) => <th key={c} className="text-left p-1">{c}</th>)}</tr></thead>
      <tbody>{(rows || []).map((row: any, i: number) => <tr key={i} className="border-t border-border/40">
        {cols.map((c: string) => <td key={c} className="p-1">{String(row[c.toLowerCase()] ?? row[c] ?? "-")}</td>)}
      </tr>)}</tbody></table>
      {!(rows || []).length && <p className="text-xs text-muted-foreground">Sem dados ainda.</p>}
    </Card>
  );
  return (
    <div className="space-y-3">
      <div className="text-sm font-semibold">Push grade 2h, análise de duas semanas</div>
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
        {cards.map(([l, v]) => <Card key={l as string} className="p-3 text-center">
          <div className="text-[10px] uppercase text-muted-foreground">{l}</div>
          <div className="text-lg font-bold">{v ?? 0}</div></Card>)}
      </div>
      <Table title="Por dia" rows={d.por_dia} cols={["dia","enviados","erros","taxa_erro","abertos","concluidos","tempo_medio_seg"]} />
      <Table title="Por tipo" rows={d.por_tipo} cols={["tipo","enviados","abertos","concluidos","erros","tempo_medio_seg"]} />
      <Table title="Por horário" rows={d.por_horario} cols={["slot","enviados","abertos","erros"]} />
      <Table title="Erros por código" rows={d.erros_por_codigo} cols={["codigo","total"]} />
      <Card className="p-3 overflow-x-auto"><div className="font-semibold text-sm mb-2">Quem clicou, tempo, conclusão e retorno</div>
        {(d.quem_clicou || []).map((x: any, i: number) => <div key={i} className="text-xs border-t border-border/40 py-1">
          {x.nome || x.user_id} · {x.tipo} · {x.titulo || ""} · {x.tempo_seg || 0}s
          {x.completed_at ? " · concluiu" : ""}{x.returned_at ? " · voltou" : ""}
        </div>)}{!(d.quem_clicou || []).length && <p className="text-xs text-muted-foreground">Ninguém clicou ainda.</p>}
      </Card>
      <Card className="p-3 overflow-x-auto"><div className="font-semibold text-sm mb-2">Logs guardados, 14 dias</div>
        {(d.logs || []).slice(0, 100).map((x: any, i: number) => <div key={i} className="text-xs border-t border-border/40 py-1">
          {new Date(x.created_at).toLocaleString("pt-BR")} · {x.status} · {x.slot || ""} · {x.tipo || ""} {x.error_code || ""} {x.error_message || ""}
        </div>)}{!(d.logs || []).length && <p className="text-xs text-muted-foreground">Sem logs ainda.</p>}
      </Card>
    </div>
  );
}
