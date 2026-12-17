import type { LpImage } from "~/components/lp/LpArt";
import type { Review } from "~/components/lp/Reviews";

/**
 * Twist Crawler page (/lp/twist-crawler): images, preview product and reviews.
 *
 * PREVIEW ONLY. The images below are the supplier's (FlexiHome) product photos on
 * their own Shopify CDN, and carry their logo. Before launch, add the product to
 * this store with our own photos: the page then uses the Shopify product (title,
 * price, images, variants) and these are only fallbacks.
 */
const CDN = "https://cdn.shopify.com/s/files/1/0940/4769/9231/files";
const img = (file: string, width: number, height: number, altText: string): LpImage => ({ url: `${CDN}/${file}`, width, height, altText });

export const TC_IMAGES = {
  hero: img("image_8.webp", 1000, 1000, "Woman on the Twist Crawler in a bright living room"),
  cardio: img("JYJ-AM-09.webp", 1254, 1254, "Cardio, core and a sculpted you"),
  muscles: img("JYJ-AM-08.webp", 1254, 1254, "Muscle groups the Twist Crawler targets"),
  recommended: img("main-10.webp", 1500, 1500, "10-20 minutes a day"),
  twist: img("JYJ-AM-02.webp", 1600, 1600, "360° spine twist movement"),
  moves: img("JYJ-AM-05.webp", 1600, 1600, "Exercises you can do on the Twist Crawler"),
  upgraded: img("JYJ-AM-ZT-1.webp", 1600, 1600, "Twist Crawler V2 upgrades"),
  pads: img("JYJ-AM-ZT-3.webp", 1600, 1600, "Dual sliding pads"),
  build: img("JYJ-AM-ZT-2.webp", 1600, 1600, "Sturdy frame and padded supports"),
  extra: img("JYJ-AM-ZT-4.webp", 1600, 1600, "Twist Crawler details"),
  features: img("JYJ-AM-07.webp", 1600, 1600, "Anti-slip handles, elbow pads and slide rails"),
  size: img("JYJ-AM-10.webp", 1600, 1600, "Twist Crawler dimensions"),
};

/** Studio shot of each colour, used for the colour picker and as the first gallery image. */
export const TC_COLOR_IMAGES: Record<string, LpImage> = {
  "Milky White": img("ZT-01.webp", 1000, 1000, "Twist Crawler in Milky White"),
  "Dark Gray": img("JYJ-GY-ZT-01.webp", 800, 800, "Twist Crawler in Dark Gray"),
  "Navy Black": img("JYJ-BL-XQY-01.webp", 1254, 1254, "Twist Crawler in Navy Black"),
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
  images: [TC_IMAGES.hero, TC_IMAGES.cardio, TC_IMAGES.muscles, TC_IMAGES.twist, TC_IMAGES.moves, TC_IMAGES.upgraded, TC_IMAGES.pads, TC_IMAGES.build, TC_IMAGES.recommended],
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
  review(1, "Jeff M.", 5, "2026-12-08", "Easy on my 60-year-old knees", "I'm 60 and most home gym gear feels like it was built for someone half my age. The padded knee and elbow rests make this one comfortable. I do about 10 minutes every morning and my lower back is a lot less stiff by lunchtime.", TC_IMAGES.hero),
  review(2, "Brian T.", 5, "2026-12-05", "Six months in, still solid", "I was worried about the plastic parts, but after six months of regular use nothing has loosened or cracked. Glides as smoothly as day one. Good buy."),
  review(3, "Emily R.", 5, "2026-12-03", "Took a few tries, now I love it", "The first session was clumsy, my coordination was all over the place. By the third workout it clicked. I sit at a desk all day and the twisting move feels amazing on my back."),
  review(4, "Mark D.", 5, "2026-11-30", "Upgraded from the first version", "Used the original almost every morning and evening, then got the V2 for the new design. The resistance in both directions makes every rep count."),
  review(5, "Stacy S.", 5, "2026-11-27", "Set up in five minutes", "No tools, just clicked together. It sits in the corner of the bedroom and comes apart when we have guests."),
  review(6, "Carla V.", 5, "2026-11-24", "My core is actually sore (good sore)", "Ten minutes of crawling and twisting and I felt my abs, obliques and shoulders. Low impact, so no knee or ankle pain like with jumping workouts.", TC_IMAGES.moves),
  review(7, "Derek P.", 4, "2026-11-20", "Great workout, check the space first", "Does what it says and feels sturdy. It's longer than I pictured once the rails are on, so measure your spot before you order."),
  review(8, "Linda K.", 5, "2026-11-18", "Gentle enough for my back", "I've had lower back issues for years. I started slow on the lowest height and the twisting stretch has become part of my routine. Feels looser every week."),
  review(9, "Tom H.", 5, "2026-11-15", "Wife and I both use it", "Holds my 210 lb without a wobble. The phone holder is handy for following the workout videos."),
  review(10, "Amanda G.", 4, "2026-11-11", "Fun way to do cardio", "Gets my heart rate up faster than I expected. Knocked a star off only because the pads could be a touch thicker for long sessions."),
];
