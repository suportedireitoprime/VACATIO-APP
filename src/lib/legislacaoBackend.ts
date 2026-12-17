// Backend externo (projeto "tlpxubeagmxapkysgobk") onde vivem TODAS as leis,
// artigos, súmulas, narrações e edge functions do Vade Mecum.
//
// IMPORTANTE: NÃO usar `import.meta.env.VITE_SUPABASE_URL` como fallback aqui.
// O `.env` deste projeto (App Cloud) aponta para o backend próprio do app
// (usuários, boards, dicionário...), que NÃO contém as tabelas
// `vade_mecum_leis` / `vade_mecum_artigos`. Se usarmos o env, as chamadas
// batem no projeto errado e voltam vazias (Constituição/Códigos sem artigos).
export const LEIS_SUPABASE_URL = 'https://api.vacatio.com.br';
export const LEIS_SUPABASE_PROJECT_ID = 'tlpxubeagmxapkysgobk';
export const LEIS_SUPABASE_ANON_KEY =
  'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJyb2xlIjoiYW5vbiIsImlzcyI6InN1cGFiYXNlIiwiaWF0IjoxNzk2NjA4NDQ4LCJleHAiOjE5NTQyODg0NDh9.27MoaZPMCavCPBw4uzldb1SaaMlJTxlTLyrHh039O6w';

import { createClient } from '@supabase/supabase-js';

export const leisAuthHeaders = () => ({
  apikey: LEIS_SUPABASE_ANON_KEY,
  Authorization: `Bearer ${LEIS_SUPABASE_ANON_KEY}`,
});

export const leisSupabase = createClient(LEIS_SUPABASE_URL, LEIS_SUPABASE_ANON_KEY, {
  auth: {
    persistSession: false,
    autoRefreshToken: false,
    detectSessionInUrl: false,
    // Chave propria evita o aviso de varias instancias GoTrueClient com a
    // mesma chave do cliente principal, mesmo sem persistir sessao aqui.
    storageKey: 'vacatio-leis-auth',
  }
});