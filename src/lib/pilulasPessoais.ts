// Favoritos e recentes de Pílulas, por pessoa.
// Mesmo padrão de artigosFavoritos.ts: espelho localStorage sempre, para
// funcionar sem login e offline, e Supabase quando logado, nas tabelas
// pilulas_favoritos e pilulas_recentes, com RLS de cada um só ver o seu.
// Ao logar, o que estava no aparelho sobe para a conta sem apagar nada.

import { supabase } from '@/integrations/supabase/client';

export interface PilulaSnapshot {
  pilula_id: string;
  lei_id: string;
  lei_nome: string;
  artigo_numero: string;
  artigo_rotulo: string;
  titulo: string;
  cor: string;
  duracao: string | null;
  audio_url: string | null;
}

export interface PilulaFavorita extends PilulaSnapshot {
  criado_em: string;
}

export interface PilulaRecente extends PilulaSnapshot {
  ultimo_acesso_em: string;
}

const LS_FAV = 'pilulas_favoritos_v1';
const LS_REC = 'pilulas_recentes_v1';
export const PILULAS_PESSOAIS_EVENT = 'pilulas:pessoais:changed';
const LIMITE_RECENTES = 30;

function lerLocal<T>(chave: string): T[] {
  if (typeof window === 'undefined') return [];
  try {
    const parsed = JSON.parse(localStorage.getItem(chave) ?? '[]');
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function gravarLocal(chave: string, lista: unknown[]) {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(chave, JSON.stringify(lista));
  } catch {
    // aparelho sem espaço, a tela segue com o estado em memória
  }
}

function emitir() {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent(PILULAS_PESSOAIS_EVENT));
  }
}

export const lerFavoritosLocais = () => lerLocal<PilulaFavorita>(LS_FAV);
export const lerRecentesLocais = () => lerLocal<PilulaRecente>(LS_REC);

const campos = (s: PilulaSnapshot) => ({
  pilula_id: s.pilula_id,
  lei_id: s.lei_id,
  lei_nome: s.lei_nome,
  artigo_numero: s.artigo_numero,
  artigo_rotulo: s.artigo_rotulo,
  titulo: s.titulo,
  cor: s.cor,
  duracao: s.duracao,
  audio_url: s.audio_url,
});

/**
 * Carrega favoritos e recentes da pessoa. Sem login, devolve o aparelho.
 * Logado, sobe o que estava no aparelho, busca a conta e junta os dois,
 * sem perder item de nenhum lado. Se a tabela ainda não existir na VPS,
 * o erro é engolido e vale o aparelho, a sincronização tenta de novo depois.
 */
export async function carregarPilulasPessoais(): Promise<{
  favoritos: PilulaFavorita[];
  recentes: PilulaRecente[];
}> {
  const favLocal = lerFavoritosLocais();
  const recLocal = lerRecentesLocais();
  try {
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) return { favoritos: favLocal, recentes: recLocal };

    if (favLocal.length > 0) {
      await supabase
        .from('pilulas_favoritos' as never)
        .upsert(
          favLocal.map((f) => ({ user_id: user.id, ...campos(f), created_at: f.criado_em })),
          { onConflict: 'user_id,pilula_id', ignoreDuplicates: true },
        );
    }
    if (recLocal.length > 0) {
      await supabase
        .from('pilulas_recentes' as never)
        .upsert(
          recLocal.map((r) => ({
            user_id: user.id,
            ...campos(r),
            ultimo_acesso_em: r.ultimo_acesso_em,
          })),
          { onConflict: 'user_id,pilula_id', ignoreDuplicates: true },
        );
    }

    const [favRemoto, recRemoto] = await Promise.all([
      supabase
        .from('pilulas_favoritos' as never)
        .select('*')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false })
        .limit(200),
      supabase
        .from('pilulas_recentes' as never)
        .select('*')
        .eq('user_id', user.id)
        .order('ultimo_acesso_em', { ascending: false })
        .limit(LIMITE_RECENTES),
    ]);
    if (favRemoto.error || recRemoto.error) {
      return { favoritos: favLocal, recentes: recLocal };
    }

    const favoritos = ((favRemoto.data ?? []) as Record<string, string>[]).map((r) => ({
      ...(r as unknown as PilulaSnapshot),
      criado_em: r.created_at,
    }));
    const recentes = ((recRemoto.data ?? []) as Record<string, string>[]).map((r) => ({
      ...(r as unknown as PilulaSnapshot),
      ultimo_acesso_em: r.ultimo_acesso_em,
    }));
    gravarLocal(LS_FAV, favoritos);
    gravarLocal(LS_REC, recentes);
    return { favoritos, recentes };
  } catch {
    return { favoritos: favLocal, recentes: recLocal };
  }
}

/** Alterna o favorito. Retorna true se ficou favoritada. */
export async function alternarPilulaFavorita(snapshot: PilulaSnapshot): Promise<boolean> {
  const local = lerFavoritosLocais();
  const existe = local.some((f) => f.pilula_id === snapshot.pilula_id);
  const agora = new Date().toISOString();
  const proxima = existe
    ? local.filter((f) => f.pilula_id !== snapshot.pilula_id)
    : [{ ...snapshot, criado_em: agora }, ...local];
  gravarLocal(LS_FAV, proxima);
  emitir();
  try {
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (user) {
      if (existe) {
        await supabase
          .from('pilulas_favoritos' as never)
          .delete()
          .eq('user_id', user.id)
          .eq('pilula_id', snapshot.pilula_id);
      } else {
        await supabase
          .from('pilulas_favoritos' as never)
          .upsert(
            { user_id: user.id, ...campos(snapshot), created_at: agora },
            { onConflict: 'user_id,pilula_id', ignoreDuplicates: true },
          );
      }
    }
  } catch {
    // fica no aparelho e sobe na próxima sincronização
  }
  return !existe;
}

/** Registra a pílula como ouvida agora, mais nova primeiro, sem duplicar. */
export async function registrarPilulaRecente(snapshot: PilulaSnapshot): Promise<PilulaRecente[]> {
  const agora = new Date().toISOString();
  const proxima = [
    { ...snapshot, ultimo_acesso_em: agora },
    ...lerRecentesLocais().filter((r) => r.pilula_id !== snapshot.pilula_id),
  ].slice(0, LIMITE_RECENTES);
  gravarLocal(LS_REC, proxima);
  emitir();
  try {
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (user) {
      await supabase
        .from('pilulas_recentes' as never)
        .upsert(
          { user_id: user.id, ...campos(snapshot), ultimo_acesso_em: agora },
          { onConflict: 'user_id,pilula_id' },
        );
    }
  } catch {
    // fica no aparelho e sobe na próxima sincronização
  }
  return proxima;
}
