import type { MetaDescriptor } from "react-router";

import { BRAND, SITE_URL } from "~/lib/brand";
import { RETURN_DAYS, SHIPPING } from "~/lib/lp-config";

/**
 * SEO tags for the product page: title, description, canonical, Open Graph,
 * Twitter card and Product structured data. Title and description come from the
 * product's "Search engine listing" in Shopify admin, so they change without a deploy.
 * Every value in the structured data is also visible on the page.
 */
type Money = { amount: string; currencyCode: string };

export type SeoProduct = {
  handle: string;
  title: string;
  description: string;
  seo: { title?: string | null; description?: string | null };
  images: { nodes: Array<{ url: string; altText?: string | null }> };
  variants: { nodes: Array<{ sku?: string | null; availableForSale: boolean; price: Money }> };
};

export type SeoReview = { name: string; rating: number; body: string; date?: string | null };

function clip(text: string, max: number): string {
  const clean = text.replace(/\s+/g, " ").trim();
  if (clean.length <= max) return clean;
  return `${clean.slice(0, clean.lastIndexOf(" ", max - 1))}…`;
}

export function productPageMeta(
  product: SeoProduct,
  reviews: SeoReview[],
  path: string,
  fallbackDescription: string,
): MetaDescriptor[] {
  const url = `${SITE_URL}${path}`;
  const title = product.seo.title || `${product.title} | ${BRAND.name}`;
  const description = clip(product.seo.description || product.description || fallbackDescription, 155);
  const image = product.images.nodes[0];
  const variant = product.variants.nodes.find((node) => node.availableForSale) ?? product.variants.nodes[0];

  const productLd: Record<string, unknown> = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.title,
    description: clip(product.description || fallbackDescription, 5000),
    image: product.images.nodes.slice(0, 5).map((node) => node.url),
    brand: { "@type": "Brand", name: BRAND.name },
    url,
    ...(variant?.sku ? { sku: variant.sku } : {}),
    ...(variant
      ? {
          offers: {
            "@type": "Offer",
            url,
            price: variant.price.amount,
            priceCurrency: variant.price.currencyCode,
            availability: variant.availableForSale ? "https://schema.org/InStock" : "https://schema.org/OutOfStock",
            itemCondition: "https://schema.org/NewCondition",
            ...(SHIPPING.freeShipping
              ? {
                  shippingDetails: {
                    "@type": "OfferShippingDetails",
                    shippingRate: { "@type": "MonetaryAmount", value: "0", currency: variant.price.currencyCode },
                    shippingDestination: { "@type": "DefinedRegion", addressCountry: SHIPPING.country },
                  },
                }
              : {}),
            hasMerchantReturnPolicy: {
              "@type": "MerchantReturnPolicy",
              applicableCountry: SHIPPING.country,
              returnPolicyCategory: "https://schema.org/MerchantReturnFiniteReturnWindow",
              merchantReturnDays: RETURN_DAYS,
            },
          },
        }
      : {}),
  };

  // Only real, on-page reviews. Never a rating without them.
  if (reviews.length) {
    const average = reviews.reduce((sum, review) => sum + review.rating, 0) / reviews.length;
    productLd.aggregateRating = {
      "@type": "AggregateRating",
      ratingValue: average.toFixed(1),
      reviewCount: reviews.length,
      bestRating: 5,
      worstRating: 1,
    };
    productLd.review = reviews.slice(0, 5).map((review) => ({
      "@type": "Review",
      author: { "@type": "Person", name: review.name },
      reviewRating: { "@type": "Rating", ratingValue: review.rating, bestRating: 5, worstRating: 1 },
      reviewBody: review.body,
      ...(review.date ? { datePublished: review.date } : {}),
    }));
  }

  return [
    { title },
    { name: "description", content: description },
    { tagName: "link", rel: "canonical", href: url },
    { property: "og:type", content: "product" },
    { property: "og:site_name", content: BRAND.name },
    { property: "og:title", content: title },
    { property: "og:description", content: description },
    { property: "og:url", content: url },
    { property: "og:image", content: image?.url ?? `${SITE_URL}${BRAND.socialImage}` },
    ...(variant
      ? [
          { property: "product:price:amount", content: variant.price.amount },
          { property: "product:price:currency", content: variant.price.currencyCode },
        ]
      : []),
    { name: "twitter:card", content: "summary_large_image" },
    { "script:ld+json": productLd },
  ];
}

/** Title + description + canonical for text pages (policies, contact). */
export function textPageMeta(title: string, description: string, path: string): MetaDescriptor[] {
  return [
    { title: `${title} | ${BRAND.name}` },
    { name: "description", content: clip(description, 155) },
    { tagName: "link", rel: "canonical", href: `${SITE_URL}${path}` },
  ];
}

/** Pages that should never appear in search results (cart, 404). */
export function noindexMeta(title: string): MetaDescriptor[] {
  return [{ title: `${title} | ${BRAND.name}` }, { name: "robots", content: "noindex" }];
}
