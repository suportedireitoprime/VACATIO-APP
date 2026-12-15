/**
 * Download offline com o aplicativo aberto.
 * Sem serviço em primeiro plano: baixa em partes, grava no aparelho e
 * informa progresso. Se fechar o aplicativo no meio, baixa de novo ao abrir.
 */
import { Capacitor } from '@capacitor/core';

export interface DownloadAppAbertoOpts {
  id: string;
  url: string;
  /** Caminho relativo dentro de Directory.Data, igual ao Filesystem. */
  path: string;
  titulo?: string;
  onProgress?: (loaded: number, total: number) => void;
}

function bytesParaBase64(bytes: Uint8Array): string {
  let binario = '';
  const tamanho = 0x8000;
  for (let i = 0; i < bytes.length; i += tamanho) {
    binario += String.fromCharCode(...bytes.subarray(i, i + tamanho));
  }
  return btoa(binario);
}

export async function baixarComAppAberto(opts: DownloadAppAbertoOpts): Promise<string> {
  if (!Capacitor.isNativePlatform()) throw new Error('Download offline só no app nativo');
  const { Filesystem, Directory } = await import('@capacitor/filesystem');
  const pasta = opts.path.includes('/') ? opts.path.slice(0, opts.path.lastIndexOf('/')) : '';
  if (pasta) {
    try {
      await Filesystem.mkdir({ path: pasta, directory: Directory.Data, recursive: true });
    } catch {
      /* pasta já existe */
    }
  }

  const resposta = await fetch(opts.url);
  if (!resposta.ok) throw new Error(`HTTP ${resposta.status}`);
  const total = Number(resposta.headers.get('content-length') || 0);
  let carregado = 0;
  let primeiro = true;

  const gravar = async (bytes: Uint8Array) => {
    if (!bytes.length) return;
    const data = bytesParaBase64(bytes);
    if (primeiro) {
      await Filesystem.writeFile({ path: opts.path, data, directory: Directory.Data, recursive: true });
      primeiro = false;
    } else {
      await Filesystem.appendFile({ path: opts.path, data, directory: Directory.Data });
    }
    carregado += bytes.length;
    opts.onProgress?.(carregado, total);
  };

  if (resposta.body) {
    const leitor = resposta.body.getReader();
    let pendente = new Uint8Array(0);
    while (true) {
      const { done, value } = await leitor.read();
      if (done) break;
      if (!value?.length) continue;
      const junto = new Uint8Array(pendente.length + value.length);
      junto.set(pendente);
      junto.set(value, pendente.length);
      pendente = junto;
      while (pendente.length >= 512 * 1024) {
        await gravar(pendente.subarray(0, 512 * 1024));
        pendente = pendente.slice(512 * 1024);
      }
    }
    await gravar(pendente);
  } else {
    await gravar(new Uint8Array(await resposta.arrayBuffer()));
  }
  if (primeiro) throw new Error('Download vazio');
  const { uri } = await Filesystem.getUri({ path: opts.path, directory: Directory.Data });
  return uri;
}
