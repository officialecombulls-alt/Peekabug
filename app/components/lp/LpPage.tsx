import type { ReactNode } from "react";

import { LP_PRODUCT_HANDLE } from "~/lib/lp-config";

import { SaleContext } from "./Countdown";
import { LpFooter } from "./LpFooter";
import { LpHeader } from "./LpHeader";

/** Product page path; header, footer and "Back to shop" links on other pages lead here. */
export const LP_HOME = `/lp/${LP_PRODUCT_HANDLE}`;

/** Text page (policies, contact, cart, 404) in the brand's look: its header, footer and styles. */
export function LpPage({ title, saleActive, children }: { title: string; saleActive: boolean; children: ReactNode }) {
  return (
    <SaleContext.Provider value={saleActive}>
      <div className="lp">
        <LpHeader home={LP_HOME} />
        <main id="main-content" tabIndex={-1}>
          <article className="section policy">
            <div className="wrap">
              <a className="policy-back" href={LP_HOME}>
                ← Back to shop
              </a>
              <h1>{title}</h1>
              {children}
            </div>
          </article>
        </main>
        <LpFooter />
      </div>
    </SaleContext.Provider>
  );
}
