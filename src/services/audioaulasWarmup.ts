/**
 * Serviço de Cache Aquecido (SWR) para Áudio-Aulas
 * Permite renderização imediata do acervo (Frame 0 - 0ms)
 * e revalidação suave em background.
 */
import type { AulaAudio } from '@/data/audioaulasAcervo';

const ACERVO_CACHE_KEY = 'vacatio:audioaulas_acervo_v2';
const TTL_MS = 12 * 60 * 60 * 1000; // 12h

let memoryAcervo: AulaAudio[] | null = null;
let revalidatePromise: Promise<AulaAudio[]> | null = null;

export function getCachedAudioaulas(): AulaAudio[] {
  if (memoryAcervo && memoryAcervo.length > 0) return memoryAcervo;

  try {
    const raw = typeof window !== 'undefined'
      ? (localStorage.getItem(ACERVO_CACHE_KEY) || sessionStorage.getItem(ACERVO_CACHE_KEY))
      : null;
    if (raw) {
      const parsed = JSON.parse(raw) as { ts: number; items: AulaAudio[] };
      if (Array.isArray(parsed?.items) && parsed.items.length > 0) {
        memoryAcervo = parsed.items;
        return parsed.items;
      }
    }
  } catch {}

  // Sem cache local: o acervo embutido, cerca de 1 MB, só é baixado sob
  // demanda no fallback de warmAudioaulasCache, fora do caminho inicial.
  return [];
}

export function saveCachedAudioaulas(items: AulaAudio[]): void {
  if (!items || items.length === 0) return;
  memoryAcervo = items;
  try {
    if (typeof window !== 'undefined') {
      const payload = JSON.stringify({ ts: Date.now(), items });
      localStorage.setItem(ACERVO_CACHE_KEY, payload);
    }
  } catch {}
}

export async function warmAudioaulasCache(): Promise<AulaAudio[]> {
  if (revalidatePromise) return revalidatePromise;

  revalidatePromise = (async () => {
    // A tabela audioaulas_acervo nao existe na base atual e a consulta
    // gerava 404 em toda abertura. Fonte do acervo e o pacote embutido,
    // com cache local por cima. Se um dia a tabela for criada na VPS,
    // reativar a revalidacao remota aqui.
    const cached = getCachedAudioaulas();
    if (cached.length > 0) {
      revalidatePromise = null;
      return cached;
    }
    try {
      const mod = await import('@/data/audioaulasAcervo');
      memoryAcervo = (mod.AUDIOAULAS_ACERVO_INICIAL as AulaAudio[]) || [];
      if (memoryAcervo.length > 0) saveCachedAudioaulas(memoryAcervo);
      return memoryAcervo;
    } catch {
      return [];
    } finally {
      revalidatePromise = null;
    }
  })();

  return revalidatePromise;
}

