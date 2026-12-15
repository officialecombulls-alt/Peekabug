import { AnalyticsEvent, type StorefrontAnalyticsDestination } from "@shopify/hydrogen";

/**
 * Meta (Facebook) pixel for the storefront pages: PageView, ViewContent and
 * AddToCart. The Facebook & Instagram sales channel tracks checkout and
 * purchase on Shopify's checkout, so those events are not sent from here.
 *
 * The pixel ID is public (it appears in every page's tracking requests).
 */
export const META_PIXEL_ID = "1633780844719791"; // same pixel as the Facebook & Instagram channel; empty = pixel off

type Fbq = {
  (...args: unknown[]): void;
  callMethod?: (...args: unknown[]) => void;
  queue: unknown[][];
  push: Fbq;
  loaded: boolean;
  version: string;
};

declare global {
  interface Window {
    fbq?: Fbq;
    _fbq?: Fbq;
  }
}

/** Meta is marketing tracking: send nothing until Shopify's Customer Privacy API allows it. */
function marketingAllowed(): boolean {
  try {
    return window.Shopify?.customerPrivacy?.marketingAllowed() === true;
  } catch {
    return false;
  }
}

let initialized = false;

/** Loads and initializes the pixel the first time it's allowed; returns null while consent blocks it. */
function getPixel(): Fbq | null {
  if (typeof window === "undefined" || !META_PIXEL_ID || !marketingAllowed()) return null;
  if (!initialized) {
    if (!window.fbq) {
      // Meta's standard loader: queue calls until fbevents.js arrives.
      const fbq = function (...args: unknown[]) {
        if (fbq.callMethod) fbq.callMethod(...args);
        else fbq.queue.push(args);
      } as Fbq;
      fbq.push = fbq;
      fbq.loaded = true;
      fbq.version = "2.0";
      fbq.queue = [];
      window.fbq = fbq;
      window._fbq ??= fbq;
      const script = document.createElement("script");
      script.async = true;
      script.src = "https://connect.facebook.net/en_US/fbevents.js";
      document.head.appendChild(script);
    }
    window.fbq?.("init", META_PIXEL_ID);
    initialized = true;
  }
  return window.fbq ?? null;
}

/** "gid://shopify/ProductVariant/123" → "123" (the ID the Facebook & Instagram channel uses). */
function legacyId(gid: string): string {
  return gid.split("/").pop() ?? gid;
}

/** Receives Hydrogen analytics events (after analytics consent) and forwards them to Meta. */
export const metaPixelDestination: StorefrontAnalyticsDestination = {
  name: "meta-pixel",
  setup({ subscribe }) {
    const offPage = subscribe(AnalyticsEvent.PAGE_VIEWED, () => {
      getPixel()?.("track", "PageView");
    });
    const offProduct = subscribe(AnalyticsEvent.PRODUCT_VIEWED, (payload) => {
      const product = payload.products[0];
      if (!product) return;
      getPixel()?.("track", "ViewContent", {
        content_ids: [legacyId(product.variantId)],
        content_type: "product",
        content_name: product.title,
        value: Number(product.price.amount),
        currency: product.price.currencyCode,
      });
    });
    return () => {
      offPage();
      offProduct();
    };
  },
};

/**
 * AddToCart for the landing page's buy button. That button skips the store
 * cart and goes straight to checkout, so no Hydrogen cart event fires for it.
 */
export function trackMetaAddToCart(item: {
  variantId: string;
  title: string;
  quantity: number;
  value: number;
  currency: string;
}) {
  getPixel()?.("track", "AddToCart", {
    content_ids: [legacyId(item.variantId)],
    content_type: "product",
    content_name: item.title,
    contents: [{ id: legacyId(item.variantId), quantity: item.quantity }],
    num_items: item.quantity,
    value: item.value,
    currency: item.currency,
  });
}
