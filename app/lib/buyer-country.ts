import { Cache, gql } from "@shopify/hydrogen";

import type { RequestStorefrontClient } from "~/lib/storefront";

/**
 * Gives a new cart the shopper's country, so Shopify checkout preselects it.
 * Without one, checkout opens on the country the store is registered in.
 *
 * Hydrogen's cart handlers (/api/cart) create the cart without a country, so
 * root middleware calls this right after the request that created it. It uses
 * Oxygen's `oxygen-buyer-country` header when that country has an active Shopify
 * market; otherwise (or with no header) the store's default country. For a
 * country with no market Shopify would mark the lines sold out.
 */

const MARKET_COUNTRIES_QUERY = gql(`
  query BuyerCountryMarkets {
    localization {
      availableCountries {
        isoCode
      }
    }
  }
`);

const CART_COUNTRY_MUTATION = gql(`
  mutation CartBuyerCountry($cartId: ID!, $countryCode: CountryCode!) {
    cartBuyerIdentityUpdate(cartId: $cartId, buyerIdentity: { countryCode: $countryCode }) {
      cart {
        id
        totalQuantity
      }
      userErrors {
        message
      }
    }
  }
`);

type CountryCode = RequestStorefrontClient["locale"]["country"];

/** Oxygen's `oxygen-buyer-country` header, when it holds a real two-letter code (Tor exits report "T1"). */
function getBuyerCountry(request: Request): string | null {
  const country = request.headers.get("oxygen-buyer-country")?.trim().toUpperCase();
  return country && /^[A-Z]{2}$/.test(country) && country !== "T1" && country !== "XX" ? country : null;
}

/** The cart ID from a `cart=<token>` Set-Cookie on the cart handler's response. */
function getNewCartId(response: Response): string | null {
  const setCookie = response.headers.get("set-cookie");
  const token = setCookie?.match(/(?:^|[,\s])cart=([^;,]+)/)?.[1];
  if (!token) return null;
  try {
    return `gid://shopify/Cart/${decodeURIComponent(token)}`;
  } catch {
    return null;
  }
}

/** True for the /api/cart request that creates a cart: a POST with no cart cookie yet. */
export function createsCart(request: Request): boolean {
  if (request.method !== "POST" || new URL(request.url).pathname !== "/api/cart") return false;
  return !/(?:^|;\s*)cart=[^;]+/.test(request.headers.get("cookie") ?? "");
}

/** Sets the shopper's country on the cart the response just created. Never throws. */
export async function setNewCartCountry(request: Request, response: Response, storefrontClient: RequestStorefrontClient) {
  try {
    const cartId = getNewCartId(response);
    if (!cartId) return;

    // Always set a country: a cart without one opens checkout on the store's registered country.
    const defaultCountry = storefrontClient.locale.country;
    const country = getBuyerCountry(request);
    let countryCode = defaultCountry;
    if (country && country !== defaultCountry) {
      const markets = await storefrontClient.graphql(MARKET_COUNTRIES_QUERY, { cache: Cache.long() });
      const hasMarket = markets.data?.localization.availableCountries.some(({ isoCode }) => isoCode === country);
      if (hasMarket) countryCode = country as CountryCode;
    }

    const result = await storefrontClient.graphql(CART_COUNTRY_MUTATION, { variables: { cartId, countryCode } });
    const payload = result.data?.cartBuyerIdentityUpdate;
    // Safety net: if the shopper's country still emptied the cart, go back to the store's default.
    if (countryCode !== defaultCountry && (payload?.userErrors.length || !payload?.cart?.totalQuantity)) {
      await storefrontClient.graphql(CART_COUNTRY_MUTATION, { variables: { cartId, countryCode: defaultCountry } });
    }
  } catch (error) {
    console.error("Could not set the cart's country", error);
  }
}
