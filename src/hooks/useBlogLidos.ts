import { useCallback, useEffect, useState } from 'react';
import { supabase } from '@/integrations/supabase/client';

const READ_KEY = 'blog_lidos_v1';
const READ_OWNER_KEY = 'blog_lidos_owner_v1';

// Lido por pessoa igual as noticias, reaproveitando artigos_visualizacoes:
// tabela_codigo 'blog', numero_artigo com o id do artigo e origem
// 'blog_lido'. O sync de leis recentes ignora essa origem.
const TABELA_BLOG = 'blog';
const ORIGEM_BLOG_LIDO = 'blog_lido';

function loadSet(): Set<string> {
  const set = new Set<string>();
  try {
    const raw = localStorage.getItem(READ_KEY);
    const arr = raw ? JSON.parse(raw) : [];
    if (Array.isArray(arr)) arr.forEach((id) => set.add(String(id)));
    // Artigos concluidos antes desta tag tambem contam como lidos.
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);
      if (key && key.startsWith('blog_concluido_') && localStorage.getItem(key) === '1') {
        set.add(key.replace('blog_concluido_', ''));
      }
    }
  } catch {}
  return set;
}

function saveSet(set: Set<string>) {
  try { localStorage.setItem(READ_KEY, JSON.stringify(Array.from(set))); } catch {}
}

const listeners = new Set<() => void>();
const notify = () => listeners.forEach((l) => l());

let syncPromise: Promise<void> | null = null;
let syncedUserId: string | null = null;

/** Busca os artigos lidos da pessoa no Supabase e mescla com o local. */
export function syncBlogLidosFromSupabase(): Promise<void> {
  if (syncPromise) return syncPromise;
  syncPromise = (async () => {
    try {
      const { data: session } = await supabase.auth.getSession();
      const user = session?.session?.user;
      if (!user || syncedUserId === user.id) return;

      const remotos = new Set<string>();
      const PAGINA = 1000;
      for (let offset = 0; offset < 10000; offset += PAGINA) {
        const { data, error } = await supabase
          .from('artigos_visualizacoes')
          .select('numero_artigo')
          .eq('user_id', user.id)
          .eq('tabela_codigo', TABELA_BLOG)
          .eq('origem', ORIGEM_BLOG_LIDO)
          .order('visualizado_em', { ascending: false })
          .range(offset, offset + PAGINA - 1);
        if (error || !data) break;
        data.forEach((row) => {
          if (row.numero_artigo) remotos.add(String(row.numero_artigo));
        });
        if (data.length < PAGINA) break;
      }

      let owner: string | null = null;
      try { owner = localStorage.getItem(READ_OWNER_KEY); } catch {}
      const locais = loadSet();

      if (owner && owner !== user.id) {
        saveSet(remotos);
      } else {
        const faltantes = Array.from(locais).filter((id) => !remotos.has(id));
        faltantes.forEach((id) => remotos.add(id));
        saveSet(remotos);
        if (faltantes.length > 0) {
          await supabase.from('artigos_visualizacoes').insert(
            faltantes.map((id) => ({
              user_id: user.id,
              tabela_codigo: TABELA_BLOG,
              numero_artigo: id,
              origem: ORIGEM_BLOG_LIDO,
              visualizado_em: new Date().toISOString(),
            })),
          );
        }
      }
      try { localStorage.setItem(READ_OWNER_KEY, user.id); } catch {}
      syncedUserId = user.id;
      notify();
    } catch {
      // Sem rede ou sem sessao, a reserva local continua valendo.
    } finally {
      syncPromise = null;
    }
  })();
  return syncPromise;
}

export function useBlogLidos() {
  const [read, setRead] = useState<Set<string>>(() => loadSet());

  useEffect(() => {
    const l = () => setRead(new Set(loadSet()));
    listeners.add(l);
    l();
    void syncBlogLidosFromSupabase();
    const onStatus = () => { saveSet(loadSet()); notify(); };
    window.addEventListener('blog_status_updated', onStatus);
    return () => {
      listeners.delete(l);
      window.removeEventListener('blog_status_updated', onStatus);
    };
  }, []);

  const isRead = useCallback((id: string) => read.has(String(id)), [read]);
  const markRead = useCallback((id: string) => {
    if (!id) return;
    const postId = String(id);
    const cur = loadSet();
    const jaLocal = cur.has(postId);
    if (!jaLocal) {
      cur.add(postId);
      saveSet(cur);
      notify();
    }
    void (async () => {
      try {
        const { data: session } = await supabase.auth.getSession();
        const user = session?.session?.user;
        if (!user) return;
        await syncBlogLidosFromSupabase();
        if (jaLocal) return;
        await supabase.from('artigos_visualizacoes').insert({
          user_id: user.id,
          tabela_codigo: TABELA_BLOG,
          numero_artigo: postId,
          origem: ORIGEM_BLOG_LIDO,
          visualizado_em: new Date().toISOString(),
        });
      } catch {}
    })();
  }, []);

  return { isRead, markRead, readIds: read };
}
