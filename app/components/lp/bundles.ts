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
 * price. Matches what Shopify's percentage automatic discounts charge: the discount
 * is taken per unit and rounded down to the cent ($49.99 at 10% off = $45.00 each).
 * Checked against the live cart: 2 → $90.00, 3 → $127.50.
 */
export function bundleOffers(tiers: BundleTier[], variant: LpVariant): BundleOffer[] {
  const priceCents = Math.round(Number.parseFloat(variant.price.amount) * 100);
  const price = priceCents / 100;
  const compareAt = variant.compareAtPrice ? Number.parseFloat(variant.compareAtPrice.amount) : null;
  const regular = compareAt && compareAt > price ? compareAt : price;
  return tiers.map((tier) => {
    const discountCents = Math.floor((priceCents * tier.discountPercent) / 100 + 1e-9);
    const eachCents = priceCents - discountCents;
    const each = eachCents / 100;
    const saving = regular - each;
    return {
      ...tier,
      each,
      wasTotal: saving > 0.004 ? regular * tier.quantity : null,
      savePercent: saving > 0.004 ? Math.round((saving / regular) * 100) : null,
      total: (eachCents * tier.quantity) / 100,
      currencyCode: variant.price.currencyCode,
    };
  });
}
