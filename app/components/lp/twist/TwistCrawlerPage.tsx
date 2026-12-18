import { useEffect, useRef, useState } from "react";
import { useSearchParams } from "react-router";

import { BRAND } from "~/lib/brand";
import { CART_DRAWER_ID, openCartDrawer } from "~/lib/cart-drawer";
import { useCart, useCartForm } from "~/lib/cart";
import { shopifyImageUrl } from "~/lib/image";
import { RETURN_DAYS, SHIPPING } from "~/lib/lp-config";
import { trackMetaAddToCart } from "~/lib/meta-pixel";
import { formatMoney } from "~/lib/money";
import { TC_IMAGES, TC_SWATCHES } from "~/lib/twist-crawler";

import type { LpImage } from "../LpArt";
import { Logo } from "../Logo";
import { type Review, type ReviewSummary, Reviews, Stars } from "../Reviews";

/**
 * The Twist Crawler page (/lp/twist-crawler). Layout and theme follow the
 * Reformly product page the owner picked as a reference: white page, deep indigo
 * text, a violet accent, soft lavender panels and Plus Jakarta Sans (`.tc` in
 * twist-crawler.css).
 */

const NAME = "Twist Crawler";

type Money = { amount: string; currencyCode: string };
type Img = NonNullable<LpImage>;
export type TcVariant = {
  id: string;
  title: string;
  selectedOptions: { name: string; value: string }[];
  availableForSale: boolean;
  price: Money;
  compareAtPrice?: Money | null;
  image?: LpImage;
};
export type TcProduct = {
  id: string;
  handle: string;
  title: string;
  description: string;
  options: { name: string; optionValues: { name: string }[] }[];
  images: Img[];
  variants: TcVariant[];
};

/* ----------------------------------------------------------------- helpers */

function Pic({ image, widths = [480, 800, 1200], sizes = "(max-width: 960px) 100vw, 560px", eager, className }: { image: LpImage; widths?: number[]; sizes?: string; eager?: boolean; className?: string }) {
  if (!image?.url) return null;
  const usable = image.width ? widths.filter((w) => w <= image.width!) : widths;
  const list = usable.length ? usable : [image.width ?? widths[0]];
  return (
    <img
      className={className}
      src={shopifyImageUrl(image.url, { width: list[Math.min(1, list.length - 1)] })}
      srcSet={list.map((w) => `${shopifyImageUrl(image.url, { width: w })} ${w}w`).join(", ")}
      sizes={sizes}
      width={image.width ?? undefined}
      height={image.height ?? undefined}
      alt={image.altText ?? ""}
      loading={eager ? "eager" : "lazy"}
      fetchPriority={eager ? "high" : undefined}
      decoding="async"
    />
  );
}

function scrollToBuy(event?: React.MouseEvent) {
  event?.preventDefault();
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  document.getElementById("buy")?.scrollIntoView({ behavior: reduced ? "auto" : "smooth", block: "start" });
}

const colorOf = (variant: TcVariant) => variant.selectedOptions.find((option) => option.name === "Color")?.value ?? variant.title;
const saveAmount = (variant: TcVariant) => Math.max(0, Number(variant.compareAtPrice?.amount ?? 0) - Number(variant.price.amount));
const savePercent = (variant: TcVariant) => {
  const was = Number(variant.compareAtPrice?.amount ?? 0);
  const now = Number(variant.price.amount);
  return was > now ? Math.round((1 - now / was) * 100) : 0;
};

