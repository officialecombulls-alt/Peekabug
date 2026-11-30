import { SITE_URL } from "~/lib/brand";

const ROBOTS_TXT = `User-agent: *
Disallow: /admin
Disallow: /cart
Disallow: /account
Disallow: /checkout
Disallow: /checkouts/
Disallow: /buy/
Disallow: /api/
Disallow: /__shopify
Disallow: /search
Allow: /.well-known/

# Google AdsBot ignores the "*" group and follows only groups that name it.
User-agent: adsbot-google
Disallow: /cart
Disallow: /account
Disallow: /checkout
Disallow: /checkouts/

Sitemap: ${SITE_URL}/sitemap.xml
`;

export function loader() {
  return new Response(ROBOTS_TXT, {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": `public, max-age=${60 * 60 * 24}`,
    },
  });
}
