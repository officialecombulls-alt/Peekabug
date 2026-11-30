import { HOME_IS_PRODUCT_PAGE, redirectToProductPage } from "~/lib/lp-config";

import type { Route } from "./+types/home";

/** The store sells one product: the homepage is its product page. */
export function loader({ request }: Route.LoaderArgs) {
  if (HOME_IS_PRODUCT_PAGE) throw redirectToProductPage(request);
  throw new Response("Not Found", { status: 404 });
}

export default function Home() {
  return null;
}
