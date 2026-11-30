import { AnalyticsEvent } from "@shopify/hydrogen";
import { useCartAnalytics } from "@shopify/hydrogen/react";
import { useEffect } from "react";
import { useLocation } from "react-router";

import { metaPixelDestination } from "~/lib/meta-pixel";

/** PAGE_VIEWED on the first load and every client navigation. */
export function PageViewedTracker() {
  const location = useLocation();
  const pageKey = `${location.pathname}${location.search}`;
  useEffect(() => {
    window.Shopify?.analytics?.publish(AnalyticsEvent.PAGE_VIEWED);
  }, [pageKey]);
  return null;
}

/** Cart add/remove/update events from confirmed cart changes (inside CartProvider). */
export function CartAnalyticsTracker() {
  useCartAnalytics();
  return null;
}

/** Registers the Meta pixel with the analytics bus, which replays events published before it. */
export function MetaPixelTracker() {
  useEffect(() => window.Shopify?.analytics?.addDestination(metaPixelDestination), []);
  return null;
}
