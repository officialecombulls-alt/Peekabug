import { useRouteLoaderData } from "react-router";

import { CartContents } from "~/components/lp/CartContents";
import { ShipBar } from "~/components/lp/CartDrawer";
import { LpPage } from "~/components/lp/LpPage";
import { SALE_END } from "~/lib/lp-config";
import { noindexMeta } from "~/lib/seo";
import type { loader as rootLoader } from "~/root";

import type { Route } from "./+types/cart";

export function meta() {
  return noindexMeta("Your cart");
}

export function loader() {
  return { saleActive: Date.now() < SALE_END };
}

/** Full-page cart: the drawer's no-JavaScript fallback, rendered from the server-seeded cart. */
export default function CartRoute({ loaderData }: Route.ComponentProps) {
  const rootData = useRouteLoaderData<typeof rootLoader>("root");
  return (
    <LpPage title="Your cart" saleActive={loaderData.saleActive}>
      <div className="cart-page">
        <ShipBar />
        <CartContents addon={rootData?.addon ?? null} inDrawer={false} />
      </div>
    </LpPage>
  );
}
