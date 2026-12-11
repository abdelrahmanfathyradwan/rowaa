import type { WuiltMoney, WuiltProductVariant } from '@/types/wuilt';

export function formatMoney(
  money: WuiltMoney | null | undefined,
  locale: 'ar' | 'en' = 'ar'
): string {
  if (!money || typeof money.amount !== 'number' || !Number.isFinite(money.amount)) {
    return locale === 'ar' ? 'السعر عند الطلب' : 'Price on request';
  }

  const currency = money.currencyCode || 'EGP';
  try {
    return new Intl.NumberFormat(locale === 'ar' ? 'ar-EG' : 'en-US', {
      style: 'currency',
      currency,
      maximumFractionDigits: money.amount % 1 === 0 ? 0 : 2,
    }).format(money.amount);
  } catch {
    return `${money.amount} ${currency}`;
  }
}

export function getDiscountPercent(
  price: WuiltMoney | null | undefined,
  compareAtPrice: WuiltMoney | null | undefined
): number | null {
  if (!price || !compareAtPrice) return null;
  if (compareAtPrice.amount <= price.amount || compareAtPrice.amount <= 0) return null;
  return Math.round(((compareAtPrice.amount - price.amount) / compareAtPrice.amount) * 100);
}

export function isVariantInStock(variant: WuiltProductVariant): boolean {
  if (!variant.trackQuantity) return true;
  return (variant.quantity ?? 0) > 0;
}

export function getVariantDisplayLabel(
  variant: WuiltProductVariant,
  index: number,
  locale: 'ar' | 'en' = 'ar'
): string {
  const optionNames = (variant.selectedOptions ?? [])
    .map((sel) => sel.value?.name?.trim())
    .filter((name): name is string => Boolean(name));

  if (optionNames.length > 0) {
    return optionNames.join(' / ');
  }

  const rawTitle = variant.title?.trim();
  const looksLikeOpaqueId = Boolean(rawTitle && /^c[a-z0-9]{20,}$/i.test(rawTitle));
  if (rawTitle && !looksLikeOpaqueId && rawTitle !== 'Default Variant') {
    return rawTitle;
  }

  if (rawTitle === 'Default Variant') {
    return locale === 'ar' ? 'العبوة القياسية' : 'Standard';
  }

  return locale === 'ar' ? `خيار ${index + 1}` : `Option ${index + 1}`;
}
