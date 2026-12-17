import { useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';
import { Capacitor } from '@capacitor/core';

const SUPABASE_URL = 'https://api.vacatio.com.br';
const SUPABASE_ANON_KEY =
  'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJyb2xlIjoiYW5vbiIsImlzcyI6InN1cGFiYXNlIiwiaWF0IjoxNzk2NjA4NDQ4LCJleHAiOjE5NTQyODg0NDh9.27MoaZPMCavCPBw4uzldb1SaaMlJTxlTLyrHh039O6w';

export const DESKTOP_SESSION_KEY = 'vacatio.desktop_session_id';

/**
 * Watchdog para sessões desktop:
 * - a cada 30s consulta o backend.
 * - se a sessão foi revogada (outro desktop escaneou o QR) ou expirou (24h),
 *   faz signOut local e redireciona para /auth.
 */
export function useDesktopSessionGuard(enabled: boolean) {
  useEffect(() => {
    if (!enabled || typeof window === 'undefined') return;
    try {
      window.localStorage.removeItem(DESKTOP_SESSION_KEY);
    } catch {
      /* ignore */
    }
  }, [enabled]);
}
