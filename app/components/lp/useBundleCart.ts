import { useCallback, useRef, useState } from "react";

import { openCartDrawer } from "~/lib/cart-drawer";
import { BUY_BUTTON_GOES_TO_CHECKOUT } from "~/lib/lp-config";
import { useCart } from "~/lib/cart";

/** A variant the page can put in the cart, with enough detail for the optimistic cart line. */
export type CartableVariant = {
  id: string;
  title: string;
  price: { amount: string; currencyCode: string };
  image?: { url: string; altText?: string | null; width?: number | null; height?: number | null } | null;
  product: { id: string; title: string; handle: string; vendor?: string | null };
};

type Line = { id: string; quantity: number; merchandise?: { id?: string | null } | null };

const isRealLine = (line: Line) => !line.id.startsWith("optimistic:");

/**
 * Puts a bundle in the cart through Shopify's Standard Actions (`updateCart`),
 * so the cart store shows it optimistically and the drawer opens at once.
 *
 * A bundle SETS the quantity: when the variant already has a line, that line is
 * updated to the bundle size instead of adding more, so clicking twice (or
 * coming back from checkout) never doubles it.
 */
export function useBundleCart() {
  const lines = useCart((state) => state.data.lines.nodes) as Line[];
  const linesRef = useRef(lines);
  linesRef.current = lines;
  /** The same checkout link the cart drawer's Checkout button uses. */
  const checkoutUrl = useCart((state) => state.data.checkoutUrl) as string | null | undefined;
  const checkoutUrlRef = useRef(checkoutUrl);
  checkoutUrlRef.current = checkoutUrl;
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const setQuantity = useCallback(async (variant: CartableVariant, quantity: number) => {
    const updateCart = window.Shopify?.actions?.updateCart;
    if (!updateCart || updateCart.isDefault()) throw new Error("Cart is still loading. Please try again.");
    const existing = linesRef.current.find((line) => isRealLine(line) && line.merchandise?.id === variant.id);
    const preview = {
      event: {
        detail: {
          products: [
            {
              id: variant.id,
              title: variant.title,
              price: variant.price,
              image: variant.image ?? null,
              product: variant.product,
            },
          ],
        },
      },
    };
    const payload = existing
      ? { lines: [{ id: existing.id, quantity }] }
      : { lines: [{ merchandiseId: variant.id, quantity }] };
    const result = await updateCart(payload as Parameters<typeof updateCart>[0], preview);
    const message = result.userErrors?.[0]?.message;
    if (message) throw new Error(message);
  }, []);

  /** Removes the variant's line, if the cart has one. */
  const removeVariant = useCallback(async (variantId: string) => {
    const existing = linesRef.current.find((line) => isRealLine(line) && line.merchandise?.id === variantId);
    if (!existing) return;
    const updateCart = window.Shopify?.actions?.updateCart;
    if (!updateCart || updateCart.isDefault()) throw new Error("Cart is still loading. Please try again.");
    const result = await updateCart({ lines: [{ id: existing.id, quantity: 0 }] });
    const message = result.userErrors?.[0]?.message;
    if (message) throw new Error(message);
  }, []);

  /**
   * Sets the camera line to the bundle size, then the add-on line to one per camera.
   * With BUY_BUTTON_GOES_TO_CHECKOUT the buyer then goes straight to checkout, so the
   * cart must match what they picked: an add-on left over from an earlier click is
   * removed when it is unticked. Anything else already in the cart stays.
   */
  const addBundle = useCallback(
    async (camera: CartableVariant, quantity: number, addon?: CartableVariant | null, addonOffered?: CartableVariant | null) => {
      setError(null);
      setBusy(true);
      if (!BUY_BUTTON_GOES_TO_CHECKOUT) openCartDrawer();
      try {
        // One change per call, and the first add alone (it may create the cart).
        await setQuantity(camera, quantity);
        if (addon) await setQuantity(addon, quantity);
        else if (BUY_BUTTON_GOES_TO_CHECKOUT && addonOffered) await removeVariant(addonOffered.id);
        if (BUY_BUTTON_GOES_TO_CHECKOUT) {
          // A brand-new cart may need a moment to report its checkout link. Without one,
          // Hydrogen's /checkout route sends the buyer to this cart's checkout instead.
          for (let waited = 0; !checkoutUrlRef.current && waited < 1500; waited += 100) {
            await new Promise((resolve) => setTimeout(resolve, 100));
          }
          window.location.assign(checkoutUrlRef.current || "/checkout");
          return; // keep the button busy while the browser leaves the page
        }
      } catch (caught) {
        setError(caught instanceof Error ? caught.message : "Something went wrong. Please try again.");
      }
      setBusy(false);
    },
    [setQuantity, removeVariant],
  );

  return { addBundle, setQuantity, busy, error };
}
