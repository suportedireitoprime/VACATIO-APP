import { Capacitor } from '@capacitor/core';
import { MediaNotification } from './mediaNotificationPlugin';

let ultimo = 0;
let ultimaChave = '';

export async function atualizarNotificacaoProgresso(opts: {
  titulo: string; subtitulo: string; album: string; tocando: boolean;
  posicao?: number; duracao?: number; percentual?: number;
  capaUrl?: string; rota: string; categoria: 'audio' | 'pilula' | 'livro' | 'push';
  forcar?: boolean;
}) {
  if (!Capacitor.isNativePlatform()) return;
  const pct = opts.percentual ?? (opts.duracao && opts.duracao > 0 ? (opts.posicao ?? 0) / opts.duracao * 100 : 0);
  const percentual = Math.min(100, Math.max(0, Math.round(pct)));
  const chave = `${opts.categoria}:${opts.titulo}:${percentual}:${opts.tocando}`;
  const agora = Date.now();
  if (!opts.forcar && chave === ultimaChave) return;
  if (!opts.forcar && agora - ultimo < 1000) return;
  ultimo = agora; ultimaChave = chave;
  await MediaNotification.update({
    title: opts.titulo, artist: opts.subtitulo, album: opts.album,
    isPlaying: opts.tocando, duration: opts.duracao ?? 100,
    position: opts.posicao ?? percentual, artworkUrl: opts.capaUrl,
    canNext: false, canPrev: false, progressPercent: percentual,
    route: opts.rota, category: opts.categoria,
  }).catch(() => {});
}

export async function limparNotificacaoProgresso() {
  if (!Capacitor.isNativePlatform()) return;
  ultimaChave = '';
  await MediaNotification.dismiss().catch(() => {});
}
