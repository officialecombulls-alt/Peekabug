import { useMemo, useState } from "react";

import { BRAND } from "~/lib/brand";
import { shopifyImageUrl } from "~/lib/image";

import type { LpImage } from "./LpArt";

/**
 * Customer reviews, stored in Shopify admin as "Review" metaobject entries
 * (Content → Metaobjects → Review). The section is always on the page; with no
 * entries it shows an empty state.
 */
export type Review = {
  id: string;
  name: string;
  rating: number;
  title: string | null;
  body: string;
  date: string | null;
  photo: LpImage;
  verified: boolean;
  /** The store's public answer, shown under the review. */
  reply: string | null;
};

/** External reviews can be displayed even when their star rating is missing. */
export type DisplayReview = Omit<Review, "rating"> & {
  rating: number | null;
  color?: string;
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
 * The "verified" flag. Shopify builds a field's key from its name, so a field named
 * "Verified buyer" gets the key `verified_buyer`: any key starting with "verified"
 * counts, and true / yes / 1 all mean verified.
 */
function isVerified(fields: ReviewNode["fields"]): boolean {
  return fields.some(
    (field) => field.key.startsWith("verified") && ["true", "yes", "1"].includes(field.value?.trim().toLowerCase() ?? ""),
  );
}

/**
 * Review fields: name, rating (integer or Shopify "Rating" type), body (or review),
 * and optional title, date, photo, verified and reply. Incomplete entries are
 * skipped. Newest first.
 */
export function parseReviews(nodes: ReviewNode[]): Review[] {
  const reviews: Array<Review & { sortKey: string }> = [];
  for (const node of nodes) {
    const field = (key: string) => node.fields.find((candidate) => candidate.key === key);
    const text = (key: string) => field(key)?.value?.trim() || null;
    /** First non-empty field whose key matches, e.g. "store_reply" for a field named "Store reply". */
    const textWhere = (match: (key: string) => boolean) =>
      node.fields.find((candidate) => match(candidate.key) && candidate.value?.trim())?.value?.trim() || null;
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
      title: text("title") ?? textWhere((key) => key.endsWith("title")),
      body,
      date,
      photo: referenceImage(field("photo")?.reference),
      verified: isVerified(node.fields),
      reply: text("reply") ?? textWhere((key) => key.includes("reply")),
      sortKey: date ?? node.updatedAt,
    });
  }
  return reviews.sort((a, b) => b.sortKey.localeCompare(a.sortKey)).map(({ sortKey: _sortKey, ...review }) => review);
}

export type ReviewSummary = { average: number; count: number };

export function reviewSummary(reviews: DisplayReview[]): ReviewSummary | null {
  const ratings = reviews.flatMap(({ rating }) => rating == null ? [] : [rating]);
  if (!ratings.length) return null;
  const average = ratings.reduce((sum, rating) => sum + rating, 0) / ratings.length;
  return { average: Math.round(average * 10) / 10, count: ratings.length };
}

const STAR_PATH = "M12 2.6l2.85 5.9 6.45.85-4.72 4.48 1.2 6.42L12 17.1l-5.78 3.15 1.2-6.42L2.7 9.35l6.45-.85z";

/** Five stars, filled to the exact rating (4.7 fills 70% of the fifth). Size comes from `--s` in CSS. */
export function Stars({ rating, className }: { rating: number; className?: string }) {
  const clamped = Math.max(0, Math.min(5, rating));
  const full = Math.floor(clamped);
  const part = clamped - full;
  const row = (filled: boolean) =>
    Array.from({ length: 5 }, (_, index) => (
      <svg key={index} viewBox="0 0 24 24" aria-hidden="true">
        <path d={STAR_PATH} fill={filled ? "currentColor" : "none"} stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" />
      </svg>
    ));
  return (
    <span className={className ? `stars ${className}` : "stars"} role="img" aria-label={`${clamped} out of 5 stars`}>
      <span className="stars-row">{row(false)}</span>
      <span className="stars-row stars-fill" style={{ width: `calc(${full} * (var(--s) + var(--g)) + ${part} * var(--s))` }}>
        {row(true)}
      </span>
    </span>
  );
}

/** "★★★★★ 4.7/5 (1,970 Reviews)" above the hero headline. Links to the reviews section when it is shown. */
export function RatingLink({ summary, linked }: { summary: ReviewSummary | null; linked: boolean }) {
  if (!summary) return null;
  const content = (
    <>
      <Stars rating={summary.average} />
      <span>
        <b>{summary.average.toFixed(1)}/5</b> ({summary.count.toLocaleString("en-US")}{" "}
        {summary.count === 1 ? "Review" : "Reviews"})
      </span>
    </>
  );
  return linked ? (
    <a className="hero-rating" href="#reviews">
      {content}
    </a>
  ) : (
    <p className="hero-rating">{content}</p>
  );
}

