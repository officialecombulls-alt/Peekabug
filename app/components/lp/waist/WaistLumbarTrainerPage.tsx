import { useEffect, useState } from "react";
import { useSearchParams } from "react-router";

import { BRAND } from "~/lib/brand";
import { CART_DRAWER_ID, openCartDrawer } from "~/lib/cart-drawer";
import { useCart, useCartForm } from "~/lib/cart";
import { RETURN_DAYS, SHIPPING } from "~/lib/lp-config";
import { trackMetaAddToCart } from "~/lib/meta-pixel";
import { formatMoney } from "~/lib/money";
import {
  WL_DEFAULT_COLOR,
  WL_FALLBACK,
  WL_IMAGES,
  WL_IN_THE_BOX,
  WL_SPECS,
  WL_SWATCHES,
  type WlSlot,
} from "~/lib/waist-lumbar-trainer";

import type { LpImage } from "../LpArt";
import { Logo } from "../Logo";
import { TrainerRating, TrainerReviews } from "./TrainerReviews";
import { type BuyState, Check, colorOf, Footer, Gallery, Pic, scrollToBuy, StickyBar, type TcProduct, type TcVariant } from "../twist/TwistCrawlerPage";

/**
 * The Foldable Waist & Lumbar Trainer page (/lp/waist-lumbar-trainer). Same brand
 * look as the Twist Crawler page: it reuses that page's `.tc` styles, with this
 * product's own touches scoped to `.wl` in waist-lumbar-trainer.css. One buy
 * button: it puts the chosen colour and quantity in the cart and goes to checkout.
 * No reviews or ratings until the product has real ones.
 */

const Icon = ({ d }: { d: string }) => (
  <span className="tc-icon">
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={d} />
    </svg>
  </span>
);

function Head({ eyebrow, title, lede }: { eyebrow: string; title: string; lede?: string }) {
  return (
    <div className="tc-head">
      <span className="tc-eyebrow">{eyebrow}</span>
      <h2>{title}</h2>
      {lede ? <p className="tc-lede">{lede}</p> : null}
    </div>
  );
}

function Rows({ rows }: { rows: Array<[string, string]> }) {
  return (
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
  );
}

/* ------------------------------------------------------------ header */

function Header() {
  const totalQuantity = useCart((state) => state.data.totalQuantity);
  const [open, setOpen] = useState(false);
  const links = [
    ["#how", "How it works"],
    ["#ways", "Ways to use it"],
    ["#specs", "Details"],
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
          <button type="button" className="tc-burger" aria-label="Menu" aria-expanded={open} onClick={() => setOpen(!open)}>
            <span />
            <span />
          </button>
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
        </div>
      </header>
    </>
  );
}

/* ------------------------------------------------------------ buy box */

