import type { LpImage } from "~/components/lp/LpArt";

/**
 * Default images for the scratch board page, served from the Shopify CDN. A slot
 * uses the product's metafield image when one is set in Shopify admin, else these.
 * Widths and heights are the files' real pixel sizes.
 */
const CDN = "https://cdn.shopify.com/s/files/1/0798/9755/9155/files";
const img = (file: string, width: number, height: number, altText?: string): LpImage => ({
  url: `${CDN}/${file}`,
  width,
  height,
  altText,
});

/** "Hidden treat box": looping, muted background video (no controls). */
export const SB_TREAT_VIDEO = "https://cdn.shopify.com/videos/c/o/v/f2b0a4c383284217bf137712272d6269.mp4";

/** "Included free" (4:5). */
export const SB_SANDPAPER_IMAGE = img("Bone-Shaped_Dog_Scratch_Board_Flat_Lay.webp?v=1796883594", 1122, 1402, "Scratch board with spare sandpaper sheets");
/** "The perfect gift" (4:5). */
export const SB_GIFT_IMAGE = img("Bone-Shaped_Holiday_Gift_with_Evergreen_Bow.webp?v=1796883594", 1122, 1402, "Scratch board gift-wrapped with a green bow");
/** Transparent board on the comparison table's Scratch Board column. */
export const SB_COMPARE_IMAGE = img("Bone-Shaped_Textured_Board_with_Red_Loop.webp?v=1796883848", 1254, 1254, "Kin & Day Scratch Board");
/** "The details" (16:10). */
export const SB_DETAILS_IMAGE = img("Bone-Shaped_Wooden_Treat_Board_with_Dimensions.webp?v=1796883594", 1586, 992, "Scratch board measuring 14.17 by 7.48 inches");
/** "Ready when they are" (4:5). */
export const SB_FINAL_IMAGE = img("Happy_Retriever_and_Bone_Treat_Puzzle.webp?v=1796883594", 1197, 1314, "Golden retriever lying next to the scratch board");

/** Customer photos used by the placeholder reviews. */
export const SB_REVIEW_PHOTOS = {
  tree: img("1_0fa9b289-581b-4511-acee-7ed785926ee7.jpg?v=1796884233", 1224, 1632),
  rottweiler: img("2_40c4c650-ac31-4296-9ba7-5c7571fd82f0.jpg?v=1796884233", 1224, 1632),
  dachshund: img("3_bfee8716-1b14-483f-991e-5ef5bd2ea0ad.jpg?v=1796884233", 1060, 1885),
  shepherdAndCat: img("4.jpg?v=1796884233", 1224, 1632),
  unboxing: img("5.jpg?v=1796884233", 1657, 1206),
  drawer: img("6.jpg?v=1796884234", 1414, 1414),
  closeUp: img("7.jpg?v=1796884233", 1224, 1632),
  shepherdScratching: img("8.jpg?v=1796884233", 1224, 1632),
};
