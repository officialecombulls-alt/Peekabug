import { useEffect, useRef, useState } from "react";

import { BRAND } from "~/lib/brand";
import { shopifyImageUrl } from "~/lib/image";
import { RETURN_DAYS, SHIPPING } from "~/lib/lp-config";
import { SB_TREAT_VIDEO } from "~/lib/scratch-board-images";

import type { BuyBoxCopy } from "./BuyBox";
import type { LpImage } from "./LpArt";

/**
 * Sections of the dog nail scratch board page (/lp/scratch-board), in its own
 * colour theme (`.lp.sb` in lp.css: deep teal, honey wood, cream and the board's
 * red pull tab, Fraunces headings).
 *
 * Image slots: the product's metafield image when set in Shopify admin, else
 * the defaults in lib/scratch-board-images.ts, else an empty box with an AI prompt.
 *   custom.lp_where_images (list, in order): 1 spare sandpapers · 2 final call to action
 *   custom.lp_gift_image → gift · custom.lp_box_image → details · custom.lp_cutout → comparison
 *
 * Product facts to confirm with the supplier before launch are marked TODO.
 */

const NAME = "Scratch Board";

/** One look for every prompt: matches the product photos already in Shopify. */
const STYLE =
  "Photorealistic lifestyle photo, warm natural window light, cosy modern home with light oak floors and cream textiles, soft shadows, shallow depth of field, no text, no logos.";
const BOARD =
  "a bone-shaped dog nail scratch board (14 × 7.5 in) made of layered light birch plywood with a black sandpaper top and a slide-out wooden treat drawer with a small red pull tab";

export const SB_PROMPTS = {
  sandpapers: `${STYLE} Flat lay on a cream linen surface: ${BOARD} next to two spare black bone-shaped sandpaper sheets, neatly arranged, top-down view. 4:5 crop.`,
  gift: `${STYLE} Festive living room with a softly lit Christmas tree in the background: ${BOARD} wrapped with a dark green ribbon and a small sprig of holly, a curious labrador sniffing it. 4:5 crop.`,
  size: `${STYLE} Clean studio shot on a warm cream background: ${BOARD} at a slight angle with the drawer open, plus subtle dimension lines showing 14.17 in long and 7.48 in wide. 16:10 crop.`,
  final: `${STYLE} A content golden retriever lying next to ${BOARD} on a cream rug, looking up at the camera, treats in the open drawer. 4:5 crop.`,
};

/* ------------------------------------------------------------ prompt box */

/**
 * An image slot: the uploaded image when there is one, else an empty box with the
 * AI prompt to create it and a copy button.
 */
export function PromptSlot({
  image,
  prompt,
  ratio,
  label,
  widths = [480, 720, 960],
  sizes = "(max-width: 960px) 100vw, 560px",
}: {
  image: LpImage;
  prompt: string;
  ratio: number;
  label: string;
  widths?: number[];
  sizes?: string;
}) {
  const [copied, setCopied] = useState(false);
  if (image?.url) {
    // Whole image at its own shape, never cropped (on phones too).
    const usable = image.width ? widths.filter((w) => w <= image.width!) : widths;
    const list = usable.length ? usable : [image.width ?? widths[0]];
    const src = (width: number) => shopifyImageUrl(image.url, { width });
    const fallback = list[Math.min(1, list.length - 1)];
    return (
      <img
        className="nat"
        src={src(fallback)}
        srcSet={list.map((w) => `${src(w)} ${w}w`).join(", ")}
        sizes={sizes}
        width={image.width ?? undefined}
        height={image.height ?? undefined}
        alt={image.altText || label}
        loading="lazy"
        decoding="async"
      />
    );
  }
  const shape = ratio === 1 ? "1:1" : ratio === 4 / 5 ? "4:5" : ratio === 16 / 10 ? "16:10" : ratio === 4 / 3 ? "4:3" : "";
  return (
    <div className="pbox" style={{ aspectRatio: String(ratio) }}>
      <span className="pbox-tag">
        Image needed{shape ? ` · ${shape}` : ""} · {label}
      </span>
      <p className="pbox-prompt">{prompt}</p>
      <button
        type="button"
        className="pbox-copy"
        onClick={() => {
          void navigator.clipboard?.writeText(prompt).then(() => {
            setCopied(true);
            window.setTimeout(() => setCopied(false), 1500);
          });
        }}
      >
        {copied ? "Copied ✓" : "Copy prompt"}
      </button>
    </div>
  );
}

