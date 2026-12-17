import { useEffect, useState } from "react";

import { BRAND } from "~/lib/brand";
import { shopifyImageUrl } from "~/lib/image";
import { RETURN_DAYS, SHIPPING } from "~/lib/lp-config";
import { TC_IMAGES } from "~/lib/twist-crawler";

import type { BuyBoxCopy } from "./BuyBox";
import type { LpImage } from "./LpArt";
import { PromptSlot } from "./ScratchBoardSections";

/**
 * Sections of the Twist Crawler page (/lp/twist-crawler). It reuses the scratch
 * board layout classes (`.lp.sb`) with its own colours (`.lp.tc` in lp.css).
 * Product facts come from the supplier's listing (FlexiHome Twist Crawler V2);
 * confirm anything marked TODO before launch.
 */

const NAME = "Twist Crawler";
type OnShop = (event: React.MouseEvent) => void;

/* ------------------------------------------------------------------ hero */

export const TC_HERO: BuyBoxCopy = {
  sub: (
    <>
      <b>Kneel. Glide. Twist.</b> A low-impact core and spine trainer that loosens a stiff lower back and works your abs,
      obliques, glutes and shoulders in 10-20 minutes a day, at home.
    </>
  ),
  ticks: [
    "Eases Lower Back Stiffness",
    "Full-Body Core Workout, Low Impact",
    "Padded Knee & Elbow Rests",
    "No Tools Setup, Detaches To Store",
  ],
  busyLabel: "Adding...",
  details: [
    {
      q: "How does it work?",
      a: "Kneel on the padded rests and hold the handles. Glide forward and back on the 42 cm rails against built-in elastic resistance, and twist side to side to rotate your spine. Every rep works your core, back, glutes and shoulders.",
    },
    {
      q: "Is it good for beginners?",
      a: "Yes. Start on the lowest height with short, slow sessions. Most people find their rhythm within a few workouts, and follow-along workout guides come with every order.",
    },
    {
      q: "What's in the box?",
      // TODO: confirm the box contents with the supplier.
      a: (
        <ul>
          <li>{NAME} frame with 2 sliding pads</li>
          <li>Padded knee and elbow rests</li>
          <li>Textured grip handles and phone holder</li>
          <li>Non-slip mat</li>
        </ul>
      ),
    },
  ],
};

/* ------------------------------------------------------------ the problem */

export function TcProblem({ onShop }: { onShop: OnShop }) {
  return (
    <section className="section bg-sand" id="how-it-works">
      <div className="wrap split">
        <div className="media">
          <PromptSlot image={TC_IMAGES.twist} prompt="" ratio={1} label="Spine twist" />
        </div>
        <div>
          <span className="eyebrow">Made for desk days</span>
          <h2>Sitting all day is hard on your back.</h2>
          <p className="lede">
            Hours in a chair leave your lower back tight and your core switched off. The {NAME} gets you moving again:
            a controlled crawl that builds strength and a gentle twist that loosens your spine.
          </p>
          <ul className="ticks">
            <li>Gentle spinal rotation for a stiff lower back</li>
            <li>Kneeling position takes pressure off your joints</li>
            <li>10-20 minutes a day is all it takes</li>
            <li>Smooth, controlled movement at your own pace</li>
          </ul>
          <a href="#buy" className="btn btn-buy btn-inline" onClick={onShop}>
            Get the {NAME}
          </a>
        </div>
      </div>
    </section>
  );
}

/* ----------------------------------------------------------- why (dark) */

const WHY = [
  ["🧘", "Loosens a tight back", "The twisting motion rotates your spine through its natural range, easing everyday stiffness."],
  ["🔥", "Cardio and strength in one", "Gliding against resistance raises your heart rate while it tones your abs, arms and legs."],
  ["🦵", "Kind to knees and ankles", "No jumping, no pounding. Padded rests carry your weight while you work."],
  ["⏱️", "10-20 minutes a day", "A short daily session fits before work, at lunch or in front of the TV."],
  ["🏠", "Your gym at home", "No commute, no membership, no waiting for equipment."],
  ["📦", "Stores in seconds", "Quick-detach design comes apart and tucks under a bed or in a closet."],
];

