import { Capacitor } from '@capacitor/core';
import { NativePurchases, PURCHASE_TYPE, type Product } from '@capgo/native-purchases';
import { supabase } from '@/integrations/supabase/client';

// IDs configurados no Google Play Console, em Monetizar, Assinaturas.
export const PRODUCT_IDS = {
  mensal: 'vade_mecum_mensal',
  anual: 'vade_mecum_anual',
  anual_parcelado: 'vade_mecum_anual',
} as const;

// Base plans configurados dentro de cada assinatura no Play Console.
export const PLAN_IDS = {
  mensal: 'mensal',
  anual: 'anual',
  anual_parcelado: 'anual-parcelado',
} as const;

// Oferta de teste gratuito do anual à vista. Mensal e parcelado não têm teste.
export const ANNUAL_TRIAL_OFFER_ID = 'trial-3-dias';

export type PlanId = keyof typeof PRODUCT_IDS;
export type PaywallPlanId = 'mensal' | 'anual';

export interface PlayProduct {
  /** ID do produto na Google Play, por exemplo vade_mecum_anual. */
  productId: string;
  /** Base plan desta linha, por exemplo anual. */
  basePlanId: string;
  /** Oferta promocional desta linha. Null na linha do base plan sem oferta. */
  offerId: string | null;
  /** Token da oferta exata devolvida nesta consulta. Não guardar entre consultas. */
  offerToken?: string;
  title: string;
  description: string;
  /** Preço recorrente numérico devolvido pela loja. */
  price: number;
  /** Preço recorrente formatado pela loja, por exemplo R$ 89,90. */
  priceString: string;
  currencyCode: string;
  /** True somente quando esta linha é a oferta de 3 dias grátis do anual. */
  hasFreeTrial: boolean;
  trialDays: number | null;
}

export const FALLBACK_PRICES: Record<PaywallPlanId, { value: number; label: string }> = {
  mensal: { value: 19.9, label: 'R$ 19,90' },
  anual: { value: 89.9, label: 'R$ 89,90' },
};

/**
 * Billing nativo ligado somente no Android instalado.
 * Web e desktop continuam no checkout Asaas. iOS mantém o comportamento
 * anterior desta frente, sem compra nativa nova.
 */
export function isBillingAvailable() {
  return Capacitor.isNativePlatform() && Capacitor.getPlatform() === 'android';
}

function trialDaysFromProduct(product: Product): number | null {
  const intro = product.introductoryPrice;
  if (!intro || intro.price !== 0) return null;
  const period = intro.subscriptionPeriod;
  if (!period) return null;
  if (period.unitString === 'day') return period.numberOfUnits;
  // Unidade 0 é dia nas definições atuais do plugin. O unitString acima é a
  // fonte preferida, este retorno cobre respostas antigas sem unitString.
  if (!period.unitString && period.unit === 0) return period.numberOfUnits;
  return null;
}

export function mapPlayProduct(product: Product): PlayProduct {
  const productId = product.planIdentifier ?? product.identifier;
  const basePlanId = product.identifier;
  const offerId = product.offerId ?? null;
  const trialDays = trialDaysFromProduct(product);
  return {
    productId,
    basePlanId,
    offerId,
    offerToken: product.offerToken,
    title: product.title,
    description: product.description,
    price: product.price,
    priceString: product.priceString,
    currencyCode: product.currencyCode,
    hasFreeTrial:
      productId === PRODUCT_IDS.anual &&
      basePlanId === PLAN_IDS.anual &&
      offerId === ANNUAL_TRIAL_OFFER_ID &&
      trialDays === 3,
    trialDays,
  };
}

export function selectBasePlanOffer(
  products: PlayProduct[],
  plan: PlanId,
): PlayProduct | undefined {
  return products.find(
    (product) =>
      product.productId === PRODUCT_IDS[plan] &&
      product.basePlanId === PLAN_IDS[plan] &&
      !product.offerId,
  );
}

