import { supabase } from '@/integrations/supabase/client';

/**
 * Identidade visual de usuário para as telas do Admin (foto, nome, provedor).
 *
 * Por que existe: cada lista do Admin buscava a foto de um jeito. "Online
 * hoje" recebe `avatar_url` pronto da RPC `admin_lista_dia` (que enxerga o
 * cadastro completo, inclusive a foto do Google). Já "Online últimos 5m" e o
 * Monitor montavam a lista direto de `user_activity_log`/`user_sessions` e
 * depois tentavam completar só com `profiles.avatar_url`, que fica vazio para
 * muita conta Google. Resultado: a mesma pessoa aparecia com foto numa lista e
 * sem foto na outra, e a foto ainda chegava numa segunda consulta, depois da
 * lista já pintada, sumindo a cada atualização em tempo real.
 *
 * Aqui a identidade é resolvida uma vez, antes de pintar a lista, juntando as
 * três fontes e casando por user_id E por e-mail (registro duplicado antigo
 * com outro user_id e mesmo e-mail herda a foto certa). O cache de sessão
 * garante que uma atualização silenciosa nunca derrube uma foto já conhecida.
 */
export interface AdminUserIdentity {
  userId: string | null;
  email: string | null;
  title: string | null;
  avatarUrl: string | null;
  provider: string | null;
}

const normEmail = (v?: string | null) => (v || '').trim().toLowerCase() || null;

const byIdCache = new Map<string, AdminUserIdentity>();
const byEmailCache = new Map<string, AdminUserIdentity>();

function remember(identity: AdminUserIdentity) {
  const prev =
    (identity.userId ? byIdCache.get(identity.userId) : undefined) ||
    (identity.email ? byEmailCache.get(identity.email) : undefined);
  const merged: AdminUserIdentity = {
    userId: identity.userId || prev?.userId || null,
    email: identity.email || prev?.email || null,
    title: identity.title || prev?.title || null,
    avatarUrl: identity.avatarUrl || prev?.avatarUrl || null,
    provider: identity.provider || prev?.provider || null,
  };
  if (merged.userId) byIdCache.set(merged.userId, merged);
  if (merged.email) byEmailCache.set(merged.email, merged);
  return merged;
}

export function cachedAdminIdentity(
  userId?: string | null,
  email?: string | null,
): AdminUserIdentity | null {
  return (
    (userId ? byIdCache.get(userId) : undefined) ||
    (normEmail(email) ? byEmailCache.get(normEmail(email)!) : undefined) ||
    null
  );
}

const isoHoje = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};

// A lista do dia é a mesma fonte do "Online hoje": uma chamada por minuto
// basta para alimentar foto e nome de todas as listas do Admin.
let listaDiaCache: { at: number; rows: any[] } | null = null;
let listaDiaInFlight: Promise<any[]> | null = null;

async function fetchListaDiaOnline(): Promise<any[]> {
  if (listaDiaCache && Date.now() - listaDiaCache.at < 60_000) return listaDiaCache.rows;
  if (listaDiaInFlight) return listaDiaInFlight;
  listaDiaInFlight = (async () => {
    try {
      const { data, error } = await supabase.rpc('admin_lista_dia' as any, {
        _tipo: 'online',
        _dia: isoHoje(),
      });
      if (error) throw error;
      const rows = (data as any[]) || [];
      listaDiaCache = { at: Date.now(), rows };
      return rows;
    } catch {
      return listaDiaCache?.rows || [];
    } finally {
      listaDiaInFlight = null;
    }
  })();
  return listaDiaInFlight;
}

/**
 * Resolve foto, nome e provedor de um conjunto de usuários de uma vez.
 * Nunca lança: fonte que falhar só deixa de contribuir, e o que já estava em
 * cache continua valendo, para a foto não sumir numa atualização.
 */
export async function fetchAdminUserIdentities(
  targets: { userId?: string | null; email?: string | null }[],
): Promise<Map<string, AdminUserIdentity>> {
  const ids = Array.from(new Set(targets.map((t) => t.userId).filter(Boolean))) as string[];
  const wantedEmails = new Set(targets.map((t) => normEmail(t.email)).filter(Boolean) as string[]);

  const [listaDia, profilesRes, providersRes] = await Promise.all([
    fetchListaDiaOnline(),
    ids.length
      ? supabase.from('profiles' as any).select('id, avatar_url, display_name, nome_preferido').in('id', ids)
      : Promise.resolve({ data: [] as any[] }),
    ids.length
      ? supabase.rpc('admin_user_auth_providers' as any, { _ids: ids })
      : Promise.resolve({ data: [] as any[] }),
  ]);

  // 1) Mesma fonte do "Online hoje" (foto do Google inclusive), por id e e-mail.
  for (const r of listaDia) {
    const email = normEmail(r.email);
    if (!ids.includes(r.user_id) && !(email && wantedEmails.has(email))) continue;
    remember({
      userId: r.user_id || null,
      email,
      title: r.title || null,
      avatarUrl: r.avatar_url || null,
      provider: null,
    });
  }

  // 2) Perfil salvo no aplicativo (foto trocada pela pessoa tem prioridade
  //    visual quando existe, mas nunca apaga a foto já conhecida).
  for (const p of ((profilesRes as any)?.data as any[]) || []) {
    if (!p.avatar_url && !p.display_name && !p.nome_preferido) continue;
    const prev = byIdCache.get(p.id);
    remember({
      userId: p.id,
      email: prev?.email || null,
      title: p.nome_preferido || p.display_name || prev?.title || null,
      avatarUrl: p.avatar_url || prev?.avatarUrl || null,
      provider: prev?.provider || null,
    });
  }

  // 3) Provedor de login (Google, Apple, e-mail).
  for (const p of ((providersRes as any)?.data as any[]) || []) {
    const prev = byIdCache.get(p.user_id);
    remember({
      userId: p.user_id,
      email: normEmail(p.email) || prev?.email || null,
      title: prev?.title || null,
      avatarUrl: prev?.avatarUrl || null,
      provider: p.provider || null,
    });
  }

  const out = new Map<string, AdminUserIdentity>();
  for (const t of targets) {
    const identity = cachedAdminIdentity(t.userId, t.email);
    if (identity && t.userId) out.set(t.userId, identity);
    if (identity && normEmail(t.email)) out.set(normEmail(t.email)!, identity);
  }
  return out;
}
