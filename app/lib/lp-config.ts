/**
 * Product page settings that are not Shopify data.
 * Prices, compare-at prices, variants and images always come from the Storefront API.
 */

/** Handle of the PekkaBug product in Shopify (Products → the product → URL handle). */
export const LP_PRODUCT_HANDLE = "pekkabug";

/**
 * Handle of the optional 32GB microSD card product, offered as an add-on under the
 * bundles. When the store has no product with this handle the add-on is hidden.
 */
export const ADDON_PRODUCT_HANDLE = "microsd-card-32gb";

/** While true, the homepage (/) redirects to the product page. */
export const HOME_IS_PRODUCT_PAGE: boolean = true;

/** Temporary (302) redirect to the product page. The query string keeps utm_*, fbclid and gclid. */
export function redirectToProductPage(request: Request) {
  const { search } = new URL(request.url);
  return new Response(null, { status: 302, headers: { Location: `/lp/${LP_PRODUCT_HANDLE}${search}` } });
}

/**
 * Cyber Week sale end: Tue Dec 1, 2026, 11:59:59 pm US Eastern (05:00 UTC Dec 2).
 * After it, the page drops all sale wording by itself. End or extend the Shopify
 * automatic discounts and compare-at prices at the same time.
 */
export const SALE_END = new Date("2026-12-02T04:59:59Z").getTime();
export const SALE_NAME = "Cyber Week";

/** Money-back window in days. Must match the guarantee card and the refund policy. */
export const RETURN_DAYS = 30;

/**
 * Shipping promise. Must match Settings → Shipping and delivery, the shipping
 * policy and the FAQ. `freeShipping: true` only when every order ships for $0.
 */
export const SHIPPING = {
  freeShipping: true,
  /** Days from order to delivery, for "Order now, receive by <date>". TODO: confirm against real delivery times. */
  deliveryDays: 4,
  /** ISO country code where the free rate applies (structured data). */
  country: "US",
  /** FAQ answer for "When will it arrive?". Empty hides the question. TODO: fill from shipping settings. */
  faqAnswer: "",
};

export type BundleTier = {
  quantity: number;
  title: string;
  subtitle: string;
  /** Small tag above the card, e.g. "Best value". */
  flag?: string;
  /** Percent off each camera. Display only: Shopify charges it through an automatic discount. */
  discountPercent: number;
};

/**
 * Bundle picker. Each camera costs the variant's Storefront API price.
 *
 * `discountPercent` only DISPLAYS the saving. Shopify applies it at checkout
 * through automatic discounts, which must match exactly:
 *   Discounts → Create discount → Amount off products → Automatic discount,
 *   Percentage, applies to the PekkaBug product, minimum quantity of items:
 *     • "Bundle: 2 PekkaBugs" → 10%, minimum quantity 2
 *     • "Bundle: 3 PekkaBugs" → 15%, minimum quantity 3
 * Change an amount here and you must change the Shopify discount too.
 */
export const BUNDLE_TIERS: BundleTier[] = [
  { quantity: 1, title: "1 PekkaBug", subtitle: "For one explorer", discountPercent: 0 },
  { quantity: 2, title: "2 PekkaBugs", subtitle: "For siblings or a gift", flag: "Sibling pack", discountPercent: 10 },
  { quantity: 3, title: "3 PekkaBugs", subtitle: "Lowest price per camera", flag: "Best value", discountPercent: 15 },
];

/** Tier selected when the page loads. */
export const DEFAULT_BUNDLE_QUANTITY = 2;

/** Short claims in the scrolling strip under the hero. */
export const MARQUEE = [
  "Ages 3–12",
  "No app or Wi-Fi",
  "Waterproof camera tip",
  "8 LED lights",
  "Photos & video",
  "USB-C rechargeable",
  `${RETURN_DAYS}-day money-back`,
];

/**
 * Fixed star rating for the hero line ("4.7/5 (1,970 Reviews)") and the reviews
 * section's summary ("4.7 · Based on 1,970 reviews"). Set to null to calculate both
 * from the Review entries in Shopify admin instead.
 *
 * TEST VALUE for the pre-launch store. Before the store opens to shoppers, replace it
 * with the product's real average and review count, or set it to null.
 */
export const HERO_RATING: { average: number; count: number } | null = { average: 4.7, count: 1970 };

/**
 * While true, the buy button puts the selected bundle (and add-on) in the cart and
 * goes straight to Shopify checkout. Set to false to open the cart drawer instead.
 * The cart itself (drawer, /cart page, header cart button) works either way.
 */
export const BUY_BUTTON_GOES_TO_CHECKOUT: boolean = true;

/* ------------------------------------------------------------ scratch board */