const PAGE_SIZE = 6;
const CLAMP_AT = 260;

/** "top" (the default): highest rating first, and within each rating the reviews with photos first. */
type SortKey = "top" | "recent" | "highest" | "lowest" | "media";

function formatReviewDate(date: string): string {
  const parsed = new Date(`${date.slice(0, 10)}T12:00:00Z`);
  if (Number.isNaN(parsed.getTime())) return "";
  return parsed.toLocaleDateString("en-US", { month: "2-digit", day: "2-digit", year: "2-digit", timeZone: "UTC" });
}

function ReviewText({ text }: { text: string }) {
  const [open, setOpen] = useState(false);
  if (text.length <= CLAMP_AT || open) return <p className="rv-text">{text}</p>;
  const cut = text.slice(0, CLAMP_AT);
  return (
    <p className="rv-text">
      {cut.slice(0, cut.lastIndexOf(" ") > 0 ? cut.lastIndexOf(" ") : CLAMP_AT)}…{" "}
      <button type="button" className="rv-more-text" onClick={() => setOpen(true)}>
        Read more
      </button>
    </p>
  );
}

function SearchIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
      <circle cx="11" cy="11" r="6.5" />
      <path d="M16 16l4.5 4.5" />
    </svg>
  );
}

export function Reviews({
  reviews,
  productTitle,
  summary: summaryOverride,
  eyebrow = "Explorer reports",
  importPreview = false,
  notice,
}: {
  reviews: DisplayReview[];
  importPreview?: boolean;
  productTitle: string;
  /** Small label above the heading; pass "" to hide it. */
  eyebrow?: string;
  /** Small note under the heading, e.g. that the reviews shown are placeholders. */
  notice?: string;
  /** Fixed average and count for the summary (HERO_RATING); otherwise calculated from `reviews`. */
  summary?: ReviewSummary | null;
}) {
  const [query, setQuery] = useState("");
  const [stars, setStars] = useState(0);
  const [mediaOnly, setMediaOnly] = useState(false);
  const [sort, setSort] = useState<SortKey>("top");
  const [shown, setShown] = useState(PAGE_SIZE);
  const [page, setPage] = useState(0);

  const list = useMemo(() => {
    const needle = query.trim().toLowerCase();
    const filtered = reviews.filter(
      (review) =>
        (!stars || (review.rating != null && Math.round(review.rating) === stars)) &&
        (!mediaOnly || review.photo?.url) &&
        (!needle || [review.name, review.title ?? "", review.body].some((text) => text.toLowerCase().includes(needle))),
    );
    const hasPhoto = (review: DisplayReview) => Number(Boolean(review.photo?.url));
    // Array sort is stable, so ties keep the newest-first order.
    if (sort === "top") return [...filtered].sort((a, b) => (b.rating ?? 0) - (a.rating ?? 0) || hasPhoto(b) - hasPhoto(a));
    if (sort === "highest") return [...filtered].sort((a, b) => (b.rating ?? 0) - (a.rating ?? 0));
    if (sort === "lowest") return [...filtered].sort((a, b) => (a.rating ?? 6) - (b.rating ?? 6));
    if (sort === "media") return [...filtered].sort((a, b) => Number(Boolean(b.photo?.url)) - Number(Boolean(a.photo?.url)));
    return filtered;
  }, [reviews, query, stars, mediaOnly, sort]);

  const summary = summaryOverride ?? reviewSummary(reviews);
  const hasMedia = reviews.some((review) => review.photo?.url);
  const countLabel = reviews.some((review) => review.rating == null) ? "rating" : "review";
  const resetPaging = () => {
    setShown(PAGE_SIZE);
    setPage(0);
  };
  const previewSize = 20;
  const visible = importPreview ? list.slice(page * previewSize, (page + 1) * previewSize) : list.slice(0, shown);
  const filtering = Boolean(query.trim() || stars || mediaOnly);

  return (
    <section className="section bg-cream" id={importPreview ? undefined : "reviews"}>
      <div className="wrap">
        <div className="center head head-tight">
          {eyebrow ? <span className="eyebrow">{eyebrow}</span> : null}
          <h2>{importPreview ? "Review import preview" : "Customer reviews"}</h2>
          {notice ? <p className="rv-notice">{notice}</p> : null}
        </div>
        <div className="rv-sum">
          <span className="rv-big">{summary ? summary.average.toFixed(1) : "0.0"}</span>
          <div>
            <Stars rating={summary?.average ?? 0} />
            <small>
              {summary
                ? `Based on ${summary.count.toLocaleString("en-US")} ${countLabel}${summary.count === 1 ? "" : "s"}`
                : "No reviews yet"}
            </small>
          </div>
        </div>

        <div className="rv-tools">
          <div className="rv-filters">
            <label className="rv-field rv-search">
              <span className="sr-only">Search reviews</span>
              <input
                type="search"
                placeholder="Search reviews"
                value={query}
                onChange={(event) => (setQuery(event.target.value), resetPaging())}
              />
              <SearchIcon />
            </label>
            <label className="rv-field rv-select">
              <span className="sr-only">Filter by rating</span>
              <select value={stars} onChange={(event) => (setStars(Number(event.target.value)), resetPaging())}>
                <option value={0}>Rating</option>
                {[5, 4, 3, 2, 1].map((value) => (
                  <option key={value} value={value}>
                    {value} {value === 1 ? "star" : "stars"}
                  </option>
                ))}
              </select>
            </label>
            {hasMedia ? (
              <button
                type="button"
                className="rv-field rv-toggle"
                aria-pressed={mediaOnly}
                onClick={() => (setMediaOnly((on) => !on), resetPaging())}
              >
                With media
                <i aria-hidden="true" />
              </button>
            ) : null}
          </div>
          {importPreview && list.length > 0 ? (
            <label className="rv-sort">
              {list.length.toLocaleString("en-US")} entries
              <select aria-label="Review page" value={page} onChange={(event) => setPage(Number(event.target.value))}>
                {Array.from({ length: Math.ceil(list.length / previewSize) }, (_, index) => (
                  <option key={index} value={index}>
                    {index * previewSize + 1}–{Math.min(list.length, (index + 1) * previewSize)}
                  </option>
                ))}
              </select>
            </label>
          ) : null}
          <label className="rv-sort">
            Sort by:
            <select value={sort} onChange={(event) => (setSort(event.target.value as SortKey), resetPaging())}>
              <option value="top">{hasMedia ? "Top rated with photos" : "Top rated"}</option>
              <option value="recent">Most recent</option>
              <option value="highest">Highest rating</option>
              <option value="lowest">Lowest rating</option>
              {hasMedia ? <option value="media">With media first</option> : null}
            </select>
          </label>
        </div>

        <div className="rv-list">
          {visible.map((review) => (
            <article className="rv" key={review.id}>
              <div className="rv-who">
                <span className="rv-avatar" aria-hidden="true">
                  {review.name.charAt(0).toUpperCase()}
                  {review.verified ? (
                    <i>
                      <svg viewBox="0 0 24 24">
                        <path d="M6 12.5l4 4L18 8" fill="none" stroke="currentColor" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" />
                      </svg>
                    </i>
                  ) : null}
                </span>
                <div>
                  <b>{review.name}</b>
                  {review.verified ? <span className="rv-ver">Verified Buyer</span> : null}
                </div>
              </div>
              <div className="rv-main">
                {review.rating != null || review.title ? (
                  <div className="rv-head">
                    {review.rating != null ? <Stars rating={review.rating} /> : null}
                    {review.title ? <h3>{review.title}</h3> : null}
                  </div>
                ) : null}
                <ReviewText text={review.body} />
                {review.photo?.url ? (
                  <a className="rv-photo" href={review.photo.url} target="_blank" rel="noreferrer">
                    <img
                      src={shopifyImageUrl(review.photo.url, { width: 240, height: 240, crop: "center" })}
                      width={120}
                      height={120}
                      alt={review.photo.altText || `Photo from ${review.name}`}
                      loading="lazy"
                    />
                  </a>
                ) : null}
                <p className="rv-product">
                  {review.color ? "Color" : "Product reviewed"}: <b>{review.color ?? productTitle}</b>
                </p>
                {review.reply ? (
                  <div className="rv-reply">
                    <b>{BRAND.name} Support</b>
                    <p>{review.reply}</p>
                  </div>
                ) : null}
              </div>
              {review.date ? (
                <time className="rv-date" dateTime={review.date}>
                  {formatReviewDate(review.date)}
                </time>
              ) : null}
            </article>
          ))}
          {list.length === 0 ? (
            <div className="rv-empty">
              <p>{reviews.length ? "No reviews match those filters." : "No reviews yet. They'll show up here soon."}</p>
              {filtering ? (
                <button
                  type="button"
                  className="btn btn-ghost btn-sm"
                  onClick={() => (setQuery(""), setStars(0), setMediaOnly(false), resetPaging())}
                >
                  Clear filters
                </button>
              ) : null}
            </div>
          ) : null}
        </div>

        {!importPreview && list.length > shown ? (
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
