import { BRAND } from "~/lib/brand";

import { Logo } from "./Logo";

/** Footer: every link opens a branded page in this storefront. */
export function LpFooter() {
  const year = new Date().getFullYear();
  return (
    <footer className="site-foot">
      <div className="wrap">
        <div className="row">
          <div>
            <div className="logo">
              <Logo onDark />
            </div>
            <p className="tagline">{BRAND.tagline}</p>
          </div>
          <nav aria-label="Footer">
            <a href="/contact">Contact</a>
            <a href="/policies/shipping-policy">Shipping</a>
            <a href="/policies/refund-policy">Returns &amp; refunds</a>
            <a href="/policies/privacy-policy">Privacy</a>
            <a href="/policies/terms-of-service">Terms</a>
          </nav>
        </div>
        <p className="fine">
          © {year} {BRAND.name}. Adult supervision recommended for children under 5 and around water.
        </p>
      </div>
    </footer>
  );
}