/** Handle of the dog nail scratch board product in Shopify. /lp/scratch-board shows its own page. */
export const SCRATCH_BOARD_HANDLE = "scratch-board";

/**
 * Products offered in the scratch board page's picker, in order; the first is picked
 * when the page opens. Handles are the products' URL handles in Shopify; a product
 * missing from the store is left out. `name` is the card's short label. Each card's "?" popup shows the Shopify
 * description, or `about` while that is empty, then `specs`. `image` replaces the
 * card's picture (default: the product's first gallery image).
 * TODO: confirm `about` and `specs` with the supplier.
 */
export const SCRATCH_CHOICES: Array<{ handle: string; name: string; about: string; specs: string[]; image?: string }> = [
  {
    handle: SCRATCH_BOARD_HANDLE,
    name: "Bone Board",
    image: "https://cdn.shopify.com/s/files/1/0798/9755/9155/files/Premium_Wooden_Bone-Shaped_Display_Stand.webp?v=1796969814",
    about: "A bone-shaped solid wood scratch board with a hidden slide-out treat drawer. Your dog scratches the sandpaper top to reach the treats and files their own nails.",
    specs: ["Solid wood, bone shape", "Slide-out treat drawer", "Replaceable sandpaper top", "2 spare sandpapers included"],
  },
  {
    handle: "treat-box",
    name: "Treat Box",
    image: "https://cdn.shopify.com/s/files/1/0798/9755/9155/files/Premium_Wooden_Dog_Nail_Scratch_Board.webp?v=1796969814",
    about: "A solid wood scratch board with a treat box built into the base. Use it flat or tilt it to one of three locked angles, then fold it down to store.",
    specs: ["Solid wood", "Treat box at the base", "Lies flat or tilts to 3 locked angles", "Replaceable sandpaper", "Folds flat to store"],
  },
  {
    handle: "rotating-scratch-box",
    name: "Spin Pad",
    image: "https://cdn.shopify.com/s/files/1/0798/9755/9155/files/Round_Wooden_Dog_Puzzle_Feeder.webp?v=1796969814",
    about: "A scratch pad with a rotating treat box. Your dog spins and scratches to uncover treats, and you set how hard it turns.",
    specs: ["Rotating treat turntable", "Adjustable resistance", "80-grit sandpaper", "Non-slip adhesive base", "One size for every dog"],
  },
];

/**
 * One board per order, no bundle discount, for every product in the picker.
 * Turn off any automatic bundle discounts on these products in Shopify admin too.
 */
export const SCRATCH_BUNDLE_TIERS: BundleTier[] = [{ quantity: 1, title: "1 board", subtitle: "", discountPercent: 0 }];

/**
 * Fixed star rating for the scratch board's hero line and reviews summary.
 * TEST VALUE for the preview: replace with the real average and count (or null to
 * calculate from the reviews on the page) before this goes to the main branch.
 */
export const SCRATCH_RATING: { average: number; count: number } | null = { average: 4.7, count: 897 };

/* ----------------------------------------------------------- twist crawler */

/**
 * Handle of the Twist Crawler product in Shopify. /lp/twist-crawler shows its own page.
 */
export const TWIST_CRAWLER_HANDLE = "twist-crawler";

/** One trainer per order, no bundle discount. */
export const TC_BUNDLE_TIERS: BundleTier[] = [{ quantity: 1, title: "1 Twist Crawler", subtitle: "", discountPercent: 0 }];

/* ----------------------------------------------------- waist & lumbar trainer */

/** Handle of the Foldable Waist & Lumbar Trainer in Shopify. /lp/waist-lumbar-trainer shows its own page. */
export const WAIST_LUMBAR_HANDLE = "waist-lumbar-trainer";

/** One trainer per order, no bundle discount. */
export const WL_BUNDLE_TIERS: BundleTier[] = [{ quantity: 1, title: "1 trainer", subtitle: "", discountPercent: 0 }];

/** Products with their own page and plain one-per-order pricing (no bundle nudges in the cart). */
export const SINGLE_PRODUCT_PAGES: string[] = [TWIST_CRAWLER_HANDLE, WAIST_LUMBAR_HANDLE];

/** Bundle tiers for a product handle (cart nudges use the line's product). */
export function bundleTiersFor(handle: string | null | undefined): BundleTier[] {
  if (handle === TWIST_CRAWLER_HANDLE) return TC_BUNDLE_TIERS;
  if (handle === WAIST_LUMBAR_HANDLE) return WL_BUNDLE_TIERS;
  return SCRATCH_CHOICES.some((choice) => choice.handle === handle) ? SCRATCH_BUNDLE_TIERS : BUNDLE_TIERS;
}
