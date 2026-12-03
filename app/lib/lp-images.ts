import type { LpImage } from "~/components/lp/LpArt";

/**
 * Default images for the landing page's image slots, served from the Shopify CDN.
 * A slot uses its product metafield when one is set in Shopify admin, and falls
 * back to these otherwise. Widths and heights are the files' real pixel sizes, so
 * the srcset never asks the CDN to upscale.
 */
const CDN = "https://cdn.shopify.com/s/files/1/0798/9755/9155/files";

const img = (file: string, width: number, height: number, altText?: string): LpImage => ({
  url: `${CDN}/${file}`,
  width,
  height,
  altText,
});

/** Transparent cutout of the camera: "Discovery over screens" header and the final call to action. */
export const LP_PRODUCT_CUTOUT = img("17.webp?v=1796178842", 1173, 1341);

/** "Where will they peek first?": one per spot, in order (shown 4:3). */
export const LP_WHERE_IMAGES: LpImage[] = [
  img("1_c2834dca-4020-40de-a3a7-ef2c685d5be1.webp?v=1796178842", 1254, 1254),
  img("2.webp?v=1796178843", 1254, 1254),
  img("3_731ae5e1-9365-419a-b891-8d10f3a37423.webp?v=1796178843", 1254, 1254),
  img("4.webp?v=1796178843", 1254, 1254),
  img("Garden_Birdhouse_Inspection_with_Curved_Cable.webp?v=1796292280", 1448, 1086), // Bird boxes & feeders
  img("6_875c9760-ee94-4249-b66f-426ba1459e46.webp?v=1796178842", 1254, 1254),
];

/** "The gift that gets used" (4:5). */
export const LP_GIFT_IMAGE = img("7.webp?v=1796178842", 1122, 1402);

/** "The details": one per spec tile, in the order of SPECS (1:1). */
export const LP_SPEC_IMAGES: LpImage[] = [
  img("8.webp?v=1796178842", 1200, 1200),
  img("9.webp?v=1796178842", 1200, 1200),
  img("10.webp?v=1796178842", 1200, 1200),
  img("11.webp?v=1796178842", 1200, 1200),
  img("12.webp?v=1796178842", 1200, 1200),
  img("1_b34b5f32-4294-40bc-b8cc-92dff9e22b09.webp?v=1796291318", 1254, 1254), // ~2 hrs
  img("14.webp?v=1796178842", 1200, 1200),
  img("2._Lime-Green_Endoscope_with_Glowing_Snail_Shell.webp?v=1796291318", 1254, 1254), // 2–10 cm
];

/** "What's in the box", under the spec tiles (16:10). */
export const LP_BOX_IMAGE = img("16.webp?v=1796178843", 1717, 916);

/** Each slot keeps its metafield image when there is one, else takes the default. */
export function withDefaults(images: LpImage[], defaults: LpImage[]): LpImage[] {
  return defaults.map((fallback, index) => (images[index]?.url ? images[index] : fallback));
}
