import {
  type CacheInstance,
  type CachingStrategy,
  createShopifyRequestContext,
  createStorefrontClient,
  defineShopifyI18n,
  type PublicStorefrontClient,
  type RequestScopedPrivateStorefrontClient,
  type ShopifyRequestContext,
} from "@shopify/hydrogen";
import { createContext } from "react-router";

// Carry the per-call `cache` option through the client type so `Cache.long()` call sites typecheck.
type CacheOptions = { cache?: CachingStrategy };

export type RequestStorefrontClient =
  | RequestScopedPrivateStorefrontClient<CacheOptions>
  | PublicStorefrontClient<CacheOptions>;

export const envContext = createContext<Env>();
export const storefrontClientContext = createContext<RequestStorefrontClient>();
export const storefrontRequestContext = createContext<ShopifyRequestContext>();

export const i18n = defineShopifyI18n({ defaultLocale: { country: "US", language: "EN" } });

/** True when the app reads the tokenless mock.shop demo catalog instead of a real store. */
export function isMockShop(env: Env) {
  return env.MOCK_SHOP === "1" || !env.PUBLIC_STORE_DOMAIN;
}

function getBuyerIp(headers: Headers) {
  for (const header of ["oxygen-buyer-ip", "cf-connecting-ip", "x-forwarded-for"]) {
    const ip = headers.get(header)?.split(",")[0]?.trim();
    if (ip) return ip;
  }
  if (import.meta.env.MODE !== "production") return "127.0.0.1";
  throw new Error("No buyer IP header on the request");
}

/** One Storefront API client per request: private token if set, else public, else mock.shop. */
export function createRequestStorefrontClient(
  request: Request,
  env: Env,
  cache: CacheInstance,
  waitUntil: ExecutionContext["waitUntil"],
): RequestStorefrontClient {
  if (isMockShop(env)) {
    return createStorefrontClient({
      type: "public",
      requestContext: createShopifyRequestContext({ request, i18n }),
      config: { storeDomain: "mock.shop", cache, waitUntil },
    });
  }

  if (env.PRIVATE_STOREFRONT_API_TOKEN) {
    return createStorefrontClient({
      type: "private",
      requestContext: createShopifyRequestContext({ request, i18n, buyerIp: getBuyerIp(request.headers) }),
      config: {
        storeDomain: env.PUBLIC_STORE_DOMAIN!,
        privateStorefrontToken: env.PRIVATE_STOREFRONT_API_TOKEN,
        storefrontId: env.PUBLIC_STOREFRONT_ID,
        cache,
        waitUntil,
      },
    });
  }

  return createStorefrontClient({
    type: "public",
    requestContext: createShopifyRequestContext({ request, i18n }),
    config: {
      storeDomain: env.PUBLIC_STORE_DOMAIN!,
      publicStorefrontToken: env.PUBLIC_STOREFRONT_API_TOKEN,
      storefrontId: env.PUBLIC_STOREFRONT_ID,
      cache,
      waitUntil,
    },
  });
}
