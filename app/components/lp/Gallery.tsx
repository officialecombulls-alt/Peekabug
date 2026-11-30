import { useEffect, useRef, useState } from "react";

import { shopifyImageUrl, srcSetForWidths } from "~/lib/image";

import { ArtFallback, type LpImage } from "./LpArt";

type GalleryImage = NonNullable<LpImage>;

/** Callouts over the cut-out product shot (first slide only). Remove an entry to hide it. */
const CHIPS = [
  { text: "8 LED lights", style: { top: "8%", right: "6%" } },
  { text: '31" bendy cable', style: { bottom: "12%", left: "6%" } },
  { text: '2.4" screen', style: { top: "46%", left: "5%" } },
];

const MAIN_WIDTHS = [400, 600, 800, 1000, 1200];
const MAIN_SIZES = "(max-width: 960px) calc(100vw - 40px), 590px";

function scrollBehavior(): ScrollBehavior {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth";
}

/**
 * Hero gallery. The first slide is the cut-out product shot (metafield
 * custom.lp_cutout) on the reference's soft gradient with callouts; then the
 * product's images in Shopify admin order. Swipe on phones; one scrollable row of thumbnails.
 */
export function Gallery({ cutout, images, title }: { cutout: LpImage; images: GalleryImage[]; title: string }) {
  const slides: Array<{ image: GalleryImage; cutout: boolean }> = [
    ...(cutout?.url ? [{ image: cutout, cutout: true }] : []),
    ...images.map((image) => ({ image, cutout: false })),
  ];
  const [active, setActive] = useState(0);
  const trackRef = useRef<HTMLDivElement>(null);
  const thumbsRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const strip = thumbsRef.current;
    const thumb = strip?.children[active] as HTMLElement | undefined;
    if (!strip || !thumb) return;
    const left = thumb.offsetLeft - (strip.clientWidth - thumb.offsetWidth) / 2;
    strip.scrollTo({ left: Math.max(0, left), behavior: scrollBehavior() });
  }, [active]);

  if (!slides.length) {
    return (
      <div className="gallery">
        <div className="slide prod">
          <ArtFallback />
        </div>
      </div>
    );
  }

  const onTrackScroll = () => {
    const track = trackRef.current;
    if (!track?.clientWidth) return;
    const index = Math.round(track.scrollLeft / track.clientWidth);
    if (index !== active && index >= 0 && index < slides.length) setActive(index);
  };
  const goTo = (index: number) => {
    const track = trackRef.current;
    setActive(index);
    track?.scrollTo({ left: index * track.clientWidth, behavior: scrollBehavior() });
  };
  const alt = (image: GalleryImage, index: number) => image.altText || `${title}, image ${index + 1}`;

  return (
    <div className="gallery">
      <div className="g-track" ref={trackRef} onScroll={onTrackScroll}>
        {slides.map(({ image, cutout: isCutout }, index) => (
          <div
            key={`${image.url}-${index}`}
            className={isCutout ? "slide prod" : "slide"}
            aria-hidden={index !== active}
          >
            <img
              src={shopifyImageUrl(image.url, { width: 800 })}
              srcSet={srcSetForWidths(image.url, MAIN_WIDTHS, image.width)}
              sizes={MAIN_SIZES}
              width={image.width ?? undefined}
              height={image.height ?? undefined}
              alt={alt(image, index)}
              // The first slide is the LCP element; the second loads too so the first swipe is instant.
              loading={index <= 1 ? "eager" : "lazy"}
              fetchPriority={index === 0 ? "high" : "auto"}
              decoding={index === 0 ? "sync" : "async"}
            />
            {isCutout
              ? CHIPS.map((chip) => (
                  <span key={chip.text} className="chip" style={chip.style}>
                    {chip.text}
                  </span>
                ))
              : null}
          </div>
        ))}
      </div>
      {slides.length > 1 ? (
        <div className="thumbs" ref={thumbsRef} role="tablist" aria-label="Product images">
          {slides.map(({ image }, index) => (
            <button
              key={`${image.url}-${index}`}
              type="button"
              className="thumb"
              role="tab"
              aria-label={`Image ${index + 1}`}
              aria-selected={index === active}
              aria-current={index === active}
              onClick={() => goTo(index)}
            >
              <img
                src={shopifyImageUrl(image.url, { width: 160 })}
                srcSet={`${shopifyImageUrl(image.url, { width: 160 })} 1x, ${shopifyImageUrl(image.url, { width: 320 })} 2x`}
                width={80}
                height={80}
                alt=""
                loading="lazy"
              />
            </button>
          ))}
        </div>
      ) : null}
    </div>
  );
}
