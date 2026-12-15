import { useCallback, useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { useLocation, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Mail, Phone, Calendar, LogIn, Shield, LogOut, X } from 'lucide-react';
import { AppHeader } from '@/components/layout/AppHeader';
import { useAuth } from '@/hooks/useAuth';
import { useSubscription } from '@/hooks/useSubscription';
import { supabase } from '@/integrations/supabase/client';
import { PerfilHero } from '@/components/perfil/PerfilHero';
import { PlanoCard } from '@/components/perfil/PlanoCard';
import { AtuacaoCard } from '@/components/perfil/AtuacaoCard';
import { InfoRow } from '@/components/perfil/InfoRow';
import { ExcluirContaButton } from '@/components/perfil/ExcluirContaButton';

const planoLabel = (plano: string | null, source: 'play' | 'apple' | 'asaas' | null) => {
  if (!plano) return { titulo: 'Gratuito', desc: 'Acesso limitado — 3 usos/mês em recursos premium.', tag: 'FREE' };
  const p = plano.toLowerCase();
  const via = source === 'play' ? 'Google Play' : source === 'apple' ? 'App Store' : 'Asaas';
  if (p.includes('anual') || p.includes('year')) return { titulo: 'Premium Anual', desc: `Renovação anual via ${via}.`, tag: 'ANUAL' };
  if (p.includes('mensal') || p.includes('month')) return { titulo: 'Premium Mensal', desc: `Renovação mensal via ${via}.`, tag: 'MENSAL' };
  return { titulo: 'Premium', desc: `Ativa via ${via}.`, tag: 'PRO' };
};

const providerName: Record<string, string> = {
  google: 'Conta Google', apple: 'Conta Apple', email: 'E-mail e senha',
};

const Perfil = () => {
  const { user, signOut } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [isDesktop, setIsDesktop] = useState(() => typeof window !== 'undefined' && window.matchMedia('(min-width: 1024px)').matches);
  const [saindo, setSaindo] = useState(false);

  useEffect(() => {
    const mql = window.matchMedia('(min-width: 1024px)');
    const onChange = () => setIsDesktop(mql.matches);
    onChange();
    mql.addEventListener('change', onChange);
    return () => mql.removeEventListener('change', onChange);
  }, []);

  const fechar = useCallback(() => {
    if (location.key !== 'default') navigate(-1);
    else navigate('/');
  }, [location.key, navigate]);

  useEffect(() => {
    if (!isDesktop) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') fechar(); };
    const overflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = overflow;
      window.removeEventListener('keydown', onKey);
    };
  }, [fechar, isDesktop]);

  const handleSignOut = async () => {
    setSaindo(true);
    try {
      await signOut();
      navigate('/auth');
    } finally { setSaindo(false); }
  };
  const sub = useSubscription();

  const [profile, setProfile] = useState<{ perfil_tipos?: string[]; perfil_contexto?: string | null } | null>(null);
  const [displayName, setDisplayName] = useState(
    user?.user_metadata?.display_name || user?.user_metadata?.full_name || user?.email?.split('@')[0] || 'Usuário',
  );

  useEffect(() => {
    if (!user) return;
    (async () => {
      const { data } = await supabase
        .from('profiles')
        .select('perfil_tipos, perfil_contexto')
        .eq('id', user.id)
        .maybeSingle();
      setProfile(data as any);
    })();
  }, [user]);

  if (!user) return null;

  const email = user.email || '';
  const phone = user.phone || (user.user_metadata?.phone as string | undefined) || '';
  const avatarUrl =
    (user.user_metadata?.avatar_url as string | undefined) ||
    (user.user_metadata?.picture as string | undefined);
  const createdAt = user.created_at ? new Date(user.created_at).toLocaleDateString('pt-BR') : '—';
  const lastSignIn = user.last_sign_in_at
    ? new Date(user.last_sign_in_at).toLocaleString('pt-BR', { dateStyle: 'short', timeStyle: 'short' })
    : '—';
  const provider = (user.app_metadata?.provider as string | undefined) || 'email';
  const emailConfirmed = !!user.email_confirmed_at;

  const perfilTiposSel: string[] = profile?.perfil_tipos ?? [];
  const plano = planoLabel(sub.plano, sub.source);
  const expira = sub.expiresAt ? new Date(sub.expiresAt).toLocaleDateString('pt-BR') : null;

  const conteudo = (
      <div className={isDesktop
        ? 'px-8 pt-1 pb-7 w-full lg:grid lg:grid-cols-2 lg:gap-4 lg:items-start'
        : 'px-4 pt-2 pb-4 space-y-5 max-w-lg mx-auto'}>
        <div className="lg:col-span-2"><PerfilHero
          userId={user.id}
          displayName={displayName}
          avatarUrl={avatarUrl}
          isPremium={sub.isPremium}
          provider={provider}
          emailConfirmed={emailConfirmed}
          contexto={profile?.perfil_contexto}
          onNameChange={setDisplayName}
        /></div>

        <PlanoCard
          isPremium={sub.isPremium}
          loading={sub.loading}
          titulo={plano.titulo}
          desc={plano.desc}
          tag={plano.tag}
          expira={expira}
        />

        <AtuacaoCard
          userId={user.id}
          selected={perfilTiposSel}
          onChange={(next, contexto) => setProfile((prev) => ({ ...(prev ?? {}), perfil_tipos: next, perfil_contexto: contexto }))}
        />

        <div className="space-y-2.5 lg:col-span-2 lg:grid lg:grid-cols-2 lg:gap-2.5 lg:space-y-0">
          <InfoRow icon={Mail} label="E-mail" value={email} badge={emailConfirmed ? 'Verificado' : undefined} />
          {phone && <InfoRow icon={Phone} label="Telefone" value={phone} />}
          <InfoRow icon={Calendar} label="Membro desde" value={createdAt} />
          <InfoRow icon={LogIn} label="Último acesso" value={lastSignIn} />
          <InfoRow icon={Shield} label="Autenticação" value={providerName[provider] ?? 'E-mail e senha'} />
        </div>

        {provider === 'google' && !phone && (
          <p className="text-[11px] text-muted-foreground/80 font-body text-center px-4 leading-relaxed lg:col-span-2">
            O login do Google compartilha apenas nome, e-mail e foto de perfil. Telefone e outras informações precisam ser preenchidas manualmente.
          </p>
        )}

        <div className={isDesktop ? 'pt-1 lg:col-span-2 grid grid-cols-2 gap-3' : 'pt-4'}>
          {isDesktop && (
            <button
              type="button"
              onClick={handleSignOut}
              disabled={saindo}
              className="h-11 rounded-xl border border-border bg-card hover:border-primary/50 text-foreground font-medium flex items-center justify-center gap-2 transition-colors disabled:opacity-60"
            >
              <LogOut className="w-4 h-4 text-primary" />
              {saindo ? 'Saindo...' : 'Sair da conta'}
            </button>
          )}
          <ExcluirContaButton />
        </div>
      </div>
  );

  if (!isDesktop) {
    return (
      <div className="min-h-dvh bg-background pb-[calc(5.5rem+var(--sai-bottom))]">
        <AppHeader title="Meu Perfil" />
        {conteudo}
      </div>
    );
  }

  return createPortal(
    <div className="fixed inset-0 z-[1100]" role="dialog" aria-modal="true" aria-label="Meu Perfil">
      <motion.button
        type="button"
        aria-label="Fechar perfil"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        onClick={fechar}
        className="absolute inset-0 w-full h-full bg-black/70 backdrop-blur-md cursor-default"
      />
      <motion.div
        initial={{ x: '-50%', y: '100%' }}
        animate={{ x: '-50%', y: 0 }}
        transition={{ type: 'tween', duration: 0.28, ease: [0.32, 0.72, 0, 1] }}
        className="absolute left-1/2 bottom-0 w-[min(940px,calc(100vw-3rem))] max-h-[92dvh] bg-background border border-border border-b-0 rounded-t-[28px] shadow-2xl overflow-hidden flex flex-col"
      >
        <div className="relative shrink-0 px-8 pt-3 pb-2 border-b border-border/60">
          <div className="mx-auto w-11 h-1.5 rounded-full bg-muted-foreground/40" />
          <div className="mt-2 flex items-center justify-between">
            <h1 className="font-display text-lg font-bold text-foreground">Meu Perfil</h1>
            <button
              type="button"
              onClick={fechar}
              aria-label="Fechar"
              className="w-10 h-10 rounded-full bg-muted/60 hover:bg-muted flex items-center justify-center transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>
        <div className="overflow-y-auto overscroll-contain">
          {conteudo}
        </div>
      </motion.div>
    </div>,
    document.body,
  );
};

export default Perfil;
