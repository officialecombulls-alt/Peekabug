import { gql } from "@shopify/hydrogen";

import { SITE_URL } from "~/lib/brand";
import { LP_PRODUCT_HANDLE, WAIST_LUMBAR_HANDLE } from "~/lib/lp-config";
import { storefrontClientContext } from "~/lib/storefront";

import type { Route } from "./+types/sitemap";

/**
 * /sitemap.xml for the standalone storefront: the landing page, contact and
 * every saved policy. Shopify's own sitemap belongs to the Online Store domain,
 * so submit this one in Google Search Console. Register it in app/routes.ts:
 *   route("sitemap.xml", "routes/sitemap.ts"),   // before the "*" catch-all
 */
const SITEMAP_QUERY = gql(`
  query SitemapPolicies {
    shop {
      privacyPolicy { handle }
      refundPolicy { handle }
      shippingPolicy { handle }
      termsOfService { handle }
    }
  }
`);

export async function loader({ context }: Route.LoaderArgs) {
  const { data } = await context.get(storefrontClientContext).graphql(SITEMAP_QUERY);
  const shop = data?.shop;
  const policyPaths = [shop?.privacyPolicy, shop?.refundPolicy, shop?.shippingPolicy, shop?.termsOfService]
    .filter((policy): policy is { handle: string } => Boolean(policy?.handle))
    .map((policy) => `/policies/${policy.handle}`);

  const paths = [`/lp/${LP_PRODUCT_HANDLE}`, `/lp/${WAIST_LUMBAR_HANDLE}`, "/contact", ...policyPaths];
  const body = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${paths.map((path) => `  <url><loc>${SITE_URL}${path}</loc></url>`).join("\n")}
</urlset>
`;
  return new Response(body, {
    headers: {
      "Content-Type": "application/xml; charset=utf-8",
      "Cache-Control": `public, max-age=${60 * 60}`,
    },
  });
}
