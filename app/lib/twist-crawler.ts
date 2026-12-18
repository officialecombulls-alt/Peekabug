import type { LpImage } from "~/components/lp/LpArt";
import type { Review } from "~/components/lp/Reviews";

/** Shopify Files images for the Twist Crawler sections and preview gallery. */
const CDN = "https://cdn.shopify.com/s/files/1/0798/9755/9155/files";
const img = (file: string, width: number, height: number, altText: string): LpImage => ({ url: `${CDN}/${file}`, width, height, altText });

export const TC_IMAGES = {
  lifestyle: img("twist-crawler-lifestyle.webp?v=1797563981", 1200, 1200, "Woman turning on the Milky White Twist Crawler on a living room rug"),
  grip: img("twist-crawler-grip.webp?v=1797563981", 1200, 1200, "Hands holding the ribbed grey grips of the Twist Crawler"),
  size: img("twist-crawler-size.webp?v=1797563981", 1200, 1200, "Milky White Twist Crawler standing upright beside an armchair for scale"),
  rails: img("twist-crawler-rails.webp?v=1797563981", 680, 680, "Close-up of the two contoured knee pads and parallel slide rails"),
  storage: img("twist-crawler-storage.webp?v=1797563981", 1200, 1200, "Two sections of the Twist Crawler frame stacked together for storage"),
  crawl: img("twist-crawler-move-crawl.webp?v=1797563981", 1120, 1400, "Woman gliding forward on the Twist Crawler with one knee ahead of the other"),
  twist: img("twist-crawler-move-twist.webp?v=1797563981", 1120, 1400, "Woman rotating her torso with her forearms on the padded rests"),
  plankGlide: img("twist-crawler-move-plank-glide.webp?v=1797563981", 1120, 1400, "Man braced on his forearms with both knee pads near the back of the rails"),
  legSculpt: img("twist-crawler-move-leg-sculpt.webp?v=1797563981", 1120, 1400, "Woman pushing one knee pad back while keeping her other knee tucked forward"),
  galleryCrawl: img("twist-crawler-gallery-crawl.webp?v=1797563981", 1120, 1120, "Side view of the forward reach and alternating knee position during a crawl"),
  galleryPlank: img("twist-crawler-gallery-plank.webp?v=1797563981", 1120, 1120, "Man holding a supported kneeling plank on the Twist Crawler"),
  galleryLeg: img("twist-crawler-gallery-leg.webp?v=1797563981", 1120, 1120, "Side view of the sliding pads as a woman extends one leg behind her"),
  supports: img("twist-crawler-supports.webp?v=1797563981", 535, 535, "Close-up of the Twist Crawler handles, padded elbow rests and adjustment knob"),
  finalCta: img("twist-crawler-final-cta.webp?v=1797563981", 1536, 1024, "Milky White Twist Crawler on a sunlit wood floor beside a sofa"),
};

/** The selected colour leads the gallery and appears in the comparison and sticky bar. */
export const TC_COLOR_IMAGES: Record<string, LpImage> = {
  "Milky White": img("twist-crawler-variant-milky-white.webp?v=1797563981", 1200, 1200, "Milky White Twist Crawler with ivory rails and peach trim, seen from above at an angle"),
  "Dark Gray": img("twist-crawler-variant-dark-gray.webp?v=1797563981", 1200, 1200, "Dark Gray Twist Crawler with white pads and amber handle tips, seen from above at an angle"),
  "Navy Black": img("twist-crawler-variant-navy-black.webp?v=1797563981", 1200, 1200, "Navy Black Twist Crawler with blue trim and white pads, seen from above at an angle"),
};

/** Swatch colour for each variant title; unknown titles get a neutral grey. */
export const TC_SWATCHES: Record<string, string> = {
  "Milky White": "#F1ECE3",
  "Dark Gray": "#6E7175",
  "Navy Black": "#1F2B4A",
};

