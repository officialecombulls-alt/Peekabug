import { shopifyImageUrl } from "~/lib/image";

/** An image from a Shopify file metafield (`MediaImage.image`) or product media. */
export type LpImage = {
  url: string;
  altText?: string | null;
  width?: number | null;
  height?: number | null;
} | null | undefined;

/**
 * Brand illustration (sun over two hills) shown while a slot has no image in
 * Shopify, so the page never shows a broken or empty box.
 */
export function ArtFallback({ dark = false }: { dark?: boolean }) {
  return (
    <svg className={dark ? "art-fallback dark" : "art-fallback"} viewBox="0 0 400 300" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <rect width="400" height="300" className="af-bg" />
      <g className="af-rays" strokeWidth="9" strokeLinecap="round">
        <line x1="138" y1="150" x2="116" y2="145" />
        <line x1="152" y1="120" x2="134" y2="106" />
        <line x1="178" y1="99" x2="168" y2="79" />
        <line x1="200" y1="92" x2="200" y2="70" />
        <line x1="222" y1="99" x2="232" y2="79" />
        <line x1="248" y1="120" x2="266" y2="106" />
        <line x1="262" y1="150" x2="284" y2="145" />
      </g>
      <circle cx="200" cy="168" r="56" className="af-sun" />
      <path d="M0 196 Q 112 156 224 200 T 400 184 V 300 H 0 Z" className="af-hill1" />
      <path d="M0 230 Q 160 196 400 236 V 300 H 0 Z" className="af-hill2" />
    </svg>
  );
}

type LpArtProps = {
  image: LpImage;
  /** Slot shape as width / height, e.g. 4 / 3. The CDN crops to it from the center. */
  ratio: number;
  widths: number[];
  sizes: string;
  /** Used when the image has no alt text of its own in Shopify. */
  alt: string;
  dark?: boolean;
};

/**
 * One image slot: the image uploaded to the product's metafield in Shopify
 * admin, cropped to the slot by the Shopify CDN, or the brand illustration.
 */
export function LpArt({ image, ratio, widths, sizes, alt, dark }: LpArtProps) {
  if (!image?.url) return <ArtFallback dark={dark} />;

  const cropped = (width: number) =>
    shopifyImageUrl(image.url, { width, height: Math.round(width / ratio), crop: "center" });
  const usable = image.width ? widths.filter((w) => w <= image.width!) : widths;
  const list = usable.length ? usable : widths.slice(0, 1);
  const fallbackWidth = list[Math.min(1, list.length - 1)];

  return (
    <img
      src={cropped(fallbackWidth)}
      srcSet={list.map((w) => `${cropped(w)} ${w}w`).join(", ")}
      sizes={sizes}
      width={fallbackWidth}
      height={Math.round(fallbackWidth / ratio)}
      alt={image.altText || alt}
      loading="lazy"
      decoding="async"
    />
  );
}
