import { gql, handleShopifyRedirects, handleShopifyRoutes } from "@shopify/hydrogen";
import { ShopifyScripts } from "@shopify/hydrogen/react";
import {
  isRouteErrorResponse,
  Links,
  Meta,
  Outlet,
  Scripts,
  ScrollRestoration,
  useNavigate,
  useRouteLoaderData,
} from "react-router";

import { CartAnalyticsTracker, MetaPixelTracker, PageViewedTracker } from "~/components/AnalyticsTrackers";
import { CartDrawer } from "~/components/lp/CartDrawer";
import { LP_HOME, LpPage } from "~/components/lp/LpPage";
import type { CartableVariant } from "~/components/lp/useBundleCart";
import { BRAND } from "~/lib/brand";
import { createsCart, setNewCartCountry } from "~/lib/buyer-country";
import { CartProvider } from "~/lib/cart";
import { cartHandlers } from "~/lib/cart-handlers";
import { useNonce } from "~/lib/csp";
import { ADDON_PRODUCT_HANDLE, SALE_END } from "~/lib/lp-config";
import { routeTemplates } from "~/lib/route-templates";
import {
  createRequestStorefrontClient,
  envContext,
  isMockShop,
  storefrontClientContext,
  storefrontRequestContext,
} from "~/lib/storefront";
import lpStylesHref from "~/styles/lp.css?url";

import type { Route } from "./+types/root";

/**
 * Request lifecycle: one Storefront API client per request, Hydrogen's own
 * routes (/api/cart, /checkout, the SFAPI proxy, cart permalinks) before the
 * app router, and Shopify URL redirects (e.g. /products/<handle>) after a 404.
 */
export const middleware: Route.MiddlewareFunction[] = [
  async ({ context, request }, next) => {
    const env = context.get(envContext);
    const storefrontClient = createRequestStorefrontClient(request, env, context.cache, context.waitUntil);
    const requestContext = storefrontClient.requestContext;

    const shopifyRoute = handleShopifyRoutes({
      request,
      requestContext,
      storefrontClient,
      routeTemplates,
      handlers: [cartHandlers],
    });
    if (shopifyRoute) {
      if (!createsCart(request)) return shopifyRoute;
      // The request that creates the cart: give the new cart the shopper's country.
      const response = await shopifyRoute;
      await setNewCartCountry(request, response, storefrontClient);
      return response;
    }

    context.set(storefrontClientContext, storefrontClient);
    context.set(storefrontRequestContext, requestContext);

    const response = await next();
    if (response.status === 404) {
      const redirect = await handleShopifyRedirects({ request, storefrontClient, routeTemplates });
      if (redirect) return redirect;
    }
    requestContext.applyResponseHeaders(response.headers);
    return response;
  },
];

export const links: Route.LinksFunction = () => [
  { rel: "stylesheet", href: lpStylesHref },
  { rel: "preload", href: "/fonts/lexend-latin.woff2", as: "font", type: "font/woff2", crossOrigin: "anonymous" },
  { rel: "icon", type: "image/svg+xml", href: "/favicon.svg" },
  { rel: "icon", type: "image/png", href: "/favicon.png" },
  { rel: "apple-touch-icon", href: "/apple-touch-icon.png" },
];

const SHOP_QUERY = gql(`
  query RootShop($addonHandle: String!) {
    shop {
      id
    }
    # Optional microSD card add-on (lp-config ADDON_PRODUCT_HANDLE), offered under the
    # bundles and in the cart. Missing product = no add-on.
    addon: product(handle: $addonHandle) {
      id
      title
      handle
      vendor
      variants(first: 1) {
        nodes {
          id
          title
          availableForSale
          price {
            amount
            currencyCode
          }
          image {
            url
            altText
            width
            height
          }
        }
      }
    }
  }
`);

