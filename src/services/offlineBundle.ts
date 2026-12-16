/**
 * Carrega arquivos JSON gerados por scripts/export-offline-bundle.mjs.
 * No Electron o bundle vive dentro do .exe/.dmg/.AppImage (dist/offline-bundle),
 * no mobile/web ele é servido como static assets do Vite.
 *
 * Todos os leitores respeitam esta política: primeiro tenta Supabase;
 * se der erro OU vier vazio, usa o bundle. Nunca sobrescreve dados online.
 */

import { Capacitor } from '@capacitor/core';

const cache = new Map<string, unknown[]>();
const inflight = new Map<string, Promise<unknown[]>>();

export function isDesktopApp(): boolean {
  return typeof window !== 'undefined' && (window as any).desktopApp?.isElectron === true;
}

async function fetchBundle<T>(name: string): Promise<T[]> {
  // Bundle offline so e gerado nas builds Android e desktop. Na web de
  // producao os arquivos nao existem e pedir gerava cinco 404 na abertura.
  // Na web a fonte e a API, com cache local por cima.
  let nativo = false;
  try { nativo = Capacitor.isNativePlatform(); } catch {}
  if (!nativo && !isDesktopApp()) return [];
  if (cache.has(name)) return cache.get(name) as T[];
  if (inflight.has(name)) return (await inflight.get(name)!) as T[];
  const p = (async () => {
    try {
      const base = import.meta.env.BASE_URL || '/';
      const res = await fetch(`${base.replace(/\/?$/, '/')}offline-bundle/${name}.json`, { cache: 'force-cache' });
      if (!res.ok) return [];
      const data = (await res.json()) as unknown[];
      cache.set(name, data);
      return data;
    } catch {
      return [];
    } finally {
      inflight.delete(name);
    }
  })();
  inflight.set(name, p);
  return (await p) as T[];
}

export const bundle = {
  resumos: <T = any>() => fetchBundle<T>('resumos'),
  blogPosts: <T = any>() => fetchBundle<T>('blog-posts'),
  noticias: <T = any>() => fetchBundle<T>('noticias'),
  tematicaObras: <T = any>() => fetchBundle<T>('tematica-obras'),
  bibliotecaAreas: <T = any>() => fetchBundle<T>('biblioteca-areas'),
  bibliotecaClassicos: <T = any>() => fetchBundle<T>('biblioteca-classicos'),
  bibliotecaLideranca: <T = any>() => fetchBundle<T>('biblioteca-lideranca'),
  bibliotecaOab: <T = any>() => fetchBundle<T>('biblioteca-oab'),
  bibliotecaOratoria: <T = any>() => fetchBundle<T>('biblioteca-oratoria'),
  bibliotecaEstudos: <T = any>() => fetchBundle<T>('biblioteca-areas'),
};

/**
 * Se a query online falhou ou veio vazia, cai no bundle.
 * Ideal pra páginas de leitura: nunca mostra tela vazia.
 */
export async function withBundleFallback<T>(
  online: Promise<T[] | null | undefined>,
  loader: () => Promise<T[]>,
): Promise<T[]> {
  try {
    const data = await online;
    if (data && data.length > 0) return data;
  } catch {}
  return await loader();
}

/** Bundle local primeiro para pintar sem rede, online atualiza depois. */
export async function bundleFirst<T>(
  online: Promise<T[] | null | undefined>,
  loader: () => Promise<T[]>,
  onOnline?: (rows: T[]) => void,
): Promise<T[]> {
  const onlineP = online.then((rows) => {
    if (rows && rows.length > 0) onOnline?.(rows);
    return rows ?? [];
  }).catch(() => [] as T[]);
  const local = await loader().catch(() => [] as T[]);
  if (local.length > 0) return local;
  return onlineP;
}
