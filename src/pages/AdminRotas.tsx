import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Check, Copy, Download, ExternalLink, Route as RouteIcon, Search, ShieldAlert } from 'lucide-react';
import { toast } from 'sonner';
import { PageHeader } from '@/components/vademecum/PageHeader';
import { useAuth } from '@/hooks/useAuth';
import { isAdminEmail } from '@/lib/adminEmails';
import { ROTAS_INVENTARIO, type RotaTag } from '@/data/adminRotasInventario';

type Decisao = 'sai' | 'fica' | 'depois';
type Filtro = 'todas' | RotaTag | 'sem-decisao';

const STORAGE_KEY = 'admin-rotas-decisoes-v1';

const FILTROS: { id: Filtro; label: string }[] = [
  { id: 'todas', label: 'Todas' },
  { id: 'desktop', label: 'Desktop' },
  { id: 'mobile', label: 'Mobile' },
  { id: 'antiga', label: 'Antiga' },
  { id: 'duplicada', label: 'Duplicada' },
  { id: 'interna', label: 'Interna' },
  { id: 'quebrada', label: 'Quebrada' },
  { id: 'sem-decisao', label: 'Sem decisão' },
];

const TAG_LABEL: Record<RotaTag, string> = {
  desktop: 'Desktop',
  mobile: 'Mobile',
  antiga: 'Antiga',
  duplicada: 'Duplicada',
  interna: 'Interna',
  quebrada: 'Quebrada',
};

const TAG_CLASS: Record<RotaTag, string> = {
  desktop: 'bg-sky-500/15 text-sky-300',
  mobile: 'bg-violet-500/15 text-violet-300',
  antiga: 'bg-amber-500/15 text-amber-300',
  duplicada: 'bg-orange-500/15 text-orange-300',
  interna: 'bg-zinc-500/20 text-zinc-300',
  quebrada: 'bg-red-500/15 text-red-300',
};

const DECISOES: { id: Decisao; label: string; ativa: string }[] = [
  { id: 'sai', label: 'Sai', ativa: 'bg-red-600 text-white border-red-600' },
  { id: 'fica', label: 'Fica', ativa: 'bg-emerald-600 text-white border-emerald-600' },
  { id: 'depois', label: 'Depois', ativa: 'bg-amber-500 text-black border-amber-500' },
];

function lerDecisoes(): Record<string, Decisao> {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? (JSON.parse(raw) as Record<string, Decisao>) : {};
  } catch {
    return {};
  }
}

const semAcento = (s: string) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();

