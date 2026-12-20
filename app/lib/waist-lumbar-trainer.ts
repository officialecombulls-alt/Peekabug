import type { LpImage } from "~/components/lp/LpArt";

/**
 * Foldable Waist & Lumbar Trainer page (/lp/waist-lumbar-trainer): everything
 * that isn't Shopify data. Price, variants, gallery and availability always come
 * from the Storefront API.
 */

/** Dedicated Shopify Files photos, separate from the product gallery. */
export const WL_IMAGES: Record<WlSlot, LpImage> = {
  demo: {
    url: "https://cdn.shopify.com/s/files/1/0798/9755/9155/files/waist-lumbar-trainer-ankle-position.webp?v=1797748558",
    width: 1200, height: 1200,
    altText: "Socked ankles resting in the two curved supports of the pale purple rocker",
  },
  seated: {
    url: "https://cdn.shopify.com/s/files/1/0798/9755/9155/files/waist-lumbar-trainer-sofa.webp?v=1797748558",
    width: 1120, height: 1400,
    altText: "Woman reading on a sofa with her feet supported by the waist rocker",
  },
  lyingBack: {
    url: "https://cdn.shopify.com/s/files/1/0798/9755/9155/files/waist-lumbar-trainer-lying-down.webp?v=1797748558",
    width: 1120, height: 1400,
    altText: "Woman lying on a rug with her arms at her sides and ankles on the rocker",
  },
  floor: {
    url: "https://cdn.shopify.com/s/files/1/0798/9755/9155/files/waist-lumbar-trainer-floor-seated.webp?v=1797748558",
    width: 1120, height: 1400,
    altText: "Woman seated on a rug, leaning back on her hands with her legs on the rocker",
  },
  workBreak: {
    url: "https://cdn.shopify.com/s/files/1/0798/9755/9155/files/waist-lumbar-trainer-desk-break.webp?v=1797748558",
    width: 1120, height: 1400,
    altText: "Woman carrying the folded waist trainer away from her desk by its handle",
  },
  cradles: {
    url: "https://cdn.shopify.com/s/files/1/0798/9755/9155/files/waist-lumbar-trainer-latch-detail.webp?v=1797748558",
    width: 1200, height: 1200,
    altText: "Close-up of the contoured cradle, side latch and handle opening",
  },
  evening: {
    url: "https://cdn.shopify.com/s/files/1/0798/9755/9155/files/waist-lumbar-trainer-evening-routine.webp?v=1797748558",
    width: 1500, height: 1000,
    altText: "Man relaxing on a sofa with his ankles supported by the rocker beside a lamp",
  },
  folded: {
    url: "https://cdn.shopify.com/s/files/1/0798/9755/9155/files/waist-lumbar-trainer-sofa-storage.webp?v=1797748558",
    width: 1200, height: 1200,
    altText: "Folded lavender trainer tucked under the edge of a sofa",
  },
  handle: {
    url: "https://cdn.shopify.com/s/files/1/0798/9755/9155/files/waist-lumbar-trainer-front-view.webp?v=1797748558",
    width: 1200, height: 1200,
    altText: "Front view of the waist trainer showing the handle, latches and curved base",
  },
  finalCta: {
    url: "https://cdn.shopify.com/s/files/1/0798/9755/9155/files/waist-lumbar-trainer-sunlit-room.webp?v=1797748558",
    width: 1500, height: 1000,
    altText: "Pale purple waist rocker on a woven rug beside a sunlit armchair",
  },
};

export type WlSlot = "demo" | "seated" | "lyingBack" | "floor" | "workBreak" | "cradles" | "evening" | "folded" | "handle" | "finalCta";

/**
 * Product gallery photo (0 = first) shown while a slot is empty. Gallery order in
 * Shopify on 2026-12-20: 0 product, 1 seated on a sofa, 2 cradle close-up,
 * 3 lying on a rug, 4 carried by the handle, 5 Red, 6 Milk Coffee.
 */
export const WL_FALLBACK: Record<WlSlot, number> = {
  demo: 1,
  seated: 1,
  lyingBack: 3,
  floor: 0,
  workBreak: 1,
  cradles: 2,
  evening: 3,
  folded: 4,
  handle: 0,
  finalCta: 1,
};

/** Swatch colour per Shopify "Color" value; unknown values get a neutral grey. */
export const WL_SWATCHES: Record<string, string> = {
  "Pale Purple": "#BBA8E4",
  Red: "#B8343F",
  "Milk Coffee": "#CDB49A",
};

/** Colour picked when the page opens, if it's in stock. */
export const WL_DEFAULT_COLOR = "Pale Purple";

/**
 * From the supplier's product listing (checked 2026-12-20). No weight or maximum
 * load is listed: don't add one until the supplier confirms it.
 */
export const WL_SPECS: Array<[string, string]> = [
  ["Open", "54.5 × 36 × 20 cm (21.5 × 14.2 × 7.9 in)"],
  ["Folded", "54.5 × 36 × 5.5 cm (21.5 × 14.2 × 2.2 in)"],
  ["Material", "ABS plastic"],
  ["Base", "Curved rocker with a silicone anti-slip base"],
  ["Supports", "Two contoured ankle cradles"],
  ["Storage", "Folds flat, side release latches, built-in carry handle"],
  ["Power", "None needed: you set the pace"],
];

/** What's in the box. TODO: confirm with the supplier; nothing else is listed. */
export const WL_IN_THE_BOX = ["1 × Foldable Waist & Lumbar Trainer"];
