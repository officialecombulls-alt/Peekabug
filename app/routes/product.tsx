import type { Route } from "./+types/product";

/**
 * /products/<handle> (Shopify emails, Merchant Center, Shop app links) → the
 * branded product page, keeping the query string (utm_*, fbclid, gclid).
 */
export function loader({ params, request }: Route.LoaderArgs) {
  const { search } = new URL(request.url);
  return new Response(null, { status: 302, headers: { Location: `/lp/${params.handle}${search}` } });
}

export default function ProductRedirect() {
  return null;
}