export function TcWhy() {
  return (
    <section className="section bg-forest" id="why">
      <div className="wrap">
        <div className="center head">
          <span className="eyebrow eyebrow-dark">Why the {NAME}?</span>
          <h2>One machine. Core, back and cardio.</h2>
          <p className="lede lede-dark">Crawling is one of the most complete moves your body can do. This makes it easy, safe and fun.</p>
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

/* ---------------------------------------------------------- muscles / moves */

export function TcMuscles({ onShop }: { onShop: OnShop }) {
  return (
    <section className="section">
      <div className="wrap split split-rev">
        <div>
          <span className="eyebrow">Full-body workout</span>
          <h2>Every glide works your whole body.</h2>
          <p className="lede">
            Bi-directional resistance means your muscles work both ways: pushing out and pulling back. Switch between
            crawls, twists, planks and leg extensions for a complete routine.
          </p>
          <ul className="ticks">
            <li>Abs and obliques: the core of every move</li>
            <li>Lower back: strengthened and stretched</li>
            <li>Glutes and thighs: power every glide</li>
            <li>Shoulders and arms: hold you steady</li>
          </ul>
          <a href="#buy" className="btn btn-ghost" onClick={onShop}>
            Start my routine
          </a>
        </div>
        <div className="media">
          <PromptSlot image={TC_IMAGES.muscles} prompt="" ratio={1} label="Muscles worked" />
        </div>
      </div>
    </section>
  );
}

/* -------------------------------------------------------------- 3 steps */

const STEPS = [
  { title: "Kneel and grip", text: "Rest your knees and elbows on the padded supports and hold the textured handles." },
  { title: "Glide", text: "Slide forward and back on the 42 cm rails. The elastic resistance works you both ways." },
  { title: "Twist", text: "Rotate side to side to stretch your spine and fire up your obliques. Repeat." },
];

export function TcSteps() {
  return (
    <section className="section bg-sand">
      <div className="wrap">
        <div className="center head">
          <span className="eyebrow">How it works</span>
          <h2>Three moves. Ten minutes.</h2>
          <p className="lede">Follow-along workout guides come with your order.</p>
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

/* ------------------------------------------------------------ features */

export function TcFeatures({ onShop }: { onShop: OnShop }) {
  return (
    <section className="section">
      <div className="wrap split">
        <div className="media">
          <PromptSlot image={TC_IMAGES.features} prompt="" ratio={1} label="Features" />
        </div>
        <div>
          <span className="eyebrow">Built to move better</span>
          <h2>Glide. Twist. Stay in control.</h2>
          <p className="lede">Every part is designed for a smooth, steady workout, whatever your fitness level.</p>
          <ul className="ticks">
            <li>42 cm sliding rails for a full range of motion</li>
            <li>Dual-direction elastic resistance on both sides</li>
            <li>Thick cushioned knee and elbow pads</li>
            <li>3 height levels to match your body and level</li>
            <li>Anti-slip handles and base, plus a phone holder</li>
          </ul>
          <a href="#buy" className="btn btn-buy btn-inline" onClick={onShop}>
            Get the {NAME}
          </a>
        </div>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------ comparison */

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
  ["Works core, back, arms & legs", true, false, true],
  ["Stretches and rotates the spine", true, false, false],
  ["Easy on knees and wrists", true, false, true],
  ["Beginner friendly", true, false, false],
  ["At home, any time", true, true, false],
  ["One-time cost", true, true, false],
];

export function TcCompare({ productImage }: { productImage: LpImage }) {
  return (
    <section className="section" id="compare">
      <div className="wrap">
        <div className="center">
          <span className="eyebrow">Why it&apos;s different</span>
          <h2>More than an ab roller. Less than a gym.</h2>
          <p className="lede">Ab wheels strain your wrists and lower back. Gyms cost every month. The {NAME} does the job at home.</p>
        </div>
        <div className={productImage?.url ? "vs" : "vs no-img"} role="table" aria-label={`${NAME} compared with an ab roller and a gym membership`}>
          <div role="row" className="vs-row">
            <div className="c hd lbl" role="columnheader" />
            <div className="c hd us" role="columnheader">
              {productImage?.url ? (
                <span className="vs-pic">
                  <img src={shopifyImageUrl(productImage.url, { width: 400 })} alt={productImage.altText || NAME} loading="lazy" />
                </span>
              ) : null}
              <span>{NAME}</span>
            </div>
            <div className="c hd" role="columnheader">
              <svg viewBox="0 0 48 48" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" aria-hidden="true">
                <circle cx="24" cy="24" r="11" />
                <path d="M6 24h7M35 24h7" />
              </svg>
              Ab roller
            </div>
            <div className="c hd" role="columnheader">
              <svg viewBox="0 0 48 48" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" aria-hidden="true">
                <path d="M6 24h36M10 16v16M16 12v24M32 12v24M38 16v16" />
              </svg>
              Gym
            </div>
          </div>
          {COMPARE_ROWS.map(([label, us, roller, gym], index) => (
            <div role="row" className="vs-row" key={label}>
              <div className="c lbl" role="rowheader">
                {label}
              </div>
              <div className={index === COMPARE_ROWS.length - 1 ? "c us last" : "c us"} role="cell">
                {us ? <Yes /> : <No />}
              </div>
              <div className="c" role="cell">
                {roller ? <Yes /> : <No />}
              </div>
              <div className="c" role="cell">
                {gym ? <Yes /> : <No />}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

/* --------------------------------------------------------- size & details */

// From the supplier's listing. TODO: confirm with the supplier.
const DETAILS = [
  ["Size", "150 × 44 × 42 cm (59 × 17 × 16.5 in) assembled"],
  ["Slide travel", "42 cm (16.5 in) rails"],
  ["Max user", "220 lb (100 kg)"],
  ["Weight", "15 lb (6.8 kg)"],
  ["Height", "3 adjustable levels"],
  ["Material", "ABS with alloy steel frame, cushioned pads"],
  ["Colours", "Milky White, Dark Gray, Navy Black"],
];

export function TcDetails() {
  return (
    <section className="section bg-sand">
      <div className="wrap">
        <div className="center head">
          <span className="eyebrow">The details</span>
          <h2>Plan your workout space.</h2>
        </div>
        <div className="box sb-box">
          <div className="media">
            <PromptSlot image={TC_IMAGES.size} prompt="" ratio={1} label="Size & details" />
          </div>
          <dl className="sb-specs">
            {DETAILS.map(([term, value]) => (
              <div key={term}>
                <dt>{term}</dt>
                <dd>{value}</dd>
              </div>
            ))}
          </dl>
        </div>
        <p className="vs-note">Detaches in seconds for storage. No tools needed to set up.</p>
      </div>
    </section>
  );
}

/* -------------------------------------------------------------- guarantee */

export function TcGuarantee() {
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
            <h2 className="h2-sm">Try it for {RETURN_DAYS} days</h2>
            <p className="lede lede-wide">
              Use the {NAME} for {RETURN_DAYS} days. If it isn&apos;t right for you, contact us and we&apos;ll give you a
              full refund.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}

/* -------------------------------------------------------------------- faq */

const FAQ: Array<[string, React.ReactNode]> = [
  ["Is it good for lower back pain?", "Many people use it to ease everyday stiffness from sitting. The twist gently rotates your spine and the crawl strengthens the muscles that support it. It isn't a medical device: if you have an injury or chronic pain, check with your doctor first and start slowly."],
  ["I'm a beginner. Can I use it?", "Yes. Start on the lowest height with short, slow sessions. Follow-along workout guides come with your order and most people find their rhythm in a few workouts."],
  ["How does the resistance work?", "An internal elastic band on each side resists the sliding pads, both when you push out and when you pull back."],
  ["Does it need assembly?", "Only a basic setup, no tools needed. It clicks together and detaches again for storage."],
  ["What is the weight limit?", "220 lb (100 kg)."],
  ["How much space do I need?", "About 150 × 44 cm (59 × 17 in) of floor space while you work out. It comes apart to store."],
  ["Is it loud?", "No. The pads glide quietly on the rails, so you can work out while others sleep."],
];

export function TcFaq() {
  return (
    <section className="section bg-sand" id="faq">
      <div className="wrap">
        <div className="center head">
          <span className="eyebrow">FAQ</span>
          <h2>Questions? We&apos;ve got you.</h2>
        </div>
        <div className="faq">
          {FAQ.map(([q, a]) => (
            <details className="acc" key={q}>
              <summary>{q}</summary>
              <div className="in">{a}</div>
            </details>
          ))}
          {SHIPPING.faqAnswer ? (
            <details className="acc">
              <summary>How long does shipping take?</summary>
              <div className="in">{SHIPPING.faqAnswer}</div>
            </details>
          ) : null}
          <details className="acc">
            <summary>What if it isn&apos;t for me?</summary>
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

export function TcFinal({ onShop }: { onShop: OnShop }) {
  return (
    <section className="section sb-final">
      <div className="wrap split">
        <div>
          <span className="eyebrow">Start today</span>
          <h2>A stronger core and a looser back, 10 minutes at a time.</h2>
          <p className="lede">No gym, no commute, no impact. Just you and the {NAME}.</p>
          <a href="#buy" className="btn btn-buy btn-inline" onClick={onShop}>
            Get my {NAME}
          </a>
          <p className="sb-final-note">
            {SHIPPING.freeShipping ? "Free shipping · " : ""}
            {RETURN_DAYS}-day money-back · Secure checkout
          </p>
        </div>
        <div className="media">
          <PromptSlot image={TC_IMAGES.recommended} prompt="" ratio={1} label="Final" />
        </div>
      </div>
    </section>
  );
}

/* ----------------------------------------------------------------- sticky */

export function TcStickyBar({ productImage, onShop }: { productImage: LpImage; onShop: OnShop }) {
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
            <span>Core, back & cardio at home</span>
          </div>
        </div>
        <button type="button" className="btn btn-buy" onClick={onShop}>
          Get yours
        </button>
      </div>
    </div>
  );
}
