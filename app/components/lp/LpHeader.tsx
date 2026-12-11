import { CART_DRAWER_ID, openCartDrawer } from "~/lib/cart-drawer";
import { useCart } from "~/lib/cart";
import { BRAND } from "~/lib/brand";
import { BUNDLE_TIERS, type BundleTier, SALE_NAME, SHIPPING } from "~/lib/lp-config";

import { useSaleActive } from "./Countdown";
import { Logo } from "./Logo";

/**
 * One-line offer bar. During the sale it names the sale and the best bundle
 * saving (computed from Shopify prices); after SALE_END it shows the evergreen
 * bundle offer. Words in `.hide-sm` drop on phones so it stays on one line.
 */
export function LpAnnouncement({ maxSavePercent, tiers: allTiers = BUNDLE_TIERS }: { maxSavePercent: number | null; tiers?: BundleTier[] }) {
  const saleActive = useSaleActive();
  const ship = SHIPPING.freeShipping ? <span className="hide-sm"> · Free shipping</span> : null;
  const tiers = allTiers.filter((tier) => tier.discountPercent > 0);

  if (saleActive && maxSavePercent) {
    return (
      <div className="announce">
        <b>{SALE_NAME}:</b> up to {maxSavePercent}% off bundles{ship}
      </div>
    );
  }
  if (!tiers.length) {
    return SHIPPING.freeShipping ? <div className="announce">Free shipping on every order</div> : null;
  }
  return (
    <div className="announce">
      Bundle &amp; save:{" "}
      {tiers.map((tier, index) => (
        <span key={tier.quantity}>
          {index > 0 ? " · " : ""}
          <b>
            {tier.discountPercent}% off {tier.quantity}
          </b>
        </span>
      ))}
      {ship}
    </div>
  );
}

export type HeaderSections = { videos: boolean; reviews: boolean };

/**
 * Site header. `home` is "" on the product page and the product page's path
 * elsewhere, so the anchors still lead to the right section.
 */
export function LpHeader({ home = "", sections }: { home?: string; sections?: HeaderSections }) {
  const totalQuantity = useCart((state) => state.data.totalQuantity);
  return (
    <header className="site">
      <div className="wrap">
        <a className="logo" href={home || "#buy"} aria-label={`${BRAND.name} home`}>
          <Logo />
        </a>
        <nav className="main" aria-label="Main">
          {sections?.videos ? <a href={`${home}#videos`}>See it in action</a> : null}
          <a href={`${home}#compare`}>Why it&apos;s different</a>
          {sections?.reviews ? <a href={`${home}#reviews`}>Reviews</a> : null}
          <a href={`${home}#faq`}>FAQ</a>
        </nav>
        <a
          className="cart-btn"
          href="/cart"
          aria-label={`Open cart, ${totalQuantity} ${totalQuantity === 1 ? "item" : "items"}`}
          aria-controls={CART_DRAWER_ID}
          aria-haspopup="dialog"
          onClick={(event) => {
            event.preventDefault();
            openCartDrawer();
          }}
        >
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M6 7h13l-1.4 9.1a2 2 0 0 1-2 1.7H9.4a2 2 0 0 1-2-1.7L6 7Z" />
            <path d="M9 7V6a3 3 0 0 1 6 0v1" />
          </svg>
          <span className="count" data-n={totalQuantity} aria-hidden="true">
            {totalQuantity}
          </span>
        </a>
      </div>
    </header>
  );
}