/** Shown while the store has no product with handle TWIST_CRAWLER_HANDLE. Buttons run in test mode. */
export const TC_PREVIEW_PRODUCT = {
  title: "Twist Crawler V2",
  description:
    "A low-impact crawl and twist trainer for your core, back and full body. Kneel, glide and twist on padded rails for 10-20 minutes a day, at home.",
  // Supplier's US price, for the preview layout. The real price comes from Shopify.
  price: "149.00",
  compareAtPrice: "171.00",
  colors: ["Milky White", "Dark Gray", "Navy Black"],
  images: [
    TC_IMAGES.lifestyle,
    TC_IMAGES.grip,
    TC_IMAGES.size,
    TC_IMAGES.galleryCrawl,
    TC_IMAGES.rails,
    TC_IMAGES.galleryPlank,
    TC_IMAGES.supports,
    TC_IMAGES.galleryLeg,
    TC_IMAGES.storage,
  ],
};

/**
 * PLACEHOLDER reviews for the preview, written for layout testing around what
 * buyers of this product say (back stiffness, easy setup, learning curve, sturdy
 * build). They are not real customer reviews. While TC_REVIEWS_ARE_SAMPLES is true
 * no review data goes into the SEO structured data.
 *
 * Before launch: replace with authentic reviews (or switch to the Review
 * metaobjects in Shopify admin), set TC_RATING to the real figures and the flag to false.
 */
export const TC_REVIEWS_ARE_SAMPLES: boolean = true;

const review = (id: number, name: string, rating: number, date: string, title: string, body: string, photo: LpImage = null): Review => ({
  id: `tc-sample-${id}`,
  name,
  rating,
  title,
  body,
  date,
  photo,
  verified: false,
  reply: null,
});

export const TC_REVIEWS: Review[] = [
  review(1, "Jeff M.", 5, "2026-12-08", "Easy on my 60-year-old knees", "I'm 60 and most home gym gear feels like it was built for someone half my age. The padded knee and elbow rests make this one comfortable. I do about 10 minutes every morning and my lower back is a lot less stiff by lunchtime.", TC_IMAGES.rails),
  review(2, "Brian T.", 5, "2026-12-05", "Six months in, still solid", "I was worried about the plastic parts, but after six months of regular use nothing has loosened or cracked. Glides as smoothly as day one. Good buy."),
  review(3, "Emily R.", 5, "2026-12-03", "Took a few tries, now I love it", "The first session was clumsy, my coordination was all over the place. By the third workout it clicked. I sit at a desk all day and the twisting move feels amazing on my back."),
  review(4, "Mark D.", 5, "2026-11-30", "Upgraded from the first version", "Used the original almost every morning and evening, then got the V2 for the new design. The resistance in both directions makes every rep count."),
  review(5, "Stacy S.", 5, "2026-11-27", "Set up in five minutes", "No tools, just clicked together. It sits in the corner of the bedroom and comes apart when we have guests."),
  review(6, "Carla V.", 5, "2026-11-24", "My core is actually sore (good sore)", "Ten minutes of crawling and twisting and I felt my abs, obliques and shoulders. Low impact, so no knee or ankle pain like with jumping workouts.", TC_IMAGES.supports),
  review(7, "Derek P.", 4, "2026-11-20", "Great workout, check the space first", "Does what it says and feels sturdy. It's longer than I pictured once the rails are on, so measure your spot before you order."),
  review(8, "Linda K.", 5, "2026-11-18", "Gentle enough for my back", "I've had lower back issues for years. I started slow on the lowest height and the twisting stretch has become part of my routine. Feels looser every week."),
  review(9, "Tom H.", 5, "2026-11-15", "Wife and I both use it", "Holds my 210 lb without a wobble. The phone holder is handy for following the workout videos."),
  review(10, "Amanda G.", 4, "2026-11-11", "Fun way to do cardio", "Gets my heart rate up faster than I expected. Knocked a star off only because the pads could be a touch thicker for long sessions."),
];
