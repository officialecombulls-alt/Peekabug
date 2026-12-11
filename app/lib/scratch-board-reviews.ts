import type { LpImage } from "~/components/lp/LpArt";
import type { Review } from "~/components/lp/Reviews";
import { SB_REVIEW_PHOTOS as P } from "~/lib/scratch-board-images";

/**
 * PLACEHOLDER reviews for the scratch board page, written for layout testing.
 * The text is not from real customers. While SCRATCH_REVIEWS_ARE_SAMPLES is true
 * no review data goes into the SEO structured data. The page shows no note about
 * it, so replace these before the page goes live. The "verified" flags are for the preview layout only: only
 * mark a review verified when it comes from a real order.
 *
 * Before launch: replace this list with authentic reviews (or switch the page to
 * the Review metaobjects in Shopify admin), then set the flag to false.
 */
export const SCRATCH_REVIEWS_ARE_SAMPLES: boolean = true;

const review = (
  id: number,
  name: string,
  rating: number,
  date: string,
  title: string,
  body: string,
  reply: string | null = null,
  extra: { photo?: LpImage; verified?: boolean } = {},
): Review => ({ id: `sample-${id}`, name, rating, title, body, date, photo: extra.photo ?? null, verified: extra.verified ?? false, reply });

export const SCRATCH_BOARD_REVIEWS: Review[] = [
  review(
    1,
    "Megan R.",
    5,
    "2026-12-04",
    "Nail day is finally peaceful",
    "Our pup used to hide under the bed the second he saw the clippers. With the treats in the drawer he paws at the board on his own now. Two weeks in and his nails are noticeably shorter.",
    null,
    { photo: P.tree, verified: true },
  ),
  // Treat Box and Spin Pad photos second and third, in picker order.
  review(
    13,
    "Jordan P.",
    5,
    "2026-12-03",
    "Love the treat box in the base",
    "We keep it tilted at the middle angle and our lab goes straight for it when he hears the treat box open. His front nails have never looked this tidy.",
    null,
    { photo: { url: "https://cdn.shopify.com/s/files/1/0798/9755/9155/files/1_1bbce72e-6c98-4598-a8e9-88aa49fd54e2.jpg?v=1797002231", altText: "Dog using the Treat Box scratch board", width: null, height: null }, verified: true },
  ),
  review(
    14,
    "Alicia T.",
    5,
    "2026-12-02",
    "She spins it for the treats",
    "Took our corgi two sessions to figure out the rotating box. Now she scratches and spins until every treat is gone, and her nails are filing down nicely.",
    null,
    { photo: { url: "https://cdn.shopify.com/s/files/1/0798/9755/9155/files/2_c8ad28cc-69ee-471b-9058-9e11d153b4d6.jpg?v=1797002233", altText: "Dog using the Spin Pad", width: null, height: null }, verified: true },
  ),
  review(
    2,
    "Daniel K.",
    5,
    "2026-12-02",
    "Took three days to click",
    "Day one he just sniffed it. By day three he was digging at it like there was buried treasure. Short sessions with lots of praise worked best for us.",
    "Thanks Daniel! Short, happy sessions are exactly the way to go. Glad he found the treasure.",
    { photo: P.shepherdScratching, verified: true },
  ),
  review(
    3,
    "Priya S.",
    5,
    "2026-11-29",
    "Great for our nervous rescue",
    "Our rescue can't be held still for a trim. Because she's in charge here, she stays relaxed. Worth it for that alone.",
    null,
    { verified: true },
  ),
  review(
    4,
    "Tom H.",
    4,
    "2026-11-27",
    "Works, needs patience",
    "Does what it says, but our rottweiler needed a lot of encouragement at first. Now we do a few minutes after dinner. Took one star off because the sandpaper wears faster with a big dog.",
    "Thanks for the honest review, Tom. Big dogs do wear the sandpaper faster. Reach out to us any time about replacement sheets.",
    { photo: P.rottweiler, verified: true },
  ),
  review(
    5,
    "Jess L.",
    5,
    "2026-11-24",
    "Treat drawer is genius",
    "The pull-out drawer is the whole trick. She can smell the treats but can't reach them, so she keeps scratching. Easy to refill too.",
    null,
    { photo: P.drawer, verified: false },
  ),
  review(
    6,
    "Carlos M.",
    5,
    "2026-11-21",
    "Solid and doesn't slide",
    "Heavier than I expected and it stays put on our wood floors. My two dachshunds take turns on it.",
    null,
    { photo: P.dachshund, verified: true },
  ),
  review(
    7,
    "Hannah P.",
    5,
    "2026-11-18",
    "Fewer groomer trips",
    "We used to book a nail trim every three weeks. Now it's more like every couple of months, and only to tidy the back paws.",
    null,
    { photo: P.closeUp, verified: false },
  ),
  review(
    8,
    "Olivia W.",
    4,
    "2026-11-15",
    "Good for front paws",
    "Front nails are much better. Back paws still need the occasional trim, which the instructions mention, so no surprise there.",
    null,
    { verified: true },
  ),
  review(
    9,
    "Ryan B.",
    5,
    "2026-11-12",
    "My puppy thinks it's a game",
    "Started our 5-month-old early so nail care is just normal for her. She brings us to the board when she wants a treat.",
    null,
    { verified: false },
  ),
  review(
    10,
    "Aisha N.",
    3,
    "2026-11-08",
    "Slow start for us",
    "My shepherd mix wasn't very interested at first (the cat was, though). We're still training and it's getting better slowly. The board itself is well made.",
    "Hi Aisha, some dogs take a little longer. Try their favourite smelly treat in the drawer and reward even one scratch. We're here if you need tips.",
    { photo: P.shepherdAndCat, verified: true },
  ),
  review(
    11,
    "Mark D.",
    5,
    "2026-11-05",
    "Quiet, no buzzing",
    "We tried a grinder and the noise terrified her. This is silent, and she actually wags her tail when it comes out.",
    null,
    { verified: false },
  ),
  review(
    12,
    "Sophie G.",
    5,
    "2026-11-01",
    "Bought a second one as a gift",
    "Worked so well for our spaniel that I bought a second one for my sister's golden. Both arrived well packed. Looks nice enough to leave out in the living room.",
    null,
    { photo: P.unboxing, verified: true },
  ),
];