export async function loader({ context }: Route.LoaderArgs) {
  const env = context.get(envContext);
  const storefrontClient = context.get(storefrontClientContext);

  const [shopResult, cartResult] = await Promise.all([
    storefrontClient.graphql(SHOP_QUERY, { variables: { addonHandle: ADDON_PRODUCT_HANDLE } }),
    cartHandlers.get({ storefrontClient }),
  ]);

  const storefrontId = env.PUBLIC_STOREFRONT_ID ?? "";
  const addonProduct = shopResult.data?.addon;
  const addonVariant = addonProduct?.variants.nodes[0];
  const addon: CartableVariant | null =
    addonProduct && addonVariant?.availableForSale
      ? {
          id: addonVariant.id,
          title: addonVariant.title,
          price: addonVariant.price,
          image: addonVariant.image ?? null,
          product: { id: addonProduct.id, title: addonProduct.title, handle: addonProduct.handle, vendor: addonProduct.vendor },
        }
      : null;
  return {
    addon,
    // Seeded on the server so the cart drawer and /cart never flash empty.
    cartData: cartResult.data,
    shop: {
      shopId: env.SHOP_ID || shopResult.data?.shop.id || "",
      storefrontId,
      myshopifyDomain: isMockShop(env) ? "mock.shop" : (env.PUBLIC_STORE_DOMAIN ?? ""),
    },
    locale: { ...storefrontClient.locale, currency: "USD" },
    saleActive: Date.now() < SALE_END,
  };
}

export function Layout({ children }: { children: React.ReactNode }) {
  const nonce = useNonce();
  const data = useRouteLoaderData<typeof loader>("root");
  const navigate = useNavigate();

  return (
    <html lang="en">
      <head>
        <meta charSet="utf-8" />
        <meta name="viewport" content="width=device-width,initial-scale=1" />
        <meta name="theme-color" content="#163D2A" />
        <Meta />
        {/* React Router 7.18+ needs the nonce on <Links> too (useNonce reads it back on the client). */}
        <Links nonce={nonce} />
        {data ? (
          <ShopifyScripts
            // Browsers hide nonce values after load, so the client renders "" and
            // ShopifyScripts suppresses the expected attribute mismatch.
            nonce={nonce ?? ""}
            shop={data.shop}
            i18n={data.locale}
            analytics={{ channel: data.shop.storefrontId ? "hydrogen" : "headless" }}
            shopifyAnalytics={data.shop.storefrontId !== ""}
            consent={{ mode: "default-banner" }}
            navigate={(to) => navigate(to)}
            routes={routeTemplates}
          />
        ) : null}
      </head>
      <body>
        <a className="skip-link" href="#main-content">
          Skip to content
        </a>
        {children}
        <ScrollRestoration nonce={nonce} />
        <Scripts nonce={nonce} />
      </body>
    </html>
  );
}

export default function App({ loaderData }: Route.ComponentProps) {
  return (
    <CartProvider initialData={loaderData.cartData}>
      <PageViewedTracker />
      <CartAnalyticsTracker />
      <MetaPixelTracker />
      <Outlet />
      <CartDrawer />
    </CartProvider>
  );
}

/** Errors render inside the brand shell, never a bare template page. */
export function ErrorBoundary({ error }: Route.ErrorBoundaryProps) {
  const notFound = isRouteErrorResponse(error) && error.status === 404;
  if (!notFound) console.error(error);
  return (
    <CartProvider initialData={{ cart: null }}>
      <title>{`${notFound ? "Page not found" : "Something went wrong"} | ${BRAND.name}`}</title>
      <meta name="robots" content="noindex" />
      <LpPage title={notFound ? "Page not found" : "Something went wrong"} saleActive={false}>
        <p className="contact-lead">
          {notFound
            ? "We couldn't find that page. It may have moved, or the link may be mistyped."
            : `Please refresh the page. If it keeps happening, email ${BRAND.email}.`}
        </p>
        <a className="btn btn-buy policy-cta" href={LP_HOME}>
          Back to the PekkaBug
        </a>
      </LpPage>
    </CartProvider>
  );
}