/* ------------------------------------------------------------------ hero */

export const SCRATCH_HERO: BuyBoxCopy = {
  // No headline: the hero shows the product title from Shopify.
  sub: (
    <>
      <b>The treat-powered scratch board</b> that lets your dog file their own nails, a little with every scratch. No
      clippers, no wrestling, no cut quicks.
    </>
  ),
  ticks: [
    "Files Nails While They Play",
    "Hidden Treat Box Keeps Them Coming Back",
    "No Clippers, No Buzzing, No Stress",
    "2 Spare Sandpapers In Every Box",
  ],
  busyLabel: "Adding...",
  details: [
    {
      q: "How does it work?",
      a: "Pull the red tab, drop a few treats into the drawer and slide it shut. Your dog smells them and scratches the sandpaper top to dig them out. Every scratch files the nail tips down a little. Open the drawer, reward them, repeat.",
    },
    {
      q: "Will my dog know how to use it?",
      a: "Most dogs need a little help at first. Guide a front paw onto the board, reward every scratch and keep sessions to a few minutes. Follow the 7-day plan further down the page and most dogs get it within a week.",
    },
    {
      q: "What's in the box?",
      // TODO: confirm the box contents with the supplier.
      a: (
        <ul>
          <li>
            {BRAND.name} {NAME} with built-in treat drawer
          </li>
          <li>2 spare sandpaper sheets</li>
        </ul>
      ),
    },
  ],
};

/* ------------------------------------------------------------ treat hunt */

/**
 * Looping background video: muted, no controls, can't be paused or selected.
 * `muted` is also set on the element itself, because React doesn't render the
 * attribute on the server and mobile browsers only autoplay muted video.
 */
function LoopVideo({ src, label }: { src: string; label: string }) {
  const ref = useRef<HTMLVideoElement>(null);
  useEffect(() => {
    const video = ref.current;
    if (!video) return;
    video.muted = true;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    void video.play().catch(() => {});
  }, []);
  return (
    <video
      ref={ref}
      className="loop-video"
      src={src}
      width={720}
      height={720}
      autoPlay
      loop
      muted
      playsInline
      preload="metadata"
      disablePictureInPicture
      disableRemotePlayback
      controlsList="nodownload nofullscreen noremoteplayback noplaybackrate"
      tabIndex={-1}
      aria-label={label}
      onContextMenu={(event) => event.preventDefault()}
    />
  );
}

export function SbTreatHunt({ onShop, board }: { onShop: (event: React.MouseEvent) => void; board?: SbBoard }) {
  if (board) return <SbSplit copy={board.hunt} label="Hidden treat box" id="how-it-works" bg="bg-sand" onShop={onShop} cta="Get the board" />;
  return (
    <section className="section bg-sand" id="how-it-works">
      <div className="wrap split">
        <div className="media r-4-5">
          <LoopVideo src={SB_TREAT_VIDEO} label="A dog scratching the board to reach the treats in the drawer" />
        </div>
        <div>
          <span className="eyebrow">Hidden treat box</span>
          <h2>A treat hunt that files their nails.</h2>
          <p className="lede">
            Hide a few treats in the slide-out drawer. Your dog scratches the sandpaper top to reach them, and their
            nails get filed down while they play. No clippers, no holding paws down.
          </p>
          <ul className="ticks">
            <li>Files nails a little more with every scratch</li>
            <li>They can smell the treats, so they keep scratching</li>
            <li>Slide-out drawer with an easy red pull tab</li>
            <li>Layered wood board, 14.17 × 7.48 in</li>
          </ul>
          <a href="#buy" className="btn btn-buy btn-inline" onClick={onShop}>
            Get the board
          </a>
        </div>
      </div>
    </section>
  );
}

/* ----------------------------------------------------------- why (dark) */

