import { describe, expect, it } from 'vitest';
import {
  CHUNK_RELOAD_MAX,
  CHUNK_RELOAD_WINDOW_MS,
  historicoRecargas,
  isChunkLoadError,
  podeRecarregarChunk,
} from './lazyWithRetry';

describe('isChunkLoadError', () => {
  it('reconhece o erro reading default do chunk antigo', () => {
    expect(isChunkLoadError(new Error("Cannot read properties of undefined (reading 'default')"))).toBe(true);
  });
  it('reconhece falha de import dinâmico', () => {
    expect(isChunkLoadError(new Error('Failed to fetch dynamically imported module'))).toBe(true);
  });
  it('não confunde erro comum de tela', () => {
    expect(isChunkLoadError(new Error('corPainel is not defined'))).toBe(false);
  });
});

describe('trava de recarregamento de chunk', () => {
  const agora = 1_000_000_000;
  it('permite sem histórico', () => {
    expect(podeRecarregarChunk(null, agora)).toBe(true);
  });
  it('permite até o limite na janela', () => {
    const historico = JSON.stringify([agora - 1000, agora - 2000]);
    expect(podeRecarregarChunk(historico, agora)).toBe(true);
  });
  it('bloqueia ao atingir o limite na janela', () => {
    const historico = JSON.stringify(
      Array.from({ length: CHUNK_RELOAD_MAX }, (_, i) => agora - (i + 1) * 1000),
    );
    expect(podeRecarregarChunk(historico, agora)).toBe(false);
  });
  it('recarregamento fora da janela não conta', () => {
    const historico = JSON.stringify([agora - CHUNK_RELOAD_WINDOW_MS - 1]);
    expect(historicoRecargas(historico, agora)).toEqual([]);
    expect(podeRecarregarChunk(historico, agora)).toBe(true);
  });
  it('aceita o formato antigo de timestamp solto', () => {
    expect(historicoRecargas(String(agora - 500), agora)).toEqual([agora - 500]);
  });
});