function BuyBox({ product, state }: { product: TcProduct; state: BuyState }) {
  const { variant, quantity } = state;
  const was = Number(variant.compareAtPrice?.amount ?? 0);
  const now = Number(variant.price.amount);
  const colors = product.options.find((option) => option.name === "Color")?.optionValues ?? [];
  const soldOut = (color: string) => !product.variants.some((item) => colorOf(item) === color && item.availableForSale);
  const [openInfo, setOpenInfo] = useState<string | null>(null);
  const info: Array<[string, React.ReactNode]> = [
    ...(product.description ? [["Product details", product.description] as [string, string]] : []),
    [
      "What's in the box",
      <ul key="box">
        {WL_IN_THE_BOX.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ul>,
    ],
    ["Shipping & returns", `${SHIPPING.freeShipping ? "Free US shipping. " : ""}Not for you? Send it back within ${RETURN_DAYS} days for a full refund.`],
  ];
  return (
    <div className="tc-buy">
      <h1>{product.title}</h1>
      <TrainerRating />
      <p className="tc-sub">
        A little movement goes a long way. Rest your ankles in the cradles and sway gently side to side, from the sofa, the floor or flat on your
        back. It folds flat when you&apos;re done.
      </p>

      <div className="tc-price">
        <b>{formatMoney(now * quantity, variant.price.currencyCode)}</b>
        {was > now ? (
          <>
            <s>{formatMoney(was * quantity, variant.compareAtPrice!.currencyCode)}</s>
            <span className="tc-save">Save {formatMoney((was - now) * quantity, variant.price.currencyCode)}</span>
          </>
        ) : null}
      </div>

      <ul className="tc-ticks">
        <li><Check />Gentle side-to-side rocking, at your own pace</li>
        <li><Check />Use it seated, lying down or on the floor</li>
        <li><Check />No setup, no batteries, no cord</li>
        <li><Check />Folds to 5.5 cm to slide under a sofa</li>
      </ul>

      {colors.length > 1 ? (
        <fieldset className="tc-colors">
          <legend>
            Colour: <b>{colorOf(variant)}</b>
            {variant.availableForSale ? null : <span className="wl-out-note"> · Sold out</span>}
          </legend>
          <div>
            {colors.map(({ name }) => (
              <label key={name} className={[name === colorOf(variant) ? "on" : "", soldOut(name) ? "wl-out" : ""].join(" ").trim()} title={soldOut(name) ? `${name} (sold out)` : name}>
                <input type="radio" name="wl-color" value={name} checked={name === colorOf(variant)} disabled={state.busy} onChange={() => state.setColor(name)} />
                <span className="tc-swatch" style={{ background: WL_SWATCHES[name] ?? "#9AA0A6" }} />
                <span className="sr-only">
                  {name}
                  {soldOut(name) ? " (sold out)" : ""}
                </span>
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

      <div className="tc-badges" id="shipping">
        <span>
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 7h11v9H3zM14 10h4l3 3v3h-7z" /><circle cx="7" cy="17.5" r="1.8" /><circle cx="17.5" cy="17.5" r="1.8" /></svg>
          {SHIPPING.freeShipping ? "Free US shipping" : "Tracked shipping"}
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
    ["5.5 cm", "thin when folded"],
    ["2", "contoured ankle cradles"],
    ["3", "ways to use it"],
    ["0", "tools, batteries or cords"],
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

const STEPS: Array<[string, string]> = [
  ["Set it down", "Unfold it on a level floor or rug. The silicone base keeps it from sliding around."],
  ["Rest your ankles", "Sit back or lie down and settle both ankles into the two contoured cradles."],
  ["Sway side to side", "Let your legs rock gently left and right. Go as slow, and as far, as feels comfortable."],
];

function Demo({ image }: { image: LpImage }) {
  return (
    <section className="tc-section" id="how">
      <div className="tc-wrap">
        <Head eyebrow="How it works" title="Small movement. A moment for yourself." lede="The curved base does the rocking. You just set the pace." />
        <div className="tc-routine">
          <div className="tc-media wl-r11">
            <Pic image={image} sizes="(max-width: 700px) 100vw, 440px" />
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
      </div>
    </section>
  );
}

function Sitting({ image }: { image: LpImage }) {
  return (
    <section className="tc-section tc-tint">
      <div className="tc-wrap tc-split">
        <div className="tc-media wl-r45">
          <Pic image={image} />
        </div>
        <div>
          <span className="tc-eyebrow">Made for real days</span>
          <h2>Been sitting all day?</h2>
          <p className="tc-lede">
            Desks, drives, long evenings on the sofa. Most days don&apos;t leave room for a full workout, and that&apos;s fine. This is for the few
            minutes in between.
          </p>
          <Rows
            rows={[
              ["Fits around your day", "A few minutes during a show, between calls or before bed."],
              ["Nothing to change into", "No gym bag, no warm-up routine, no mat to roll out."],
              ["Easy to come back to", "Light, quick to set out and simple enough to use every day."],
            ]}
          />
        </div>
      </div>
    </section>
  );
}

function Ways({ images }: { images: Record<"seated" | "lyingBack" | "floor", LpImage> }) {
  const ways = [
    {
      tab: "On the sofa",
      title: "Sit back, feet up.",
      image: images.seated,
      text: "The easiest way to start. Stay on the sofa or a chair with the trainer on the floor in front of you.",
      steps: ["Rest both ankles in the cradles.", "Let your knees sway left and right together.", "Keep your back relaxed against the cushions."],
      focus: ["Seated", "Relaxed pace"],
    },
    {
      tab: "Lying on your back",
      title: "Lie back and sway.",
      image: images.lyingBack,
      text: "Lie on a rug or mat with your legs lifted and your ankles in the cradles, so the rocking turns into a gentle twist through your hips and waist.",
      steps: ["Lie flat with your arms by your sides.", "Lift your legs and set your ankles in the cradles.", "Rock slowly, keeping your shoulders on the floor."],
      focus: ["Hips & waist", "Gentle twist"],
    },
    {
      tab: "Seated on the floor",
      title: "Sit tall and twist.",
      image: images.floor,
      text: "Sit on the floor, lean back a little and rock from side to side. Your core does more of the work here, so keep it slow and controlled.",
      steps: ["Sit with your ankles in the cradles.", "Lean back slightly, hands on the floor or crossed.", "Sway your legs side to side, then rest."],
      focus: ["Core", "Obliques"],
    },
  ];
  const [active, setActive] = useState(0);
  const way = ways[active];
  return (
    <section className="tc-section" id="ways">
      <div className="tc-wrap">
        <Head eyebrow="Ways to use it" title="Three easy ways to move." lede="Start wherever you're comfortable. You choose the position, the speed and the range." />
        <div className="tc-tabs wl-tabs" role="tablist" aria-label="Ways to use it">
          {ways.map((item, index) => (
            <button
              type="button"
              role="tab"
              id={`wl-tab-${index}`}
              aria-controls="wl-way"
              key={item.tab}
              aria-selected={index === active}
              className={index === active ? "on" : ""}
              onClick={() => setActive(index)}
            >
              {item.tab}
            </button>
          ))}
        </div>
        <div className="tc-move" role="tabpanel" id="wl-way" aria-labelledby={`wl-tab-${active}`}>
          <div className="tc-media wl-r45">
            <Pic key={way.tab} image={way.image} />
          </div>
          <div>
            <span className="tc-week">{way.tab}</span>
            <h3>{way.title}</h3>
            <p className="tc-lede">{way.text}</p>
            <ol className="wl-howto">
              {way.steps.map((step) => (
                <li key={step}>{step}</li>
              ))}
            </ol>
            <p className="tc-muscles-label">Focus</p>
            <ul className="tc-chips">
              {way.focus.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}

const BENEFITS: Array<[string, string, string]> = [
  ["Gentle side-to-side motion", "A smooth, steady rock with no jolts.", "M4 12c2-4 4-4 6 0s4 4 6 0 4-4 4-4"],
  ["Low impact", "No jumping, no weights, no pounding.", "M12 21c4-3 7-6 7-10a7 7 0 1 0-14 0c0 4 3 7 7 10Z"],
  ["Your pace, your range", "Move as little or as much as you like.", "M12 7v5l3 2M12 3a9 9 0 1 1 0 18 9 9 0 0 1 0-18Z"],
  ["Works while seated", "Sofa, armchair or desk chair.", "M6 11V7a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v4M4 11h16v5H4zM6 16v3M18 16v3"],
  ["Light and portable", "Carry it room to room by the handle.", "M8 8V6a4 4 0 0 1 8 0v2M5 8h14l-1 12H6L5 8Z"],
  ["Stores flat", "5.5 cm thin, under a sofa or bed.", "M3 17h18M5 13h14M7 9h10"],
  ["No power needed", "Nothing to charge or plug in.", "M13 3 5 13h6l-1 8 8-10h-6l1-8Z"],
  ["Beginner-friendly", "No experience needed. Just sit back and sway.", "M12 3l2.6 5.3 5.9.9-4.3 4.1 1 5.8L12 16.4 6.8 19.1l1-5.8L3.5 9.2l5.9-.9L12 3Z"],
];

function Benefits() {
  return (
    <section className="tc-section wl-lav">
      <div className="tc-wrap">
        <Head eyebrow="Why it works for you" title="Simple enough to use every day." />
        <div className="wl-benefits">
          {BENEFITS.map(([title, text, d]) => (
            <div key={title}>
              <Icon d={d} />
              <b>{title}</b>
              <p>{text}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function Details({ image }: { image: LpImage }) {
  return (
    <section className="tc-section">
      <div className="tc-wrap tc-split tc-rev">
        <div>
          <span className="tc-eyebrow">Thoughtful design</span>
          <h2>Designed around the little details.</h2>
          <Rows
            rows={[
              ["Contoured ankle cradles", "Two shaped rests hold your ankles in place as you rock."],
              ["Curved rocking base", "The D-shaped arc guides a smooth, even side-to-side motion."],
              ["Silicone anti-slip base", "Grips the floor so the trainer stays where you put it."],
              ["Built-in carry handle", "An oblong cut-out handle makes it easy to pick up and move."],
              ["Side release latches", "Lock it open for use, release them to fold it flat."],
            ]}
          />
        </div>
        <div className="tc-media wl-r11">
          <Pic image={image} />
        </div>
      </div>
    </section>
  );
}

const MOMENTS: Array<[string, string]> = [
  ["Morning", "Wake your legs up before the day gets busy."],
  ["Work break", "Step away from the screen for a few slow minutes."],
  ["Evening", "Sway along while your show plays."],
  ["Before bed", "Wind down with an easy, unhurried rock."],
];

function Moments({ image }: { image: LpImage }) {
  return (
    <section className="tc-section tc-tint">
      <div className="tc-wrap">
        <Head eyebrow="Everyday movement" title="Make movement part of your day." lede="No schedule to keep. Just a few easy minutes whenever they turn up." />
        <div className="tc-media wl-r32 wl-wide">
          <Pic image={image} widths={[640, 960, 1400]} sizes="(max-width: 1240px) 100vw, 1160px" />
        </div>
        <div className="wl-moments">
          {MOMENTS.map(([title, text]) => (
            <div key={title}>
              <b>{title}</b>
              <p>{text}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function Storage({ image }: { image: LpImage }) {
  return (
    <section className="tc-section" id="storage">
      <div className="tc-wrap tc-split">
        <div className="tc-media wl-r11">
          <Pic image={image} />
        </div>
        <div>
          <span className="tc-eyebrow">Compact storage</span>
          <h2>Folds away when you&apos;re done.</h2>
          <p className="tc-lede">
            Release the side latches, fold it flat and carry it by the handle. It slides under a sofa or bed, or stands beside a bookshelf until next
            time.
          </p>
          <div className="wl-fold">
            <div>
              <span>Open</span>
              <b>20 cm</b>
              <small>tall, 54.5 × 36 cm footprint</small>
            </div>
            <div className="wl-fold-arrow" aria-hidden="true">→</div>
            <div className="on">
              <span>Folded</span>
              <b>5.5 cm</b>
              <small>thin, about 2.2 in</small>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

const COMPARE: Array<[string, string, string]> = [
  ["Storage", "Folds flat to 5.5 cm", "Takes up floor space"],
  ["Moving it", "Built-in carry handle", "Often heavy or fixed"],
  ["Use while seated", "Sofa, chair or floor", "Usually not"],
  ["Setup", "Unfold and go", "Assembly or mounting"],
  ["Power", "None needed", "Some need a plug"],
  ["Pace", "Set by you", "Often set by the machine"],
];

function Compare() {
  return (
    <section className="tc-section tc-tint" id="compare">
      <div className="tc-wrap">
        <Head eyebrow="How it compares" title="Easy to fit into a small space." lede="How it compares with typical larger home exercise equipment." />
        <div className="tc-table-wrap">
          <table className="tc-table">
            <thead>
              <tr>
                <th scope="col"><span className="sr-only">Compared on</span></th>
                <th scope="col" className="us">This trainer</th>
                <th scope="col">Larger equipment</th>
              </tr>
            </thead>
            <tbody>
              {COMPARE.map(([label, us, them]) => (
                <tr key={label}>
                  <th scope="row">{label}</th>
                  <td className="us"><span className="tc-yes" aria-hidden="true">✓</span>{us}</td>
                  <td><span className="tc-no" aria-hidden="true">✕</span>{them}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="tc-center">
          <a href="#buy" className="tc-btn tc-btn-main tc-inline" onClick={scrollToBuy}>
            Get my trainer
          </a>
        </div>
      </div>
    </section>
  );
}

function Specs({ image, colors }: { image: LpImage; colors: string[] }) {
  const specs = colors.length ? [...WL_SPECS, ["Colours", colors.join(", ")] as [string, string]] : WL_SPECS;
  return (
    <section className="tc-section" id="specs">
      <div className="tc-wrap tc-split">
        <div className="tc-media wl-r11">
          <Pic image={image} />
        </div>
        <div>
          <span className="tc-eyebrow">The details</span>
          <h2>Specifications.</h2>
          <dl className="tc-specs">
            {specs.map(([term, value]) => (
              <div key={term}>
                <dt>{term}</dt>
                <dd>{value}</dd>
              </div>
            ))}
            <div>
              <dt>In the box</dt>
              <dd>{WL_IN_THE_BOX.join(", ")}</dd>
            </div>
          </dl>
        </div>
      </div>
    </section>
  );
}

function Guarantee() {
  return (
    <section className="tc-section tc-tint" id="returns">
      <div className="tc-wrap">
        <div className="tc-guarantee">
          <div className="tc-seal">
            <b>{RETURN_DAYS}</b>
            <span>Days</span>
          </div>
          <div>
            <h2>Try it at home for {RETURN_DAYS} days.</h2>
            <p className="tc-lede">
              Give it a proper try. If it isn&apos;t right for you, <a href={`mailto:${BRAND.email}`}>contact us</a> within {RETURN_DAYS} days and send it back for a
              full refund.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}

function Faq({ colors }: { colors: string[] }) {
  const [open, setOpen] = useState<number | null>(0);
  const items: Array<[string, React.ReactNode]> = [
    ["How does it work?", "You rest your ankles in the two cradles and sway your legs from side to side. The curved base rocks with you, so the movement stays smooth and controlled. You decide how fast and how far."],
    ["Can I use it while sitting on the sofa?", "Yes. Sit back, put the trainer on the floor in front of you and rest your ankles in the cradles. It works from an armchair or desk chair too."],
    ["Can I use it lying down?", "Yes. Lie on your back on a rug or mat, lift your legs and set your ankles in the cradles, then let your knees sway gently from side to side."],
    ["Is it suitable for beginners?", "Yes. There's nothing to learn. Start with small, slow movements for a few minutes and go further only when it feels comfortable."],
    ["Does it need assembly?", "No. Unfold it, set it on a level floor and it's ready."],
    ["How do I fold and store it?", "Release the side latches and fold it flat. At 5.5 cm thin it slides under a sofa or bed, and the built-in handle makes it easy to carry."],
    ["Does it need batteries or electricity?", "No. It only moves when you move it."],
    ["What are its dimensions?", "Open: 54.5 × 36 × 20 cm (21.5 × 14.2 × 7.9 in). Folded: 54.5 × 36 × 5.5 cm (21.5 × 14.2 × 2.2 in)."],
    ...(colors.length ? [["What colours are available?", `${colors.join(", ")}.`] as [string, string]] : []),
    ["Is it a medical device?", "No. It's for gentle everyday movement, not a treatment. If you have a back condition, an injury or are pregnant, check with your doctor before you start, and stop if any movement hurts."],
    ...(SHIPPING.faqAnswer ? [["How long does shipping take?", SHIPPING.faqAnswer] as [string, string]] : []),
    ["What is your return policy?", <>You&apos;re covered by our {RETURN_DAYS}-day money-back promise. <a href={`mailto:${BRAND.email}`}>Contact us</a> and we&apos;ll sort out your refund.</>],
  ];
  return (
    <section className="tc-section" id="faq">
      <div className="tc-wrap tc-faq-wrap">
        <Head eyebrow="FAQ" title="Frequently asked questions." />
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

function Final({ image }: { image: LpImage }) {
  return (
    <section className="tc-final">
      <div className="tc-wrap tc-split">
        <div>
          <span className="tc-eyebrow">Start today</span>
          <h2>Make a little more room for movement.</h2>
          <p className="tc-lede">A few easy minutes whenever you have them. Folded away the rest of the time.</p>
          <a href="#buy" className="tc-btn tc-btn-main tc-inline" onClick={scrollToBuy}>
            Get my trainer
          </a>
          <p className="tc-note">
            {SHIPPING.freeShipping ? "Free shipping · " : ""}
            {RETURN_DAYS}-day money-back · Secure checkout
          </p>
        </div>
        <div className="tc-media wl-r32">
          <Pic image={image} />
        </div>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ page */

function pickVariant(variants: TcVariant[], color: string | null) {
  return (
    variants.find((item) => colorOf(item) === color) ??
    variants.find((item) => colorOf(item) === WL_DEFAULT_COLOR && item.availableForSale) ??
    variants.find((item) => item.availableForSale) ??
    variants[0]
  );
}

export function WaistLumbarTrainerPage({ product }: { product: TcProduct }) {
  const [params, setParams] = useSearchParams();
  const variant = pickVariant(product.variants, params.get("Color"));
  const colorImage = variant.image ?? product.images[0];
  const images = colorImage ? [colorImage, ...product.images.filter((image) => image.url !== colorImage.url)] : product.images;
  const slot = (name: WlSlot): LpImage => WL_IMAGES[name] ?? product.images[WL_FALLBACK[name]] ?? product.images[0] ?? null;
  const colors = product.options.find((option) => option.name === "Color")?.optionValues.map((value) => value.name) ?? [];

  const [quantity, setQuantity] = useState(1);
  const [error, setError] = useState<string | null>(null);
  const { formProps, register } = useCartForm();
  const [submission, setSubmission] = useState<{ checkout: boolean; id: string; expected: number } | null>(null);
  const pending = useCart((cart) => cart.loading || !!cart.pending.cost || !!cart.revalidating);
  const lines = useCart((cart) => cart.data.lines.nodes);
  const checkoutUrl = useCart((cart) => cart.data.checkoutUrl);
  const busy = pending || !!submission;

  // Same flow as the Twist Crawler page: Hydrogen posts the add intent to /api/cart, and
  // only confirmed lines count, since the cart updates optimistically.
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
    addProps: { form: "wl-cart-form", ...register("add") },
    busy,
    error,
  };

  return (
    <div className="lp tc wl">
      <Header />
      <form id="wl-cart-form" {...form}>
        <input type="hidden" {...register("merchandiseId", { value: variant.id })} />
        <input type="hidden" {...register("quantity", { value: quantity })} />
      </form>
      <main id="main-content" tabIndex={-1}>
        <section className="tc-wrap tc-hero" id="buy">
          <Gallery images={images} title={product.title} />
          <BuyBox product={product} state={state} />
        </section>
        <Stats />
        <Demo image={slot("demo")} />
        <Sitting image={slot("workBreak")} />
        <Ways images={{ seated: slot("seated"), lyingBack: slot("lyingBack"), floor: slot("floor") }} />
        <Benefits />
        <Details image={slot("cradles")} />
        <Moments image={slot("evening")} />
        <Storage image={slot("folded")} />
        <Compare />
        <Specs image={slot("handle")} colors={colors} />
        <Guarantee />
        <TrainerReviews />
        <Faq colors={colors} />
        <Final image={slot("finalCta")} />
      </main>
      <Footer>
        <a href={`mailto:${BRAND.email}`}>Contact</a>
        <a href="#shipping">US shipping</a>
        <a href="#returns">Returns &amp; refunds</a>
        <a href="/policies/privacy-policy">Privacy</a>
      </Footer>
      <StickyBar state={state} image={colorImage} title={product.title} />
    </div>
  );
}
