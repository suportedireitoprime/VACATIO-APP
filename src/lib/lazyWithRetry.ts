import { lazy, ComponentType } from 'react';

// Recuperação de chunk com hash antigo depois de deploy novo: recarrega
// uma vez, com trava por tempo para nunca entrar em loop. Ao carregar com
// sucesso, a trava é limpa para um deploy futuro poder recarregar de novo.
const CHUNK_RELOAD_KEY = 'chunk_reload_at';
const CHUNK_RELOAD_WINDOW_MS = 60_000;

export function isChunkLoadError(error: any): boolean {
  const msg = String(error?.message || error || '');
  return /Failed to fetch dynamically imported module|Importing a module script failed|error loading dynamically imported module|ChunkLoadError|Cannot read properties of undefined \(reading 'default'\)/i.test(msg);
}

export function reloadOnceForChunk(): boolean {
  try {
    const last = parseInt(sessionStorage.getItem(CHUNK_RELOAD_KEY) || '0', 10);
    if (Date.now() - last < CHUNK_RELOAD_WINDOW_MS) return false;
    sessionStorage.setItem(CHUNK_RELOAD_KEY, String(Date.now()));
  } catch { /* segue para o reload mesmo sem sessionStorage */ }
  window.location.reload();
  return true;
}

const retryPromise = async <T>(
  promiseFactory: () => Promise<T>,
  retriesLeft: number = 3,
  interval: number = 1000
): Promise<T> => {
  try {
    const mod = await promiseFactory();
    try { sessionStorage.removeItem(CHUNK_RELOAD_KEY); } catch { /* noop */ }
    return mod;
  } catch (error: any) {
    if (isChunkLoadError(error) && reloadOnceForChunk()) {
      return new Promise<T>(() => {});
    }
    if (retriesLeft === 1) throw error;
    await new Promise(resolve => setTimeout(resolve, interval));
    return retryPromise(promiseFactory, retriesLeft - 1, interval);
  }
};

export const lazyWithRetry = <T extends ComponentType<any>>(
  componentImport: () => Promise<{ default: T }>,
  retries: number = 3,
  interval: number = 1000
): React.LazyExoticComponent<T> => {
  return lazy(() => retryPromise(componentImport, retries, interval));
};
