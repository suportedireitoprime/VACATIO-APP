import { useState, useMemo, useEffect, useCallback } from 'react';
import { Calendar, ChevronRight, Info, Radar, Search, X } from 'lucide-react';
import { useSearchParams } from 'react-router-dom';
import { Badge } from '@/components/ui/badge';
import { supabase } from '@/integrations/supabase/client';
import { withOnlineGuard } from '@/lib/onlineGuard';
import { getResenhaCache, setResenhaCache, prefetchResenha, getLatestDate, type ResenhaItem } from '@/services/atualizacaoService';
import LeiOrdinariaDetail from '@/components/vademecum/LeiOrdinariaDetail';
import type { LeiOrdinaria } from '@/services/legislacaoService';
import brasaoImg from '@/assets/brasao-republica.webp';

// Radar refatorado (2026-12-16, pedido de Mason): painel grudado no topo,
// sem botão de voltar, sem buscar novas leis e sem reextrair no cabeçalho.
// A atualização é automática no servidor (cron da resenha), a tela só lê.

const TIPO_COLORS: Record<string, { badge: string; dot: string }> = {
  'Emenda Constitucional': { badge: 'bg-emerald-500/15 text-emerald-400 border-emerald-500/25', dot: 'bg-emerald-400' },
  'Lei': { badge: 'bg-primary/15 text-primary border-primary/25', dot: 'bg-primary' },
  'Lei Complementar': { badge: 'bg-rose-500/15 text-rose-400 border-rose-500/25', dot: 'bg-rose-400' },
  'Decreto': { badge: 'bg-sky-500/15 text-sky-400 border-sky-500/25', dot: 'bg-sky-400' },
  'Medida Provisória': { badge: 'bg-purple-500/15 text-purple-400 border-purple-500/25', dot: 'bg-purple-400' },
  'Outro': { badge: 'bg-muted text-muted-foreground border-border', dot: 'bg-muted-foreground' },
};

const TIPO_FILTERS = ['Todos', 'Emenda Constitucional', 'Lei', 'Lei Complementar', 'Decreto', 'Medida Provisória'];
const WEEKDAYS = ['DOM', 'SEG', 'TER', 'QUA', 'QUI', 'SEX', 'SÁB'];
const MONTHS = ['JAN', 'FEV', 'MAR', 'ABR', 'MAI', 'JUN', 'JUL', 'AGO', 'SET', 'OUT', 'NOV', 'DEZ'];

function getDayList(centerDate: Date, range = 6): Date[] {
  const days: Date[] = [];
  for (let i = 0; i <= range; i++) {
    const d = new Date(centerDate);
    d.setDate(d.getDate() - i);
    days.push(d);
  }
  return days;
}
function toDateKey(d: Date): string {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}
function formatFullDate(date: Date): string {
  const wf = ['Domingo', 'Segunda-feira', 'Terça-feira', 'Quarta-feira', 'Quinta-feira', 'Sexta-feira', 'Sábado'];
  const mf = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'];
  return `${wf[date.getDay()]}, ${date.getDate()} de ${mf[date.getMonth()]} de ${date.getFullYear()}`;
}
function corrigirCaracteres(t: string): string {
  return t
    .replace(/\bn\uFFFD(?=\s*\d)/gi, 'nº')
    .replace(/(\d)\uFFFD(?=\s|$|[.,;:)\]])/g, '$1º')
    .replace(/\uFFFD/g, '')
    .replace(/[ \t]+/g, ' ');
}
function cleanText(t: string | null): string | null {
  if (!t) return null;
  return corrigirCaracteres(t.replace(/<br\s*\/?>/gi, '\n').replace(/<\/p>/gi, '\n').replace(/<[^>]+>/g, '').replace(/\u00A0/g, ' ').replace(/\\r\\n|\\n/g, '\n').replace(/\\t/g, ' ').replace(/\r/g, '')).trim();
}
function textoDoCard(t: string | null): string {
  if (!t) return '';
  return corrigirCaracteres(t.replace(/\\[rnt]/g, ' ')).replace(/\s+/g, ' ').trim();
}
function normalizarBusca(t: string): string {
  return corrigirCaracteres(t).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
}

