import type { LpImage } from "~/components/lp/LpArt";
import type { DisplayReview } from "~/components/lp/Reviews";

/** Shopify Files images for the Twist Crawler marketing sections. */
const CDN = "https://cdn.shopify.com/s/files/1/0798/9755/9155/files";
const img = (file: string, width: number, height: number, altText: string): LpImage => ({ url: `${CDN}/${file}`, width, height, altText });

export const TC_IMAGES = {
  lifestyle: img("twist-crawler-lifestyle.webp?v=1797563981", 1200, 1200, "Woman turning on the Milky White Twist Crawler on a living room rug"),
  size: img("twist-crawler-size.webp?v=1797563981", 1200, 1200, "Milky White Twist Crawler standing upright beside an armchair for scale"),
  rails: img("twist-crawler-rails.webp?v=1797563981", 680, 680, "Close-up of the two contoured knee pads and parallel slide rails"),
  crawl: img("twist-crawler-move-crawl.webp?v=1797563981", 1120, 1400, "Woman gliding forward on the Twist Crawler with one knee ahead of the other"),
  twist: img("twist-crawler-move-twist.webp?v=1797563981", 1120, 1400, "Woman rotating her torso with her forearms on the padded rests"),
  plankGlide: img("twist-crawler-move-plank-glide.webp?v=1797563981", 1120, 1400, "Man braced on his forearms with both knee pads near the back of the rails"),
  legSculpt: img("twist-crawler-move-leg-sculpt.webp?v=1797563981", 1120, 1400, "Woman pushing one knee pad back while keeping her other knee tucked forward"),
  supports: img("twist-crawler-supports.webp?v=1797563981", 535, 535, "Close-up of the Twist Crawler handles, padded elbow rests and adjustment knob"),
  finalCta: img("twist-crawler-final-cta.webp?v=1797563981", 1536, 1024, "Milky White Twist Crawler on a sunlit wood floor beside a sofa"),
};

/** Swatch colour for each variant title; unknown titles get a neutral grey. */
export const TC_SWATCHES: Record<string, string> = {
  "Milky White": "#F1ECE3",
  "Dark Gray": "#6E7175",
  "Navy Black": "#1F2B4A",
};

// Editorial summaries, newest first. Only four supplied links specified a
// star filter. Leave the other two unscored and out of the average.
function amazonReview(
  id: string, name: string, date: string, color: string, rating: number | null, title: string, body: string,
): DisplayReview {
  return {
    id, name, date, rating, title, body,
    photo: null,
    verified: false,
    reply: null,
    source: { name: "Amazon", url: `https://www.amazon.com/portal/customer-reviews/srp/-/${id}/ref=cm_cr_getr_d_rvw_ttl?ie=UTF8`, color },
  };
}

export const TC_REVIEWS = [
  amazonReview(
    "R3MZ6T8ZZQBQOK", "Elizabeth Hawkins", "2026-12-02", "White", 5,
    "Simple setup",
    "Elizabeth found the trainer very easy to put together.",
  ),
  amazonReview(
    "RSGXGAJXXLBB6", "Karen Webster", "2026-12-01", "White", 5,
    "Affordable and fun",
    "Karen liked the price, found assembly easy and had fun using the trainer.",
  ),
  amazonReview(
    "RKRMMYBA8IZKA", "Bob Eidenshink", "2026-11-10", "Cool Black Blue", null,
    "A thumbs-up",
    "Bob liked the trainer.",
  ),
  amazonReview(
    "R1ZTP0JMHZXG1W", "Yoojin1028", "2026-11-07", "White", null,
    "A favorite choice",
    "Yoojin1028 loved the trainer and gave it two thumbs up.",
  ),
  amazonReview(
    "R3LOTOG4TE15XR", "Tamika Only", "2026-10-20", "Grey", 5,
    "Worth every dollar",
    "Tamika found the trainer easy to assemble and was eager to try it. The first impression was that it would be worth every dollar.",
  ),
  amazonReview(
    "R1R4R43VBZ99MW", "Daconda Fontenot", "2026-10-14", "White", 4,
    "Sticking with short sessions",
    "After two seven-minute sessions a day for three days, Daconda felt a difference and kept going despite sore abs. The trainer felt a little flimsy on carpet, and Daconda thought a hard floor might work better.",
  ),
];