const Check = () => (
  <svg viewBox="0 0 24 24" aria-hidden="true">
    <path d="M5 12.5l4.2 4.2L19 7" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

/* ------------------------------------------------------------ header */

function Header({ hasReviews }: { hasReviews: boolean }) {
  const totalQuantity = useCart((state) => state.data.totalQuantity);
  const [open, setOpen] = useState(false);
  const links = [
    ["#how", "How it works"],
    ["#benefits", "Benefits"],
    ...(hasReviews ? [["#reviews", "Reviews"]] : []),
    ["#faq", "FAQ"],
  ];
  return (
    <>
      <div className="tc-announce">
        {SHIPPING.freeShipping ? <span>Free US shipping</span> : null}
        <span>{RETURN_DAYS}-day money-back</span>
        <span className="hide-sm">Secure checkout</span>
      </div>
      <header className="tc-header">
        <div className="tc-wrap">
          <a className="tc-logo" href="#buy" aria-label={`${BRAND.name} home`}>
            <Logo />
          </a>
          <nav className={open ? "tc-nav open" : "tc-nav"} aria-label="Main">
            {links.map(([href, label]) => (
              <a key={href} href={href} onClick={() => setOpen(false)}>
                {label}
              </a>
            ))}
          </nav>
          <div className="tc-head-actions">
            <a
              className="tc-cart"
              href="/cart"
              aria-label={`Open cart, ${totalQuantity} ${totalQuantity === 1 ? "item" : "items"}`}
              aria-controls={CART_DRAWER_ID}
              aria-haspopup="dialog"
              onClick={(event) => {
                event.preventDefault();
                openCartDrawer();
              }}
            >
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M6 7h13l-1.4 9.1a2 2 0 0 1-2 1.7H9.4a2 2 0 0 1-2-1.7L6 7Z" />
                <path d="M9 7V6a3 3 0 0 1 6 0v1" />
              </svg>
              {totalQuantity ? <span className="tc-count">{totalQuantity}</span> : null}
            </a>
            <button type="button" className="tc-burger" aria-label="Menu" aria-expanded={open} onClick={() => setOpen(!open)}>
              <span />
              <span />
            </button>
          </div>
        </div>
      </header>
    </>
  );
}

/* ------------------------------------------------------------ gallery */

function Gallery({ images, title }: { images: Img[]; title: string }) {
  const [active, setActive] = useState(0);
  const first = images[0]?.url;
  // A new colour puts its own photo first: show it.
  useEffect(() => setActive(0), [first]);
  const go = (step: number) => setActive((index) => (index + step + images.length) % images.length);
  const touch = useRef<number | null>(null);
  return (
    <div className="tc-gallery">
      <div
        className="tc-main"
        onTouchStart={(event) => (touch.current = event.touches[0].clientX)}
        onTouchEnd={(event) => {
          if (touch.current === null) return;
          const dx = event.changedTouches[0].clientX - touch.current;
          if (Math.abs(dx) > 40) go(dx < 0 ? 1 : -1);
          touch.current = null;
        }}
      >
        <Pic key={images[active]?.url} image={images[active]} eager={active === 0} sizes="(max-width: 960px) 100vw, 600px" widths={[480, 720, 1000, 1200]} />
        {images.length > 1 ? (
          <>
            <button type="button" className="tc-arrow prev" aria-label="Previous photo" onClick={() => go(-1)}>
              ‹
            </button>
            <button type="button" className="tc-arrow next" aria-label="Next photo" onClick={() => go(1)}>
              ›
            </button>
            <span className="tc-counter">
              {active + 1} / {images.length}
            </span>
          </>
        ) : null}
      </div>
      <div className="tc-thumbs" role="tablist" aria-label={`${title} photos`}>
        {images.map((image, index) => (
          <button
            type="button"
            role="tab"
            aria-selected={index === active}
            aria-label={`Photo ${index + 1}`}
            className={index === active ? "on" : ""}
            key={`${image.url}-${index}`}
            onClick={() => setActive(index)}
          >
            <img src={shopifyImageUrl(image.url, { width: 160 })} alt="" loading="lazy" width={80} height={80} />
          </button>
        ))}
      </div>
    </div>
  );
}

/* ------------------------------------------------------------ buy box */

type BuyState = {
  variant: TcVariant;
  setColor: (color: string) => void;
  quantity: number;
  setQuantity: (quantity: number) => void;
  addProps: { form: string; name: string; value: string };
  busy: boolean;
  error: string | null;
};

function BuyBox({ product, rating, state }: { product: TcProduct; rating: ReviewSummary | null; state: BuyState }) {
  const { variant, quantity } = state;
  const save = savePercent(variant);
  const colors = product.options.find((option) => option.name === "Color")?.optionValues ?? [];
  const [openInfo, setOpenInfo] = useState<string | null>(null);
  const info: Array<[string, React.ReactNode]> = [
    ...(product.description ? [["Product details", product.description] as [string, string]] : []),
    [
      "What's in the box",
      <ul key="box">
        <li>{NAME} frame with 2 sliding pads</li>
        <li>Padded knee and elbow rests</li>
        <li>Textured grip handles and phone holder</li>
        <li>Non-slip mat and follow-along workout guide</li>
      </ul>,
    ],
    ["Shipping & returns", `${SHIPPING.freeShipping ? "Free US shipping. " : ""}Not for you? Send it back within ${RETURN_DAYS} days for a full refund.`],
  ];
  return (
    <div className="tc-buy">
      <span className="tc-kicker">Low-impact core &amp; back trainer</span>
      {rating ? (
        <a className="tc-rating" href="#reviews">
          <Stars rating={rating.average} />
          <span>
            <b>{rating.average.toFixed(1)}</b> · {rating.count.toLocaleString("en-US")} reviews
          </span>
        </a>
      ) : null}
      <h1>{product.title}</h1>
      <p className="tc-sub">Kneel, glide and twist your way to a stronger core and a looser lower back. Low impact, 10-20 minutes a day, at home.</p>

      <div className="tc-price">
        <b>{formatMoney(Number(variant.price.amount) * quantity, variant.price.currencyCode)}</b>
        {save ? (
          <>
            <s>{formatMoney(Number(variant.compareAtPrice!.amount) * quantity, variant.compareAtPrice!.currencyCode)}</s>
            <span className="tc-save">Save {formatMoney(saveAmount(variant) * quantity, variant.price.currencyCode)}</span>
          </>
        ) : null}
      </div>

      <ul className="tc-ticks">
        <li><Check />Eases lower back stiffness from sitting</li>
        <li><Check />Works abs, obliques, glutes &amp; shoulders</li>
        <li><Check />Kind to knees and ankles: no jumping</li>
        <li><Check />No tools setup, detaches to store</li>
      </ul>

      {colors.length > 1 ? (
        <fieldset className="tc-colors">
          <legend>
            Colour: <b>{colorOf(variant)}</b>
          </legend>
          <div>
            {colors.map(({ name }) => (
              <label key={name} className={name === colorOf(variant) ? "on" : ""} title={name}>
                <input type="radio" name="tc-color" value={name} checked={name === colorOf(variant)} disabled={state.busy} onChange={() => state.setColor(name)} />
                <span className="tc-swatch" style={{ background: TC_SWATCHES[name] ?? "#9AA0A6" }} />
                <span className="sr-only">{name}</span>
              </label>
            ))}
          </div>
        </fieldset>
      ) : null}

      <div className="tc-qty-row">
        <div className="tc-qty" role="group" aria-label="Quantity">
          <button type="button" aria-label="One less" onClick={() => state.setQuantity(Math.max(1, quantity - 1))} disabled={state.busy || quantity <= 1}>
            −
          </button>
          <span aria-live="polite">{quantity}</span>
          <button type="button" aria-label="One more" disabled={state.busy} onClick={() => state.setQuantity(quantity + 1)}>
            +
          </button>
        </div>
        <button type="submit" {...state.addProps} className="tc-btn tc-btn-dark" id="atc" disabled={state.busy || !variant.availableForSale}>
          {variant.availableForSale ? (state.busy ? "Adding..." : "Add to cart") : "Sold out"}
        </button>
      </div>
      <button type="submit" {...state.addProps} data-checkout className="tc-btn tc-btn-main" disabled={state.busy || !variant.availableForSale}>
        {variant.availableForSale ? "Buy it now" : "Sold out"}
      </button>
      {state.error ? (
        <p className="tc-error" role="alert">
          {state.error}
        </p>
      ) : null}

      <div className="tc-badges">
        <span>
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 7h11v9H3zM14 10h4l3 3v3h-7z" /><circle cx="7" cy="17.5" r="1.8" /><circle cx="17.5" cy="17.5" r="1.8" /></svg>
          {SHIPPING.freeShipping ? "Free US shipping" : "Fast shipping"}
        </span>
        <span>
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12a8 8 0 1 0 2.4-5.7M4 4v4h4" /></svg>
          {RETURN_DAYS}-day money back
        </span>
        <span>
          <svg viewBox="0 0 24 24" aria-hidden="true"><rect x="5" y="10" width="14" height="10" rx="2" /><path d="M8 10V7a4 4 0 0 1 8 0v3" /></svg>
          Secure checkout
        </span>
      </div>

      <div className="tc-included">
        <p className="tc-included-head">Included with your order</p>
        <ul>
          <li><span>Follow-along workout guide</span><b>Included</b></li>
          <li><span>Non-slip floor mat</span><b>Included</b></li>
          <li><span>Phone holder for guided workouts</span><b>Included</b></li>
          <li><span>{SHIPPING.freeShipping ? "Free US shipping" : "Tracked shipping"}</span><b>{SHIPPING.freeShipping ? "Free" : "Included"}</b></li>
        </ul>
      </div>

      <div className="tc-info">
        {info.map(([title, body]) => (
          <div key={title} className={openInfo === title ? "open" : ""}>
            <button type="button" aria-expanded={openInfo === title} onClick={() => setOpenInfo(openInfo === title ? null : title)}>
              {title}
              <span aria-hidden="true">{openInfo === title ? "−" : "+"}</span>
            </button>
            {openInfo === title ? <div className="tc-info-body">{body}</div> : null}
          </div>
        ))}
      </div>
    </div>
  );
}

/* ------------------------------------------------------------ sections */

function Stats() {
  const stats = [
    ["10-20", "minutes a day"],
    ["42 cm", "glide rails"],
    ["220 lb", "max user weight"],
    ["3", "height levels"],
  ];
  return (
    <section className="tc-stats" aria-label="At a glance">
      <div className="tc-wrap">
        {stats.map(([value, label]) => (
          <div key={label}>
            <b>{value}</b>
            <span>{label}</span>
          </div>
        ))}
      </div>
    </section>
  );
}

function Problem() {
  return (
    <section className="tc-section" id="how">
      <div className="tc-wrap tc-split">
        <div className="tc-media">
          <Pic image={TC_IMAGES.lifestyle} />
        </div>
        <div>
          <span className="tc-eyebrow">Made for desk days</span>
          <h2>Eight hours in a chair. Two minutes to feel it.</h2>
          <p className="tc-lede">
            Sitting all day leaves your lower back tight and your core switched off. The {NAME} gets you moving again: a
            controlled crawl that builds strength, and a gentle twist that rotates and loosens your spine.
          </p>
          <ul className="tc-ticks">
            <li><Check />Gentle spinal rotation for a stiff lower back</li>
            <li><Check />Kneeling position takes pressure off your joints</li>
            <li><Check />Smooth, controlled movement at your own pace</li>
          </ul>
          <a href="#buy" className="tc-btn tc-btn-main tc-inline" onClick={scrollToBuy}>
            Get the {NAME}
          </a>
        </div>
      </div>
    </section>
  );
}

const MOVES = [
  { name: "Crawl", image: TC_IMAGES.crawl, text: "Glide forward and back against resistance. Gets your heart rate up while your core holds you steady.", muscles: ["Abs", "Shoulders", "Thighs", "Cardio"] },
  { name: "Twist", image: TC_IMAGES.twist, text: "Rotate side to side as you glide. Stretches a tight lower back and fires up the obliques.", muscles: ["Obliques", "Lower back", "Spine mobility"] },
  { name: "Plank glide", image: TC_IMAGES.plankGlide, text: "Hold a plank on the elbow rests and slide the knee pads in and out. A tough, low-impact core burner.", muscles: ["Deep core", "Arms", "Glutes"] },
  { name: "Leg sculpt", image: TC_IMAGES.legSculpt, text: "Push the dual sliding pads back one leg at a time to shape glutes and hamstrings.", muscles: ["Glutes", "Hamstrings", "Hips"] },
];

function Moves() {
  const [active, setActive] = useState(0);
  const move = MOVES[active];
  return (
    <section className="tc-section tc-tint">
      <div className="tc-wrap">
        <div className="tc-head">
          <span className="tc-eyebrow">One machine, a full routine</span>
          <h2>Four moves. Every muscle.</h2>
          <p className="tc-lede">Tap a move to see what it works.</p>
        </div>
        <div className="tc-tabs" role="tablist" aria-label="Moves">
          {MOVES.map((item, index) => (
            <button type="button" role="tab" key={item.name} aria-selected={index === active} className={index === active ? "on" : ""} onClick={() => setActive(index)}>
              {item.name}
            </button>
          ))}
        </div>
        <div className="tc-move" role="tabpanel">
          <div className="tc-media">
            <Pic key={move.name} image={move.image} />
          </div>
          <div>
            <h3>{move.name}</h3>
            <p className="tc-lede">{move.text}</p>
            <p className="tc-muscles-label">Muscles worked</p>
            <ul className="tc-chips">
              {move.muscles.map((muscle) => (
                <li key={muscle}>{muscle}</li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}

const ICONS: Record<string, React.ReactNode> = {
  back: <path d="M12 3v18M8 6c2 1 6 1 8 0M7 10c3 1.4 7 1.4 10 0M8 14c2 1 6 1 8 0M9 18c1.6.8 4.4.8 6 0" />,
  fire: <path d="M12 21c4 0 7-2.8 7-6.8 0-3.6-2.6-5.6-3.6-8.7-.4 2-1.6 3.4-3 4.1.2-2.9-1-5.6-3.4-7.1.3 3.3-1.6 5.3-2.9 7C5.4 11.4 5 12.8 5 14.2 5 18.2 8 21 12 21Z" />,
  knee: <path d="M7 3v7a5 5 0 0 0 5 5h0v6M17 3v6M12 15h5" />,
  clock: <><circle cx="12" cy="12" r="8.5" /><path d="M12 7.5V12l3 2" /></>,
  home: <path d="M4 11 12 4l8 7M6 9.5V20h12V9.5M10 20v-5h4v5" />,
  box: <path d="M4 8l8-4 8 4v8l-8 4-8-4V8ZM4 8l8 4 8-4M12 12v8" />,
};

const BENEFITS = [
  ["back", "Loosens a tight back", "The twist rotates your spine through its natural range, easing everyday stiffness from sitting."],
  ["fire", "Cardio and strength in one", "Gliding against resistance raises your heart rate while it tones abs, arms and legs."],
  ["knee", "Kind to your joints", "No jumping, no pounding. Padded rests carry your weight while you work."],
  ["clock", "10-20 minutes a day", "A short session fits before work, at lunch or in front of the TV."],
  ["home", "Your gym, at home", "No commute, no membership, no waiting for equipment."],
  ["box", "Stores in seconds", "The quick-detach frame comes apart and slides under a bed or into a closet."],
];

function Benefits() {
  return (
    <section className="tc-section" id="benefits">
      <div className="tc-wrap">
        <div className="tc-head">
          <span className="tc-eyebrow">Why the {NAME}</span>
          <h2>Core, back and cardio. One machine.</h2>
          <p className="tc-lede">Crawling is one of the most complete moves your body can make. This makes it easy, safe and fun.</p>
        </div>
        <div className="tc-cards">
          {BENEFITS.map(([icon, title, text]) => (
            <div className="tc-card" key={title}>
              <span className="tc-icon">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  {ICONS[icon]}
                </svg>
              </span>
              <h3>{title}</h3>
              <p>{text}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

const STEPS = [
  ["Kneel and grip", "Rest your knees and elbows on the padded supports and hold the textured handles."],
  ["Glide", "Slide forward and back on the 42 cm rails. Elastic resistance works you both ways."],
  ["Twist", "Rotate side to side to stretch your spine and work your obliques. Repeat."],
];

function Steps() {
  return (
    <section className="tc-section">
      <div className="tc-wrap">
        <div className="tc-head">
          <span className="tc-eyebrow">How it works</span>
          <h2>Three steps. Ten minutes.</h2>
          <p className="tc-lede">A follow-along workout guide comes with every order.</p>
        </div>
        <ol className="tc-steps">
          {STEPS.map(([title, text], index) => (
            <li key={title}>
              <span className="tc-num">0{index + 1}</span>
              <h3>{title}</h3>
              <p>{text}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

function Features() {
  return (
    <section className="tc-section">
      <div className="tc-wrap tc-split tc-rev">
        <div>
          <span className="tc-eyebrow">Built to move better</span>
          <h2>Glide. Twist. Stay in control.</h2>
          <ul className="tc-feats">
            <li><b>42 cm sliding rails</b> for a full, smooth range of motion</li>
            <li><b>Dual-direction resistance</b> works you pushing out and pulling back</li>
            <li><b>Thick cushioned pads</b> for knees and elbows</li>
            <li><b>3 height levels</b> to match your body and fitness</li>
            <li><b>Anti-slip handles and base</b>, plus a built-in phone holder</li>
          </ul>
          <a href="#buy" className="tc-btn tc-btn-main tc-inline" onClick={scrollToBuy}>
            Choose your colour
          </a>
        </div>
        <div className="tc-media">
          <Pic image={TC_IMAGES.rails} />
        </div>
      </div>
    </section>
  );
}

const COMPARE: Array<[string, string, string]> = [
  ["Cost", "One-time price", "Monthly membership"],
  ["Getting there", "Already home", "Drive, park, change"],
  ["When you train", "Any time, any day", "Opening hours"],
  ["Session length", "10-20 minutes", "Usually an hour+"],
  ["Spine twist & stretch", "Built into every move", "Find the right machine"],
  ["Impact on knees", "Low, padded rests", "Depends on the class"],
];

function Compare({ image }: { image: LpImage }) {
  return (
    <section className="tc-section" id="compare">
      <div className="tc-wrap">
        <div className="tc-head">
          <span className="tc-eyebrow">{NAME} vs. the gym</span>
          <h2>Skip the commute. Keep the workout.</h2>
          <p className="tc-lede">Everything you need for a core and back routine, in the corner of your living room.</p>
        </div>
        <div className="tc-table-wrap">
          <table className="tc-table">
            <thead>
              <tr>
                <th scope="col"><span className="sr-only">Compared on</span></th>
                <th scope="col" className="us">
                  {image?.url ? <img src={shopifyImageUrl(image.url, { width: 200 })} alt="" width={64} height={64} /> : null}
                  {NAME}
                </th>
                <th scope="col">Gym</th>
              </tr>
            </thead>
            <tbody>
              {COMPARE.map(([label, us, gym]) => (
                <tr key={label}>
                  <th scope="row">{label}</th>
                  <td className="us"><span className="tc-yes" aria-hidden="true">✓</span>{us}</td>
                  <td><span className="tc-no" aria-hidden="true">✕</span>{gym}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
}

// From the supplier's listing. TODO: confirm with the supplier.
const SPECS = [
  ["Size", "150 × 44 × 42 cm (59 × 17 × 16.5 in)"],
  ["Slide travel", "42 cm (16.5 in)"],
  ["Max user weight", "220 lb (100 kg)"],
  ["Machine weight", "15 lb (6.8 kg)"],
  ["Height", "3 adjustable levels"],
  ["Material", "ABS, alloy steel frame, cushioned pads"],
  ["Setup", "No tools, detaches to store"],
];

function Specs() {
  return (
    <section className="tc-section">
      <div className="tc-wrap tc-split">
        <div className="tc-media">
          <Pic image={TC_IMAGES.size} />
        </div>
        <div>
          <span className="tc-eyebrow">The details</span>
          <h2>Plan your workout space.</h2>
          <dl className="tc-specs">
            {SPECS.map(([term, value]) => (
              <div key={term}>
                <dt>{term}</dt>
                <dd>{value}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </section>
  );
}

function Guarantee() {
  return (
    <section className="tc-section">
      <div className="tc-wrap">
        <div className="tc-guarantee">
          <div className="tc-seal" aria-hidden="true">
            <b>{RETURN_DAYS}</b>
            <span>days</span>
          </div>
          <div>
            <h2>Try it for {RETURN_DAYS} days.</h2>
            <p className="tc-lede">Work out with the {NAME} for {RETURN_DAYS} days. If it isn&apos;t right for you, contact us and we&apos;ll give you a full refund.</p>
          </div>
        </div>
      </div>
    </section>
  );
}

const FAQ: Array<[string, React.ReactNode]> = [
  ["Is it good for lower back pain?", "Many people use it to ease everyday stiffness from sitting. The twist gently rotates your spine and the crawl strengthens the muscles that support it. It isn't a medical device: if you have an injury or chronic pain, check with your doctor first and start slowly."],
  ["I'm a beginner. Can I use it?", "Yes. Start on the lowest height with short, slow sessions. The follow-along workout guide walks you through it, and most people find their rhythm within a few workouts."],
  ["How does the resistance work?", "An elastic band inside each side resists the sliding pads, both when you push out and when you pull back."],
  ["Does it need assembly?", "Only a basic setup with no tools. It clicks together and comes apart again to store."],
  ["What is the weight limit?", "220 lb (100 kg)."],
  ["How much space do I need?", "About 59 × 17 in (150 × 44 cm) of floor while you work out."],
  ["Is it noisy?", "No. The pads glide quietly on the rails, so you can work out while others sleep."],
];

function Faq() {
  const [open, setOpen] = useState<number | null>(0);
  const items = [
    ...FAQ,
    ...(SHIPPING.faqAnswer ? [["How long does shipping take?", SHIPPING.faqAnswer] as [string, React.ReactNode]] : []),
    ["What if it isn't for me?", <>You&apos;re covered by our {RETURN_DAYS}-day money-back promise. <a href="/contact">Contact us</a> and we&apos;ll sort out your refund.</>] as [string, React.ReactNode],
  ];
  return (
    <section className="tc-section" id="faq">
      <div className="tc-wrap tc-faq-wrap">
        <div className="tc-head">
          <span className="tc-eyebrow">FAQ</span>
          <h2>Good questions.</h2>
        </div>
        <div className="tc-faq">
          {items.map(([q, a], index) => (
            <div key={q} className={open === index ? "open" : ""}>
              <button type="button" aria-expanded={open === index} onClick={() => setOpen(open === index ? null : index)}>
                {q}
                <span aria-hidden="true" />
              </button>
              {open === index ? <div className="tc-faq-a">{a}</div> : null}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function Final() {
  return (
    <section className="tc-final">
      <div className="tc-wrap tc-split">
        <div>
          <span className="tc-eyebrow">Start today</span>
          <h2>A stronger core and a looser back, ten minutes at a time.</h2>
          <p className="tc-lede">No gym, no commute, no impact. Just you and the {NAME}.</p>
          <a href="#buy" className="tc-btn tc-btn-main tc-inline" onClick={scrollToBuy}>
            Get my {NAME}
          </a>
          <p className="tc-note">
            {SHIPPING.freeShipping ? "Free shipping · " : ""}
            {RETURN_DAYS}-day money-back · Secure checkout
          </p>
        </div>
        <div className="tc-media">
          <Pic image={TC_IMAGES.finalCta} />
        </div>
      </div>
    </section>
  );
}

function Footer() {
  return (
    <footer className="tc-footer">
      <div className="tc-wrap">
        <Logo />
        <nav aria-label="Footer">
          <a href="/contact">Contact</a>
          <a href="/policies/shipping-policy">Shipping</a>
          <a href="/policies/refund-policy">Returns &amp; refunds</a>
          <a href="/policies/privacy-policy">Privacy</a>
          <a href="/policies/terms-of-service">Terms</a>
        </nav>
        <p>
          © {new Date().getFullYear()} {BRAND.name}. Not a medical device. Check with your doctor before starting a new exercise routine.
        </p>
      </div>
    </footer>
  );
}

function StickyBar({ state, image, title }: { state: BuyState; image: LpImage; title: string }) {
  const [show, setShow] = useState(false);
  useEffect(() => {
    const target = document.getElementById("atc");
    if (!target) return;
    const observer = new IntersectionObserver(([entry]) => setShow(!entry.isIntersecting && entry.boundingClientRect.top < 0));
    observer.observe(target);
    return () => observer.disconnect();
  }, []);
  const { variant } = state;
  return (
    <div className={show ? "tc-sticky show" : "tc-sticky"} aria-hidden={!show} inert={!show}>
      <div className="tc-wrap">
        {image?.url ? <img src={shopifyImageUrl(image.url, { width: 120 })} alt="" width={52} height={52} /> : null}
        <div className="tc-sticky-txt">
          <b>{title}</b>
          <span>
            {colorOf(variant)} · {formatMoney(Number(variant.price.amount) * state.quantity, variant.price.currencyCode)}
          </span>
        </div>
        <button type="submit" {...state.addProps} className="tc-btn tc-btn-main" disabled={state.busy || !variant.availableForSale}>
          {variant.availableForSale ? (state.busy ? "Adding..." : "Add to cart") : "Sold out"}
        </button>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ page */

export function TwistCrawlerPage({
  product,
  reviews,
  rating,
  reviewsNotice,
}: {
  product: TcProduct;
  reviews: Review[];
  rating: ReviewSummary | null;
  reviewsNotice?: string;
}) {
  const [params, setParams] = useSearchParams();
  const variant = product.variants.find((item) => colorOf(item) === params.get("Color"))
    ?? product.variants.find((item) => item.availableForSale)
    ?? product.variants[0];
  const colorImage = variant.image ?? product.images[0];
  const images = colorImage ? [colorImage, ...product.images.filter((image) => image.url !== colorImage.url)] : product.images;
  const [quantity, setQuantity] = useState(1);
  const [error, setError] = useState<string | null>(null);
  const { formProps, register } = useCartForm();
  const [submission, setSubmission] = useState<{ checkout: boolean; id: string; expected: number } | null>(null);
  const pending = useCart((cart) => cart.loading || !!cart.pending.cost || !!cart.revalidating);
  const lines = useCart((cart) => cart.data.lines.nodes);
  const checkoutUrl = useCart((cart) => cart.data.checkoutUrl);
  const busy = pending || !!submission;

  // Hydrogen 2026.10 posts the add intent to /api/cart. Only act on confirmed lines,
  // since the cart count and existing line quantities update optimistically.
  const form = formProps({
    beforeSubmit(event) {
      if (busy || !variant.availableForSale) event.preventDefault();
    },
    afterSubmit(event) {
      const current = lines.find((line) => line.merchandise?.id === variant.id);
      setError(null);
      setSubmission({
        checkout: !!event.nativeEvent.submitter?.hasAttribute("data-checkout"),
        id: variant.id,
        expected: (current?.quantity ?? 0) + quantity,
      });
    },
  });

  useEffect(() => {
    if (!submission || pending) return;
    const line = lines.find((item) => item.merchandise?.id === submission.id && !item.id.startsWith("optimistic:"));
    setSubmission(null);
    if (!line || line.quantity < submission.expected) {
      setError("We couldn’t add the requested quantity. Check your cart and try again.");
      return;
    }
    trackMetaAddToCart({ variantId: submission.id, title: product.title, quantity, value: Number(variant.price.amount) * quantity, currency: variant.price.currencyCode });
    if (submission.checkout && checkoutUrl) {
      window.location.assign(checkoutUrl);
    } else {
      openCartDrawer();
    }
  }, [submission, pending, lines, checkoutUrl, product.title, quantity, variant.price]);

  const state: BuyState = {
    variant,
    setColor(color) {
      const next = new URLSearchParams(params);
      next.set("Color", color);
      setParams(next, { replace: true, preventScrollReset: true });
      setError(null);
    },
    quantity,
    setQuantity,
    addProps: { form: "tc-cart-form", ...register("add") },
    busy,
    error,
  };

  return (
    <div className="lp tc">
      <Header hasReviews={reviews.length > 0} />
      <form id="tc-cart-form" {...form}>
        <input type="hidden" {...register("merchandiseId", { value: variant.id })} />
        <input type="hidden" {...register("quantity", { value: quantity })} />
      </form>
      <main id="main-content" tabIndex={-1}>
        <section className="tc-wrap tc-hero" id="buy">
          <Gallery images={images} title={product.title} />
          <BuyBox product={product} rating={rating} state={state} />
        </section>
        <Stats />
        <Moves />
        <Steps />
        <Problem />
        <Benefits />
        <Features />
        <Compare image={colorImage} />
        <Specs />
        {reviews.length ? (
          <div className="tc-reviews">
            <Reviews reviews={reviews} productTitle={product.title} summary={rating} eyebrow="Real routines, real results" notice={reviewsNotice} />
          </div>
        ) : null}
        <Guarantee />
        <Faq />
        <Final />
      </main>
      <Footer />
      <StickyBar state={state} image={colorImage} title={product.title} />
    </div>
  );
}