export default function AdminRotas() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const isAdmin = isAdminEmail(user?.email);
  const [busca, setBusca] = useState('');
  const [filtro, setFiltro] = useState<Filtro>('todas');
  const [decisoes, setDecisoes] = useState<Record<string, Decisao>>(lerDecisoes);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(decisoes));
    } catch {
      // sem armazenamento, a decisão fica só na tela
    }
  }, [decisoes]);

  const contagens = useMemo(() => {
    const c: Record<string, number> = { todas: ROTAS_INVENTARIO.length };
    for (const item of ROTAS_INVENTARIO) {
      for (const tag of item.tags) c[tag] = (c[tag] || 0) + 1;
    }
    c['sem-decisao'] = ROTAS_INVENTARIO.filter((i) => !decisoes[i.rota]).length;
    return c;
  }, [decisoes]);

  const lista = useMemo(() => {
    const q = semAcento(busca.trim());
    return ROTAS_INVENTARIO.filter((item) => {
      if (filtro === 'sem-decisao' && decisoes[item.rota]) return false;
      if (filtro !== 'todas' && filtro !== 'sem-decisao' && !item.tags.includes(filtro)) return false;
      if (!q) return true;
      return semAcento(`${item.rota} ${item.tela} ${item.origem} ${item.substituta} ${item.recomendacao}`).includes(q);
    });
  }, [busca, filtro, decisoes]);

  const marcadas = Object.keys(decisoes).length;

  const textoExportacao = () => {
    const linhas = ROTAS_INVENTARIO.map((item) => {
      const d = decisoes[item.rota];
      const rotulo = d === 'sai' ? 'SAI' : d === 'fica' ? 'FICA' : d === 'depois' ? 'DEPOIS' : 'SEM DECISÃO';
      return `${rotulo} | ${item.rota} | ${item.tela} | ${item.plataforma} | ${item.tags.join(', ')}${item.substituta ? ` | substituta: ${item.substituta}` : ''}`;
    });
    return `Rotas do Vacatio, decisões do admin (${marcadas} de ${ROTAS_INVENTARIO.length} marcadas)\n\n${linhas.join('\n')}`;
  };

  const copiar = async () => {
    try {
      await navigator.clipboard.writeText(textoExportacao());
      toast.success('Decisões copiadas');
    } catch {
      toast.error('Não foi possível copiar');
    }
  };

  const baixar = () => {
    const blob = new Blob([textoExportacao()], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'rotas-vacatio-decisoes.txt';
    a.click();
    URL.revokeObjectURL(url);
  };

  if (!isAdmin) {
    return (
      <div className="min-h-dvh bg-background">
        <PageHeader title="Rotas" onBack={() => navigate('/admin-funcoes')} />
        <div className="p-6 flex flex-col items-center gap-3 text-center">
          <ShieldAlert className="w-10 h-10 text-red-400" />
          <p className="text-sm text-muted-foreground">Esta função é só para admin.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-dvh bg-background pb-[calc(3.5rem+var(--sai-bottom,0px))]">
      <PageHeader title="Rotas" subtitle="Confira uma a uma, nada é removido por aqui" onBack={() => navigate('/admin-funcoes')} />

      <div className="mx-auto w-full max-w-6xl p-4 space-y-4">
        <div className="rounded-2xl border border-border/60 bg-secondary/30 p-4">
          <div className="flex flex-wrap items-center gap-3">
            <RouteIcon className="w-6 h-6 text-red-400 shrink-0" />
            <div className="flex-1 min-w-[220px]">
              <p className="text-sm font-semibold text-foreground">
                {ROTAS_INVENTARIO.length} rotas e destinos no inventário, {marcadas} marcadas
              </p>
              <p className="text-xs text-muted-foreground mt-0.5">
                Marque Sai, Fica ou Depois em cada uma. A decisão fica salva neste aparelho e pode ser copiada ou baixada para mandar de volta. Nenhuma rota é excluída por esta tela.
              </p>
            </div>
            <div className="flex gap-2">
              <button onClick={copiar} className="inline-flex items-center gap-2 rounded-xl bg-red-600 px-3 py-2 text-sm font-semibold text-white active:scale-95 transition-transform">
                <Copy className="w-4 h-4" /> Copiar decisões
              </button>
              <button onClick={baixar} className="inline-flex items-center gap-2 rounded-xl border border-border bg-background px-3 py-2 text-sm font-semibold text-foreground active:scale-95 transition-transform">
                <Download className="w-4 h-4" /> Baixar
              </button>
            </div>
          </div>
          <div className="mt-3 h-2 rounded-full bg-background overflow-hidden">
            <div className="h-full bg-red-600 transition-[transform,opacity]" style={{ width: `${ROTAS_INVENTARIO.length ? (marcadas / ROTAS_INVENTARIO.length) * 100 : 0}%` }} />
          </div>
        </div>

        <div className="sticky top-[calc(var(--app-header-height)+var(--sai-top,0px))] z-20 -mx-1 px-1 py-2 bg-background/95 backdrop-blur-md space-y-2">
          <label className="flex items-center gap-2 rounded-2xl border border-border/60 bg-secondary/40 px-3 py-2.5">
            <Search className="w-5 h-5 text-muted-foreground shrink-0" />
            <input
              value={busca}
              onChange={(e) => setBusca(e.target.value)}
              placeholder="Buscar rota, tela ou origem"
              className="w-full bg-transparent text-sm text-foreground outline-none placeholder:text-muted-foreground"
            />
          </label>
          <div className="flex gap-2 overflow-x-auto pb-1">
            {FILTROS.map((f) => (
              <button
                key={f.id}
                onClick={() => setFiltro(f.id)}
                className={`shrink-0 rounded-full border px-3 py-1.5 text-xs font-semibold transition-colors ${filtro === f.id ? 'bg-red-600 border-red-600 text-white' : 'border-border bg-secondary/40 text-muted-foreground'}`}
              >
                {f.label} ({contagens[f.id] || 0})
              </button>
            ))}
          </div>
        </div>

        {lista.length === 0 ? (
          <p className="py-10 text-center text-sm text-muted-foreground">Nenhuma rota neste filtro.</p>
        ) : (
          <div className="grid gap-3 md:grid-cols-2">
            {lista.map((item) => {
              const decisao = decisoes[item.rota];
              const podeAbrir = !item.rota.includes(':') && !item.rota.includes('*') && !item.tags.includes('quebrada');
              return (
                <article key={item.rota} className="rounded-2xl border border-border/60 bg-secondary/30 p-4 space-y-2">
                  <div className="flex items-start gap-2">
                    <div className="flex-1 min-w-0">
                      <p className="font-mono text-sm font-bold text-foreground break-all">{item.rota}</p>
                      <p className="text-xs text-muted-foreground mt-0.5">
                        {item.tela} · {item.plataforma === 'ambos' ? 'Desktop e mobile' : item.plataforma === 'desktop' ? 'Só desktop' : 'Só mobile'}
                      </p>
                    </div>
                    {podeAbrir && (
                      <a
                        href={item.rota}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex shrink-0 items-center gap-1 rounded-lg border border-border bg-background px-2 py-1 text-xs font-semibold text-foreground"
                      >
                        Abrir <ExternalLink className="w-3.5 h-3.5" />
                      </a>
                    )}
                  </div>

                  <div className="flex flex-wrap gap-1.5">
                    {item.tags.map((tag) => (
                      <span key={tag} className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ${TAG_CLASS[tag]}`}>
                        {TAG_LABEL[tag]}
                      </span>
                    ))}
                  </div>

                  <dl className="space-y-1 text-xs leading-relaxed">
                    <div><dt className="inline font-semibold text-foreground">Origem: </dt><dd className="inline text-muted-foreground break-words">{item.origem}</dd></div>
                    {item.substituta && (
                      <div><dt className="inline font-semibold text-foreground">Substituta: </dt><dd className="inline font-mono text-muted-foreground break-all">{item.substituta}</dd></div>
                    )}
                    <div><dt className="inline font-semibold text-foreground">Risco de remover: </dt><dd className="inline text-muted-foreground">{item.risco}</dd></div>
                    <div><dt className="inline font-semibold text-foreground">Recomendação: </dt><dd className="inline text-muted-foreground">{item.recomendacao}</dd></div>
                  </dl>

                  <div className="flex gap-2 pt-1">
                    {DECISOES.map((d) => (
                      <button
                        key={d.id}
                        onClick={() =>
                          setDecisoes((prev) => {
                            const next = { ...prev };
                            if (next[item.rota] === d.id) delete next[item.rota];
                            else next[item.rota] = d.id;
                            return next;
                          })
                        }
                        className={`flex-1 inline-flex items-center justify-center gap-1 rounded-xl border px-2 py-2 text-sm font-semibold transition-colors ${decisao === d.id ? d.ativa : 'border-border bg-background text-muted-foreground'}`}
                      >
                        {decisao === d.id && <Check className="w-4 h-4" />}
                        {d.label}
                      </button>
                    ))}
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
