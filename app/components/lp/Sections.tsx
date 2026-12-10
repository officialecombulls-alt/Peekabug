import { useEffect, useRef, useState } from "react";

import { BRAND } from "~/lib/brand";
import { shopifyImageUrl } from "~/lib/image";
import { MARQUEE, RETURN_DAYS, SHIPPING } from "~/lib/lp-config";

import { LpArt, type LpImage } from "./LpArt";

/* ---------------------------------------------------------------- marquee */

export function Marquee({ items: claims = MARQUEE }: { items?: string[] }) {
  const items = [...claims, ...claims];
  return (
    <div className="marquee" aria-hidden="true">
      <div className="track">
        {items.map((item, index) => (
          <span key={index}>{item}</span>
        ))}
      </div>
    </div>
  );
}

/* ----------------------------------------------------------------- videos */

export type LpVideo = {
  id: string;
  alt?: string | null;
  sources: Array<{ url: string; mimeType: string }>;
  previewImage?: { url: string } | null;
};

/** "See it in action": the videos in metafield custom.lp_videos. Hidden until there is one. */
export function Videos({
  videos,
  title = "Wait until something moves on the screen",
  lede = "That first \u201cThere\u2019s something IN there!\u201d is the moment parents tell us about.",
  label = "PekkaBug video",
}: {
  videos: LpVideo[];
  title?: string;
  lede?: string;
  label?: string;
}) {
  const trackRef = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);
  if (!videos.length) return null;

  const onScroll = () => {
    const track = trackRef.current;
    if (!track) return;
    const mid = track.scrollLeft + track.clientWidth / 2;
    let best = 0;
    let bestDistance = Infinity;
    Array.from(track.children).forEach((child, index) => {
      const el = child as HTMLElement;
      const distance = Math.abs(el.offsetLeft - track.offsetLeft + el.clientWidth / 2 - mid);
      if (distance < bestDistance) {
        bestDistance = distance;
        best = index;
      }
    });
    setActive(best);
  };
  const goTo = (index: number) => {
    const track = trackRef.current;
    const slide = track?.children[index] as HTMLElement | undefined;
    if (!track || !slide) return;
    track.scrollTo({
      left: slide.offsetLeft - track.offsetLeft - (track.clientWidth - slide.clientWidth) / 2,
      behavior: "smooth",
    });
  };

  return (
    <section className="section bg-cream" id="videos">
      <div className="wrap">
        <div className="center head">
          <span className="eyebrow">See it in action</span>
          <h2>{title}</h2>
          <p className="lede">{lede}</p>
        </div>
        <div className="vtrack" ref={trackRef} onScroll={onScroll}>
          {videos.map((video) => (
            <div className="vid" key={video.id}>
              <video
                controls
                playsInline
                muted
                preload="none"
                poster={video.previewImage ? shopifyImageUrl(video.previewImage.url, { width: 480 }) : undefined}
                aria-label={video.alt || label}
              >
                {video.sources
                  .filter((source) => source.mimeType.startsWith("video/"))
                  .map((source) => (
                    <source key={source.url} src={source.url} type={source.mimeType} />
                  ))}
              </video>
            </div>
          ))}
        </div>
        {videos.length > 1 ? (
          <div className="dots" role="tablist" aria-label="Video slides">
            {videos.map((video, index) => (
              <button
                key={video.id}
                type="button"
                role="tab"
                aria-label={`Video ${index + 1}`}
                aria-current={index === active}
                aria-selected={index === active}
                onClick={() => goTo(index)}
              />
            ))}
          </div>
        ) : null}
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
  ["Gets them playing outside", true, false, false],
  ["Looks inside holes, burrows & tree hollows", true, false, false],
  ["Sees underwater in ponds & tanks", true, false, false],
  ["Hands-on, not tap and swipe", true, true, false],
  ["Magnifies cells & pollen", false, true, false],
];

