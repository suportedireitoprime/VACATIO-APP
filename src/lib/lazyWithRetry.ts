import { lazy, ComponentType } from 'react';

// Recuperação de chunk com hash antigo depois de deploy novo.
//
// Causa do erro "Cannot read properties of undefined (reading 'default')"
// visto por Mason em 2026-12-16 no aplicativo instalado pelo Edge: quando
// o chunk antigo não existe mais ou o cache do service worker devolve um
// módulo vazio, o import() pode RESOLVER sem default em vez de rejeitar.
// Nesse caso o catch nunca roda e quem quebra é o React.lazy na
// renderização, lendo .default de undefined, caindo direto na tela de
// erro. Por isso aqui o módulo resolvido é validado: sem default, vira
// erro de chunk e entra na recuperação.
//
// Recuperação: limpa os caches do service worker (sem tocar nos dados
// offline em IndexedDB), pede atualização do service worker e recarrega
// para pegar index e chunks novos. Trava contra loop: no máximo 3
// recarregamentos em 5 minutos; acima disso o erro sobe para o
// ErrorBoundary, cujo botão faz a mesma limpeza manual. O histórico NÃO
// é limpo quando um chunk carrega com sucesso, porque isso apagava a
// trava a cada reload e permitia loop infinito de recarregamento.
const CHUNK_RELOAD_KEY = 'chunk_reload_at';
export const CHUNK_RELOAD_MAX = 3;
export const CHUNK_RELOAD_WINDOW_MS = 5 * 60_000;

export function isChunkLoadError(error: any): boolean {
  const msg = String(error?.message || error || '');
  return /Failed to fetch dynamically imported module|Importing a module script failed|error loading dynamically imported module|ChunkLoadError|Cannot read properties of undefined \(reading 'default'\)/i.test(msg);
}

// Decide se ainda pode recarregar, dado o histórico de recarregamentos.
// Aceita o formato antigo (um timestamp solto) e o novo (lista JSON).
export function historicoRecargas(bruto: string | null, agora: number): number[] {
  if (!bruto) return [];
  let lista: unknown;
  try { lista = JSON.parse(bruto); } catch { lista = Number(bruto); }
  const numeros = Array.isArray(lista) ? lista : [lista];
  return numeros
    .map((n) => Number(n))
    .filter((n) => Number.isFinite(n) && agora - n < CHUNK_RELOAD_WINDOW_MS);
}

export function podeRecarregarChunk(bruto: string | null, agora: number): boolean {
  return historicoRecargas(bruto, agora).length < CHUNK_RELOAD_MAX;
}

async function limparCacheERecarregar(): Promise<void> {
  try {
    const limpeza = (async () => {
      if ('caches' in window) {
        const keys = await caches.keys();
        await Promise.all(keys.map((k) => caches.delete(k)));
      }
      if ('serviceWorker' in navigator) {
        const regs = await navigator.serviceWorker.getRegistrations();
        await Promise.all(regs.map((r) => r.update().catch(() => undefined)));
      }
    })();
    // Nunca travar na limpeza: no máximo 1,5s e recarrega mesmo assim.
    await Promise.race([
      limpeza,
      new Promise((resolve) => setTimeout(resolve, 1500)),
    ]);
  } catch { /* recarrega mesmo assim */ }
  window.location.reload();
}

// Recarrega com limpeza se a trava permitir. Retorna false quando o
// limite de recarregamentos na janela já foi atingido.
export function reloadOnceForChunk(): boolean {
  const agora = Date.now();
  try {
    const bruto = sessionStorage.getItem(CHUNK_RELOAD_KEY);
    if (!podeRecarregarChunk(bruto, agora)) return false;
    const historico = [...historicoRecargas(bruto, agora), agora];
    sessionStorage.setItem(CHUNK_RELOAD_KEY, JSON.stringify(historico));
  } catch { /* segue para o reload mesmo sem sessionStorage */ }
  void limparCacheERecarregar();
  return true;
}

// Limpeza manual, sem trava: botão "Tentar novamente" do ErrorBoundary.
export function recarregarLimpoChunk(): Promise<void> {
  try { sessionStorage.removeItem(CHUNK_RELOAD_KEY); } catch { /* noop */ }
  return limparCacheERecarregar();
}

const retryPromise = async <T extends { default: ComponentType<any> }>(
  promiseFactory: () => Promise<T>,
  retriesLeft: number = 3,
  interval: number = 1000
): Promise<T> => {
  try {
    const mod = await promiseFactory();
    if (!mod || !(mod as any).default) {
      throw new Error("Cannot read properties of undefined (reading 'default')");
    }
    return mod;
  } catch (error: any) {
    if (isChunkLoadError(error)) {
      // Chunk velho não se resolve tentando o mesmo hash de novo:
      // limpa cache e recarrega, ou sobe para o ErrorBoundary.
      if (reloadOnceForChunk()) return new Promise<T>(() => {});
      throw error;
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
