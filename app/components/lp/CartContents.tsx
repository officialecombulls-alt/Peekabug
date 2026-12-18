import { useMemo } from "react";
import { useLocation } from "react-router";

import { useCart, useCartForm } from "~/lib/cart";
import { closeCartDrawer } from "~/lib/cart-drawer";
import { shopifyImageUrl } from "~/lib/image";
import {
  ADDON_PRODUCT_HANDLE,
  bundleTiersFor,
  LP_PRODUCT_HANDLE,
  RETURN_DAYS,
  SCRATCH_BOARD_HANDLE,
  SHIPPING,
  TWIST_CRAWLER_HANDLE,
} from "~/lib/lp-config";
import { formatMoney, type Money } from "~/lib/money";

import type { CartableVariant } from "./useBundleCart";
import { useBundleCart } from "./useBundleCart";

type CartLine = {
  id: string;
  quantity: number;
  cost?: { totalAmount?: Money | null; subtotalAmount?: Money | null; amountPerQuantity?: Money | null } | null;
  discountAllocations?: Array<{ discountedAmount: Money }> | null;
  merchandise?: {
    id?: string | null;
    title?: string | null;
    image?: { url: string; altText?: string | null } | null;
    product?: { id?: string | null; title?: string | null; handle?: string | null; vendor?: string | null } | null;
  } | null;
};

const money = (value?: Money | null) => (value ? formatMoney(value.amount, value.currencyCode) : "");

function SdIcon() {
  return (
    <svg viewBox="0 0 40 40" width="34" height="34" aria-hidden="true">
      <path d="M10 4h16l6 6v24a2 2 0 0 1-2 2H10a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2z" fill="#163D2A" />
      <path d="M13 4v7M17 4v7M21 4v7M25 4v7" stroke="#B9DB4A" strokeWidth="2" />
      <text x="20" y="29" textAnchor="middle" fontFamily="Lexend,sans-serif" fontWeight="700" fontSize="8" fill="#fff">
        32GB
      </text>
    </svg>
  );
}

/** One cart line: its own form with the set / quantity / increase / decrease / remove contract. */
function LineItem({ line, isAddon }: { line: CartLine; isAddon: boolean }) {
  const { formProps, register } = useCartForm();
  const pending = useCart((state) => state.pending.lines.has(line.id));
  const lineErrors = useCart((state) => state.errors.lines.get(line.id));
  const errorMessage = lineErrors?.userErrors[0]?.message;
  const title = line.merchandise?.product?.title ?? line.merchandise?.title ?? "Item";
  const total = line.cost?.totalAmount;
  const before = line.cost?.subtotalAmount;
  const discounted = total && before && Number(before.amount) > Number(total.amount) + 0.004;
  const percentOff = discounted ? Math.round((1 - Number(total!.amount) / Number(before!.amount)) * 100) : 0;
  const errorId = `line-error-${line.id.replace(/\W/g, "")}`;
  const image = line.merchandise?.image;

  return (
    <div className={pending ? "line is-pending" : "line"}>
      <div className="tb">
        {isAddon || !image ? (
          <SdIcon />
        ) : (
          <img src={shopifyImageUrl(image.url, { width: 144, height: 144, crop: "center" })} width={72} height={72} alt="" />
        )}
      </div>
      <div>
        <h4>{title}</h4>
        <div className="meta">
          {isAddon ? (
            "Saves photos & videos"
          ) : line.merchandise?.product?.handle === TWIST_CRAWLER_HANDLE ? (
            line.merchandise.title
          ) : discounted ? (
            <span className="tag">{percentOff}% OFF</span>
          ) : bundleTiersFor(line.merchandise?.product?.handle).some((tier) => tier.discountPercent > 0) ? (
            "Bundle 2+ to save"
          ) : null}
        </div>
        <form {...formProps()} className="qty-form">
          <button {...register("set")} />
          <input type="hidden" {...register("lineId", { value: line.id })} />
          <div className="qty">
            <button type="submit" {...register("decrease")} aria-label={`Decrease ${title}`}>
              −
            </button>
            <input
              {...register("quantity", { value: line.quantity, interactive: true })}
              aria-label={`${title} quantity`}
              aria-invalid={errorMessage ? true : undefined}
              aria-describedby={errorMessage ? errorId : undefined}
            />
            <button type="submit" {...register("increase")} aria-label={`Increase ${title}`}>
              +
            </button>
          </div>
          <button type="submit" className="rm" {...register("remove")}>
            Remove
          </button>
        </form>
        {errorMessage ? (
          <p className="line-error" id={errorId} role="alert">
            {errorMessage}
          </p>
        ) : null}
      </div>
      <div className="price">
        {money(total)}
        {discounted ? <s>{money(before)}</s> : null}
      </div>
    </div>
  );
}

/** "Add one more and save" nudge, from the bundle tiers (Shopify charges the matching discount). */
function Nudge({ cameraLine, camera }: { cameraLine: CartLine; camera: CartableVariant | null }) {
  const { setQuantity } = useBundleCart();
  const quantity = cameraLine.quantity;
  const tiers = bundleTiersFor(cameraLine.merchandise?.product?.handle);
  const nextTier = tiers.find((tier) => tier.quantity === quantity + 1 && tier.discountPercent > 0);
  const best = tiers[tiers.length - 1];
  if (quantity >= best.quantity && best.discountPercent > 0) {
    return (
      <div className="nudge best">
        <span>
          ✓ Best price unlocked: <b>{best.discountPercent}% off every one</b>
        </span>
      </div>
    );
  }
  if (!nextTier || !camera) return null;
  return (
    <div className="nudge">
      <span>
        {quantity === 1 ? (
          <>
            Add 1 more {cameraLine.merchandise?.product?.handle === LP_PRODUCT_HANDLE ? "PekkaBug" : "board"} and save{" "}
            <b>{nextTier.discountPercent}% on both</b>.
          </>
        ) : (
          <>
            Add one more and save <b>{nextTier.discountPercent}% on all {nextTier.quantity}</b>.
          </>
        )}
      </span>
      <button type="button" onClick={() => void setQuantity(camera, quantity + 1)}>
        Add 1
      </button>
    </div>
  );
}

