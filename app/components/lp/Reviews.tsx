import { useState } from "react";

import { shopifyImageUrl } from "~/lib/image";

import type { LpImage } from "./LpArt";

/**
 * Customer reviews, stored in Shopify admin as "Review" metaobject entries
 * (Content → Metaobjects → Review). With no reviews the section is hidden.
 */
export type Review = {
  id: string;
  name: string;
  rating: number;
  body: string;
  date: string | null;
  photo: LpImage;
  verified: boolean;
};

type ReviewNode = {
  id: string;
  updatedAt: string;
  fields: Array<{ key: string; value?: string | null; reference?: unknown }>;
};

function referenceImage(reference: unknown): LpImage {
  return reference && typeof reference === "object" && "image" in reference
    ? (reference as { image: LpImage }).image
    : null;
}

/**
 * Review fields: name, rating (integer or Shopify "Rating" type), body (or review),
 * and optional date, photo and verified. Incomplete entries are skipped. Newest first.
 */
export function parseReviews(nodes: ReviewNode[]): Review[] {
  const reviews: Array<Review & { sortKey: string }> = [];
  for (const node of nodes) {
    const field = (key: string) => node.fields.find((candidate) => candidate.key === key);
    const text = (key: string) => field(key)?.value?.trim() || null;
    let ratingValue = text("rating");
    if (ratingValue?.startsWith("{")) {
      try {
        ratingValue = String((JSON.parse(ratingValue) as { value?: unknown }).value ?? "");
      } catch {
        ratingValue = null;
      }
    }
    const rating = Number(ratingValue);
    const name = text("name");
    const body = text("body") ?? text("review");
    if (!name || !body || !Number.isFinite(rating) || rating < 1 || rating > 5) continue;
    const date = text("date");
    reviews.push({
      id: node.id,
      name,
      rating: Math.round(rating * 10) / 10,
      body,
      date,
      photo: referenceImage(field("photo")?.reference),
      verified: text("verified") === "true",
      sortKey: date ?? node.updatedAt,
    });
  }
  return reviews.sort((a, b) => b.sortKey.localeCompare(a.sortKey)).map(({ sortKey: _sortKey, ...review }) => review);
}

export type ReviewSummary = { average: number; count: number };

export function reviewSummary(reviews: Review[]): ReviewSummary | null {
  if (!reviews.length) return null;
  const average = reviews.reduce((sum, review) => sum + review.rating, 0) / reviews.length;
  return { average: Math.round(average * 10) / 10, count: reviews.length };
}

const starString = (rating: number) => {
  const full = Math.round(rating);
  return "★★★★★".slice(0, full) + "☆☆☆☆☆".slice(0, 5 - full);
};

export function Stars({ rating, className = "stars" }: { rating: number; className?: string }) {
  return (
    <span className={className} role="img" aria-label={`${rating} out of 5 stars`}>
      {starString(rating)}
    </span>
  );
}

/** "★★★★★ 4.8 · 12 parent reviews" link under the product name. Hidden with no reviews. */
export function RatingLink({ summary }: { summary: ReviewSummary | null }) {
  if (!summary) return null;
  return (
    <a className="hero-rating" href="#reviews">
      <Stars rating={summary.average} /> {summary.average.toFixed(1)} · {summary.count} parent{" "}
      {summary.count === 1 ? "review" : "reviews"}
    </a>
  );
}

const PAGE_SIZE = 9;

function formatReviewDate(date: string): string {
  const parsed = new Date(`${date.slice(0, 10)}T12:00:00Z`);
  if (Number.isNaN(parsed.getTime())) return "";
  return parsed.toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric", timeZone: "UTC" });
}

export function Reviews({ reviews }: { reviews: Review[] }) {
  const [filter, setFilter] = useState<"all" | "photo">("all");
  const [shown, setShown] = useState(PAGE_SIZE);
  const summary = reviewSummary(reviews);
  if (!summary) return null;

  const withPhotos = reviews.filter((review) => review.photo?.url);
  const list = filter === "photo" ? withPhotos : reviews;
  const counts = [5, 4, 3, 2, 1].map((stars) => ({
    stars,
    count: reviews.filter((review) => Math.round(review.rating) === stars).length,
  }));

  return (
    <section className="section bg-cream" id="reviews">
      <div className="wrap">
        <div className="center head head-tight">
          <span className="eyebrow">Explorer reports</span>
          <h2>What families are finding</h2>
        </div>
        <div className="rv-sum">
          <div className="rv-avg">
            <div className="big">{summary.average.toFixed(1)}</div>
            <Stars rating={summary.average} />
            <small>
              Based on {summary.count} {summary.count === 1 ? "review" : "reviews"}
            </small>
          </div>
          <ul className="rv-bars" aria-label="Rating breakdown">
            {counts.map(({ stars, count }) => (
              <li className="rv-bar" key={stars}>
                <span>{stars} ★</span>
                <i aria-hidden="true">
                  <b style={{ width: `${(count / summary.count) * 100}%` }} />
                </i>
                <span>{count}</span>
              </li>
            ))}
          </ul>
        </div>
        {withPhotos.length ? (
          <div className="rv-tools">
            <div className="chips">
              <button type="button" aria-pressed={filter === "all"} onClick={() => (setFilter("all"), setShown(PAGE_SIZE))}>
                All
              </button>
              <button type="button" aria-pressed={filter === "photo"} onClick={() => (setFilter("photo"), setShown(PAGE_SIZE))}>
                With photos
              </button>
            </div>
          </div>
        ) : null}
        <div className="rv-grid">
          {list.slice(0, shown).map((review) => (
            <article className="rv" key={review.id}>
              {review.photo?.url ? (
                <img
                  src={shopifyImageUrl(review.photo.url, { width: 600 })}
                  width={review.photo.width ?? undefined}
                  height={review.photo.height ?? undefined}
                  alt={`Photo from ${review.name}`}
                  loading="lazy"
                />
              ) : null}
              <div className="body">
                <div className="who">
                  {review.name}
                  {review.verified ? <span className="ver">✔ Verified</span> : null}
                </div>
                <Stars rating={review.rating} />
                <p>{review.body}</p>
                {review.date ? <time dateTime={review.date}>{formatReviewDate(review.date)}</time> : null}
              </div>
            </article>
          ))}
        </div>
        {list.length > shown ? (
          <div className="rv-more">
            <button type="button" className="btn btn-ghost btn-sm" onClick={() => setShown((n) => n + PAGE_SIZE)}>
              Show more reviews
            </button>
          </div>
        ) : null}
      </div>
    </section>
  );
}
