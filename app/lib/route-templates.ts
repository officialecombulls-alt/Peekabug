import { defineShopifyRouteTemplates } from "@shopify/hydrogen";

/**
 * Where Shopify's standard URLs live in this storefront. Hydrogen uses it to
 * redirect `/products/<handle>` (Shopify emails, Merchant Center, Shop app links)
 * to the product page, and to build product and cart URLs for Shopify's scripts.
 */
export const routeTemplates = defineShopifyRouteTemplates({
  product: "/lp/:productHandle",
  productInCollection: "/lp/:productHandle",
  policy: "/policies/:policyHandle",
  cart: "/cart",
});
