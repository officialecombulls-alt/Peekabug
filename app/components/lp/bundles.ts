import type { BundleTier } from "~/lib/lp-config";

export type LpVariant = {
  id: string;
  title: string;
  price: { amount: string; currencyCode: string };
  compareAtPrice?: { amount: string; currencyCode: string } | null;
};

export type BundleOffer = BundleTier & {
  /** Price per camera after the bundle discount. */
  each: number;
  /** Regular total (quantity × compare-at, else × price); null when there is no saving to show. */
  wasTotal: number | null;
  /** Whole-percent saving against the regular price; null when there is none. */
  savePercent: number | null;
  total: number;
  currencyCode: string;
};

/**
 * Display prices per tier from the variant's Storefront API price and compare-at
 * price. Shopify's automatic discounts charge the same amounts at checkout.
 */
export function bundleOffers(tiers: BundleTier[], variant: LpVariant): BundleOffer[] {
  const price = Number.parseFloat(variant.price.amount);
  const compareAt = variant.compareAtPrice ? Number.parseFloat(variant.compareAtPrice.amount) : null;
  const regular = compareAt && compareAt > price ? compareAt : price;
  return tiers.map((tier) => {
    const each = Math.round(price * (1 - tier.discountPercent / 100) * 100) / 100;
    const saving = regular - each;
    return {
      ...tier,
      each,
      wasTotal: saving > 0.004 ? regular * tier.quantity : null,
      savePercent: saving > 0.004 ? Math.round((saving / regular) * 100) : null,
      total: Math.round(each * tier.quantity * 100) / 100,
      currencyCode: variant.price.currencyCode,
    };
  });
}
