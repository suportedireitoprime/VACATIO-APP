import { describe, expect, it } from 'vitest';
import {
  mapPlayProduct,
  selectAnnualTrialOffer,
  selectPaywallOffer,
  friendlyBillingError,
  type PlayProduct,
} from './billing';

function product(overrides: Partial<PlayProduct>): PlayProduct {
  return {
    productId: 'vade_mecum_anual',
    basePlanId: 'anual',
    offerId: null,
    offerToken: 'token-base',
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

describe('seleção de ofertas da Google Play', () => {
  it('usa a oferta trial-3-dias do anual quando a loja a devolve', () => {
    const base = product({});
    const trial = product({
      offerId: 'trial-3-dias',
      offerToken: 'token-trial',
      hasFreeTrial: true,
      trialDays: 3,
    });
    expect(selectAnnualTrialOffer([base, trial])?.offerToken).toBe('token-trial');
    expect(selectPaywallOffer([base, trial], 'anual')?.offerId).toBe('trial-3-dias');
  });

  it('não promete teste quando a loja não devolve a oferta', () => {
    const base = product({});
    expect(selectAnnualTrialOffer([base])).toBeUndefined();
    expect(selectPaywallOffer([base], 'anual')?.hasFreeTrial).toBe(false);
  });

  it('mensal usa só o base plan mensal, sem oferta', () => {
    const mensal = product({
      productId: 'vade_mecum_mensal',
      basePlanId: 'mensal',
      price: 19.9,
      priceString: 'R$ 19,90',
    });
    const ofertaAntiga = product({
      productId: 'vade_mecum_mensal',
      basePlanId: 'mensal',
      offerId: 'trial-3-dias',
      offerToken: 'token-antigo',
    });
    expect(selectPaywallOffer([ofertaAntiga, mensal], 'mensal')?.offerToken).toBe('token-base');
  });

  it('reconhece a linha de teste pelo formato do plugin', () => {
    const mapped = mapPlayProduct({
      identifier: 'anual',
      planIdentifier: 'vade_mecum_anual',
      offerId: 'trial-3-dias',
      offerToken: 'token-trial',
      title: 'Vacatio Premium Anual',
      description: '',
      price: 89.9,
      priceString: 'R$ 89,90',
      currencyCode: 'BRL',
      currencySymbol: 'R$',
      isFamilyShareable: false,
      subscriptionGroupIdentifier: '',
      introductoryPrice: {
        identifier: 'trial-3-dias',
        type: 0,
        price: 0,
        priceString: 'R$ 0,00',
        currencySymbol: 'R$',
        currencyCode: 'BRL',
        paymentMode: 2,
        numberOfPeriods: 1,
        subscriptionPeriod: { numberOfUnits: 3, unit: 0, unitString: 'day' },
      },
      discounts: [],
    } as any);
    expect(mapped.hasFreeTrial).toBe(true);
    expect(mapped.trialDays).toBe(3);
  });
});

describe('erro de compra em português', () => {
  it('traduz o erro cru da loja', () => {
    const msg = friendlyBillingError(new Error('Purchase is not purchased'));
    expect(msg).toContain('não foi concluída');
    expect(msg.toLowerCase()).not.toContain('purchase');
  });

  it('assinatura já ativa orienta restaurar', () => {
    expect(friendlyBillingError({ code: 'ITEM_ALREADY_OWNED' })).toContain('Restaurar compras');
  });

  it('erro desconhecido vira mensagem genérica em português', () => {
    expect(friendlyBillingError(new Error('boom xyz'))).toContain('Tente de novo');
  });
});