function Upsell({ addon, sdQuantity }: { addon: CartableVariant; sdQuantity: number }) {
  const { setQuantity } = useBundleCart();
  return (
    <div className="upsell">
      <div className="sd">
        <SdIcon />
      </div>
      <div>
        <h4>{sdQuantity ? "One card per camera?" : "Keep every discovery"}</h4>
        <p>The microSD card isn&apos;t in the box. Without it, photos won&apos;t save.</p>
      </div>
      <button type="button" onClick={() => void setQuantity(addon, sdQuantity + 1)}>
        + {formatMoney(addon.price.amount, addon.price.currencyCode)}
      </button>
    </div>
  );
}

/** Empty-cart copy for the landing page that is open (the drawer is shared by every page). */
const EMPTY_CART: Record<string, { cta: string; line: string }> = {
  [LP_PRODUCT_HANDLE]: { cta: "Shop the PekkaBug", line: "Every expedition starts with one camera." },
  [SCRATCH_BOARD_HANDLE]: { cta: "Shop the scratch board", line: "Calmer nail trims start here." },
  [TWIST_CRAWLER_HANDLE]: { cta: "Shop the Twist Crawler", line: "Your 15-minute routine starts here." },
};

function useEmptyCartCopy() {
  const { pathname } = useLocation();
  const handle = /^\/lp\/([^/]+)/.exec(pathname)?.[1] ?? LP_PRODUCT_HANDLE;
  return { href: `/lp/${handle}#buy`, ...(EMPTY_CART[handle] ?? EMPTY_CART[LP_PRODUCT_HANDLE]) };
}

/**
 * Cart lines, nudges, totals and checkout. Shared by the drawer and the /cart
 * page. Every amount shown comes from the Shopify cart, never computed here.
 */
export function CartContents({ addon, inDrawer }: { addon: CartableVariant | null; inDrawer: boolean }) {
  const lines = useCart((state) => state.data.lines.nodes) as CartLine[];
  const loading = useCart((state) => state.loading);
  const cost = useCart((state) => state.data.cost);
  const checkoutUrl = useCart((state) => state.data.checkoutUrl);
  const totalsPending = useCart((state) => state.pending.cost === true || state.revalidating === true);
  const emptyCopy = useEmptyCartCopy();

  const { cameraLine, addonLine, camera } = useMemo(() => {
    const isAddon = (line: CartLine) =>
      line.merchandise?.product?.handle === ADDON_PRODUCT_HANDLE || line.merchandise?.id === addon?.id;
    const cameraLine = lines.find((line) => !isAddon(line)) ?? null;
    const addonLine = lines.find(isAddon) ?? null;
    const merchandise = cameraLine?.merchandise;
    const camera: CartableVariant | null =
      merchandise?.id && merchandise.product?.id && cameraLine?.cost?.amountPerQuantity
        ? {
            id: merchandise.id,
            title: merchandise.title ?? "",
            price: cameraLine.cost.amountPerQuantity,
            image: merchandise.image ?? null,
            product: {
              id: merchandise.product.id,
              title: merchandise.product.title ?? "",
              handle: merchandise.product.handle ?? "",
            },
          }
        : null;
    return { cameraLine, addonLine, camera };
  }, [lines, addon?.id]);

  if (loading) {
    return (
      <div className="d-body" role="status">
        <p className="empty">Loading your cart…</p>
      </div>
    );
  }

  if (!lines.length) {
    return (
      <div className="d-body">
        <div className="empty">
          <p>
            <b>Your cart is empty</b>
            <br />
            {emptyCopy.line}
          </p>
          <a
            className="btn btn-buy"
            href={emptyCopy.href}
            onClick={() => {
              if (inDrawer) closeCartDrawer();
            }}
          >
            {emptyCopy.cta}
          </a>
        </div>
      </div>
    );
  }

  const sdQuantity = addonLine?.quantity ?? 0;
  const showUpsell =
    addon && cameraLine && cameraLine.merchandise?.product?.handle === LP_PRODUCT_HANDLE && sdQuantity < cameraLine.quantity;

  return (
    <>
      <div className="d-body">
        {cameraLine ? <Nudge cameraLine={cameraLine} camera={camera} /> : null}
        {lines.map((line) => (
          <LineItem key={line.id} line={line} isAddon={line === addonLine} />
        ))}
        {showUpsell ? <Upsell addon={addon} sdQuantity={sdQuantity} /> : null}
      </div>
      <div className={totalsPending ? "d-foot is-pending" : "d-foot"}>
        <div className="sum">
          <span>Subtotal</span>
          <span>{money(cost.subtotalAmount)}</span>
        </div>
        <div className="sum">
          <span>Shipping</span>
          <span>{SHIPPING.freeShipping ? "Free" : "Calculated at checkout"}</span>
        </div>
        <div className="sum total">
          <span>Total</span>
          <span>{money(cost.totalAmount)}</span>
        </div>
        <a className="btn btn-buy" href={checkoutUrl ?? "/cart"}>
          Checkout securely
        </a>
        <div className="tiny">
          <span>🔒 Secure checkout</span>
          <span>↩︎ {RETURN_DAYS}-day money-back</span>
        </div>
      </div>
    </>
  );
}
