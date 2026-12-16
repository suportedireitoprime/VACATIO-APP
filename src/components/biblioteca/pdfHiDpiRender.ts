import * as pdfjsLib from 'pdfjs-dist';
// @ts-ignore vite ?url import
import pdfjsWorker from 'pdfjs-dist/build/pdf.worker.min.mjs?url';
import { Capacitor, CapacitorHttp } from '@capacitor/core';

pdfjsLib.GlobalWorkerOptions.workerSrc = pdfjsWorker;

/** Limite seguro de pixels por canvas (abaixo do teto de 16.7 MP do iOS WebKit). */
const MAX_CANVAS_PIXELS = 12_500_000;

/**
 * Normaliza URLs de compartilhamento comuns (Drive/Dropbox) para binário direto.
 */
export function normalizePdfUrl(raw: string): string {
  try {
    const u = new URL(raw);
    if (/(^|\.)drive\.google\.com$/.test(u.hostname)) {
      const m = u.pathname.match(/\/file\/d\/([^/]+)/);
      const id = m?.[1] || u.searchParams.get('id');
      if (id) return `https://drive.usercontent.google.com/download?id=${id}&export=download&confirm=t`;
    }
    if (/dropbox\.com$/.test(u.hostname)) {
      u.searchParams.set('dl', '1');
      return u.toString();
    }
    return raw;
  } catch {
    return raw;
  }
}

function supportsCorsRangeStreaming(url: string): boolean {
  return (
    /\.r2\.dev\//i.test(url) ||
    /vacatio\.com\.br\//i.test(url) ||
    /^blob:|^data:|localhost|127\.0\.0\.1|^capacitor:|^http:\/\/localhost/i.test(url)
  );
}

async function fetchPdfBytesNative(url: string): Promise<Uint8Array> {
  const res = await CapacitorHttp.get({
    url,
    responseType: 'arraybuffer',
    headers: { Accept: 'application/pdf,*/*' },
  });
  const data = res.data as any;
  if (typeof data === 'string') {
    const bin = atob(data);
    const bytes = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
    return bytes;
  }
  if (data instanceof ArrayBuffer) return new Uint8Array(data);
  if (ArrayBuffer.isView(data)) return new Uint8Array((data as any).buffer);
  throw new Error('Resposta HTTP inesperada ao baixar o PDF.');
}

export async function loadPdfDocumentFast(
  rawUrl: string,
  onProgress?: (pct: number) => void
): Promise<any> {
  const normalizedUrl = normalizePdfUrl(rawUrl);
  const isNative = Capacitor.isNativePlatform();

  // R2 e URLs locais possuem CORS (*) + Accept-Ranges: bytes — streaming HTTP 206 abre a pág. 1 instantaneamente!
  const tryStreamingFirst = !isNative || supportsCorsRangeStreaming(normalizedUrl);

  const openWithParams = async (source: Record<string, any>) => {
    const task = pdfjsLib.getDocument({
      ...source,
      rangeChunkSize: 65536,
      disableAutoFetch: false,
      disableStream: false,
      enableXfa: false,
    });
    if (onProgress) {
      try {
        (task as any).onProgress = (p: { loaded: number; total: number }) => {
          if (p?.total > 0) {
            onProgress(Math.min(99, Math.round((p.loaded / p.total) * 100)));
          }
        };
      } catch {
        /* ignore */
      }
    }
    return await task.promise;
  };

  if (tryStreamingFirst) {
    try {
      return await openWithParams({ url: normalizedUrl, withCredentials: false });
    } catch (err) {
      if (!isNative) throw err;
      // Fallback via CapacitorHttp caso a WebView bloqueie CORS
      const bytes = await fetchPdfBytesNative(normalizedUrl);
      return await openWithParams({ data: bytes });
    }
  }

  const bytes = await fetchPdfBytesNative(normalizedUrl);
  return await openWithParams({ data: bytes });
}

export interface HiDpiRenderHandle {
  cancel: () => void;
  promise: Promise<void>;
}

/**
 * Renderiza uma página de PDF em altíssima nitidez vetorial (HiDPI / Retina supersampling)
 * respeitando o limite máximo de memória de canvas de WebViews mobile.
 */