export function selectAnnualTrialOffer(products: PlayProduct[]): PlayProduct | undefined {
  return products.find((product) => product.hasFreeTrial && !!product.offerToken);
}

/**
 * Linha que deve ser exibida e comprada para cada plano da tela.
 * No anual, a oferta de teste só entra se a Google a devolveu para esta
 * conta. Sem oferta devolvida, usa a linha do base plan e a tela não
 * promete teste.
 */
export function selectPaywallOffer(
  products: PlayProduct[],
  plan: PaywallPlanId,
): PlayProduct | undefined {
  if (plan === 'anual') {
    return selectAnnualTrialOffer(products) ?? selectBasePlanOffer(products, 'anual');
  }
  return selectBasePlanOffer(products, 'mensal');
}

let listenerRegistered = false;
let purchasedCallback: (() => void) | undefined;

/** Inicializa o listener de transações da Google Play. */
export async function initBilling(onPurchased?: () => void): Promise<void> {
  if (!isBillingAvailable()) return;
  if (onPurchased) purchasedCallback = onPurchased;
  if (listenerRegistered) return;

  await NativePurchases.addListener('transactionUpdated', async (transaction) => {
    const token =
      transaction?.purchaseToken ??
      (transaction as any)?.transactionId ??
      (transaction as any)?.transactionIdentifier ??
      transaction?.receipt;
    const productId = transaction?.productIdentifier;
    if (token && productId) {
      const result = await validateWithServer(productId, token, 'android');
      if (result.ok) purchasedCallback?.();
    }
  });

  listenerRegistered = true;
}

export async function getProducts(): Promise<PlayProduct[]> {
  if (!isBillingAvailable()) return [];
  const { products } = await NativePurchases.getProducts({
    productIdentifiers: [PRODUCT_IDS.mensal, PRODUCT_IDS.anual],
    productType: PURCHASE_TYPE.SUBS,
  });
  return (products ?? []).map(mapPlayProduct);
}

export interface PurchaseResult {
  ok: boolean;
  error?: string;
  /** True quando a pessoa fechou a folha da Google sem concluir. */
  cancelled?: boolean;
  product?: PlayProduct;
}

/** Traduz erro técnico da loja para português claro, sem vazar mensagem crua. */
export function friendlyBillingError(error: any): string {
  const text = `${error?.code ?? ''} ${error?.message ?? error ?? ''}`.toLowerCase();
  if (text.includes('not purchased') || text.includes('item_not_owned') || text.includes('not owned'))
    return 'A compra não foi concluída na Google Play. Nenhum valor foi cobrado, tente de novo.';
  if (text.includes('already owned') || text.includes('item_already_owned'))
    return 'Você já tem esta assinatura ativa nesta conta da Google Play. Toque em Restaurar compras.';
  if (text.includes('network') || text.includes('timeout') || text.includes('unavailable') || text.includes('service_disconnected'))
    return 'A Google Play não respondeu agora. Confira a conexão e tente de novo.';
  if (text.includes('payment') || text.includes('declined') || text.includes('billing_unavailable'))
    return 'A forma de pagamento foi recusada pela Google Play. Confira o cartão na loja e tente de novo.';
  if (text.includes('cancel'))
    return 'Compra cancelada. Nenhum valor foi cobrado.';
  return 'Não foi possível concluir a compra agora. Tente de novo em instantes.';
}

function isUserCancellation(error: any): boolean {
  const text = `${error?.code ?? ''} ${error?.message ?? error ?? ''}`.toLowerCase();
  return text.includes('cancel') || text.includes('user_canceled') || text.includes('user cancelled');
}

/**
 * Compra usando a linha exata exibida na tela.
 * A documentação atual do plugin manda passar o offerToken da mesma
 * consulta de getProducts para cobrar a oferta exibida. planIdentifier
 * sozinho escolheria a primeira oferta que a Play devolvesse para o plano.
 */
