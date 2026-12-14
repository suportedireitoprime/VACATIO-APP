import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { Users, Search, Sparkles, CheckCircle2, Clock } from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  Cell,
} from 'recharts';
import { PageHeader } from '@/components/vademecum/PageHeader';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';
import { isAdminEmail } from '@/lib/adminEmails';

interface ProfileCadastro {
  id: string;
  display_name: string | null;
  nome_preferido: string | null;
  email?: string | null;
  perfil_tipos: string[] | null;
  perfil_contexto: string | null;
  onboarding_completed?: boolean | null;
  created_at?: string | null;
  faixa_etaria?: string | null;
  dor_label?: string | null;
  areas_interesse?: string[] | null;
}

const PERFIL_LABELS: Record<string, string> = {
  faculdade: 'Estudante de Direito',
  oab: 'Exame da OAB',
  concurso: 'Concursos Públicos',
  advogado: 'Advocacia / Prática',
};

const BAR_COLORS = ['#E61942', '#F59E0B', '#3B82F6', '#10B981', '#8B5CF6', '#EC4899'];

export default function AdminCadastros() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const isAdmin = isAdminEmail(user?.email);
  const [search, setSearch] = useState('');

  const { data: profiles = [], isLoading, isError, error, refetch } = useQuery<ProfileCadastro[]>({
    queryKey: ['admin-cadastros-triagem'],
    enabled: isAdmin,
    staleTime: 60_000,
    queryFn: async () => {
      // Colunas reais de profiles na VPS. As antigas nome_preferido,
      // perfil_tipos, perfil_contexto e onboarding_completed não existem
      // nessa tabela e faziam a consulta falhar sempre, em silêncio.
      const { data, error } = await (supabase as any)
        .from('profiles')
        .select('id, display_name, nome, email, categoria_perfil, is_premium, plano, created_at')
        .order('created_at', { ascending: false })
        .limit(300);
      if (error) throw error;
      if (!Array.isArray(data)) return [];
      // Respostas da triagem que nao refletiram em profiles por causa do
      // payload com coluna inexistente. Mescla a mais recente por usuario,
      // sem inventar dado de quem nunca respondeu.
      const triagemPorUsuario = new Map<string, any>();
      const { data: triagem, error: triagemError } = await (supabase as any)
        .from('triagem_respostas')
        .select('user_id, categoria, faixa_etaria, dor_label, areas_interesse, created_at')
        .order('created_at', { ascending: false })
        .limit(1000);
      if (triagemError) console.error('Erro ao ler triagem_respostas:', triagemError);
      if (Array.isArray(triagem)) {
        for (const t of triagem) {
          if (t.user_id && !triagemPorUsuario.has(t.user_id)) triagemPorUsuario.set(t.user_id, t);
        }
      }
      return data.map((p: any) => {
        const t = triagemPorUsuario.get(p.id);
        const categoria = p.categoria_perfil || t?.categoria || null;
        return {
          id: p.id,
          display_name: p.display_name,
          nome_preferido: p.nome,
          email: p.email,
          perfil_tipos: categoria ? [categoria] : [],
          perfil_contexto: p.plano || (p.is_premium ? 'Premium' : null),
          onboarding_completed: !!t,
          created_at: p.created_at,
          faixa_etaria: t?.faixa_etaria || null,
          dor_label: t?.dor_label || null,
          areas_interesse: Array.isArray(t?.areas_interesse) ? t.areas_interesse : null,
        };
      }) as ProfileCadastro[];
    },
  });

  const chartData = useMemo(() => {
    const counts: Record<string, number> = {};
    for (const p of profiles) {
      const tipos = Array.isArray(p.perfil_tipos) ? p.perfil_tipos : [];
      if (tipos.length === 0) {
        counts['Não informado'] = (counts['Não informado'] || 0) + 1;
      } else {
        for (const t of tipos) {
          const label = PERFIL_LABELS[t] || t;
          counts[label] = (counts[label] || 0) + 1;
        }
      }
    }
    return Object.entries(counts)
      .map(([name, total]) => ({ name, total }))
      .sort((a, b) => b.total - a.total);
  }, [profiles]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return profiles;
    return profiles.filter((p) => {
      const nome = (p.nome_preferido || p.display_name || '').toLowerCase();
      const ctx = (p.perfil_contexto || '').toLowerCase();
      const tipos = (p.perfil_tipos || []).join(' ').toLowerCase();
      return nome.includes(q) || ctx.includes(q) || tipos.includes(q);
    });
  }, [profiles, search]);

  if (!isAdmin) {
    return (
      <div className="min-h-dvh flex items-center justify-center text-muted-foreground">
        Acesso restrito.
      </div>
    );
  }

  return (
    <div className="min-h-dvh bg-background pb-16">
      <PageHeader
        title="Cadastros & Triagem"
        subtitle={`${profiles.length} usuários mapeados`}
        onBack={() => navigate(-1)}
      />

      <div className="max-w-4xl mx-auto p-4 space-y-6">
        {/* Gráfico de respostas da triagem */}
        <section className="rounded-2xl bg-[#141417] border border-white/10 p-4 sm:p-5 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h2 className="font-display font-bold text-sm uppercase tracking-wider text-white flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-primary" />
                O que os usuários mais procuram (Triagem)
              </h2>
              <p className="text-xs text-white/50 mt-0.5">
                Distribuição das respostas informadas no cadastro
              </p>
            </div>
          </div>

          <div className="h-[220px] w-full pt-2">
            {chartData.length === 0 ? (
              <div className="h-full flex items-center justify-center text-xs text-white/45">
                {isLoading ? 'Carregando gráfico...' : 'Sem respostas de triagem ainda.'}
              </div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData} margin={{ top: 8, right: 12, left: -16, bottom: 8 }}>
                  <XAxis dataKey="name" stroke="#9CA3AF" fontSize={11} tickLine={false} axisLine={false} />
                  <YAxis stroke="#9CA3AF" fontSize={11} tickLine={false} axisLine={false} allowDecimals={false} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#18181B',
                      border: '1px solid rgba(255,255,255,0.12)',
                      borderRadius: '12px',
                      color: '#fff',
                      fontSize: '12px',
                    }}
                  />
                  <Bar dataKey="total" radius={[8, 8, 0, 0]}>
                    {chartData.map((_, idx) => (
                      <Cell key={idx} fill={BAR_COLORS[idx % BAR_COLORS.length]} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>
        </section>

        {/* Busca */}
        <div className="relative">
          <Search className="w-4 h-4 text-white/45 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Filtrar por nome, objetivo ou resposta da triagem..."
            className="w-full h-11 pl-10 pr-4 rounded-xl bg-[#141417] border border-white/10 text-sm text-white placeholder:text-white/40 outline-none focus:border-primary/50"
          />
        </div>

        {/* Lista de cadastros */}
        <section className="rounded-2xl bg-[#141417] border border-white/10 divide-y divide-white/[0.07] overflow-hidden">
          {filtered.map((p) => {
            const nome = p.nome_preferido || p.display_name || 'Usuário';
            const tipos = Array.isArray(p.perfil_tipos) ? p.perfil_tipos : [];
            return (
              <div key={p.id} className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="min-w-0 space-y-1">
                  <div className="flex items-center gap-2">
                    <Users className="w-4 h-4 text-primary shrink-0" />
                    <span className="font-card font-bold text-sm text-white truncate">{nome}</span>
                    {p.onboarding_completed && (
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                    )}
                  </div>
                  {p.perfil_contexto && (
                    <p className="text-xs text-white/65">
                      Contexto: <span className="text-white/90">{p.perfil_contexto}</span>
                    </p>
                  )}
                  {(p.faixa_etaria || p.dor_label || (p.areas_interesse && p.areas_interesse.length > 0)) && (
                    <p className="text-xs text-white/65">
                      {[p.faixa_etaria, p.dor_label, ...(p.areas_interesse || [])].filter(Boolean).join(', ')}
                    </p>
                  )}
                  <div className="flex flex-wrap gap-1.5 pt-0.5">
                    {tipos.length > 0 ? (
                      tipos.map((t) => (
                        <span
                          key={t}
                          className="px-2 py-0.5 rounded-full bg-primary/15 border border-primary/30 text-[10.5px] font-semibold text-primary"
                        >
                          {PERFIL_LABELS[t] || t}
                        </span>
                      ))
                    ) : (
                      <span className="text-[11px] text-white/40">Sem respostas na triagem</span>
                    )}
                  </div>
                </div>
                {p.created_at && (
                  <span className="inline-flex items-center gap-1 text-[11px] text-white/45 shrink-0">
                    <Clock className="w-3 h-3" />
                    {new Date(p.created_at).toLocaleDateString('pt-BR')}
                  </span>
                )}
              </div>
            );
          })}
          {isError && (
            <div className="py-8 px-4 text-center space-y-3">
              <p className="text-sm text-red-300">Não foi possível carregar os cadastros.</p>
              <p className="text-xs text-white/45 break-words">{String((error as any)?.message || 'Erro na consulta.')}</p>
              <button
                type="button"
                onClick={() => void refetch()}
                className="px-4 py-2 rounded-xl bg-primary text-primary-foreground text-sm font-semibold"
              >
                Tentar novamente
              </button>
            </div>
          )}
          {!isLoading && !isError && filtered.length === 0 && (
            <p className="py-8 text-center text-sm text-white/45">Nenhum cadastro encontrado.</p>
          )}
        </section>
      </div>
    </div>
  );
}
