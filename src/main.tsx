import { createRoot } from "react-dom/client";
import App from "./App.tsx";
import "./index.css";
import { setNativeStatusBar } from "./lib/nativeStatusBar";
import { initCrashlytics, installGlobalErrorHandlers } from "./lib/nativeCrashlytics";
import { Capacitor } from "@capacitor/core";
// Preload só da logo, que aparece na primeira tela. A coruja do Horus
// saiu do preload: ela só aparece em folha e sobreposição, e disputava
// rede com o JS em toda rota, inclusive onde nunca aparece.
// Import estático com ?url faz o Vite empacotar a URL com hash já resolvida no bundle
// inicial — o <link rel="preload"> é injetado ANTES do createRoot, garantindo download
// paralelo ao parse do JS. Sem isso, a webp só começa a baixar depois do primeiro render.
import vacatioLogoUrl from "./assets/bundled/logo-vacatio-v2-434.webp?url";

function preloadImage(url: string) {
  const link = document.createElement("link");
  link.rel = "preload";
  link.as = "image";
  link.href = url;
  link.type = "image/webp";
  link.fetchPriority = "high";
  document.head.appendChild(link);
}
preloadImage(vacatioLogoUrl);

// Inicializa safe-area no Android/iOS. O @capacitor-community/safe-area v8
// injeta automaticamente --safe-area-inset-* no :root ao carregar; aqui só
// pinta os system bars com estilo claro (ícones brancos) sobre o fundo do app.
// Sem o plugin ativo, no Android 15/SDK 35 (edge-to-edge forçado) os insets
// ficam 0 e o conteúdo desliza para trás da status bar.
if (Capacitor.isNativePlatform()) {
  void import("@capacitor-community/safe-area").then(({ SafeArea, SystemBarsStyle }) => {
    void SafeArea.setSystemBarsStyle({ style: SystemBarsStyle.Dark }).catch(() => {});
  });
}


// Chunk com hash antigo depois de deploy: o Vite avisa aqui antes de a
// tela de erro aparecer. Recarrega uma vez para pegar o index novo.
window.addEventListener('vite:preloadError', (event) => {
  event.preventDefault();
  void import('./lib/lazyWithRetry').then((m) => {
    // Se a trava de recarregamentos já estourou, não força outro reload:
    // a tela de erro aparece e o botão faz a limpeza manual.
    m.reloadOnceForChunk();
  }).catch(() => window.location.reload());
});

const rootElement = document.getElementById("root")!;
createRoot(rootElement).render(<App />);

// OTA Capgo: confirma que o pacote atual abriu bem. Sem essa chamada o
// plugin volta atrás sozinho para o pacote anterior. Depois, em tempo
// ocioso, pergunta ao backend próprio na VPS se há conteúdo web novo e
// deixa baixado para a próxima abertura, sem mudar nada no meio do uso.
if (Capacitor.isNativePlatform()) {
  void import("@capgo/capacitor-updater")
    .then(({ CapacitorUpdater }) => CapacitorUpdater.notifyAppReady())
    .catch(() => {});
  const checkLater = () => {
    void import("./lib/otaUpdate").then((m) => m.checkOtaUpdate()).catch(() => {});
  };
  if ("requestIdleCallback" in window) {
    window.requestIdleCallback(checkLater, { timeout: 15000 });
  } else {
    window.setTimeout(checkLater, 8000);
  }
}
if (typeof window !== "undefined") {
  (window as any).__REACT_MOUNTED__ = true;
  try {
    sessionStorage.removeItem('vacatio_boot_attempts');
    sessionStorage.removeItem('vacatio_boot_reload_at');
    sessionStorage.removeItem('vacatio_boot_cleared_at');
    // Recuperação automática do vigia deixa ?_v= na URL; montou, limpa.
    const bootUrl = new URL(window.location.href);
    if (bootUrl.searchParams.has('_v')) {
      bootUrl.searchParams.delete('_v');
      window.history.replaceState(null, '', bootUrl.toString());
    }
  } catch { /* noop */ }
}


// Paint the native status bar with the app's Wine theme at boot.
setNativeStatusBar('wine');

// Init Firebase Crashlytics (no-op em web) e handlers globais de erro.
installGlobalErrorHandlers();
void initCrashlytics();

// RUM de Core Web Vitals (LCP/INP/CLS/FCP/TTFB) — env real dos usuários.
import('./lib/webVitalsRum').then((m) => m.initWebVitals()).catch(() => {});

// Sincronização incremental de leis + prime da memória com o bundle nativo.
// Rodam em idle real para não competir com o primeiro paint —
// abertura de lei depois disso é síncrona (getCachedArtigos → hit direto).
const scheduleBoot = () => {
  import('./services/lawsBundle').then(async (m) => {
    await m.loadManifest();
    void m.primeMemoryCacheFromBundle();
    void m.syncLawsDelta();
  });
  // Prefetch de capas do blog (nativo): baixa em background, guarda em Filesystem.
  if (Capacitor.isNativePlatform()) {
    import('./services/blogAssetsPrefetch').then(m => void m.prefetchBlogCovers());
  }
};
// Na web comum esses modulos sao no-op, mas o import dinamico baixava os
// chunks e dependencias na abertura do visitante. So agenda onde o bundle
// de leis existe, aplicativo nativo ou desktop Electron.
const temBundleLocal = Capacitor.isNativePlatform()
  || (typeof window !== 'undefined' && (window as any).desktopApp?.isElectron === true);
if (temBundleLocal && typeof window !== 'undefined' && 'requestIdleCallback' in window) {
  (window as Window & { requestIdleCallback: (cb: () => void, opts?: { timeout: number }) => void }).requestIdleCallback(scheduleBoot, { timeout: 3000 });
} else if (temBundleLocal) {
  setTimeout(scheduleBoot, 1200);
}


// Service Worker só na web. Dentro do aplicativo ele pode servir
// arquivos com hash da versão anterior depois de atualizar o APK e
// travar a abertura. No nativo, remove qualquer registro antigo.
if ('serviceWorker' in navigator) {
  const isInIframe = (() => {
    try { return window.self !== window.top; } catch { return true; }
  })();
  const isPreview = window.location.hostname.includes('id-preview--');
  const isProd = import.meta.env.PROD;

  if (isProd && !isInIframe && !isPreview && !Capacitor.isNativePlatform()) {
    // updateViaCache none: o navegador nunca usa a cópia HTTP antiga
    // do service worker, que a origem servia com cache de até 4 horas.
    navigator.serviceWorker
      .register('/sw-cache.js', { updateViaCache: 'none' })
      .then((reg) => reg.update())
      .catch(() => {});
  } else {
    // Cleanup any stale SW in dev/preview/iframe to prevent module caching issues
    navigator.serviceWorker.getRegistrations().then((regs) =>
      regs.forEach((r) => r.unregister())
    );
  }
}
