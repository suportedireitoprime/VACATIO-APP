import { Capacitor } from '@capacitor/core';

/**
 * Abre uma URL externa mantendo o usuário dentro do app.
 * Navegador único: @capacitor/browser (Custom Tabs no Android,
 * Safari View Controller no iOS), com window.open como reserva web.
 */
export async function openExternal(
  url: string,
  opts?: { presentationStyle?: 'fullscreen' | 'popover' },
) {
  if (!url) return;

  if (Capacitor.isNativePlatform()) {
    // Browser oficial do sistema
    try {
      const { Browser } = await import('@capacitor/browser');
      await Browser.open({
        url,
        presentationStyle: opts?.presentationStyle ?? 'popover',
        toolbarColor: '#1a0a14',
      });
      return;
    } catch (e) {
      console.warn('Native browser failed, falling back to window.open', e);
    }
  }

  try {
    window.open(url, '_blank', 'noopener,noreferrer');
  } catch {
    window.location.href = url;
  }
}

export async function closeExternal() {
  if (!Capacitor.isNativePlatform()) return;
  try {
    const { Browser } = await import('@capacitor/browser');
    await Browser.close();
  } catch {}
}
