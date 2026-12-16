import { useEffect, useRef } from 'react';
import { useLocation } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';

// Global presence state accessible by the admin monitor
let presenceState: Record<string, any[]> = {};

export function getPresenceState() {
  return presenceState;
}

const nomePresenca = (user: any) =>
  user?.user_metadata?.display_name ??
  user?.user_metadata?.full_name ??
  user?.user_metadata?.name ??
  user?.email?.split('@')[0] ??
  '';

// Foto do login (Google/Apple) viaja na presença: o Admin mostra a mesma foto
// do "Online hoje" sem depender de profiles.avatar_url, que fica vazio em
// muita conta Google.
const fotoPresenca = (user: any) =>
  user?.user_metadata?.avatar_url ?? user?.user_metadata?.picture ?? null;

const payloadPresenca = (user: any, route: string) => ({
  user_id: user.id,
  email: user.email ?? '',
  display_name: nomePresenca(user),
  avatar_url: fotoPresenca(user),
  current_route: route,
  online_at: new Date().toISOString(),
});

export function usePresenceTracker() {
  const { user } = useAuth();
  const location = useLocation();
  const channelRef = useRef<ReturnType<typeof supabase.channel> | null>(null);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const routeRef = useRef(location.pathname);

  // Keep routeRef in sync without re-running the channel effect
  useEffect(() => {
    routeRef.current = location.pathname;
  }, [location.pathname]);

  // Update presence track when route changes (without recreating channel)
  useEffect(() => {
    if (!user || !channelRef.current) return;
    channelRef.current.track(payloadPresenca(user, location.pathname));
  }, [location.pathname, user]);

  // Connect channel once per user session
  useEffect(() => {
    if (!user) return;

    const payload = payloadPresenca(user, routeRef.current);

    const channel = supabase.channel('online-users', {
      config: { presence: { key: user.id } },
    });

    channel
      .on('presence', { event: 'sync' }, () => {
        presenceState = channel.presenceState();
      })
      .subscribe(async (status) => {
        if (status === 'SUBSCRIBED') {
          await channel.track(payload);
        }
      });

    channelRef.current = channel;

    // Heartbeat: upsert activity log a cada 60s, pausado com a aba oculta.
    // A janela de online do Admin é de 5 minutos, então nada muda na tela.
    const upsert = () => {
      if (typeof document !== 'undefined' && document.visibilityState === 'hidden') return;
      supabase
        .from('user_activity_log')
        .upsert(
          {
            user_id: user.id,
            email: user.email ?? '',
            display_name: nomePresenca(user),
            current_route: routeRef.current,
            last_seen_at: new Date().toISOString(),
          },
          { onConflict: 'user_id' }
        )
        .then(({ error }) => {
          if (error) {
            console.error('[usePresenceTracker] Erro ao atualizar user_activity_log:', error);
          }
        });
    };

    upsert();
    intervalRef.current = setInterval(upsert, 60_000);

    // Voltar para a aba, focar a janela ou recuperar a rede renova a presença
    // na hora. Antes, aba oculta pausava o heartbeat e a pessoa sumia do
    // "online últimos 5m" mesmo com o aplicativo aberto, e ao voltar levava
    // até um minuto para reaparecer. Trava de 15s evita rajada de gravações.
    let lastUpsert = Date.now();
    const upsertThrottled = () => {
      if (Date.now() - lastUpsert < 15_000) return;
      lastUpsert = Date.now();
      upsert();
      channelRef.current?.track(payloadPresenca(user, routeRef.current));
    };
    const onVisibility = () => {
      if (document.visibilityState === 'visible') upsertThrottled();
    };
    document.addEventListener('visibilitychange', onVisibility);
    window.addEventListener('focus', upsertThrottled);
    window.addEventListener('online', upsertThrottled);

    return () => {
      document.removeEventListener('visibilitychange', onVisibility);
      window.removeEventListener('focus', upsertThrottled);
      window.removeEventListener('online', upsertThrottled);
      if (intervalRef.current) clearInterval(intervalRef.current);
      if (channelRef.current) {
        channelRef.current.untrack();
        supabase.removeChannel(channelRef.current);
        channelRef.current = null;
        presenceState = {};
      }
    };
  }, [user?.id]); // Only reconnect when user changes, not on every route change
}
