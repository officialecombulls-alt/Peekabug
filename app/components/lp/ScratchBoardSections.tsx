import { useEffect, useState } from "react";

import { BRAND } from "~/lib/brand";
import { shopifyImageUrl } from "~/lib/image";
import { RETURN_DAYS, SHIPPING } from "~/lib/lp-config";

import type { BuyBoxCopy } from "./BuyBox";
import { LpArt, type LpImage } from "./LpArt";

/**
 * Sections of the dog nail scratch board page (/lp/scratch-board). Same layout
 * and styles as the PekkaBug page, with copy for the board. Image slots read the
 * scratch-board product's own metafields (custom.lp_where_images, lp_gift_image,
 * lp_spec_images, lp_box_image, lp_cutout) and show the brand illustration until
 * those are filled in.
 *
 * Product facts to confirm against the real board before launch are marked TODO.
 */

const NAME = "Scratch Board";

/* ------------------------------------------------------------------ hero */

export const SCRATCH_HERO: BuyBoxCopy = {
  headline: "Nail trims they'll actually ask for.",
  sub: (
    <>
      <b>The treat-powered scratch board</b> that lets your dog file their own nails, a little with every scratch. No
      clippers, no wrestling, no cut quicks.
    </>
  ),
  ticks: [
    "Files Nails While They Play",
    "No Clippers, No Stress",
    "Hidden Treat Box Keeps Them Coming Back",
    "Fewer Trips To The Groomer",
  ],
  details: [
    {
      q: "How does it work?",
      a: "Pull out the treat box, drop in a few treats and slide it shut. Your dog smells them and scratches the sandpaper top to dig them out. Every scratch files the nail tips down a little. Open the box and reward them, then repeat.",
    },
    {
      q: "Will my dog know how to use it?",
      a: "Most dogs need a little help at first. Guide a front paw onto the board, reward every scratch, and keep sessions to a few minutes. Most dogs get the idea within a few days.",
    },
    {
      q: "What's in the box?",
      // TODO: confirm the box contents (spare sandpaper sheets? guide?) with the supplier.
      a: (
        <ul>
          <li>
            {BRAND.name} {NAME} with sandpaper top
          </li>
          <li>Pull-out treat box</li>
        </ul>
      ),
    },
  ],
};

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

