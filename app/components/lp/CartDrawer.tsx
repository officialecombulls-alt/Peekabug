import { useRouteLoaderData } from "react-router";

import { CART_DRAWER_ID, closeCartDrawer } from "~/lib/cart-drawer";
import { SHIPPING } from "~/lib/lp-config";
import type { loader as rootLoader } from "~/root";

import { CartContents } from "./CartContents";

/** Free-shipping line at the top of the cart. Shown only when every order ships free. */
export function ShipBar() {
  if (!SHIPPING.freeShipping) return null;
  return (
    <div className="ship">
      🚚 <b>Free shipping</b> on this order
    </div>
  );
}

/** Branded cart drawer: a native <dialog> rendered once in root, opened with showModal(). */
export function CartDrawer() {
  const rootData = useRouteLoaderData<typeof rootLoader>("root");
  return (
    // closedby="any" closes on a backdrop click in browsers that support it.
    <dialog id={CART_DRAWER_ID} className="lp drawer" aria-labelledby="cart-drawer-title" {...{ closedby: "any" }}>
      <div className="drawer-in">
        <div className="d-head">
          <h2 id="cart-drawer-title">Your cart</h2>
          <button type="button" className="x" aria-label="Close cart" onClick={closeCartDrawer}>
            ×
          </button>
        </div>
        <ShipBar />
        <CartContents addon={rootData?.addon ?? null} inDrawer />
      </div>
    </dialog>
  );
}