export default function Radar360() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [items, setItems] = useState<ResenhaItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [erro, setErro] = useState(false);
  const [selectedDate, setSelectedDate] = useState(new Date());
  const initialTipo = searchParams.get('tipo');
  const [tipoFiltro, setTipoFiltro] = useState(initialTipo && TIPO_FILTERS.includes(initialTipo) ? initialTipo : 'Todos');
  const [busca, setBusca] = useState('');
  const [detailItem, setDetailItem] = useState<LeiOrdinaria | null>(null);

  const centerDate = useMemo(() => getLatestDate(items) || new Date(), [items]);
  const dayList = useMemo(() => getDayList(centerDate, 6), [centerDate]);

  const reload = useCallback(async () => {
    const { data, error } = await (supabase.from as unknown as (t: string) => {
      select: (cols: string) => {
        order: (col: string, opts: { ascending: boolean }) => {
          limit: (n: number) => Promise<{ data: ResenhaItem[] | null; error: unknown }>;
        };
      };
    })('resenha_diaria')
      .select('id,tipo_ato,numero_ato,ementa,url,data_publicacao,data_dou,texto_completo,explicacao')
      .order('data_dou', { ascending: false })
      .limit(300);
    if (data) {
      setItems(data);
      setResenhaCache(data);
      setErro(false);
    } else if (error) {
      setErro(true);
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    const cached = getResenhaCache();
    if (cached && cached.length > 0) {
      setItems(cached);
      setLoading(false);
      reload();
    } else {
      prefetchResenha().then(() => {
        const d = getResenhaCache();
        if (d && d.length > 0) { setItems(d); setLoading(false); }
        else reload();
      });
    }
    try { localStorage.setItem('radar_leis_last_seen', new Date().toISOString()); } catch { /* ignore */ }
  }, [reload]);

  const countByDate = useMemo(() => {
    const map = new Map<string, number>();
    items.forEach(i => {
      const d = (i.data_dou || i.data_publicacao || '').slice(0, 10);
      if (d) map.set(d, (map.get(d) || 0) + 1);
    });
    return map;
  }, [items]);

  useEffect(() => {
    if (countByDate.size === 0) return;
    const most = Array.from(countByDate.keys()).sort().reverse()[0];
    if (most && toDateKey(selectedDate) !== most) {
      const [y, m, d] = most.split('-').map(Number);
      setSelectedDate(new Date(y, m - 1, d));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [countByDate]);

  const buscando = busca.trim().length > 0;
  const doDia = useMemo(
    () => (buscando ? items : items.filter(i => (i.data_dou || i.data_publicacao || '').slice(0, 10) === toDateKey(selectedDate))),
    [items, selectedDate, buscando],
  );
  const countByTipo = useMemo(() => {
    const map = new Map<string, number>();
    doDia.forEach(i => map.set(i.tipo_ato, (map.get(i.tipo_ato) || 0) + 1));
    return map;
  }, [doDia]);

  const filtered = useMemo(() => {
    let r = doDia;
    if (tipoFiltro !== 'Todos') r = r.filter(i => i.tipo_ato === tipoFiltro);
    if (buscando) {
      const termo = normalizarBusca(busca.trim());
      const termoDigitos = termo.replace(/\D/g, '');
      r = r.filter(i => {
        const alvo = normalizarBusca(`${i.tipo_ato} ${i.numero_ato} ${i.ementa || ''}`);
        if (alvo.includes(termo)) return true;
        return termoDigitos.length >= 3 && alvo.replace(/\D/g, '').includes(termoDigitos);
      });
    }
    return r;
  }, [doDia, tipoFiltro, busca, buscando]);

  useEffect(() => {
    if (tipoFiltro === 'Todos') {
      if (searchParams.get('tipo')) {
        const sp = new URLSearchParams(searchParams);
        sp.delete('tipo');
        setSearchParams(sp, { replace: true });
      }
    } else if (searchParams.get('tipo') !== tipoFiltro) {
      const sp = new URLSearchParams(searchParams);
      sp.set('tipo', tipoFiltro);
      setSearchParams(sp, { replace: true });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tipoFiltro]);

  const openDetail = async (item: ResenhaItem) => {
    const texto = cleanText(item.texto_completo);
    const lei: LeiOrdinaria = {
      id: item.id,
      numero_lei: textoDoCard(item.numero_ato),
      ementa: textoDoCard(item.ementa),
      ano: parseInt(item.data_publicacao?.slice(0, 4) || '2026'),
      data_publicacao: item.data_publicacao,
      texto_completo: texto,
      url: item.url,
      ordem: 0,
      explicacao: item.explicacao,
    };
    setDetailItem(lei);
    if (!texto) {
      try {
        await withOnlineGuard(
          () => supabase.functions.invoke('popular-texto-resenha', { body: { id: item.id, force: true } }),
          { message: 'Sem internet. O texto integral desta publicação será carregado quando você reconectar.' },
        );
        type Row = { texto_completo: string | null; explicacao: string | null };
        const { data } = await (supabase.from as unknown as (t: string) => {
          select: (cols: string) => { eq: (col: string, val: string) => { single: () => Promise<{ data: Row | null }> } };
        })('resenha_diaria').select('texto_completo,explicacao').eq('id', item.id).single();
        const novoTexto = cleanText(data?.texto_completo ?? null);
        if (novoTexto) {
          item.texto_completo = novoTexto;
          item.explicacao = data?.explicacao ?? item.explicacao;
          setDetailItem({ ...lei, texto_completo: novoTexto, explicacao: item.explicacao });
        }
      } catch { /* silencioso */ }
    }
  };

  if (detailItem) {
    return (
      <div className="min-h-dvh bg-background pb-nav-safe lg:pb-8">
        <LeiOrdinariaDetail lei={detailItem} onBack={() => setDetailItem(null)} />
      </div>
    );
  }

  const selectedDateKey = toDateKey(selectedDate);

  return (
    <div className="min-h-dvh overflow-x-clip bg-background pb-nav-safe lg:pb-8">
      {/* Painel grudado no topo, sem cabeçalho e sem botões de ação */}
      <section className="bg-gradient-to-b from-primary/30 via-primary/12 to-background px-4 pb-4 pt-[calc(env(safe-area-inset-top,0px)+1.25rem)] sm:px-6 lg:px-8">
        <div className="mx-auto w-full max-w-5xl">
          <Radar className="mb-2 h-7 w-7 text-primary" aria-hidden />
          <h1 className="font-home-title text-4xl leading-none text-foreground sm:text-5xl">Radar</h1>
          <p className="mt-1.5 text-sm text-muted-foreground">Novidades, resenha diária do Planalto</p>

          <label className="mt-4 flex h-12 items-center gap-3 rounded-2xl border border-white/10 bg-[#161618] px-4 focus-within:border-primary/60">
            <Search className="h-5 w-5 shrink-0 text-primary" />
            <input
              value={busca}
              onChange={e => setBusca(e.target.value)}
              type="search"
              inputMode="search"
              placeholder="Buscar nos atos por número, tipo ou texto..."
              aria-label="Buscar nos atos do Radar"
              className="min-w-0 flex-1 bg-transparent text-sm text-foreground outline-none placeholder:text-muted-foreground"
            />
            {buscando && (
              <button type="button" onClick={() => setBusca('')} aria-label="Limpar busca"
                className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-white/[0.06] text-muted-foreground hover:text-foreground">
                <X className="h-4 w-4" />
              </button>
            )}
          </label>
          {buscando && (
            <p className="px-1 pt-2 text-xs text-muted-foreground">
              {filtered.length} {filtered.length === 1 ? 'ato encontrado' : 'atos encontrados'} para “{busca.trim()}”, em todas as datas.
            </p>
          )}

          {/* Datas: hoje à esquerda, dias anteriores à direita, rolável no mobile */}
          <div className="mt-4 flex gap-1.5 overflow-x-auto no-scrollbar pb-1 lg:justify-between lg:overflow-visible">
            {dayList.map((day, idx) => {
              const key = toDateKey(day);
              const isSelected = key === selectedDateKey && !buscando;
              const count = countByDate.get(key) || 0;
              const prev = dayList[idx - 1];
              const monthChanged = !prev || prev.getMonth() !== day.getMonth();
              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => { setSelectedDate(day); setBusca(''); }}
                  aria-pressed={isSelected}
                  className={`relative flex min-h-[68px] min-w-[64px] flex-1 flex-col items-center justify-center gap-1 rounded-2xl py-3 shadow-lg shadow-black/20 transition-[transform,opacity] active:scale-[0.97] ${
                    isSelected ? 'bg-primary shadow-primary/30' : 'bg-card/50 text-foreground hover:bg-card/70'
                  }`}
                >
                  {monthChanged && (
                    <span className={`absolute -top-2 left-1/2 -translate-x-1/2 rounded-full px-1.5 py-[1px] text-[9px] font-semibold uppercase tracking-wider ${isSelected ? 'bg-primary text-black' : 'bg-primary/20 text-primary'}`}>
                      {MONTHS[day.getMonth()]}
                    </span>
                  )}
                  <span className={`text-xs font-semibold uppercase tracking-wide ${isSelected ? 'text-black' : 'text-foreground/85'}`}>{WEEKDAYS[day.getDay()]}</span>
                  <span className={`text-2xl font-bold leading-none ${isSelected ? 'text-black' : 'text-foreground'}`}>{day.getDate()}</span>
                  <span className={`text-[10px] leading-none ${isSelected ? 'text-black/70' : 'text-muted-foreground'}`}>
                    {count > 0 ? `${count} ${count === 1 ? 'ato' : 'atos'}` : 'sem atos'}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="mt-3 flex flex-wrap items-center gap-2">
            <Calendar className="h-4 w-4 text-primary" />
            <span className="text-sm font-semibold text-primary">
              {buscando ? 'Busca em todas as datas' : formatFullDate(selectedDate)}
            </span>
            <Badge className="border-primary/20 bg-primary/15 text-xs text-primary">
              {filtered.length} {filtered.length === 1 ? 'ato' : 'atos'}
            </Badge>
          </div>
        </div>
      </section>

      {/* Filtros por tipo, com contagem do dia */}
      <div className="sticky top-0 z-30 border-b border-border bg-background/95">
        <div className="mx-auto flex w-full max-w-5xl gap-2 overflow-x-auto no-scrollbar px-4 py-3 sm:px-6 lg:px-8">
          {TIPO_FILTERS.map(t => {
            const count = t === 'Todos' ? doDia.length : (countByTipo.get(t) || 0);
            return (
              <button
                key={t}
                type="button"
                onClick={() => setTipoFiltro(t)}
                aria-pressed={tipoFiltro === t}
                className={`min-h-[40px] whitespace-nowrap rounded-full px-4 py-2.5 text-sm transition-colors ${
                  tipoFiltro === t ? 'bg-primary font-semibold text-primary-foreground' : 'bg-secondary text-foreground hover:bg-secondary/80'
                }`}
              >
                {t} <span className={tipoFiltro === t ? 'opacity-80' : 'text-muted-foreground'}>{count}</span>
              </button>
            );
          })}
        </div>
      </div>

      <main className="mx-auto w-full max-w-5xl px-4 py-4 sm:px-6 lg:px-8">
        {loading && (
          <div className="grid gap-2.5 lg:grid-cols-2" aria-label="Carregando atos">
            {[0, 1, 2, 3].map(i => (
              <div key={i} className="h-[124px] animate-pulse rounded-2xl border border-border bg-card/60" />
            ))}
          </div>
        )}
        {!loading && erro && items.length === 0 && (
          <div className="space-y-3 py-12 text-center">
            <Info className="mx-auto h-8 w-8 text-muted-foreground" />
            <p className="text-sm text-muted-foreground">Não foi possível carregar os atos agora.</p>
            <button type="button" onClick={() => { setLoading(true); reload(); }}
              className="min-h-[44px] rounded-full bg-primary px-5 text-sm font-semibold text-primary-foreground">
              Tentar de novo
            </button>
          </div>
        )}
        {!loading && !erro && filtered.length === 0 && (
          <div className="space-y-3 py-12 text-center">
            <Info className="mx-auto h-8 w-8 text-muted-foreground" />
            <p className="text-sm text-muted-foreground">
              {buscando ? `Nenhum ato encontrado para “${busca.trim()}”.` : 'Nenhuma publicação nesta data.'}
            </p>
          </div>
        )}
        {!loading && filtered.length > 0 && (
          <div className="grid gap-2.5 lg:grid-cols-2">
            {filtered.map(item => {
              const c = TIPO_COLORS[item.tipo_ato] || TIPO_COLORS['Outro'];
              const titulo = textoDoCard(item.numero_ato);
              const ementa = textoDoCard(item.ementa);
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => openDetail(item)}
                  className="flex items-start gap-3 overflow-hidden rounded-2xl border border-border bg-card px-4 py-4 text-left transition-colors hover:border-primary/30 active:scale-[0.99]"
                >
                  <img src={brasaoImg} alt="" className="mt-0.5 h-10 w-10 shrink-0" loading="lazy" decoding="async" />
                  <span className="flex min-w-0 flex-1 flex-col gap-1.5">
                    <Badge className={`${c.badge} w-fit border px-2 py-0.5 text-[11px] font-semibold`}>{item.tipo_ato}</Badge>
                    <span className="break-words text-[15px] font-semibold leading-snug text-foreground">{titulo}</span>
                    {ementa && ementa !== titulo && (
                      <span className="line-clamp-3 break-words text-[13px] leading-relaxed text-muted-foreground">{ementa}</span>
                    )}
                  </span>
                  <ChevronRight className="mt-1 h-5 w-5 shrink-0 text-muted-foreground" />
                </button>
              );
            })}
          </div>
        )}
      </main>
    </div>
  );
}
