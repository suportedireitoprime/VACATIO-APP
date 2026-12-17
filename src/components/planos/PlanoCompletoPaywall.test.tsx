import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import PlanoCompletoPaywall from './PlanoCompletoPaywall';
import type { PlayProduct } from '@/lib/billing';

const subState = vi.hoisted(() => ({ current: {} as Record<string, unknown> }));

vi.mock('react-router-dom', () => ({ useNavigate: () => vi.fn() }));
vi.mock('@/hooks/useAuth', () => ({
  useAuth: () => ({ session: { user: { id: 'u1' } } }),
}));
vi.mock('@/hooks/useSubscription', () => ({
  useSubscription: () => subState.current,
}));
vi.mock('@/lib/analyticsEvents', () => ({ track: vi.fn() }));
vi.mock('@/lib/funilAssinatura', () => ({ registrarFunil: vi.fn() }));
vi.mock('@/lib/nativeHaptics', () => ({ haptic: { selection: vi.fn() } }));
vi.mock('sonner', () => ({ toast: { success: vi.fn(), error: vi.fn(), info: vi.fn() } }));

const baseSub = {
  isPremium: false,
  loading: false,
  plano: null,
  expiresAt: null,
  startedAt: null,
  source: null,
  status: null,
  isAdminOverride: false,
  autoRenewing: null,
  isInTrial: false,
  trialEndsAt: null,
  refresh: vi.fn(),
};

function product(overrides: Partial<PlayProduct>): PlayProduct {
  return {
    productId: 'vade_mecum_anual',
    basePlanId: 'anual',
    offerId: null,
    offerToken: 'token',
    title: 'Vacatio Premium Anual',
    description: '',
    price: 89.9,
    priceString: 'R$ 89,90',
    currencyCode: 'BRL',
    hasFreeTrial: false,
    trialDays: null,
    ...overrides,
  };
}

const trialProducts = [
  product({ offerId: 'trial-3-dias', hasFreeTrial: true, trialDays: 3 }),
  product({
    productId: 'vade_mecum_mensal',
    basePlanId: 'mensal',
    price: 19.9,
    priceString: 'R$ 19,90',
  }),
];

describe('PlanoCompletoPaywall estados', () => {
  it('assinante ativo vê tela de assinante, sem oferta', () => {
    subState.current = {
      ...baseSub,
      isPremium: true,
      plano: 'vade_mecum_anual',
      expiresAt: new Date(Date.now() + 300 * 24 * 3600 * 1000).toISOString(),
      source: 'play',
      status: 'SUBSCRIPTION_STATE_ACTIVE',
    };
    render(<PlanoCompletoPaywall onClose={() => {}} trackFunnel={false} />);
    expect(screen.getByText('Você já é Premium')).toBeTruthy();
    expect(screen.getByText('Premium Anual')).toBeTruthy();
    expect(screen.getByText('Assinatura ativa')).toBeTruthy();
    expect(screen.getByText(/Válido até/)).toBeTruthy();
    expect(screen.queryByText(/Iniciar 3 dias gratuitos/)).toBeNull();
    expect(screen.queryByText(/Assinar anual/)).toBeNull();
  });

  it('teste em andamento mostra tempo restante, cobrança e cancelar na loja', () => {
    const end = new Date(Date.now() + 2 * 24 * 3600 * 1000 + 5 * 3600 * 1000);
    subState.current = {
      ...baseSub,
      isPremium: true,
      plano: 'vade_mecum_anual',
      expiresAt: end.toISOString(),
      source: 'play',
      status: 'SUBSCRIPTION_STATE_ACTIVE',
      isInTrial: true,
      trialEndsAt: end.toISOString(),
    };
    render(<PlanoCompletoPaywall onClose={() => {}} trackFunnel={false} />);
    expect(screen.getByText('Teste gratuito ativo')).toBeTruthy();
    expect(screen.getByText(/Tempo de teste restante/)).toBeTruthy();
    expect(screen.getByText(/2 dias/)).toBeTruthy();
    expect(screen.getByText(/Primeira cobrança/)).toBeTruthy();
    expect(screen.getByText(/Cancelar ou gerenciar na Google Play/)).toBeTruthy();
  });

  it('sem assinatura e com oferta elegível, botão inicia o teste e áudio toca do R2', () => {
    subState.current = { ...baseSub };
    const { container } = render(
      <PlanoCompletoPaywall onClose={() => {}} trackFunnel={false} previewProducts={trialProducts} />,
    );
    expect(screen.getByText('Iniciar 3 dias gratuitos')).toBeTruthy();
    expect(screen.getByText(/depois R\$ 89,90 por ano/)).toBeTruthy();
    const audio = container.querySelector('audio');
    expect(audio?.getAttribute('src')).toBe(
      'https://pub-0c1a0e4ebbdd44dfa883dd36c269f19f.r2.dev/premium/premium-beneficios.mp3',
    );
    expect(screen.getByLabelText('Ouvir os benefícios do Premium')).toBeTruthy();
  });

  it('sem oferta elegível não promete teste', () => {
    subState.current = { ...baseSub };
    render(
      <PlanoCompletoPaywall
        onClose={() => {}}
        trackFunnel={false}
        previewProducts={[product({}), trialProducts[1]]}
      />,
    );
    expect(screen.getByText('Assinar anual por R$ 89,90')).toBeTruthy();
    expect(screen.queryByText('Iniciar 3 dias gratuitos')).toBeNull();
  });
});