export function ScratchCompare({ productImage }: { productImage: LpImage }) {
  return (
    <section className="section" id="compare">
      <div className="wrap">
        <div className="center">
          <span className="eyebrow">Nail day, minus the drama</span>
          <h2>
            Most dogs hate clippers.
            <br />
            Almost all of them love treats.
          </h2>
          <p className="lede">
            Clippers and grinders work, if your dog will sit still for them. The {NAME} lets them do it themselves,
            for a reward they love.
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

/* ------------------------------------------------------------- who it's for */

const DOGS = [
  { title: "Dogs who hate clippers", text: "No pinning paws, no chasing round the house. They come to the board on their own." },
  { title: "Nervous rescues", text: "They stay in control the whole time, so there's nothing to be scared of." },
  { title: "Puppies", text: "Start early and nail care is just a game they've always played." },
  { title: "Senior dogs", text: "Gentle, short sessions on the floor. No standing on a grooming table." },
  { title: "Indoor & city dogs", text: "Less time on rough pavement means nails grow long fast. A few scratches a day help." },
  { title: "Multi-dog homes", text: "One board, many paws. Take turns and share the treats." },
];

/** Images: metafield custom.lp_where_images (list of 6, shown 4:3). */
export function ScratchWho({ images }: { images: LpImage[] }) {
  return (
    <section className="section bg-cream" id="who">
      <div className="wrap">
        <div className="center head">
          <span className="eyebrow">Made for every pup</span>
          <h2>Is your dog one of these?</h2>
        </div>
        <div className="spots">
          {DOGS.map((dog, index) => (
            <article className="spot" key={dog.title}>
              <div className="media r-4-3">
                <LpArt image={images[index]} ratio={4 / 3} widths={[360, 540, 720]} sizes="(max-width: 620px) 100vw, (max-width: 960px) 50vw, 380px" alt={dog.title} />
              </div>
              <div className="txt">
                <h3>{dog.title}</h3>
                <p>{dog.text}</p>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

/* --------------------------------------------------------------- benefits */

const BENEFITS = [
  ["🐾", "Files nails naturally", "The rough top wears nails down a little each session, like a long walk on pavement."],
  ["🦴", "A built-in reward", "The hidden treat box turns every scratch into a game they want to play again."],
  ["🤫", "Quiet and calm", "No clipping sounds and no buzzing motor, so nervous dogs stay relaxed."],
  ["🛡️", "Nowhere near the quick", "Sandpaper only takes off the tip, so there's no painful cut for them to remember."],
  ["⏱️", "A few minutes a day", "Short, regular sessions keep nails tidy between grooming visits."],
  ["💛", "Less stress for you too", "No wrestling, no guilt. Nail care becomes something you both look forward to."],
];

export function ScratchBenefits() {
  return (
    <section className="section">
      <div className="wrap">
        <div className="center head">
          <span className="eyebrow">Why dog parents love it</span>
          <h2>Nail care that feels like playtime</h2>
          <p className="lede">The end of &ldquo;Hold him still!&rdquo; and the sound of paws running away.</p>
        </div>
        <div className="benefits">
          {BENEFITS.map(([icon, title, text]) => (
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

/* ------------------------------------------------------------------- how */

export function ScratchHow() {
  return (
    <section className="section bg-cream" id="how">
      <div className="wrap">
        <div className="center head">
          <span className="eyebrow">How it works</span>
          <h2>Happy paws in three easy steps</h2>
        </div>
        <div className="steps">
          <div className="step">
            <h3>Fill the treat box</h3>
            <p>Pull out the drawer, drop in a few of their favourite treats and slide it shut.</p>
          </div>
          <div className="step">
            <h3>Show them the trick</h3>
            <p>Guide a front paw onto the board. When they scratch, open the box and reward them.</p>
          </div>
          <div className="step">
            <h3>Make it a habit</h3>
            <p>A few minutes a day, always ending on a treat. Soon it&apos;s their favourite game.</p>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------- gift */

/** Image: metafield custom.lp_gift_image (one image, shown 4:5). */
export function ScratchGift({ image, maxSave, onShop }: { image: LpImage; maxSave: number | null; onShop: (event: React.MouseEvent) => void }) {
  return (
    <section className="section">
      <div className="wrap split">
        <div className="media r-4-5">
          <LpArt image={image} ratio={4 / 5} widths={[400, 600, 800, 1000]} sizes="(max-width: 960px) 100vw, 560px" alt={`A dog using the ${NAME}`} />
        </div>
        <div>
          <span className="eyebrow">The gift every dog parent needs</span>
          <h2>For the dog lover who dreads nail day</h2>
          <p className="lede">
            A clever, good-looking board they&apos;ll use every week. Fill it with treats, add a bow, and let their pup
            do the rest.
          </p>
          <ul className="ticks">
            <li>
              <span>
                <b>Nothing to charge or set up:</b> add treats and it&apos;s ready
              </span>
            </li>
            <li>
              <span>
                <b>Looks good on the floor:</b> natural wood, not a plastic gadget
              </span>
            </li>
            {maxSave ? (
              <li>
                <span>
                  <b>More than one dog, or one to gift?</b> Save up to {maxSave}% with a bundle
                </span>
              </li>
            ) : null}
          </ul>
          <a href="#buy" className="btn btn-ghost" onClick={onShop}>
            Choose your bundle
          </a>
        </div>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ specs */

// TODO: confirm materials and sizes against the real board.
const SPECS = [
  ["Solid wood", "board with smooth, rounded edges"],
  ["Pull-out", "hidden treat box"],
  ["Coarse grit", "sandpaper top files nails"],
  ["Replaceable", "swap the sandpaper when it wears"],
  ["Non-slip", "feet keep it still on the floor"],
  ["S · M · L", "for small, medium & large dogs"],
  ["0", "batteries, cords or motors"],
  ["2–5 min", "a day is all it takes"],
];

/** Images: metafield custom.lp_spec_images (list of 8, shown 1:1) and custom.lp_box_image (16:10). */
export function ScratchSpecs({ images, boxImage }: { images: LpImage[]; boxImage: LpImage }) {
  return (
    <section className="section bg-forest">
      <div className="wrap">
        <div className="center head">
          <span className="eyebrow eyebrow-dark">The details</span>
          <h2>Simple board, clever design</h2>
        </div>
        <div className="specs">
          {SPECS.map(([value, label], index) => (
            <div className="spec" key={value}>
              <div className="media r-1-1">
                <LpArt image={images[index]} ratio={1} widths={[240, 360, 480]} sizes="(max-width: 960px) 45vw, 270px" alt={`${value} ${label}`} dark />
              </div>
              <b>{value}</b>
              <span>{label}</span>
            </div>
          ))}
        </div>
        <div className="box">
          <div className="media r-16-10">
            <LpArt image={boxImage} ratio={16 / 10} widths={[480, 720, 960]} sizes="(max-width: 960px) 100vw, 600px" alt="What's in the box" dark />
          </div>
          <div>
            <h3>What&apos;s in the box</h3>
            {/* TODO: confirm the box contents with the supplier. */}
            <ul>
              <li>
                {BRAND.name} {NAME} with sandpaper top
              </li>
              <li>Pull-out treat box</li>
            </ul>
            <p className="warn">Treats not included. Use small, smelly ones your dog loves.</p>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ----------------------------------------------------------- good habits */

export function ScratchTips() {
  return (
    <section className="section">
      <div className="wrap">
        <div className="center head">
          <span className="eyebrow">Good habits</span>
          <h2>Gentle and safe</h2>
          <p className="lede">Four things to know before the first session.</p>
        </div>
        <div className="code">
          <div>
            <div className="e" aria-hidden="true">👀</div>
            <h3>Supervise at first</h3>
            <p>Stay with them for the first few sessions while they learn.</p>
          </div>
          <div>
            <div className="e" aria-hidden="true">⏱️</div>
            <h3>Short &amp; happy</h3>
            <p>A few minutes at a time. Always stop on a treat.</p>
          </div>
          <div>
            <div className="e" aria-hidden="true">🐾</div>
            <h3>Check their pads</h3>
            <p>If a paw pad looks pink or sore, take a day off.</p>
          </div>
          <div>
            <div className="e" aria-hidden="true">✂️</div>
            <h3>Not for overgrown nails</h3>
            <p>Very long nails need a proper trim first. The board keeps them short after.</p>
          </div>
        </div>
      </div>
    </section>
  );
}

/* -------------------------------------------------------------- guarantee */

export function ScratchGuarantee() {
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

export function ScratchFaq() {
  return (
    <section className="section bg-cream" id="faq">
      <div className="wrap">
        <div className="center head">
          <span className="eyebrow">Questions dog parents ask</span>
          <h2>Good questions, straight answers</h2>
        </div>
        <div className="faq">
          <details className="acc">
            <summary>Will my dog actually use it?</summary>
            <div className="in">
              Most dogs need a little help at first. Put a few treats in the box, guide a front paw onto the board and
              reward every scratch. Keep sessions short and happy, and most dogs catch on within a few days.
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
            <summary>What happens when the sandpaper wears smooth?</summary>
            <div className="in">
              The sandpaper top is replaceable. When it no longer feels rough, swap in a fresh sheet and the board is as
              good as new.
            </div>
          </details>
          <details className="acc">
            <summary>What treats should I use?</summary>
            <div className="in">
              Small, smelly ones your dog loves. The smell is what keeps them scratching, so the stronger the better.
            </div>
          </details>
          {SHIPPING.faqAnswer ? (
            <details className="acc">
              <summary>When will it arrive?</summary>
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

export function ScratchFinal({ productImage, maxSave, onShop }: { productImage: LpImage; maxSave: number | null; onShop: (event: React.MouseEvent) => void }) {
  return (
    <section className="section bg-forest final">
      <div className="wrap">
        {productImage?.url ? <img src={shopifyImageUrl(productImage.url, { width: 520 })} alt="" loading="lazy" /> : null}
        <h2>
          Nail day, without the fight.
          <br />
          Happy paws start today.
        </h2>
        <p className="lede">{maxSave ? `Save up to ${maxSave}% with a bundle: one for every pup.` : "One for every pup."}</p>
        <a href="#buy" className="btn btn-buy" onClick={onShop}>
          Get my {NAME}
        </a>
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
          {productImage?.url ? <img src={shopifyImageUrl(productImage.url, { width: 120 })} alt="" /> : null}
          <div>
            <b>
              {BRAND.name} {NAME}
            </b>
            {maxSave ? <span>Save up to {maxSave}% with a bundle</span> : null}
          </div>
        </div>
        <button type="button" className="btn btn-buy" onClick={onShop}>
          Choose your bundle
        </button>
      </div>
    </div>
  );
}
