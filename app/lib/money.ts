export type Money = { amount: string; currencyCode: string };

/**
 * "$49.99" from an amount and currency code. Optimistic cart values can arrive
 * without a currency for a moment; they format as "" instead of throwing.
 */
export function formatMoney(amount: number | string, currencyCode: string | null | undefined, locale = "en-US") {
  const value = Number(amount);
  if (!currencyCode || !/^[A-Za-z]{3}$/.test(currencyCode) || !Number.isFinite(value)) return "";
  return new Intl.NumberFormat(locale, { style: "currency", currency: currencyCode }).format(value);
}
