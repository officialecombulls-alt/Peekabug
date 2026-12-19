import type { LpImage } from "~/components/lp/LpArt";

/** Shopify Files images for the Twist Crawler marketing sections. */
const CDN = "https://cdn.shopify.com/s/files/1/0798/9755/9155/files";
const img = (file: string, width: number, height: number, altText: string): LpImage => ({ url: `${CDN}/${file}`, width, height, altText });

export const TC_DEMO = {
  src: "https://cdn.shopify.com/videos/c/vp/47a58cf418044df5bcbe8875aa7a0c8e/47a58cf418044df5bcbe8875aa7a0c8e.HD-720p-1.6Mbps-105795324.mp4",
  poster: "https://cdn.shopify.com/s/files/1/0798/9755/9155/files/preview_images/47a58cf418044df5bcbe8875aa7a0c8e.thumbnail.0000000000.jpg?v=1797649408",
};

export const TC_IMAGES = {
  lifestyle: img("twist-crawler-lifestyle.webp?v=1797649394", 1200, 1200, "Woman turning on the Milky White Twist Crawler on a living room rug"),
  size: img("twist-crawler-size.webp?v=1797563981", 1200, 1200, "Milky White Twist Crawler standing upright beside an armchair for scale"),
  rails: img("twist-crawler-rails.webp?v=1797563981", 680, 680, "Close-up of the two contoured knee pads and parallel slide rails"),
  crawl: img("twist-crawler-move-crawl.webp?v=1797649395", 1120, 1400, "Woman gliding forward on the Twist Crawler with one knee ahead of the other"),
  twist: img("twist-crawler-move-twist.webp?v=1797649394", 1120, 1400, "Woman rotating her torso with her forearms on the padded rests"),
  plankGlide: img("twist-crawler-move-plank-glide.webp?v=1797649394", 1120, 1400, "Man braced on his forearms with both knee pads near the back of the rails"),
  legSculpt: img("twist-crawler-move-leg-sculpt.webp?v=1797649394", 1120, 1400, "Woman pushing one knee pad back while keeping her other knee tucked forward"),
  supports: img("twist-crawler-supports.webp?v=1797563981", 535, 535, "Close-up of the Twist Crawler handles, padded elbow rests and adjustment knob"),
  finalCta: img("twist-crawler-final-cta.webp?v=1797563981", 1536, 1024, "Milky White Twist Crawler on a sunlit wood floor beside a sofa"),
};

/** Swatch colour for each variant title; unknown titles get a neutral grey. */
export const TC_SWATCHES: Record<string, string> = {
  "Milky White": "#F1ECE3",
  "Dark Gray": "#6E7175",
  "Navy Black": "#1F2B4A",
};
