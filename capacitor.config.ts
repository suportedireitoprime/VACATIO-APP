import type { CapacitorConfig } from '@capacitor/cli';


const config: CapacitorConfig = {
  appId: 'br.com.vacatio.app',
  appName: 'Vade Mecum',
  webDir: 'dist',
  // 🔥 Hot-reload durante desenvolvimento. REMOVA o bloco `server` inteiro
  // antes de gerar o AAB de release para que o app rode 100% offline com o
  // `dist/` embutido (o workflow do GitHub Actions faz isso automaticamente).
  android: {
    // allowMixedContent removido — hardening. Todas as chamadas usam HTTPS.
    // Debug da WebView habilitado para diagnóstico via chrome://inspect quando conectado via USB.
    webContentsDebuggingEnabled: true,
    // 🔗 Deep Links / App Links — permite abrir o app direto de:
    //   - vacatio://lei/cf88/art-5
    //   - br.com.vacatio.app://qualquer-caminho
    //   - https://vacatio.com.br/lei/cf88/art-5 (verificado via assetlinks.json)
    // Para App Links verificados, hospedar https://vacatio.com.br/.well-known/assetlinks.json
    // com o SHA-256 da chave de assinatura de release.
    // Os <intent-filter> concretos vivem no workflow build-android.yml (steps
    // "Add OAuth deep link", "Add vacatio:// deep link scheme", "Add Share
    // Target and verified App Links"). Aqui só documentamos.
  },
  experimental: {
    ios: {
      spm: {
        swiftToolsVersion: '6.1',
        packageOptions: {
          // Evita colisão de identidade SwiftPM com @capacitor/app (ambos viram "app").
          '@capacitor-firebase/crashlytics': { symlink: true },
          '@capacitor-firebase/analytics': { symlink: true },
        },
      },
    },
  },
  plugins: {
    SplashScreen: {
      // 0ms para o splash do plugin não bloquear ou congelar com tela preta.
      // O Android 12+ exibe o splash do sistema operacional nativamente.
      launchShowDuration: 0,
      launchFadeOutDuration: 200,
      launchAutoHide: true,
      backgroundColor: '#ac1534',
      androidSplashResourceName: 'splash',
      showSpinner: false,
      splashFullScreen: false,
      splashImmersive: false,
    },
    // StatusBar plugin REMOVIDO: chamava Window.setStatusBarColor no <init>,
    // API descontinuada no Android 15. Edge-to-edge é feito na MainActivity
    // com androidx.activity.EdgeToEdge.enable() + injeção de --sai-* via
    // OnApplyWindowInsetsListener; o CSS respeita env(safe-area-inset-*).
    PushNotifications: {
      presentationOptions: ['badge', 'sound', 'alert'],
    },
    LocalNotifications: {
      iconColor: '#E61942',
    },
    Keyboard: {
      // NÃO usar resizeOnFullScreen — o @capacitor-community/safe-area já cuida
      // do resize do WebView quando o teclado abre.
      resize: 'native',
    },
    // Edge-to-edge / safe-area (Android 15+ / SDK 35+):
    // O @capacitor-community/safe-area popula env(safe-area-inset-*) e
    // --safe-area-inset-* no :root automaticamente. O CapacitorSystemBars
    // precisa ficar OFF pra não conflitar.
    SafeArea: {
      statusBarStyle: 'DARK', // ícones claros sobre fundo escuro do app
      navigationBarStyle: 'DARK',
      detectViewportFitCoverChanges: true,
      initialViewportFitCover: true,
    },
    SystemBars: {
      insetsHandling: 'disable',
    },
    // Prefetch nativo em background desativado: o prefetch em foreground
    // continua ativo via idle callback.

    // Atualização OTA Capgo em modo manual com backend próprio na VPS,
    // aprovado pelo Mason em 2026-12-14. O modo automático fica desligado
    // de propósito: quem consulta o manifesto, baixa com checksum e deixa
    // pronto para a próxima abertura é src/lib/otaUpdate.ts. O
    // notifyAppReady no boot mantém a volta atrás automática se o pacote
    // novo não abrir bem.
    CapacitorUpdater: {
      autoUpdate: 'off',
    },

    // Login Google nativo no Android pelo Credential Manager, pedido do
    // Mason em 2026-12-14. Só o provedor Google entra no aplicativo, os
    // demais ficam fora para não pesar nem abrir caminho que não usamos.
    // Apple continua pelo fluxo atual e a web continua como está.
    SocialLogin: {
      providers: {
        google: true,
        facebook: false,
        apple: false,
        twitter: false,
      },
    },


  },
};

export default config;
