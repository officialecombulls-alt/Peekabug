import { lazy, Suspense, useEffect, useRef, useState } from "react";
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
import { type DisplayReview, type ReviewSummary, Reviews, Stars } from "../Reviews";

/**
 * The Twist Crawler page (/lp/twist-crawler). Layout and theme follow the
 * Reformly product page the owner picked as a reference (Plus Jakarta Sans), in
 * the product's own colours (`.tc` in twist-crawler.css). One buy button: it puts
 * the chosen colour and quantity in the cart and goes straight to checkout.
 */

const NAME = "Twist Crawler";
const ReviewImportPreview = lazy(() => import("./ReviewImportPreview"));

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
    ["#compare", "Vs. the gym"],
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
            <b>{rating.average.toFixed(1)}/5</b> · {rating.count} selected Amazon ratings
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
        <button type="submit" {...state.addProps} data-checkout className="tc-btn tc-btn-main" id="atc" disabled={state.busy || !variant.availableForSale}>
          {variant.availableForSale ? (state.busy ? "Going to checkout..." : "Buy it now") : "Sold out"}
        </button>
      </div>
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

/* -------------------------------------------- 1. the 4-week plan (tabs) */

const WEEKS = [
  { tab: "Week 1", title: "Learn the moves", image: TC_IMAGES.crawl, text: "Lowest height, 10 minutes a day. Get used to the glide, find your balance and learn the basic crawl and the gentle twist.", focus: ["Balance", "Basic crawl", "Gentle twist"] },
  { tab: "Week 2", title: "Wake up your core", image: TC_IMAGES.twist, text: "Add a second round and slow every rep down. Longer twists loosen a desk-stiff lower back while your obliques start doing the work.", focus: ["Obliques", "Lower back", "Slow control"] },
  { tab: "Week 3", title: "Build strength", image: TC_IMAGES.plankGlide, text: "Bring in the plank glide. Hold steady on your elbows and slide the knee pads in and out for a deep, low-impact core burn.", focus: ["Deep core", "Shoulders", "Arms"] },
  { tab: "Week 4", title: "Your full routine", image: TC_IMAGES.legSculpt, text: "Put it all together: crawl, twist, plank glide and leg sculpt in one 15-minute session. Raise the height when it feels easy.", focus: ["Full body", "Glutes", "Endurance"] },
];

