import { useCallback, useEffect, useState } from 'react';
import { supabase } from '@/integrations/supabase/client';

const READ_KEY = 'noticias_read_v1';
const READ_OWNER_KEY = 'noticias_read_owner_v1';
const FAV_KEY = 'noticias_fav_v1';

// Persistência por pessoa no Supabase da VPS reaproveitando
// artigos_visualizacoes, que já existe com regra por usuário:
// tabela_codigo 'noticia', numero_artigo com o id da notícia e
// origem 'noticia_lida'. O sync de leis recentes ignora essa origem.
const TABELA_NOTICIA = 'noticia';
const ORIGEM_NOTICIA_LIDA = 'noticia_lida';

function loadSet(key: string): Set<string> {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return new Set();
    const arr = JSON.parse(raw);
    return new Set(Array.isArray(arr) ? arr.map(String) : []);
  } catch {
    return new Set();
  }
}

function saveSet(key: string, set: Set<string>) {
  try { localStorage.setItem(key, JSON.stringify(Array.from(set))); } catch {}
}

// Simple pub/sub para manter várias instâncias sincronizadas
const listeners = new Set<() => void>();
const notify = () => listeners.forEach((l) => l());

let syncPromise: Promise<void> | null = null;
let syncedUserId: string | null = null;

/** Busca as notícias lidas da pessoa no Supabase e mescla com o local. */
export function syncNoticiasLidasFromSupabase(): Promise<void> {
  if (syncPromise) return syncPromise;
  syncPromise = (async () => {
    try {
      const { data: session } = await supabase.auth.getSession();
      const user = session?.session?.user;
      if (!user || syncedUserId === user.id) return;

      const remotas = new Set<string>();
      const PAGINA = 1000;
      for (let offset = 0; offset < 10000; offset += PAGINA) {
        const { data, error } = await supabase
          .from('artigos_visualizacoes')
          .select('numero_artigo')
          .eq('user_id', user.id)
          .eq('tabela_codigo', TABELA_NOTICIA)
          .eq('origem', ORIGEM_NOTICIA_LIDA)
          .order('visualizado_em', { ascending: false })
          .range(offset, offset + PAGINA - 1);
        if (error || !data) break;
        data.forEach((row) => {
          if (row.numero_artigo) remotas.add(String(row.numero_artigo));
        });
        if (data.length < PAGINA) break;
      }

      let owner: string | null = null;
      try { owner = localStorage.getItem(READ_OWNER_KEY); } catch {}
      const locais = loadSet(READ_KEY);

      if (owner && owner !== user.id) {
        // Aparelho trocou de conta: não mistura o histórico da outra pessoa.
        saveSet(READ_KEY, remotas);
      } else {
        const faltantes = Array.from(locais).filter((id) => !remotas.has(id));
        faltantes.forEach((id) => remotas.add(id));
        saveSet(READ_KEY, remotas);
        if (faltantes.length > 0) {
          await supabase.from('artigos_visualizacoes').insert(
            faltantes.map((id) => ({
              user_id: user.id,
              tabela_codigo: TABELA_NOTICIA,
              numero_artigo: id,
              origem: ORIGEM_NOTICIA_LIDA,
              visualizado_em: new Date().toISOString(),
            })),
          );
        }
      }
      try { localStorage.setItem(READ_OWNER_KEY, user.id); } catch {}
      syncedUserId = user.id;
      notify();
    } catch {
      // Sem rede ou sem sessão, a reserva local continua valendo.
    } finally {
      syncPromise = null;
    }
  })();
  return syncPromise;
}

export function useReadNoticias() {
  const [read, setRead] = useState<Set<string>>(() => loadSet(READ_KEY));

  useEffect(() => {
    const l = () => setRead(new Set(loadSet(READ_KEY)));
    listeners.add(l);
    l();
    void syncNoticiasLidasFromSupabase();
    return () => { listeners.delete(l); };
  }, []);

  const isRead = useCallback((id: string) => read.has(String(id)), [read]);
  const markRead = useCallback((id: string) => {
    if (!id) return;
    const noticiaId = String(id);
    const cur = loadSet(READ_KEY);
    const jaLocal = cur.has(noticiaId);
    if (!jaLocal) {
      cur.add(noticiaId);
      saveSet(READ_KEY, cur);
      notify();
    }
    // Grava por pessoa no Supabase. Se já estava local de uma abertura
    // deslogada, o sync ao logar sobe o que falta, sem duplicar aqui.
    void (async () => {
      try {
        const { data: session } = await supabase.auth.getSession();
        const user = session?.session?.user;
        if (!user) return;
        await syncNoticiasLidasFromSupabase();
        if (jaLocal) return;
        await supabase.from('artigos_visualizacoes').insert({
          user_id: user.id,
          tabela_codigo: TABELA_NOTICIA,
          numero_artigo: noticiaId,
          origem: ORIGEM_NOTICIA_LIDA,
          visualizado_em: new Date().toISOString(),
        });
      } catch {}
    })();
  }, []);

  return { isRead, markRead, readIds: read };
}

export function useFavoritoNoticia(id: string | null | undefined) {
  const [fav, setFav] = useState<boolean>(() => (id ? loadSet(FAV_KEY).has(id) : false));

  useEffect(() => {
    setFav(id ? loadSet(FAV_KEY).has(id) : false);
  }, [id]);

  const toggle = useCallback(() => {
    if (!id) return;
    const cur = loadSet(FAV_KEY);
    if (cur.has(id)) cur.delete(id); else cur.add(id);
    saveSet(FAV_KEY, cur);
    setFav(cur.has(id));
    notify();
  }, [id]);

  return { fav, toggle };
}
