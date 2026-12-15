import { createContext, useContext, useEffect, useState, ReactNode, useCallback } from 'react';
import { User, Session } from '@supabase/supabase-js';
import { supabase } from '@/integrations/supabase/client';
import { Capacitor } from '@capacitor/core';
import { Browser } from '@capacitor/browser';
import { App as CapacitorApp } from '@capacitor/app';



// Login Google nativo no Android pelo Credential Manager do sistema, com o
// plugin mantido @capgo/capacitor-social-login na linha do Capacitor 9.
// O Client ID abaixo é o OAuth do tipo Web, público por natureza, e é a
// audiência do idToken que o Supabase valida. O cliente Android, com pacote
// e SHA-1, fica só no Google Cloud e no google-services.json.
const GOOGLE_WEB_CLIENT_ID = '833040915353-t4op5194chqh14kbig98h0pe8c0j8irq.apps.googleusercontent.com';

let googleNativoInicializado: Promise<void> | null = null;

async function inicializarGoogleNativo() {
  if (!googleNativoInicializado) {
    googleNativoInicializado = (async () => {
      const { SocialLogin } = await import('@capgo/capacitor-social-login');
      await SocialLogin.initialize({
        google: {
          webClientId: GOOGLE_WEB_CLIENT_ID,
          mode: 'online',
          // Só precisamos do idToken para a sessão do Supabase. Pular a
          // autorização extra evita travar na BridgeActivity padrão.
          skipAuthOnlyAuthorizationAfterSignIn: true,
        },
      });
    })().catch((erro) => {
      googleNativoInicializado = null;
      throw erro;
    });
  }
  return googleNativoInicializado;
}

// Nonce: o Google recebe o hash SHA-256 em hexadecimal e o Supabase recebe
// o valor bruto, conferindo o hash contra o idToken.
async function criarNonce() {
  const bruto = Array.from(crypto.getRandomValues(new Uint8Array(32)))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
  const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(bruto));
  const hash = Array.from(new Uint8Array(digest))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
  return { bruto, hash };
}

function erroGoogleNativo(erro: unknown): Error {
  const mensagem = (erro as { message?: string })?.message || String(erro);
  if (/cancel/i.test(mensagem)) {
    return new Error('Login com o Google cancelado.');
  }
  if (/28444|developer console|DEVELOPER_ERROR/i.test(mensagem)) {
    return new Error(
      'O Google recusou o login nativo por configuração. Confira no Google Cloud o cliente Android do pacote br.com.vacatio.app com o SHA-1 da chave que assinou o aplicativo e o cliente Web no mesmo projeto.',
    );
  }
  return new Error(mensagem || 'Não consegui entrar com o Google.');
}

interface AuthContextType {
  user: User | null;
  session: Session | null;
  loading: boolean;
  signIn: (email: string, password: string) => Promise<{ error: Error | null }>;
  signUp: (email: string, password: string, displayName?: string) => Promise<{ error: Error | null }>;
  signInWithGoogle: () => Promise<{ error: Error | null }>;
  signInWithApple: () => Promise<{ error: Error | null }>;
  signOut: () => Promise<void>;
  resetPassword: (email: string) => Promise<{ error: Error | null }>;
}

const AuthContext = createContext<AuthContextType>({
  user: null,
  session: null,
  loading: true,
  signIn: async () => ({ error: null }),
  signUp: async () => ({ error: null }),
  signInWithGoogle: async () => ({ error: null }),
  signInWithApple: async () => ({ error: null }),
  signOut: async () => {},
  resetPassword: async () => ({ error: null }),
});

const readCachedSession = (): Session | null => {
  if (typeof window === 'undefined') return null;
  try {
    for (let i = 0; i < window.localStorage.length; i++) {
      const key = window.localStorage.key(i);
      if (!key?.startsWith('sb-') || !key.endsWith('-auth-token')) continue;
      const raw = window.localStorage.getItem(key);
      if (!raw) continue;
      const parsed = JSON.parse(raw);
      const session = (parsed?.currentSession ?? parsed) as Session | null;
      if (session?.access_token && session?.user) return session;
    }
  } catch {}
  return null;
};

