import { type ReactNode, useEffect, useState } from "react";

import { BRAND } from "~/lib/brand";
import { RETURN_DAYS, SALE_NAME, SHIPPING } from "~/lib/lp-config";
import { shopifyImageUrl } from "~/lib/image";
import { formatMoney, type Money } from "~/lib/money";

import type { BundleOffer } from "./bundles";
import { CountdownText, useSaleActive } from "./Countdown";
import type { LpImage } from "./LpArt";
import { RatingLink, type ReviewSummary } from "./Reviews";
import type { CartableVariant } from "./useBundleCart";

const TruckIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M3 7h11v9H3zM14 10h4l3 3v3h-7z" />
    <circle cx="7" cy="17.5" r="1.8" />
    <circle cx="17.5" cy="17.5" r="1.8" />
  </svg>
);

/** "Fri, 4th Dec": the delivery date, computed in the visitor's browser after mount. */
function useReceiveBy(days: number) {
  const [label, setLabel] = useState<string | null>(null);
  useEffect(() => {
    const date = new Date();
    date.setDate(date.getDate() + days);
    const n = date.getDate();
    const suffix = n % 100 >= 11 && n % 100 <= 13 ? "th" : ({ 1: "st", 2: "nd", 3: "rd" } as Record<number, string>)[n % 10] ?? "th";
    const weekday = date.toLocaleDateString("en-US", { weekday: "short" });
    const month = date.toLocaleDateString("en-US", { month: "short" });
    setLabel(`${weekday}, ${n}${suffix} ${month}`);
  }, [days]);
  return label;
}

/** Hero copy for a product other than the PekkaBug. Without it the PekkaBug copy shows. */
export type BuyBoxCopy = {
  /** Big line above the sub text. Leave out to show the Shopify product title there instead. */
  headline?: string;
  sub: ReactNode;
  ticks: string[];
  /** Small questions under the buy button. */
  details: Array<{ q: string; a: ReactNode }>;
  /** Button text while the bundle is being added, e.g. "Adding...". */
  busyLabel?: string;
  /** Button text when the product can't be bought. Default "Sold out". */
  soldOutLabel?: string;
};

/** One product in a "Choose your board" picker, shown instead of the bundles. */
export type BuyBoxChoice = {
  handle: string;
  title: string;
  name: string;
  about: string;
  specs: string[];
  image: LpImage;
  price: Money;
  compareAtPrice?: Money | null;
  available: boolean;
};

type BuyBoxProps = {
  copy?: BuyBoxCopy;
  /** Products to choose between; replaces the bundle cards. */
  choices?: BuyBoxChoice[];
  chosen?: string;
  onChoose?: (handle: string) => void;
  productTitle: string;
  rating: ReviewSummary | null;
  /** True when the reviews section is on the page, so the rating can link to it. */
  ratingLinked: boolean;
  offers: BundleOffer[];
  selected: BundleOffer | undefined;
  onSelect: (quantity: number) => void;
  addon: CartableVariant | null;
  addonChecked: boolean;
  onAddonChange: (checked: boolean) => void;
  onBuy: () => void;
  busy: boolean;
  error: string | null;
  available: boolean;
};

