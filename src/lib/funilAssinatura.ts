import { Capacitor } from '@capacitor/core';
import { supabase } from '@/integrations/supabase/client';
export type EtapaFunil='assinatura_tela'|'assinatura_plano_visto'|'assinatura_plano_clicado'|'assinatura_checkout'|'assinatura_pagamento_iniciado'|'assinatura_abandonou'|'assinatura_concluiu'|'assinatura_falhou';
const sid=()=>{try{let v=sessionStorage.getItem('vacatio:funil-sessao');if(!v){v=crypto.randomUUID();sessionStorage.setItem('vacatio:funil-sessao',v)}return v}catch{return 'sem-sessao'}};
export function registrarFunil(etapa:EtapaFunil,extra:Record<string,unknown>={}){
 const q=new URLSearchParams(location.search);
 const metadata={...extra,sessao:sid(),origem:q.get('utm_source')||q.get('origem')||document.referrer||'direto',campanha:q.get('utm_campaign')||'',aparelho:Capacitor.isNativePlatform()?Capacitor.getPlatform():(innerWidth<768?'web-mobile':'web-desktop'),largura:innerWidth};
 void supabase.auth.getUser().then(({data})=>supabase.from('app_events' as any).insert({event_name:etapa,user_id:data.user?.id??null,email:data.user?.email??null,metadata})).catch(()=>{});
}