export function AuthProvider({ children }: { children: ReactNode }) {
  const [initialSession] = useState<Session | null>(() => readCachedSession());
  const [user, setUser] = useState<User | null>(initialSession?.user ?? null);
  const [session, setSession] = useState<Session | null>(initialSession);
  const [loading, setLoading] = useState(!initialSession);

  useEffect(() => {
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session);
      setUser(session?.user ?? null);
      setLoading(false);
      // Crashlytics: associa relatórios de crash ao usuário (ou limpa no logout)
      import('@/lib/nativeCrashlytics').then((m) => m.setCrashlyticsUserId(session?.user?.id ?? null));

      // Admin: libera captura de tela (remove FLAG_SECURE no próximo boot)
      // para poder gravar vídeo de demonstração da Play Store.
      Promise.all([
        import('@/lib/adminEmails'),
        import('@/lib/nativeScreenshotGuard'),
      ]).then(([{ isAdminEmail }, { setAdminScreenCaptureAllowed }]) => {
        setAdminScreenCaptureAllowed(isAdminEmail(session?.user?.email));
      }).catch(() => {});

      // GA4: eventos de auth (respeitam Consent Mode v2)
      import('@/lib/appEvents').then(({ appEvents, identifyUser }) => {
        const provider = (session?.user?.app_metadata as any)?.provider || 'email';
        if (_event === 'SIGNED_IN') {
          identifyUser({
            id: session?.user?.id,
            email: session?.user?.email,
            phone: (session?.user?.user_metadata as any)?.telefone ?? null,
          });
          appEvents.login(provider);
          // Sync Leis Recentes / Artigos Recentes do Supabase pro localStorage
          import('@/lib/leisRecentes').then((m) => m.syncRecentesFromSupabase().catch(() => {}));
          // Se o usuário veio de um clique em "Testar 3 dias gratuitos", ativa imediatamente
          try {
            if (typeof localStorage !== 'undefined' && localStorage.getItem('vacatio:start_trial_after_login') === 'true') {
              localStorage.removeItem('vacatio:start_trial_after_login');
              import('@/lib/trialService').then((m) => m.activateTrial3Days(session?.user?.id)).catch(() => {});
            }
          } catch { /* ignore */ }
        } else if (_event === 'SIGNED_OUT') appEvents.logout();
      }).catch(() => {});
    });

    const sessionTimeout = new Promise<{ data: { session: null } }>((resolve) =>
      setTimeout(() => resolve({ data: { session: null } }), 4000),
    );
    Promise.race([supabase.auth.getSession(), sessionTimeout]).then((result: any) => {
      const session = result?.data?.session ?? null;
      setSession(session);
      setUser(session?.user ?? null);
      setLoading(false);
    });

    // Handle OAuth deep link on native (br.com.vacatio.app://auth-callback?code=...)
    let appListener: { remove: () => void } | undefined;
    if (Capacitor.isNativePlatform()) {
      CapacitorApp.addListener('appUrlOpen', async ({ url }) => {
        if (!url || !url.startsWith('br.com.vacatio.app://')) return;
        try {
          const parsed = new URL(url);
          const code = parsed.searchParams.get('code');
          if (code) {
            await supabase.auth.exchangeCodeForSession(code);
          } else if (parsed.hash?.includes('access_token')) {
            // Implicit flow fallback
            const hash = new URLSearchParams(parsed.hash.replace(/^#/, ''));
            const access_token = hash.get('access_token');
            const refresh_token = hash.get('refresh_token');
            if (access_token && refresh_token) {
              await supabase.auth.setSession({ access_token, refresh_token });
            }
          }
        } catch (e) {
          console.error('Deep link auth error', e);
        } finally {
          try { await Browser.close(); } catch {}
        }
      }).then((l) => { appListener = l; });
    }

    return () => {
      subscription.unsubscribe();
      appListener?.remove();
    };
  }, []);

  const signIn = useCallback(async (email: string, password: string) => {
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    return { error: error as Error | null };
  }, []);

  const signUp = useCallback(async (email: string, password: string, displayName?: string) => {
    const { error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: { display_name: displayName || email.split('@')[0] },
        emailRedirectTo: window.location.origin,
      },
    });
    if (!error) {
      // Sinaliza ao ProtectedRoute que o próximo render deve ir direto pra
      // /onboarding, sem esperar o round-trip do Supabase pra profiles.
      try { window.sessionStorage.setItem('just_signed_up', '1'); } catch {}
      import('@/lib/appEvents').then(({ appEvents }) => appEvents.signUp('email')).catch(() => {});
      // Aquecimento do chunk da triagem — abre imediato quando o app
      // navegar pra /onboarding.
      import('@/components/onboarding/CadastroOnboardingOverlay').catch(() => {});
      import('@/components/onboarding/CadastroFeaturesReel').catch(() => {});
    }
    return { error: error as Error | null };
  }, []);

  const signOut = useCallback(async () => {
    // No Android, limpa também a sessão do Google nativo para a próxima
    // entrada mostrar o seletor de conta. Falha aqui não bloqueia a saída.
    if (Capacitor.getPlatform() === 'android') {
      try {
        await inicializarGoogleNativo();
        const { SocialLogin } = await import('@capgo/capacitor-social-login');
        await SocialLogin.logout({ provider: 'google' });
      } catch {}
    }
    await supabase.auth.signOut();
  }, []);

  const resetPassword = useCallback(async (email: string) => {
    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${window.location.origin}/reset-password`,
    });
    return { error: error as Error | null };
  }, []);

  const signInWithGoogle = useCallback(async () => {
    const isNative = Capacitor.isNativePlatform();

    if (Capacitor.getPlatform() === 'android') {
      // Android: seletor de conta nativo do sistema, sem abrir navegador
      // nem página do site. O idToken volta do Google e vira sessão do
      // Supabase na hora.
      try {
        await inicializarGoogleNativo();
        const { SocialLogin } = await import('@capgo/capacitor-social-login');
        const nonce = await criarNonce();
        const resultado = await SocialLogin.login({
          provider: 'google',
          options: { nonce: nonce.hash, style: 'standard' },
        });
        const idToken = resultado.result.responseType === 'online' ? resultado.result.idToken : null;
        if (!idToken) {
          return { error: new Error('O Google não retornou o token de login. Tente de novo.') };
        }
        const { error } = await supabase.auth.signInWithIdToken({
          provider: 'google',
          token: idToken,
          nonce: nonce.bruto,
        });
        if (error) return { error: error as Error };
        return { error: null };
      } catch (e) {
        console.error('[Google] login nativo falhou', e);
        return { error: erroGoogleNativo(e) };
      }
    }

    if (isNative) {
      // Login Google pelo navegador oficial do sistema, mesmo fluxo já
      // usado no Apple: Supabase gera a URL, o Custom Tab ou Safari View
      // Controller abre, e o retorno volta pelo deep link
      // br.com.vacatio.app://auth-callback, tratado no listener appUrlOpen.
      // Requer esse redirect liberado no Supabase em Authentication,
      // URL Configuration, Redirect URLs.
      try {
        const { data, error } = await supabase.auth.signInWithOAuth({
          provider: 'google',
          options: {
            redirectTo: 'br.com.vacatio.app://auth-callback',
            skipBrowserRedirect: true,
            queryParams: { prompt: 'select_account' },
          },
        });
        if (error) return { error: error as Error };
        if (!data?.url) return { error: new Error('Supabase não retornou URL do OAuth Google.') };
        await Browser.open({
          url: data.url,
          presentationStyle: 'popover',
          windowName: '_self',
        });
        return { error: null };
      } catch (e: any) {
        console.error('[Google] OAuth pelo navegador falhou', e);
        return { error: new Error(e?.message || 'Não consegui abrir o login com o Google.') };
      }
    }

    // Web fallback (OAuth redirect padrão)
    const { error } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: { 
        redirectTo: `${window.location.origin}${import.meta.env.BASE_URL || '/'}`,
        queryParams: { prompt: 'select_account' }
      },
    });
    return { error: error as Error | null };
  }, []);

  const signInWithApple = useCallback(async () => {
    const platform = Capacitor.getPlatform();

    if (platform === 'ios') {
      // iOS: usa o fluxo OAuth do Supabase via Browser (Safari View Controller).
      // O SocialLogin/Credential Manager foi removido pra não pedir biometria.
      try {
        const { data, error } = await supabase.auth.signInWithOAuth({
          provider: 'apple',
          options: {
            redirectTo: 'br.com.vacatio.app://auth-callback',
            skipBrowserRedirect: true,
          },
        });
        if (error) return { error: error as Error };
        if (!data?.url) return { error: new Error('Supabase não retornou URL do OAuth Apple.') };
        await Browser.open({
          url: data.url,
          presentationStyle: 'popover',
          windowName: '_self',
        });
        return { error: null };
      } catch (e: any) {
        console.error('[Apple/iOS] OAuth failed', e);
        return { error: new Error(e?.message || 'Não consegui entrar com a Apple.') };
      }
    }

    // Android: Apple não tem SDK nativo. Abrimos o fluxo OAuth do Supabase
    // DENTRO do app via Chrome Custom Tabs (@capacitor/browser). O callback
    // volta pelo deep link `br.com.vacatio.app://auth-callback?code=...`
    // que o listener `appUrlOpen` (linha ~123) troca por sessão e fecha
    // o Custom Tab. Isso evita a "saída" pro Chrome externo do Android.
    if (platform === 'android') {
      try {
        const { data, error } = await supabase.auth.signInWithOAuth({
          provider: 'apple',
          options: {
            redirectTo: 'br.com.vacatio.app://auth-callback',
            skipBrowserRedirect: true,
            queryParams: { prompt: 'login' },
          },
        });
        if (error) return { error: error as Error };
        if (!data?.url) return { error: new Error('Supabase não retornou URL do OAuth Apple.') };
        await Browser.open({
          url: data.url,
          presentationStyle: 'popover',
          windowName: '_self',
        });
        return { error: null };
      } catch (e: any) {
        console.error('[Apple/Android] in-app OAuth failed', e);
        return { error: new Error(e?.message || 'Não consegui abrir o login com a Apple.') };
      }
    }

    // Web fallback (OAuth redirect padrão) — requer Apple OAuth configurado no Supabase
    const { error } = await supabase.auth.signInWithOAuth({
      provider: 'apple',
      options: { redirectTo: `${window.location.origin}${import.meta.env.BASE_URL || '/'}` },
    });
    return { error: error as Error | null };
  }, []);


  return (
    <AuthContext.Provider value={{ user, session, loading, signIn, signUp, signInWithGoogle, signInWithApple, signOut, resetPassword }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
