import { redirectToProductPage } from "~/lib/lp-config";

import type { Route } from "./+types/to-product";

/** Collections, search and account: a one-product store sends these to the product page. */
export function loader({ request }: Route.LoaderArgs) {
  throw redirectToProductPage(request);
}

export default function ToProduct() {
  return null;
}
