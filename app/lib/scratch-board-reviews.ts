import type { Review } from "~/components/lp/Reviews";

/**
 * PLACEHOLDER reviews for the scratch board page, written for layout testing.
 * They are not from real customers. While SCRATCH_REVIEWS_ARE_SAMPLES is true the
 * reviews section says so on the page and no review data goes into the SEO
 * structured data.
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
): Review => ({ id: `sample-${id}`, name, rating, title, body, date, photo: null, verified: !SCRATCH_REVIEWS_ARE_SAMPLES, reply });

export const SCRATCH_BOARD_REVIEWS: Review[] = [
  review(
    1,
    "Megan R.",
    5,
    "2026-12-04",
    "Nail day is finally peaceful",
    "Our beagle used to hide under the bed the second he saw the clippers. With the treats in the drawer he paws at the board on his own now. Two weeks in and his nails are noticeably shorter.",
  ),
  review(
    2,
    "Daniel K.",
    5,
    "2026-12-02",
    "Took three days to click",
    "Day one he just sniffed it. By day three he was digging at it like there was buried treasure. Short sessions with lots of praise worked best for us.",
    "Thanks Daniel! Short, happy sessions are exactly the way to go. Glad he found the treasure.",
  ),
  review(
    3,
    "Priya S.",
    5,
    "2026-11-29",
    "Great for our nervous rescue",
    "Our rescue can't be held still for a trim. Because she's in charge here, she stays relaxed. Worth it for that alone.",
  ),
  review(
    4,
    "Tom H.",
    4,
    "2026-11-27",
    "Works, needs patience",
    "Does what it says, but our older lab needed a lot of encouragement at first. Now we do a few minutes after dinner. Took one star off because the sandpaper wears faster with a big dog.",
    "Thanks for the honest review, Tom. Big dogs do wear the sandpaper faster. Reach out to us any time about replacement sheets.",
  ),
  review(
    5,
    "Jess L.",
    5,
    "2026-11-24",
    "Treat drawer is genius",
    "The pull-out drawer is the whole trick. She can smell the treats but can't reach them, so she keeps scratching. Easy to refill too.",
  ),
  review(
    6,
    "Carlos M.",
    5,
    "2026-11-21",
    "Solid and doesn't slide",
    "Heavier than I expected and it stays put on our wood floors. My two dachshunds take turns on it.",
  ),
  review(
    7,
    "Hannah P.",
    5,
    "2026-11-18",
    "Fewer groomer trips",
    "We used to book a nail trim every three weeks. Now it's more like every couple of months, and only to tidy the back paws.",
  ),
  review(
    8,
    "Olivia W.",
    4,
    "2026-11-15",
    "Good for front paws",
    "Front nails are much better. Back paws still need the occasional trim, which the instructions mention, so no surprise there.",
  ),
  review(
    9,
    "Ryan B.",
    5,
    "2026-11-12",
    "My puppy thinks it's a game",
    "Started our 5-month-old early so nail care is just normal for her. She brings us to the board when she wants a treat.",
  ),
  review(
    10,
    "Aisha N.",
    3,
    "2026-11-08",
    "Slow start for us",
    "My terrier wasn't very interested at first. We're still training and it's getting better slowly. The board itself is well made.",
    "Hi Aisha, some dogs take a little longer. Try their favourite smelly treat in the drawer and reward even one scratch. We're here if you need tips.",
  ),
  review(
    11,
    "Mark D.",
    5,
    "2026-11-05",
    "Quiet, no buzzing",
    "We tried a grinder and the noise terrified her. This is silent, and she actually wags her tail when it comes out.",
  ),
  review(
    12,
    "Sophie G.",
    5,
    "2026-11-01",
    "Bought a second one as a gift",
    "Worked so well for our spaniel that I bought one for my sister's golden. Looks nice enough to leave out in the living room.",
  ),
];