export async function purchaseOffer(offer: PlayProduct): Promise<PurchaseResult> {
  if (!isBillingAvailable()) {
    return { ok: false, error: 'Compras pela Google só funcionam no aplicativo Android instalado.' };
  }
  try {
    const transaction = await NativePurchases.purchaseProduct({
      productIdentifier: offer.productId,
      planIdentifier: offer.basePlanId,
      offerToken: offer.offerToken,
      productType: PURCHASE_TYPE.SUBS,
    });
    const token =
      transaction?.purchaseToken ??
      (transaction as any)?.transactionId ??
      (transaction as any)?.transactionIdentifier ??
      transaction?.receipt;
    if (!token) {
      return { ok: false, error: 'A Google não devolveu o comprovante da compra.', product: offer };
    }
    const validation = await validateWithServer(offer.productId, token, 'android');
    if (!validation.ok) {
      return { ok: false, error: validation.error ?? 'Falha ao validar a compra.', product: offer };
    }
    return { ok: true, product: offer };
  } catch (error: any) {
    if (isUserCancellation(error)) return { ok: false, cancelled: true, product: offer };
    return { ok: false, error: friendlyBillingError(error), product: offer };
  }
}

/** Compatibilidade com chamadas antigas por plano. Consulta ofertas novas. */
export async function purchase(plan: PlanId): Promise<PurchaseResult> {
  if (!isBillingAvailable()) {
    return { ok: false, error: 'Compras pela Google só funcionam no aplicativo Android instalado.' };
  }
  try {
    const products = await getProducts();
    const offer =
      plan === 'anual_parcelado'
        ? selectBasePlanOffer(products, 'anual_parcelado')
        : selectPaywallOffer(products, plan);
    if (!offer) return { ok: false, error: 'Plano não encontrado na Google Play.' };
    return purchaseOffer(offer);
  } catch (error: any) {
    return { ok: false, error: friendlyBillingError(error) };
  }
}

export async function restorePurchases(): Promise<{ ok: boolean; restored: number; error?: string }> {
  if (!isBillingAvailable()) {
    return { ok: false, restored: 0, error: 'Só disponível no aplicativo Android instalado.' };
  }
  try {
    await NativePurchases.restorePurchases();
    const { purchases } = await NativePurchases.getPurchases({ productType: PURCHASE_TYPE.SUBS });
    let restored = 0;
    for (const purchaseItem of purchases ?? []) {
      const token =
        purchaseItem.purchaseToken ??
        (purchaseItem as any).transactionId ??
        (purchaseItem as any).transactionIdentifier ??
        purchaseItem.receipt;
      if (token && purchaseItem.productIdentifier) {
        const result = await validateWithServer(purchaseItem.productIdentifier, token, 'android');
        if (result.ok) restored += 1;
      }
    }
    return { ok: true, restored };
  } catch (error: any) {
    return { ok: false, restored: 0, error: friendlyBillingError(error) };
  }
}

export async function openManageSubscriptions(): Promise<void> {
  if (!isBillingAvailable()) return;
  await NativePurchases.manageSubscriptions();
}

// Deduplica validate-purchase quando o listener e o retorno direto da
// compra disparam para o mesmo token quase ao mesmo tempo.
const inflightValidations = new Map<string, Promise<{ ok: boolean; error?: string }>>();

async function validateWithServer(
  productId: string,
  purchaseToken: string,
  platform: 'ios' | 'android' = 'android',
) {
  const key = `${platform}:${purchaseToken}`;
  const existing = inflightValidations.get(key);
  if (existing) return existing;
  const promise = (async () => {
    const { data, error } = await supabase.functions.invoke('validate-purchase', {
      body: { productId, purchaseToken, platform },
    });
    if (error) return { ok: false, error: 'A compra foi feita, mas a ativação demorou. Feche e abra o aplicativo, o Premium entra sozinho.' };
    if (!data?.success) return { ok: false, error: 'A compra foi feita, mas a ativação demorou. Feche e abra o aplicativo, o Premium entra sozinho.' };
    return { ok: true };
  })();
  inflightValidations.set(key, promise);
  setTimeout(() => inflightValidations.delete(key), 30_000);
  return promise;
}