function Plan() {
  const [active, setActive] = useState(0);
  const week = WEEKS[active];
  return (
    <section className="tc-section tc-tint" id="how">
      <div className="tc-wrap">
        <div className="tc-head">
          <span className="tc-eyebrow">Your first month</span>
          <h2>The 4-week plan to a stronger core.</h2>
          <p className="tc-lede">A simple week-by-week path from your first glide to a full-body routine. The follow-along guide comes with your order.</p>
        </div>
        <div className="tc-tabs" role="tablist" aria-label="Weeks">
          {WEEKS.map((item, index) => (
            <button type="button" role="tab" key={item.tab} aria-selected={index === active} className={index === active ? "on" : ""} onClick={() => setActive(index)}>
              {item.tab}
            </button>
          ))}
        </div>
        <div className="tc-move" role="tabpanel">
          <div className="tc-media">
            <Pic key={week.tab} image={week.image} />
          </div>
          <div>
            <span className="tc-week">{week.tab}</span>
            <h3>{week.title}</h3>
            <p className="tc-lede">{week.text}</p>
            <p className="tc-muscles-label">Focus</p>
            <ul className="tc-chips">
              {week.focus.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
            <a href="#buy" className="tc-btn tc-btn-main tc-inline" onClick={scrollToBuy}>
              Start week 1
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ------------------------------------------ 2. your whole routine */

const ROUTINE = [
  ["Warm up with the twist", "Two minutes of slow side-to-side twists to loosen your spine and get your core switched on."],
  ["Crawl and plank glide", "Ten minutes of gliding against the resistance bands. Your abs, shoulders and legs do the work; your knees rest on padded supports."],
  ["Leg sculpt and cool down", "Push the sliding pads back one leg at a time, then finish with a long, easy twist to stretch it all out."],
];

function Routine() {
  return (
    <section className="tc-section">
      <div className="tc-wrap">
        <div className="tc-head">
          <span className="tc-eyebrow">How it works</span>
          <h2>Your whole routine, in 15 minutes.</h2>
        </div>
        <ol className="tc-steps">
          {ROUTINE.map(([title, text], index) => (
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

/* ------------------------------------------ 3. no more starting over */

function NoStartingOver() {
  const rows = [
    ["Always ready", "It sits in the corner of the room, so there's no gym bag and no excuse."],
    ["Guided every time", "The follow-along guide tells you exactly what to do, day by day."],
    ["Short enough to keep", "10-15 minutes fits before work, at lunch or while dinner cooks."],
  ];
  return (
    <section className="tc-section">
      <div className="tc-wrap tc-split">
        <div className="tc-media">
          <Pic image={TC_IMAGES.lifestyle} />
        </div>
        <div>
          <span className="tc-eyebrow">Made to stick</span>
          <h2>No more starting over.</h2>
          <p className="tc-lede">Most home workouts stop because they're a hassle. The {NAME} takes the hassle out, so day 30 feels as easy as day one.</p>
          <ul className="tc-rows">
            {rows.map(([title, text]) => (
              <li key={title}>
                <Check />
                <div>
                  <b>{title}</b>
                  <span>{text}</span>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}

/* ------------------------------------------ 4. a change you can feel */

const FEEL: Array<[string, string, React.ReactNode]> = [
  ["Looser", "lower back after long days of sitting", <path key="i" d="M12 3v18M8 6c2 1 6 1 8 0M7 10c3 1.4 7 1.4 10 0M8 14c2 1 6 1 8 0M9 18c1.6.8 4.4.8 6 0" />],
  ["Stronger", "core that holds you up all day", <path key="i" d="M4 12h3M17 12h3M7 8v8M17 8v8M7 12h10" />],
  ["Taller", "posture from a core that's doing its job", <path key="i" d="M12 3v18M8 7l4-4 4 4M8 17l4 4 4-4" />],
  ["Livelier", "energy from moving every single day", <path key="i" d="M13 3 5 13h6l-1 8 8-10h-6l1-8Z" />],
];

function Feel() {
  return (
    <section className="tc-section tc-tint">
      <div className="tc-wrap">
        <div className="tc-head">
          <span className="tc-eyebrow">Ten minutes a day</span>
          <h2>A little time for you. A change you can feel.</h2>
          <p className="tc-lede">What a few weeks of short, steady sessions can do.</p>
        </div>
        <div className="tc-feel">
          {FEEL.map(([word, text, icon]) => (
            <div key={word}>
              <span className="tc-icon">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  {icon}
                </svg>
              </span>
              <b>{word}</b>
              <p>{text}</p>
            </div>
          ))}
        </div>
        <p className="tc-disclaimer">Everyone is different. How you feel depends on how often you train, your starting point and your health.</p>
      </div>
    </section>
  );
}

/* ------------------------------------------ 5. built to last */

function BuiltToLast() {
  // From the supplier's listing. TODO: confirm with the supplier.
  const rows = [
    ["Alloy steel frame", "Holds up to 220 lb (100 kg) without a wobble."],
    ["Smooth, quiet glide", "Pads run on 42 cm rails, so you can train while others sleep."],
    ["Anti-slip grips and base", "Textured handles and a non-slip mat keep you steady."],
    ["Dual elastic resistance", "Bands on both sides work you pushing out and pulling back."],
    ["Quick-detach design", "No tools to set up; comes apart to store under a bed."],
  ];
  return (
    <section className="tc-section">
      <div className="tc-wrap tc-split tc-rev">
        <div>
          <span className="tc-eyebrow">Built to last</span>
          <h2>Made for every day, for years.</h2>
          <ul className="tc-rows">
            {rows.map(([title, text]) => (
              <li key={title}>
                <Check />
                <div>
                  <b>{title}</b>
                  <span>{text}</span>
                </div>
              </li>
            ))}
          </ul>
          <div className="tc-badge-line">
            <span className="tc-seal-sm">{RETURN_DAYS}</span>
            <p>
              <b>{RETURN_DAYS}-day money-back promise.</b> Not right for you? Send it back for a full refund.
            </p>
          </div>
        </div>
        <div className="tc-media">
          <Pic image={TC_IMAGES.supports} />
        </div>
      </div>
    </section>
  );
}

/* ------------------------------------------ 7. what the research says */

const RESEARCH = [
  {
    image: TC_IMAGES.crawl,
    q: "How much should I move?",
    a: "Strength work on 2 or more days a week, and less time sitting.",
    text: "The World Health Organization advises adults to do muscle-strengthening activity for all major muscle groups at least twice a week, and to cut down sitting time: any movement in its place has health benefits.",
    cite: "Bull FC et al. WHO 2020 guidelines on physical activity and sedentary behaviour. Br J Sports Med 2020;54:1451-1462.",
    href: "https://pmc.ncbi.nlm.nih.gov/articles/PMC7719906/",
    source: "World Health Organization",
  },
  {
    image: TC_IMAGES.twist,
    q: "Can exercise help a sore lower back?",
    a: "For long-term lower back pain, exercise probably reduces pain.",
    text: "A Cochrane review of exercise therapy trials found that exercise probably reduces pain for adults with chronic lower back pain compared with no treatment, with a smaller effect on day-to-day function.",
    cite: "Hayden JA et al. Exercise therapy for chronic low back pain. Cochrane Database Syst Rev 2021;9:CD009790.",
    href: "https://www.cochrane.org/CD009790/BACK_exercise-for-chronic-low-back-pain",
    source: "Cochrane review",
  },
];

function Research() {
  return (
    <section className="tc-section tc-tint">
      <div className="tc-wrap">
        <div className="tc-head">
          <span className="tc-eyebrow">Backed by science</span>
          <h2>What the research says.</h2>
          <p className="tc-lede">Why a few minutes of daily strength work is worth it.</p>
        </div>
        <div className="tc-research">
          {RESEARCH.map((item) => (
            <article key={item.q}>
              <div className="tc-media">
                <Pic image={item.image} sizes="(max-width: 960px) 100vw, 560px" />
              </div>
              <div className="tc-research-txt">
                <span className="tc-source">{item.source}</span>
                <h3>{item.q}</h3>
                <p className="tc-research-a">{item.a}</p>
                <p>{item.text}</p>
                <p className="tc-cite">{item.cite}</p>
                <a href={item.href} target="_blank" rel="noopener noreferrer">
                  Read the research →
                </a>
              </div>
            </article>
          ))}
        </div>
        <p className="tc-disclaimer">
          This research is about exercise in general, not a clinical trial of the {NAME}. Results depend on the type of
          exercise, how hard and how often you train. It isn&apos;t medical advice: if you have an injury or ongoing pain,
          talk to your doctor first.
        </p>
      </div>
    </section>
  );
}

/* ------------------------------------------ 6. vs the gym */

const COMPARE: Array<[string, string, string]> = [
  ["Cost", "One-time price", "Monthly membership"],
  ["Getting there", "Already home", "Drive, park, change"],
  ["When you train", "Any time, any day", "Opening hours"],
  ["Session length", "10-20 minutes", "Usually an hour+"],
  ["Spine twist & stretch", "Built into every move", "Find the right machine"],
  ["Impact on knees", "Low, padded rests", "Depends on the class"],
];

function Compare() {
  return (
    <section className="tc-section" id="compare">
      <div className="tc-wrap">
        <div className="tc-head">
          <span className="tc-eyebrow">{NAME} vs. the gym</span>
          <h2>A full core workout, without the gym membership.</h2>
          <p className="tc-lede">Everything you need for a core and back routine, in the corner of your living room.</p>
        </div>
        <div className="tc-table-wrap">
          <table className="tc-table">
            <thead>
              <tr>
                <th scope="col"><span className="sr-only">Compared on</span></th>
                <th scope="col" className="us">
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
        <div className="tc-trust">
          <span><b>{RETURN_DAYS}-day</b> money-back promise</span>
          <span><b>{SHIPPING.freeShipping ? "Free" : "Fast"}</b> US shipping</span>
          <span><b>220 lb</b> weight capacity</span>
          <span><b>No</b> subscription</span>
        </div>
        <div className="tc-center">
          <a href="#buy" className="tc-btn tc-btn-main tc-inline" onClick={scrollToBuy}>
            Get my {NAME}
          </a>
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

const FAQ: Array<[string, React.ReactNode]> = [
  ["I'm a complete beginner. Is it for me?", "Yes. Start on the lowest height with short, slow sessions and follow week 1 of the guide. Most people find their rhythm within a few workouts."],
  ["Will I actually stick with it?", "It's set up and waiting in the corner of the room, sessions take 10-15 minutes, and the guide tells you what to do each day. That's what makes it easy to keep going."],
  ["When will I feel a difference?", "Some people feel a looser lower back after their first few sessions. Core strength builds over the weeks with regular use. Everyone is different."],
  ["Is it good for lower back pain?", "Many people use it to ease everyday stiffness from sitting. It isn't a medical device: if you have an injury or chronic pain, check with your doctor first and start slowly."],
  ["Will it help me lose weight?", "Gliding against resistance raises your heart rate and builds muscle, which helps alongside a healthy diet. On its own it isn't a weight-loss promise."],
  ["How sturdy is it?", "An alloy steel frame with ABS parts holds up to 220 lb (100 kg), with anti-slip grips and base."],
  ["How much space do I need?", "About 59 × 17 in (150 × 44 cm) of floor while you work out. It comes apart to store."],
  ["How do I get the workout guide?", "The follow-along guide comes with your order confirmation, so you can start the day it arrives."],
  ["How is it different from a gym?", "No membership, no commute and no opening hours. You pay once and train at home whenever you like."],
  ["Are there any extra costs?", "No subscription and nothing else to buy."],
  ["Does it need assembly?", "Only a basic setup with no tools. It clicks together and comes apart again."],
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
          <h2>Frequently asked questions.</h2>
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
        <button type="submit" {...state.addProps} data-checkout className="tc-btn tc-btn-main" disabled={state.busy || !variant.availableForSale}>
          {variant.availableForSale ? "Buy it now" : "Sold out"}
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
  reviewPreview = false,
}: {
  reviewPreview?: boolean;
  product: TcProduct;
  reviews: DisplayReview[];
  rating: ReviewSummary | null;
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
          <BuyBox product={product} rating={reviewPreview ? null : rating} state={state} />
        </section>
        <Stats />
        <Plan />
        <Routine />
        <NoStartingOver />
        <Feel />
        <BuiltToLast />
        <Compare />
        <Research />
        <Specs />
        {reviewPreview ? (
          <Suspense fallback={<div id="reviews">Loading review preview…</div>}>
            <ReviewImportPreview productTitle={product.title} />
          </Suspense>
        ) : reviews.length ? (
          <div className="tc-reviews">
            <Reviews
              reviews={reviews}
              productTitle={product.title}
              summary={rating}
              eyebrow="Selected Amazon reviews"
            />
          </div>
        ) : null}
        <Faq />
        <Final />
      </main>
      <Footer />
      <StickyBar state={state} image={colorImage} title={product.title} />
    </div>
  );
}
