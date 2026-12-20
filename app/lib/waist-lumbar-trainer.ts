import type { LpImage } from "~/components/lp/LpArt";

/**
 * Foldable Waist & Lumbar Trainer page (/lp/waist-lumbar-trainer): everything
 * that isn't Shopify data. Price, variants, gallery and availability always come
 * from the Storefront API.
 */

/**
 * Section photos. Each slot is empty until its photo is uploaded to Shopify admin →
 * Content → Files; paste the file's CDN URL, size and alt text here. An empty slot
 * shows the product gallery photo named in `WL_FALLBACK` instead, so the page never
 * has a hole. Every slot is cropped to the ratio in its comment. Example:
 *   seated: { url: "https://cdn.shopify.com/s/files/1/0798/9755/9155/files/waist-lumbar-trainer-seated-lifestyle.webp?v=…",
 *             width: 1400, height: 1400, altText: "Woman on a sofa resting her ankles in the trainer" },
 */
export const WL_IMAGES: Record<WlSlot, LpImage> = {
  /** 1:1 — demo section and the "On the sofa" tab. */
  seated: null,
  /** 4:5 — "Lying on your back" tab. */
  lyingBack: null,
  /** 4:5 — "Seated on the floor" tab. */
  floor: null,
  /** 4:5 — "Been sitting all day?" */
  workBreak: null,
  /** 1:1 — "Designed around the little details." */
  cradles: null,
  /** 3:2 — "Make movement part of your day." */
  evening: null,
  /** 1:1 — "Folds away when you're done." */
  folded: null,
  /** 1:1 — specifications. */
  handle: null,
  /** 3:2 — final call to action. */
  finalCta: null,
};

export type WlSlot = "seated" | "lyingBack" | "floor" | "workBreak" | "cradles" | "evening" | "folded" | "handle" | "finalCta";

/**
 * Product gallery photo (0 = first) shown while a slot is empty. Gallery order in
 * Shopify on 2026-12-20: 0 product, 1 seated on a sofa, 2 cradle close-up,
 * 3 lying on a rug, 4 carried by the handle, 5 Red, 6 Milk Coffee.
 */
export const WL_FALLBACK: Record<WlSlot, number> = {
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
