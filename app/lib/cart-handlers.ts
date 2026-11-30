import { createCartServerHandlers } from "@shopify/hydrogen";

/**
 * Cart API (/api/cart), registered in root middleware. The default cart query
 * includes each line's cost before and after discounts, which the drawer uses
 * to show the bundle saving that Shopify's automatic discounts apply.
 */
export const cartHandlers = createCartServerHandlers();