export function BuyBox({
  copy,
  choices,
  chosen,
  onChoose,
  productTitle,
  rating,
  ratingLinked,
  offers,
  selected,
  onSelect,
  addon,
  addonChecked,
  onAddonChange,
  onBuy,
  busy,
  error,
  available,
}: BuyBoxProps) {
  const saleActive = useSaleActive();
  const receiveBy = useReceiveBy(SHIPPING.deliveryDays);
  const addonTotal = addon && addonChecked && selected ? Number(addon.price.amount) * selected.quantity : 0;
  const total = selected ? selected.total + addonTotal : 0;

  return (
    <div className="buy">
      {/* The product name stays the page's one H1 for SEO and screen readers; the star rating sits in its place. */}
      {copy && !copy.headline ? null : <h1 className="sr-only">{productTitle}</h1>}
      <RatingLink summary={rating} linked={ratingLinked} />
      {copy ? (
        <>
          {copy.headline ? <p className="headline">{copy.headline}</p> : <h1 className="headline">{productTitle}</h1>}
          <p className="sub">{copy.sub}</p>
          <ul className="ticks ticks-top">
            {copy.ticks.map((tick) => (
              <li key={tick}>{tick}</li>
            ))}
          </ul>
        </>
      ) : (
        <>
          <p className="headline">The screen that sends kids outside.</p>
          <p className="sub">
            <b>The hands-on STEM explorer for ages 3–12</b> that turns curiosity into real outdoor discovery, with a
            bendy, lit-up camera that peeks where little eyes can&apos;t.
          </p>
          <ul className="ticks">
            <li>Swaps Tablet Time For Backyard Time</li>
            <li>Sparks Real Hands-On Science</li>
            <li>Adventure-Ready Family Fun</li>
            <li>Capture &amp; Keep Every Discovery</li>
          </ul>
        </>
      )}

      {choices ? (
        <>
          <div className="bundle-title">Choose your board</div>
          <div className="choices" role="radiogroup" aria-label="Choose your board">
            {choices.map((choice) => {
              const on = choice.handle === chosen;
              const price = Number(choice.price.amount);
              const was = choice.compareAtPrice && Number(choice.compareAtPrice.amount) > price ? choice.compareAtPrice : null;
              const off = was ? Number(was.amount) - price : 0;
              return (
                <label key={choice.handle} className={`choice${on ? " on" : ""}${choice.available ? "" : " out"}`}>
                  <input
                    type="radio"
                    name="choice"
                    value={choice.handle}
                    checked={on}
                    disabled={!choice.available}
                    onChange={() => onChoose?.(choice.handle)}
                  />
                  <span className="choice-off">{was ? `${Math.round((off / Number(was.amount)) * 100)}% OFF` : "\u00a0"}</span>
                  <span className="choice-pic">
                    {choice.image?.url ? (
                      <img src={shopifyImageUrl(choice.image.url, { width: 240, height: 240, crop: "center" })} width={120} height={120} alt="" />
                    ) : null}
                    {choice.available ? null : <span className="choice-sold">Sold out</span>}
                  </span>
                  <button
                    type="button"
                    className="choice-info"
                    aria-label={`About ${choice.title}`}
                    onClick={(event) => {
                      event.preventDefault(); // don't also pick the card
                      (document.getElementById(`about-${choice.handle}`) as HTMLDialogElement | null)?.showModal();
                    }}
                  >
                    ?
                  </button>
                  <span className="t">{choice.name}</span>
                  <b className="p">{formatMoney(price, choice.price.currencyCode)}</b>
                  {was ? <s>{formatMoney(was.amount, was.currencyCode)}</s> : null}
                </label>
              );
            })}
            {choices.map((choice) => (
              <dialog key={choice.handle} id={`about-${choice.handle}`} className="choice-about" aria-labelledby={`about-${choice.handle}-t`} {...{ closedby: "any" }}>
                <form method="dialog">
                  <button className="choice-close" aria-label="Close">×</button>
                </form>
                {choice.image?.url ? <img src={shopifyImageUrl(choice.image.url, { width: 800 })} alt={choice.title} loading="lazy" /> : null}
                <h3 id={`about-${choice.handle}-t`}>{choice.title}</h3>
                {choice.about ? <p>{choice.about}</p> : null}
                {choice.specs.length ? (
                  <ul>
                    {choice.specs.map((spec) => (
                      <li key={spec}>{spec}</li>
                    ))}
                  </ul>
                ) : null}
              </dialog>
            ))}
          </div>
        </>
      ) : (
        <>
          <div className="bundle-title">{saleActive ? `${SALE_NAME} bundles: buy more, save more` : "Bundle & save: buy more, save more"}</div>
          {saleActive ? (
            <p className="sale-clock">
              Sale ends in <CountdownText fallback="a few days" />
            </p>
          ) : null}
          <div className="bundles" role="radiogroup" aria-label="Choose a bundle">
            {offers.map((offer) => {
              const on = offer.quantity === selected?.quantity;
              return (
                <label key={offer.quantity} className={on ? "bundle on" : "bundle"}>
                  {offer.flag ? <span className="flag">{offer.flag}</span> : null}
                  <input type="radio" name="bundle" value={offer.quantity} checked={on} onChange={() => onSelect(offer.quantity)} />
                  <span className="dot" />
                  <span>
                    <span className="t">{offer.title}</span>
                    {offer.savePercent ? <span className="save">SAVE {offer.savePercent}%</span> : null}
                    <br />
                    <span className="s">
                      {offer.quantity > 1 ? `${formatMoney(offer.each, offer.currencyCode)} each` : offer.subtitle}
                    </span>
                  </span>
                  <span className="p">
                    <b>{formatMoney(offer.total, offer.currencyCode)}</b>
                    {offer.wasTotal ? <s>{formatMoney(offer.wasTotal, offer.currencyCode)}</s> : null}
                  </span>
                </label>
              );
            })}
          </div>
        </>
      )}

      {addon ? (
        <label className="addon">
          <input type="checkbox" checked={addonChecked} onChange={(event) => onAddonChange(event.target.checked)} />
          <span>
            <b>
              Add a 32GB microSD card +{formatMoney(addon.price.amount, addon.price.currencyCode)}
              {selected && selected.quantity > 1 ? " each" : ""}
            </b>
            <small>Saves their photos &amp; videos. Not included in the box.</small>
          </span>
        </label>
      ) : null}

      <div className="eta">
        <TruckIcon />
        <span>{receiveBy ? <>Order now, receive by <b>{receiveBy}</b></> : <>Ships fast from our warehouse</>}</span>
      </div>
      <button type="button" className="btn btn-buy" id="atc" onClick={onBuy} disabled={!available || busy}>
        {busy && copy?.busyLabel ? (
          <span>{copy.busyLabel}</span>
        ) : available ? (
          <span>Add to cart{selected ? ` · ${formatMoney(total, selected.currencyCode)}` : ""}</span>
        ) : (
          <span>{copy?.soldOutLabel ?? "Sold out"}</span>
        )}
      </button>
      {error ? (
        <p className="buy-error" role="alert">
          {error}
        </p>
      ) : null}

      <div className="assure">
        <span>
          <TruckIcon />
          {SHIPPING.freeShipping ? "Free shipping" : "Fast shipping"}
        </span>
        <span>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M12 3l7 3v6c0 4.4-3 7.7-7 9-4-1.3-7-4.6-7-9V6z" />
            <path d="M9 12l2 2 4-4" />
          </svg>
          {RETURN_DAYS}-day money-back
        </span>
        <span>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <rect x="4" y="10" width="16" height="11" rx="2" />
            <path d="M8 10V7a4 4 0 0 1 8 0v3" />
          </svg>
          Secure checkout
        </span>
      </div>

      {copy ? (
        // Phones: the points sit here, above the accordion, instead of under the title.
        <ul className="ticks ticks-acc">
          {copy.ticks.map((tick) => (
            <li key={tick}>{tick}</li>
          ))}
        </ul>
      ) : null}
      {copy ? (
        copy.details.map((item) => (
          <details className="acc" key={item.q}>
            <summary>{item.q}</summary>
            <div className="in">{item.a}</div>
          </details>
        ))
      ) : (
        <>
          <details className="acc">
            <summary>How does it work?</summary>
            <div className="in">
              Switch it on and the screen shows live video straight away. Bend the cable into any hole or puddle, tap the
              light button to brighten dark spots, and press once to take a photo or video. No app, no Wi-Fi, no phone
              needed.
            </div>
          </details>
          <details className="acc">
            <summary>What age is it best for?</summary>
            <div className="in">
              Made for ages 3–12. Under-5s usually need a grown-up to help aim the cable at first. Older kids run their own
              expeditions and love filming what they find.
            </div>
          </details>
          <details className="acc">
            <summary>What&apos;s in the box?</summary>
            <div className="in">
              <ul>
                <li>{BRAND.name} PekkaBug (2.4&quot; screen, 31&quot; bendy cable)</li>
                <li>USB-C charging cable</li>
                <li>Instruction manual</li>
              </ul>
              <p className="in-note">
                microSD card sold separately.{addon ? " Add one above to save photos and videos." : ""}
              </p>
            </div>
          </details>
        </>
      )}
    </div>
  );
}

/** Highest bundle saving, from Shopify prices (no hard-coded percentage). */
export function maxSavePercent(offers: BundleOffer[]) {
  return offers.reduce<number | null>((best, offer) => (offer.savePercent && offer.savePercent > (best ?? 0) ? offer.savePercent : best), null);
}