export function renderPdfPageHiDpi(opts: {
  pdf: any;
  pageNumber: number;
  canvas: HTMLCanvasElement;
  cssWidth: number;
  cssHeight?: number;
  fitMode?: 'width' | 'contain';
  edicao?: 'claro' | 'escuro';
}): HiDpiRenderHandle {
  let cancelled = false;
  let activeRenderTask: any = null;

  const promise = (async () => {
    const { pdf, pageNumber, canvas, cssWidth, cssHeight, fitMode = 'width', edicao } = opts;
    if (!pdf || cancelled) return;

    const page = await pdf.getPage(pageNumber);
    if (cancelled) return;

    const baseVp = page.getViewport({ scale: 1 });
    let cssScale = cssWidth / baseVp.width;
    if (fitMode === 'contain' && cssHeight && cssHeight > 0) {
      cssScale = Math.min(cssWidth / baseVp.width, cssHeight / baseVp.height);
    }

    const viewport = page.getViewport({ scale: cssScale });
    const dpr = typeof window !== 'undefined' ? window.devicePixelRatio || 1 : 1;
    // Android instalado em tela estreita, Galaxy S20 FE incluido: DPR perto
    // de 2,625 fazia cada pagina virar canvas de cerca de 1,65 MP. Com a
    // janela antiga de cinco paginas eram mais de 8 MP so de backing store,
    // fora a copia offscreen, e a WebView repintava isso a cada quadro da
    // virada. Teto de 1,8 mantem texto nitido e corta cerca de 53% dos
    // pixels por pagina. Desktop segue no supersampling alto.
    const androidEstreito = Capacitor.isNativePlatform() && cssWidth < 1024;
    let outputScale = androidEstreito
      ? Math.min(Math.max(dpr, 1.5), 1.8)
      : Math.min(Math.max(dpr, 1.85), 2.75);

    const rawPixels = viewport.width * outputScale * (viewport.height * outputScale);
    if (rawPixels > MAX_CANVAS_PIXELS) {
      outputScale = Math.sqrt(MAX_CANVAS_PIXELS / (viewport.width * viewport.height));
    }

    const pixelW = Math.max(1, Math.floor(viewport.width * outputScale));
    const pixelH = Math.max(1, Math.floor(viewport.height * outputScale));
    const logicalW = Math.max(1, Math.floor(viewport.width));
    const logicalH = Math.max(1, Math.floor(viewport.height));

    // No Android estreito renderiza direto no canvas da pagina, sem canvas
    // temporario nem drawImage de pagina inteira depois. Vizinhas ja ficam
    // prontas antes da virada, entao nao ha piscada durante a animacao.
    const offscreen = androidEstreito ? canvas : document.createElement('canvas');
    offscreen.width = pixelW;
    offscreen.height = pixelH;
    if (androidEstreito) {
      offscreen.style.width = `${logicalW}px`;
      offscreen.style.height = `${logicalH}px`;
    }

    const ctx = offscreen.getContext('2d', { alpha: false });
    if (!ctx || cancelled) return;

    // Preenche fundo base antes da pintura vetorial para zero cintilação
    ctx.fillStyle = edicao === 'escuro' ? '#121215' : '#FFFFFF';
    ctx.fillRect(0, 0, pixelW, pixelH);
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';

    const transform = outputScale !== 1 ? [outputScale, 0, 0, outputScale, 0, 0] : undefined;
    activeRenderTask = page.render({
      canvasContext: ctx,
      viewport,
      transform,
      background: edicao === 'escuro' ? 'rgb(18,18,21)' : 'rgb(255,255,255)',
    } as any);

    await activeRenderTask.promise;
    if (cancelled) {
      if (!androidEstreito) {
        offscreen.width = 0;
        offscreen.height = 0;
      }
      return;
    }

    if (!androidEstreito) {
      // Swap atômico sem piscar a página já exibida, caminho do desktop.
      canvas.width = pixelW;
      canvas.height = pixelH;
      canvas.style.width = `${logicalW}px`;
      canvas.style.height = `${logicalH}px`;
      const targetCtx = canvas.getContext('2d', { alpha: false });
      if (targetCtx) {
        targetCtx.drawImage(offscreen, 0, 0);
      }
      offscreen.width = 0;
      offscreen.height = 0;
    }
  })();

  return {
    cancel: () => {
      cancelled = true;
      try {
        activeRenderTask?.cancel();
      } catch {
        /* ignore */
      }
    },
    promise,
  };
}

export function releaseCanvasMemory(canvas: HTMLCanvasElement | null | undefined): void {
  if (!canvas) return;
  canvas.width = 0;
  canvas.height = 0;
}