export function Compare({ productImage }: { productImage: LpImage }) {
  return (
    <section className="section" id="compare">
      <div className="wrap">
        <div className="center">
          <span className="eyebrow">Discovery over screens</span>
          <h2>
            A microscope shows them the leaf.
            <br />
            The PekkaBug shows them who lives under it.
          </h2>
          <p className="lede">
            Microscopes are great for tiny details and tablets are easy. But neither gets kids looking inside the real
            world around them.
          </p>
        </div>
        <div className={productImage?.url ? "vs" : "vs no-img"} role="table" aria-label={`${BRAND.name} PekkaBug compared with a kids' microscope and tablet games`}>
          <div role="row" className="vs-row">
            <div className="c hd lbl" role="columnheader" />
            <div className="c hd us" role="columnheader">
              {productImage?.url ? (
                <span className="vs-pic">
                  <img src={shopifyImageUrl(productImage.url, { width: 400 })} alt={productImage.altText || `${BRAND.name} PekkaBug`} loading="lazy" />
                </span>
              ) : null}
              PekkaBug
            </div>
            <div className="c hd" role="columnheader">
              <svg viewBox="0 0 48 48" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M20 6l6 3-8 15-6-3z" />
                <path d="M16 22l-2 4" />
                <path d="M28 18a10 10 0 0 1-6 20" />
                <path d="M10 42h28" />
                <path d="M18 38h14" />
              </svg>
              Microscope
            </div>
            <div className="c hd" role="columnheader">
              <svg viewBox="0 0 48 48" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <rect x="9" y="5" width="30" height="38" rx="5" />
                <path d="M21 37h6" />
              </svg>
              Tablet games
            </div>
          </div>
          {COMPARE_ROWS.map(([label, us, scope, tablet], index) => (
            <div role="row" className="vs-row" key={label}>
              <div className="c lbl" role="rowheader">
                {label}
              </div>
              <div className={index === COMPARE_ROWS.length - 1 ? "c us last" : "c us"} role="cell">
                {us ? <Yes /> : <No />}
              </div>
              <div className="c" role="cell">
                {scope ? <Yes /> : <No />}
              </div>
              <div className="c" role="cell">
                {tablet ? <Yes /> : <No />}
              </div>
            </div>
          ))}
        </div>
        <p className="vs-note">Already own a microscope? Perfect pair: find it with the PekkaBug, then study it under the lens.</p>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ where */

const SPOTS = [
  { title: "Ant tunnels", text: "Watch the colony at work underground, without digging it up." },
  { title: "Tree holes & bark", text: "Beetles, spiders and snails hide in cracks you walk past every day." },
  { title: "Under rocks & logs", text: "Slide the cable underneath. The bugs' home stays put." },
  { title: "Ponds & fish tanks", text: "The waterproof tip goes under. Tadpoles, snails and fish up close." },
  { title: "Bird boxes & feeders", text: "See if anyone has moved in. Look from outside, never into active nests." },
  {
    title: "Rainy or snowy days",
    text: "Under the sofa, behind the radiator, inside the Christmas tree. The hunt goes on indoors.",
  },
];

/** Images: metafield custom.lp_where_images (list of 6, shown 4:3). */
export function Where({ images }: { images: LpImage[] }) {
  return (
    <section className="section bg-cream" id="where">
      <div className="wrap">
        <div className="center head">
          <span className="eyebrow">Where will they peek first?</span>
          <h2>Every hole in the garden becomes a mystery</h2>
        </div>
        <div className="spots">
          {SPOTS.map((spot, index) => (
            <article className="spot" key={spot.title}>
              <div className="media r-4-3">
                <LpArt image={images[index]} ratio={4 / 3} widths={[360, 540, 720]} sizes="(max-width: 620px) 100vw, (max-width: 960px) 50vw, 380px" alt={spot.title} />
              </div>
              <div className="txt">
                <h3>{spot.title}</h3>
                <p>{spot.text}</p>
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
  ["🌳", "Screen time that happens outside", "The camera only shows what's in front of it, so the fun starts at the back door."],
  ["🔬", "Real science habits", "Look, guess, check, explain. The scientific method, learned by doing."],
  ["🦸", "Builds confidence", "They become the family's expert on what lives in the garden, and they love telling you about it."],
  ["👨‍👩‍👧", "Time together", "Heads together over the screen on walks, camping trips and Sunday mornings."],
  ["🖐️", "Made for small hands", "Light, chunky buttons and a tough ABS+PC body. No app, account or phone to set up."],
  ["📸", "Every discovery kept", "Photos and videos of their finds, ready for show-and-tell or Grandma's phone."],
];

export function Benefits() {
  return (
    <section className="section">
      <div className="wrap">
        <div className="center head">
          <span className="eyebrow">Why parents love it</span>
          <h2>More than a toy. A reason to go outside.</h2>
          <p className="lede">The answer to &ldquo;I&apos;m bored&rdquo; and &ldquo;Can I have the iPad?&rdquo;</p>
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

export function How() {
  return (
    <section className="section bg-cream" id="how">
      <div className="wrap">
        <div className="center head">
          <span className="eyebrow">Easy from day one</span>
          <h2>Out of the box and exploring in minutes</h2>
        </div>
        <div className="steps">
          <div className="step">
            <h3>Charge &amp; switch on</h3>
            <p>Charge with the included USB-C cable. Press power and live video appears.</p>
          </div>
          <div className="step">
            <h3>Bend, poke &amp; peek</h3>
            <p>Curl the cable into a hole or puddle. Tap the light button for dark spots.</p>
          </div>
          <div className="step">
            <h3>Snap the find</h3>
            <p>One press for a photo or video. Pop in a microSD card to keep them.</p>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------- gift */

/** Image: metafield custom.lp_gift_image (one image, shown 4:5). */
export function Gift({ image, maxSave, onShop }: { image: LpImage; maxSave: number | null; onShop: (event: React.MouseEvent) => void }) {
  return (
    <section className="section">
      <div className="wrap split">
        <div className="media r-4-5">
          <LpArt image={image} ratio={4 / 5} widths={[400, 600, 800, 1000]} sizes="(max-width: 960px) 100vw, 560px" alt="Unwrapping a PekkaBug" />
        </div>
        <div>
          <span className="eyebrow">The gift that gets used</span>
          <h2>Still in their hands long after the wrapping paper&apos;s gone</h2>
          <p className="lede">
            Most gifts are forgotten by New Year. The PekkaBug gives them something new to find every time they step
            outside.
          </p>
          <ul className="ticks">
            <li>
              <span>
                <b>Gift-ready for ages 3–12:</b> birthdays, Christmas, or &ldquo;just because&rdquo;
              </span>
            </li>
            <li>
              <span>
                <b>No set-up for grown-ups:</b> charge it and go, no app or account
              </span>
            </li>
            {maxSave ? (
              <li>
                <span>
                  <b>Buying for cousins or siblings?</b> Save up to {maxSave}% with a bundle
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

const SPECS = [
  ["1080p", "HD camera, 70° view"],
  ['31"', "bendy cable (0.8 m)"],
  ["8 LEDs", "light up dark holes"],
  ["IP67", "waterproof cable & tip"],
  ['2.4"', "colour screen"],
  ["~2 hrs", "play per charge"],
  ["USB-C", "rechargeable, no batteries"],
  ["2–10 cm", "sharpest focus range"],
];

/** Images: metafield custom.lp_spec_images (list of 8, shown 1:1) and custom.lp_box_image (16:10). */
export function Specs({ images, boxImage }: { images: LpImage[]; boxImage: LpImage }) {
  return (
    <section className="section bg-forest">
      <div className="wrap">
        <div className="center head">
          <span className="eyebrow eyebrow-dark">The details</span>
          <h2>Small explorer, real camera</h2>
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
            <ul>
              <li>{BRAND.name} PekkaBug</li>
              <li>USB-C charging cable</li>
              <li>Instruction manual</li>
            </ul>
            <p className="warn">
              microSD card not included. Without one it still works as a live viewer, but photos and videos won&apos;t
              save.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------- code */

export function ExplorersCode() {
  return (
    <section className="section">
      <div className="wrap">
        <div className="center head">
          <span className="eyebrow">The Explorer&apos;s Code</span>
          <h2>Curious and kind</h2>
          <p className="lede">Four rules to go over on day one.</p>
        </div>
        <div className="code">
          <div>
            <div className="e" aria-hidden="true">🐞</div>
            <h3>Peek, don&apos;t poke</h3>
            <p>Watch critters where they live, and let them go.</p>
          </div>
          <div>
            <div className="e" aria-hidden="true">🪺</div>
            <h3>Nests are no-go</h3>
            <p>Only look into empty bird boxes. Never near eggs or chicks.</p>
          </div>
          <div>
            <div className="e" aria-hidden="true">💧</div>
            <h3>Water with a grown-up</h3>
            <p>Only the cable goes in. Keep the handle dry.</p>
          </div>
          <div>
            <div className="e" aria-hidden="true">🚫</div>
            <h3>Not for bodies</h3>
            <p>Never in ears, noses, mouths or pets.</p>
          </div>
        </div>
      </div>
    </section>
  );
}

/* -------------------------------------------------------------- guarantee */

export function Guarantee() {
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
            <h2 className="h2-sm">If it ends up in a drawer, send it back</h2>
            <p className="lede lede-wide">
              Give it {RETURN_DAYS} days of real exploring. If your kid isn&apos;t hooked, contact us and we&apos;ll give
              you a full refund.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}

/* -------------------------------------------------------------------- faq */

export function Faq({ addonPrice }: { addonPrice: string | null }) {
  return (
    <section className="section bg-cream" id="faq">
      <div className="wrap">
        <div className="center head">
          <span className="eyebrow">Questions parents ask</span>
          <h2>Good questions, straight answers</h2>
        </div>
        <div className="faq">
          <details className="acc">
            <summary>Will they actually use it, or will it gather dust?</summary>
            <div className="in">
              Every walk, park or puddle is a new place to look, so there&apos;s always something new to find. The Snake
              Cam works on hikes, camping trips, at the beach, at Grandma&apos;s, and indoors on rainy days.
            </div>
          </details>
          <details className="acc">
            <summary>Isn&apos;t this just another screen?</summary>
            <div className="in">
              It has a screen, but it only shows what the camera points at. No games, videos or internet. The only way to
              make it exciting is to go outside and find something.
            </div>
          </details>
          <details className="acc">
            <summary>What age is it best for?</summary>
            <div className="in">
              Ages 3–12. Little ones explore with a grown-up&apos;s help at first. Older kids use it alone, take photos and
              start their own nature collections.
            </div>
          </details>
          <details className="acc">
            <summary>How is it different from a kids&apos; microscope?</summary>
            <div className="in">
              A microscope magnifies tiny things you bring to it. The PekkaBug is a camera on a long, bendy cable that
              goes <i>into</i> places you can&apos;t see: holes, burrows, cracks and water. It shows sharp close-ups from
              2–10 cm, but it doesn&apos;t zoom like a microscope.
            </div>
          </details>
          <details className="acc">
            <summary>Does it save photos and videos?</summary>
            <div className="in">
              Yes, onto a microSD card up to 32 GB. The card isn&apos;t included.{" "}
              {addonPrice ? `Add one in the cart for ${addonPrice} or use one you already have.` : "Use one you already have."}
            </div>
          </details>
          <details className="acc">
            <summary>Is it waterproof?</summary>
            <div className="in">
              The cable and camera tip are IP67 waterproof, ready for ponds, streams and fish tanks. The handle and screen
              are not, so keep them dry above the water.
            </div>
          </details>
          <details className="acc">
            <summary>How long does the battery last?</summary>
            <div className="in">
              About 2 hours of play per charge, and about 2 hours to recharge with the USB-C cable. It works with any
              phone charger. No AA or AAA batteries needed.
            </div>
          </details>
          <details className="acc">
            <summary>It&apos;s winter here. Is there anything to find?</summary>
            <div className="in">
              Plenty. Under the sofa, behind radiators, inside the Christmas tree, down the sink, in the fish tank, under
              logs and inside pinecones. Then it&apos;s ready for spring, when the garden wakes up.
            </div>
          </details>
          <details className="acc">
            <summary>Is it a good gift from grandparents?</summary>
            <div className="in">
              It&apos;s one of the easiest. There&apos;s nothing to download or set up. Charge it, hand it over, and they
              can spend the afternoon exploring the garden together.
            </div>
          </details>
          {SHIPPING.faqAnswer ? (
            <details className="acc">
              <summary>When will it arrive?</summary>
              <div className="in">{SHIPPING.faqAnswer}</div>
            </details>
          ) : null}
          <details className="acc">
            <summary>What if we don&apos;t love it?</summary>
            <div className="in">
              You&apos;re covered by our {RETURN_DAYS}-day money-back promise.{" "}
              <a href="/contact">Contact us</a> and we&apos;ll sort out your refund.
            </div>
          </details>
        </div>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ final */

export function Final({ productImage, maxSave, onShop }: { productImage: LpImage; maxSave: number | null; onShop: (event: React.MouseEvent) => void }) {
  return (
    <section className="section bg-forest final">
      <div className="wrap">
        {productImage?.url ? <img src={shopifyImageUrl(productImage.url, { width: 520 })} alt="" loading="lazy" /> : null}
        <h2>
          The backyard is full of secrets.
          <br />
          Give them the key.
        </h2>
        <p className="lede">{maxSave ? `Save up to ${maxSave}% with a bundle: one for each explorer.` : "One for each explorer."}</p>
        <a href="#buy" className="btn btn-buy" onClick={onShop}>
          Get my PekkaBug
        </a>
      </div>
    </section>
  );
}

/* ----------------------------------------------------------------- sticky */

/**
 * Sticky bar: appears once the hero's add-to-cart button has scrolled off the
 * top of the screen, and scrolls back to the bundles. Hidden from assistive
 * tech and the tab order while off-screen.
 */
export function StickyBar({ productImage, maxSave, onShop }: { productImage: LpImage; maxSave: number | null; onShop: (event: React.MouseEvent) => void }) {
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
            <b>{BRAND.name} PekkaBug</b>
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