const WHY = [
  ["🐾", "Files nails naturally", "The rough top wears nails down a little each session, like a long walk on pavement."],
  ["✂️", "No clippers, no buzzing", "Nothing sharp near the quick and no noisy grinder, so nervous dogs stay relaxed."],
  ["🦴", "A built-in reward", "The hidden treat drawer turns every scratch into a game they want to play again."],
  ["💛", "Less stress for both of you", "No pinning paws or chasing them round the house. They do the work themselves."],
  ["⏱️", "A few minutes a day", "Short, regular sessions keep nails tidy between grooming visits."],
  ["🪵", "Sturdy layered wood", "A solid board with a grippy sandpaper top that stays put while they dig."],
];

export function SbWhy() {
  return (
    <section className="section bg-forest" id="why">
      <div className="wrap">
        <div className="center head">
          <span className="eyebrow eyebrow-dark">Why a scratch board?</span>
          <h2>Nail day, minus the drama.</h2>
          <p className="lede lede-dark">Most dogs hate clippers. Almost all of them love treats. This board puts the two together.</p>
        </div>
        <div className="benefits benefits-dark">
          {WHY.map(([icon, title, text]) => (
            <div className="ben" key={title}>
              <div className="icn" aria-hidden="true">
                {icon}
              </div>
              <h3>{title}</h3>
              <p>{text}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------ sandpapers */

export function SbSandpapers({ image, onShop, board }: { image: LpImage; onShop: (event: React.MouseEvent) => void; board?: SbBoard }) {
  if (board) return <SbSplit copy={board.free} label={board.free.eyebrow ?? "Included free"} rev onShop={onShop} cta="Choose your board" ghost />;
  return (
    <section className="section">
      <div className="wrap split split-rev">
        <div>
          <span className="eyebrow">Included free</span>
          <h2>2 spare sandpapers in every box.</h2>
          <p className="lede">
            Sandpaper slowly wears smooth as your dog scratches. Every board comes with two extra sheets, so you can keep
            filing for months before you need a refill.
          </p>
          {/* TODO: confirm how long a sheet lasts before making a claim about it. */}
          <ul className="ticks">
            <li>2 spare bone-shaped sheets in the box</li>
            <li>Swap in a fresh sheet when the top feels smooth</li>
            <li>Big dogs and multi-dog homes wear sheets faster</li>
          </ul>
          <a href="#buy" className="btn btn-ghost" onClick={onShop}>
            Choose your board
          </a>
        </div>
        <div className="media r-4-5">
          <PromptSlot image={image} prompt={SB_PROMPTS.sandpapers} ratio={4 / 5} label="Spare sandpapers" />
        </div>
      </div>
    </section>
  );
}

/* -------------------------------------------------------------- 3 steps */

const STEPS = [
  { title: "Fill the treat box", text: "Pull the red tab, drop in a few favourite treats and slide the drawer shut." },
  { title: "Show them the trick", text: "Guide a front paw onto the board. When they scratch, open the drawer and reward them." },
  { title: "Make it a habit", text: "A few minutes a day, always ending on a treat. Soon it's their favourite game." },
];

export function SbSteps() {
  return (
    <section className="section bg-sand">
      <div className="wrap">
        <div className="center head">
          <span className="eyebrow">How it works</span>
          <h2>Nail care in three easy steps</h2>
          <p className="lede">Most dogs get the idea in a few short sessions.</p>
        </div>
        <div className="sb-steps">
          {STEPS.map((step, index) => (
            <article className="sb-step" key={step.title}>
              <div className="txt">
                <span className="num">0{index + 1}</span>
                <h3>{step.title}</h3>
                <p>{step.text}</p>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

/* -------------------------------------------------------- 7-day plan */

const PLAN = [
  ["Meet the board", "Let them sniff it with the drawer open and a treat on top."],
  ["Paws on", "Reward any paw that touches the board."],
  ["Add a word", "Say “scratch” as the paw lands, then treat."],
  ["Real scratches", "Only reward an actual scratch, not a tap."],
  ["Two for one", "Wait for two or three scratches per treat."],
  ["Jackpot drawer", "Close the drawer and let them dig for it."],
  ["Make it a habit", "A few minutes a day, same time, always fun."],
];

export function SbPlan() {
  return (
    <section className="section sb-plan">
      <div className="wrap">
        <div className="center head">
          <span className="eyebrow">Your first week</span>
          <h2>The 7-day nail training plan</h2>
          <p className="lede">One small step a day, a few minutes at a time, lots of treats.</p>
        </div>
        <ol className="plan">
          {PLAN.map(([title, text], index) => (
            <li key={title}>
              <span className="day">Day {index + 1}</span>
              <b>{title}</b>
              <span className="tip">{text}</span>
            </li>
          ))}
        </ol>
        <p className="plan-note">Stop while it&apos;s still fun, and check their paw pads after the first few sessions.</p>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------- gift */

export function SbGift({ image, maxSave, onShop, board }: { image: LpImage; maxSave: number | null; onShop: (event: React.MouseEvent) => void; board?: SbBoard }) {
  if (board) image = board.gift.image;
  return (
    <section className="section bg-forest sb-gift">
      <div className="wrap split">
        <div className="media r-4-5">
          <PromptSlot image={image} prompt={SB_PROMPTS.gift} ratio={4 / 5} label="Gift" />
        </div>
        <div>
          <span className="eyebrow eyebrow-dark">The perfect gift</span>
          <h2>The gift every dog parent needs.</h2>
          <p className="lede lede-dark">
            {board?.gift.text ??
              "A clever, good-looking board for the dog lover who dreads nail day. Fill it with treats, add a bow, and let their pup do the rest."}
          </p>
          <ul className="ticks ticks-dark">
            <li>Nothing to charge or set up: add treats and it&apos;s ready</li>
            <li>Natural wood that looks good in the living room</li>
            {SHIPPING.freeShipping ? <li>Free shipping on every order</li> : null}
            {maxSave ? <li>Save up to {maxSave}% when you gift more than one</li> : null}
          </ul>
          <a href="#buy" className="btn btn-buy btn-inline" onClick={onShop}>
            Shop the gift
          </a>
        </div>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------- comparison */

const Yes = () => (
  <span className="ic y" role="img" aria-label="Yes">
    ✓
  </span>
);
const No = () => (
  <span className="ic n" role="img" aria-label="No">
    ✕
  </span>
);

const COMPARE_ROWS: Array<[string, boolean, boolean, boolean]> = [
  ["No holding paws down", true, false, false],
  ["Nothing sharp near the quick", true, false, true],
  ["Quiet, no buzzing motor", true, true, false],
  ["Treat reward built in", true, false, false],
  ["No batteries or charging", true, true, false],
  ["Full trim in one go", false, true, true],
];

export function SbCompare({ productImage, board }: { productImage: LpImage; board?: SbBoard }) {
  if (board) productImage = board.compare.image;
  return (
    <section className="section" id="compare">
      <div className="wrap">
        <div className="center">
          <span className="eyebrow">Why it&apos;s different</span>
          <h2>Gentler than clippers.</h2>
          <p className="lede">
            Clippers and grinders work, if your dog will sit still for them. {board?.compare.text ?? `The ${NAME} lets them do it themselves, for a reward they love.`}
          </p>
        </div>
        <div className={productImage?.url ? "vs" : "vs no-img"} role="table" aria-label={`${BRAND.name} ${NAME} compared with nail clippers and a nail grinder`}>
          <div role="row" className="vs-row">
            <div className="c hd lbl" role="columnheader" />
            <div className="c hd us" role="columnheader">
              {productImage?.url ? (
                <span className="vs-pic">
                  <img src={shopifyImageUrl(productImage.url, { width: 400 })} alt={productImage.altText || `${BRAND.name} ${NAME}`} loading="lazy" />
                </span>
              ) : null}
              <span>
                <span className="hide-sm">Scratch </span>Board
              </span>
            </div>
            <div className="c hd" role="columnheader">
              <svg viewBox="0 0 48 48" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <circle cx="13" cy="36" r="6" />
                <circle cx="35" cy="36" r="6" />
                <path d="M17 31L34 8M31 31L14 8" />
              </svg>
              Clippers
            </div>
            <div className="c hd" role="columnheader">
              <svg viewBox="0 0 48 48" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <rect x="17" y="14" width="14" height="30" rx="5" />
                <path d="M20 14V8h8v6" />
                <path d="M8 10l4 3M40 10l-4 3M24 3v3" />
              </svg>
              Nail grinder
            </div>
          </div>
          {COMPARE_ROWS.map(([label, us, clippers, grinder], index) => (
            <div role="row" className="vs-row" key={label}>
              <div className="c lbl" role="rowheader">
                {label}
              </div>
              <div className={index === COMPARE_ROWS.length - 1 ? "c us last" : "c us"} role="cell">
                {us ? <Yes /> : <No />}
              </div>
              <div className="c" role="cell">
                {clippers ? <Yes /> : <No />}
              </div>
              <div className="c" role="cell">
                {grinder ? <Yes /> : <No />}
              </div>
            </div>
          ))}
        </div>
        <p className="vs-note">
          Very long or overgrown nails? Get one trim from your groomer or vet first, then the board keeps them short.
        </p>
      </div>
    </section>
  );
}

/* --------------------------------------------------------- size & details */

// TODO: confirm materials and contents with the supplier.
const DETAILS = [
  ["Size", "14.17 × 7.48 in (36 × 19 cm)"],
  ["Board", "Layered natural wood, smooth edges"],
  ["Top", "Black sandpaper, replaceable"],
  ["Treat box", "Slide-out drawer with red pull tab"],
  ["In the box", "Board + 2 spare sandpapers"],
  ["Suits", "Small, medium & large dogs"],
];

export function SbDetails({ image, board }: { image: LpImage; board?: SbBoard }) {
  if (board) image = board.details.image;
  return (
    <section className="section bg-sand">
      <div className="wrap">
        <div className="center head">
          <span className="eyebrow">The details</span>
          <h2>{board?.details.title ?? "Just the right size."}</h2>
        </div>
        <div className="box sb-box">
          <div className="media r-16-10">
            <PromptSlot image={image} prompt={SB_PROMPTS.size} ratio={16 / 10} label="Size & details" />
          </div>
          <dl className="sb-specs">
            {(board?.details.rows ?? DETAILS).map(([term, value]) => (
              <div key={term}>
                <dt>{term}</dt>
                <dd>{value}</dd>
              </div>
            ))}
          </dl>
        </div>
        <p className="vs-note">Treats not included. Small, smelly ones work best.</p>
      </div>
    </section>
  );
}

/* -------------------------------------------------------------- guarantee */

export function SbGuarantee() {
  return (
    <section className="section">
      <div className="wrap">
        <div className="guarantee">
          <div className="seal" aria-hidden="true">
            <div>
              <b>{RETURN_DAYS}</b>DAY
              <br />
              PROMISE
            </div>
          </div>
          <div>
            <h2 className="h2-sm">If your dog won&apos;t take to it, send it back</h2>
            <p className="lede lede-wide">
              Give it {RETURN_DAYS} days of short, treat-filled sessions. If it doesn&apos;t work for your pup, contact us
              and we&apos;ll give you a full refund.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}

/* -------------------------------------------------------------------- faq */

export function SbFaq() {
  return (
    <section className="section bg-sand" id="faq">
      <div className="wrap">
        <div className="center head">
          <span className="eyebrow">FAQ</span>
          <h2>Questions? We&apos;ve got you.</h2>
        </div>
        <div className="faq">
          <details className="acc">
            <summary>Will my dog know how to use it?</summary>
            <div className="in">
              Most dogs need a little help at first. Put a few treats in the drawer, guide a front paw onto the board and
              reward every scratch. Keep sessions short and happy, and follow the 7-day plan above.
            </div>
          </details>
          <details className="acc">
            <summary>Does it replace clipping completely?</summary>
            <div className="in">
              For many dogs it keeps the front nails short enough that clipping becomes rare. Back nails, dewclaws and
              dogs whose nails grow very fast may still need an occasional trim.
            </div>
          </details>
          <details className="acc">
            <summary>Is it safe?</summary>
            <div className="in">
              The sandpaper only files the tip of the nail, so there&apos;s no risk of cutting the quick. Supervise the
              first sessions and give paws a rest if a pad looks sore.
            </div>
          </details>
          <details className="acc">
            <summary>Does it work for big and small dogs?</summary>
            <div className="in">
              Yes. Small dogs scratch with quick little strokes, big dogs with long ones. Both file their nails. Big dogs
              wear the sandpaper down faster.
            </div>
          </details>
          <details className="acc">
            <summary>Is it for front or back paws?</summary>
            <div className="in">
              Front paws. That&apos;s how dogs dig naturally. Back nails usually wear down on walks or need the odd trim.
            </div>
          </details>
          <details className="acc">
            <summary>How do I change the sandpaper?</summary>
            <div className="in">
              When the top no longer feels rough, swap in one of the 2 spare sheets from the box and the board is as good
              as new.
            </div>
          </details>
          {SHIPPING.faqAnswer ? (
            <details className="acc">
              <summary>How long does shipping take?</summary>
              <div className="in">{SHIPPING.faqAnswer}</div>
            </details>
          ) : null}
          <details className="acc">
            <summary>What if it doesn&apos;t work for my dog?</summary>
            <div className="in">
              You&apos;re covered by our {RETURN_DAYS}-day money-back promise. <a href="/contact">Contact us</a> and
              we&apos;ll sort out your refund.
            </div>
          </details>
        </div>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ final */

export function SbFinal({ image, maxSave, onShop }: { image: LpImage; maxSave: number | null; onShop: (event: React.MouseEvent) => void }) {
  return (
    <section className="section sb-final">
      <div className="wrap split">
        <div>
          <span className="eyebrow">Ready when they are</span>
          <h2>Happy paws start today.</h2>
          <p className="lede">
            Nail day without the fight.{" "}
            {maxSave ? `Save up to ${maxSave}% with a bundle: one for every pup.` : "One for every pup."}
          </p>
          <a href="#buy" className="btn btn-buy btn-inline" onClick={onShop}>
            Get my {NAME}
          </a>
          <p className="sb-final-note">
            {SHIPPING.freeShipping ? "Free shipping · " : ""}
            {RETURN_DAYS}-day money-back · Secure checkout
          </p>
        </div>
        <div className="media r-4-5">
          <PromptSlot image={image} prompt={SB_PROMPTS.final} ratio={4 / 5} label="Final" />
        </div>
      </div>
    </section>
  );
}

/* ----------------------------------------------------------------- sticky */

/** Same as the PekkaBug sticky bar, with the board's name. */
export function ScratchStickyBar({ productImage, maxSave, onShop }: { productImage: LpImage; maxSave: number | null; onShop: (event: React.MouseEvent) => void }) {
  const [show, setShow] = useState(false);
  useEffect(() => {
    const target = document.getElementById("atc");
    if (!target) return;
    const observer = new IntersectionObserver(([entry]) => {
      setShow(!entry.isIntersecting && entry.boundingClientRect.top < 0);
    });
    observer.observe(target);
    return () => observer.disconnect();
  }, []);

  return (
    <div className={show ? "sticky show" : "sticky"} aria-hidden={!show} inert={!show}>
      <div className="wrap">
        <div className="info">
          {productImage?.url ? (
            <img src={shopifyImageUrl(productImage.url, { width: 120, height: 120, crop: "center" })} alt="" className="sb-sticky-img" />
          ) : null}
          <div>
            <b>
              {BRAND.name} {NAME}
            </b>
            {maxSave ? <span>Save up to {maxSave}% with a bundle</span> : null}
          </div>
        </div>
        <button type="button" className="btn btn-buy" onClick={onShop}>
          Choose your board
        </button>
      </div>
    </div>
  );
}

/* ------------------------------------------- other boards in the picker */

type SbCopy = { eyebrow?: string; title: string; text: string; ticks: string[]; image: LpImage };

/** Image + copy split section, used for the other boards' "Hidden treat box" and "Included free". */
function SbSplit({ copy, label, id, bg, rev, ghost, cta, onShop }: { copy: SbCopy; label: string; id?: string; bg?: string; rev?: boolean; ghost?: boolean; cta: string; onShop: (event: React.MouseEvent) => void }) {
  const media = (
    <div className="media r-4-5">
      <PromptSlot image={copy.image} prompt="" ratio={4 / 5} label={label} />
    </div>
  );
  return (
    <section className={`section ${bg ?? ""}`} id={id}>
      <div className={rev ? "wrap split split-rev" : "wrap split"}>
        {rev ? null : media}
        <div>
          <span className="eyebrow">{label}</span>
          <h2>{copy.title}</h2>
          <p className="lede">{copy.text}</p>
          <ul className="ticks">
            {copy.ticks.map((tick) => (
              <li key={tick}>{tick}</li>
            ))}
          </ul>
          <a href="#buy" className={ghost ? "btn btn-ghost" : "btn btn-buy btn-inline"} onClick={onShop}>
            {cta}
          </a>
        </div>
        {rev ? media : null}
      </div>
    </section>
  );
}

export type SbBoard = {
  hunt: SbCopy;
  free: SbCopy;
  gift: { text: string; image: LpImage };
  compare: { text: string; image: LpImage };
  details: { title: string; rows: string[][]; image: LpImage };
};

const cdn = (file: string) => ({ url: `https://cdn.shopify.com/s/files/1/0798/9755/9155/files/${file}`, altText: null, width: null, height: null });

/**
 * Section images and copy when another board is picked (by product handle); the
 * bone board uses the sections above. "Ready when they are" is hidden for these.
 * TODO: confirm the copy, specs and what's in each box with the supplier.
 */
export const SB_BOARDS: Record<string, SbBoard> = {
  "treat-box": {
    hunt: {
      title: "Treats in the base, nails filed on top.",
      text: "Drop a few treats into the box built into the base. Your dog scratches the sandpaper top to get at them, and their nails get filed down while they play.",
      ticks: ["Files nails a little more with every scratch", "Treat box built into the base", "Use it flat or tilted to 3 locked angles", "Solid wood that folds flat to store"],
      image: cdn("kinandday-asset.webp?v=1796999505"),
    },
    free: {
      eyebrow: "Replaceable top",
      title: "Fresh sandpaper, any time.",
      text: "The sandpaper top slowly wears smooth as your dog scratches. Swap in a new sheet and the board files like new.",
      ticks: ["Replaceable sandpaper top", "Swap a sheet in seconds", "Big dogs and multi-dog homes wear sheets faster"],
      image: cdn("kinandday-asset.webp?v=1796999505"),
    },
    gift: {
      text: "A good-looking solid wood board for the dog lover who dreads nail day. Fill the treat box, add a bow, and let their pup do the rest.",
      image: cdn("Kraft-Wrapped_Gift_with_Evergreen_Bow.webp?v=1797001521"),
    },
    compare: {
      text: "This board lets them do it themselves, at the angle that suits them.",
      image: cdn("Adjustable_Wooden_Stand_with_Red_Ribbon.webp?v=1797001521"),
    },
    details: {
      title: "Flat or tilted, your choice.",
      rows: [
        ["Board", "Solid wood"],
        ["Top", "Sandpaper, replaceable"],
        ["Treat box", "Built into the base"],
        ["Angles", "Flat or 3 locked angles"],
        ["Storage", "Folds flat"],
      ],
      image: cdn("3_3bc1c7de-b5de-4f0a-bdb5-ebe6b328b3d9.webp"),
    },
  },
  "rotating-scratch-box": {
    hunt: {
      title: "Spin, scratch, find the treat.",
      text: "Hide treats in the rotating box. Your dog scratches and spins the pad to uncover them, filing their nails as they go. You set how hard it turns.",
      ticks: ["Files nails a little more with every scratch", "Rotating treat box keeps them busy", "Adjustable resistance, from puppies to pros", "One size for every dog"],
      image: cdn("Happy_Corgi_and_Wooden_Puzzle_Feeder.webp?v=1797000856"),
    },
    free: {
      title: "Non-slip adhesive pads.",
      text: "Stick the pads under the base and the Spin Pad stays put on hard floors while your dog scratches and spins.",
      ticks: ["Adhesive non-slip pads in the box", "Grips wood, tile and laminate", "Stays put during play"],
      image: cdn("Wooden_Rotating_Base_with_Adhesive_Pads.webp?v=1797000600"),
    },
    gift: {
      text: "A clever wooden treat puzzle for the dog lover who dreads nail day. Fill it with treats, add a bow, and let their pup spin and scratch.",
      image: cdn("Circular_Holiday_Gift_with_Green_Bow.webp?v=1797000601"),
    },
    compare: {
      text: "The Spin Pad lets them do it themselves, while they play for treats.",
      image: cdn("Wooden_Dog_Treat_Puzzle_Board.webp?v=1797000600"),
    },
    details: {
      title: "One size for every dog.",
      rows: [
        ["Top", "80-grit sandpaper"],
        ["Treat box", "Rotating turntable"],
        ["Resistance", "Adjustable"],
        ["Base", "Non-slip adhesive pads"],
        ["Suits", "Dogs of every size"],
      ],
      image: cdn("Corgi-Friendly_Wooden_Puzzle_Board-3.webp?v=1796999081"),
    },
  },
};
