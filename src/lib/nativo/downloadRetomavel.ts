/**
 * Download retomável nativo com @capgo/capacitor-downloader.
 * Baixa direto para o caminho final em Directory.Data, sem passar o
 * arquivo inteiro pela memória em base64. Em caso de falha do plugin,
 * quem chama decide a reserva.
 */
import { Capacitor } from '@capacitor/core';

export interface DownloadRetomavelOpts {
  id: string;
  url: string;
  /** Caminho relativo dentro de Directory.Data, igual ao Filesystem. */
  path: string;
  titulo?: string;
  onProgress?: (loaded: number, total: number) => void;
}

export async function baixarRetomavel(opts: DownloadRetomavelOpts): Promise<string> {
  if (!Capacitor.isNativePlatform()) throw new Error('Download retomável só no app nativo');
  const [{ CapacitorDownloader }, { Filesystem, Directory }] = await Promise.all([
    import('@capgo/capacitor-downloader'),
    import('@capacitor/filesystem'),
  ]);
  const pasta = opts.path.includes('/') ? opts.path.slice(0, opts.path.lastIndexOf('/')) : '';
  if (pasta) {
    try {
      await Filesystem.mkdir({ path: pasta, directory: Directory.Data, recursive: true });
    } catch {
      /* pasta já existe */
    }
  }
  const { uri } = await Filesystem.getUri({ path: opts.path, directory: Directory.Data });

  return new Promise<string>((resolve, reject) => {
    let encerrado = false;
    const handles: Array<{ remove: () => Promise<void> }> = [];
    const limpar = () => {
      handles.forEach((h) => void h.remove().catch(() => {}));
    };
    const falhar = (e: unknown) => {
      if (encerrado) return;
      encerrado = true;
      limpar();
      reject(e instanceof Error ? e : new Error(String(e)));
    };
    const concluir = () => {
      if (encerrado) return;
      encerrado = true;
      limpar();
      resolve(uri);
    };

    void (async () => {
      try {
        handles.push(
          await CapacitorDownloader.addListener('downloadProgress', (ev) => {
            if (ev.id !== opts.id || !opts.onProgress) return;
            const total = ev.bytesTotal ?? 0;
            const loaded = ev.bytesWritten ?? Math.round((ev.progress ?? 0) * total);
            opts.onProgress(loaded, total);
          }),
        );
        handles.push(
          await CapacitorDownloader.addListener('downloadCompleted', (ev) => {
            if (ev.id === opts.id) concluir();
          }),
        );
        handles.push(
          await CapacitorDownloader.addListener('downloadFailed', (ev) => {
            if (ev.id === opts.id) falhar(new Error(ev.error || 'Download falhou'));
          }),
        );
        await CapacitorDownloader.download({
          id: opts.id,
          url: opts.url,
          destination: uri,
          androidHttpEngine: 'auto',
          notification: 'hidden',
          title: opts.titulo,
          retries: 3,
        });
      } catch (e) {
        falhar(e);
      }
    })();
  });
}
