import { supabase } from '@/integrations/supabase/client';

export const PREFS_HYDRATED_EVENT = 'vacatio:prefs-hydrated';

const MEDIUM_PRIORITY_KEYS = new Set<string>([
  'leitor_prefs',
  'biblioteca_pdf_reader_prefs',
  'vacatio_leitura_store',
  'vacatio:grifo_ia_default',
  'aula_settings',
  'audioaulas_bgm_ativo',
  'audioaulas_bgm_track',
  'audioaulas_bgm_volume',
  'horus_capabilities',
  'vacatio_fav_leis',
  'vacatio_shortcut_badges_seen',
]);

const pendingTimers = new Map<string, ReturnType<typeof setTimeout>>();

/**
 * Grava uma preferência de Prioridade Média no Supabase (em background, com debounce)
 * mantendo leitura/escrita síncrona no localStorage para 0ms de latência na UI.
 */
export function syncUserPreference(prefKey: string, value: unknown): void {
  if (!prefKey) return;
  const existing = pendingTimers.get(prefKey);
  if (existing) clearTimeout(existing);

  const timer = setTimeout(async () => {
    pendingTimers.delete(prefKey);
    try {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session?.user?.id) return;
      await (supabase as any)
        .from('user_preferences')
        .upsert(
          {
            user_id: session.user.id,
            pref_key: prefKey,
            value: value as any,
            updated_at: new Date().toISOString(),
          },
          { onConflict: 'user_id,pref_key' },
        );
    } catch {
      /* silent: localStorage continua como fallback imediato */
    }
  }, 450);

  pendingTimers.set(prefKey, timer);
}

/**
 * Hidrata o localStorage com as preferências salvas no Supabase para o usuário autenticado.
 * Se houver preferências locais ainda não enviadas, faz backfill automático na primeira vez.
 */
export async function hydrateUserPreferences(): Promise<void> {
  try {
    const { data: { session } } = await supabase.auth.getSession();
    if (!session?.user?.id) return;

    const { data, error } = await (supabase as any)
      .from('user_preferences')
      .select('pref_key, value')
      .eq('user_id', session.user.id);

    if (error || !Array.isArray(data)) return;

    const remoteKeys = new Set<string>();
    for (const row of data) {
      if (!row?.pref_key) continue;
      remoteKeys.add(row.pref_key);
      try {
        const serialized = typeof row.value === 'string' ? row.value : JSON.stringify(row.value);
        localStorage.setItem(row.pref_key, serialized);
      } catch { /* ignore */ }
    }

    // Backfill: se alguma preferência local ainda não existe no Supabase, sobe agora
    for (const key of MEDIUM_PRIORITY_KEYS) {
      if (remoteKeys.has(key)) continue;
      const raw = localStorage.getItem(key);
      if (raw !== null) {
        let parsed: unknown = raw;
        try { parsed = JSON.parse(raw); } catch { /* mantém string */ }
        syncUserPreference(key, parsed);
      }
    }

    window.dispatchEvent(new CustomEvent(PREFS_HYDRATED_EVENT));
  } catch {
    /* silent */
  }
}

let listenerBound = false;
export function initUserPreferencesSync(): void {
  if (listenerBound) return;
  listenerBound = true;
  hydrateUserPreferences();
  supabase.auth.onAuthStateChange((event) => {
    if (event === 'SIGNED_IN' || event === 'TOKEN_REFRESHED') {
      hydrateUserPreferences();
    }
  });
}
