import { createContext, useContext, useEffect, useState } from "react";

import { SALE_END } from "~/lib/lp-config";

type Remaining = { ms: number; d: number; h: number; m: number; s: number };

function remaining(now: number): Remaining {
  const ms = Math.max(0, SALE_END - now);
  const total = Math.floor(ms / 1000);
  return {
    ms,
    d: Math.floor(total / 86400),
    h: Math.floor((total % 86400) / 3600),
    m: Math.floor((total % 3600) / 60),
    s: total % 60,
  };
}

const pad = (n: number) => (n < 10 ? "0" : "") + n;

/**
 * Time left until SALE_END, or null until mounted. The server and the first client
 * render both show the fallback text, so the clock can never cause a hydration mismatch.
 */
export function useCountdown(): Remaining | null {
  const [left, setLeft] = useState<Remaining | null>(null);

  useEffect(() => {
    const tick = () => {
      const next = remaining(Date.now());
      setLeft(next);
      return next.ms;
    };
    if (tick() === 0) return;
    const timer = window.setInterval(() => {
      if (tick() === 0) window.clearInterval(timer);
    }, 1000);
    return () => window.clearInterval(timer);
  }, []);

  return left;
}

/** Whether the sale was running when the page was rendered (set by the route loader). */
export const SaleContext = createContext(true);

/**
 * True while the sale runs. Starts from the server's answer (so the first
 * render matches), then flips to false live if the clock runs out while the page is open.
 */
export function useSaleActive(): boolean {
  const renderedActive = useContext(SaleContext);
  const left = useCountdown();
  return left ? left.ms > 0 : renderedActive;
}

/** "3d 16h 59m 59s", "Sale ended", or the fallback before mount. */
export function CountdownText({ fallback }: { fallback: string }) {
  const left = useCountdown();
  if (!left) return <>{fallback}</>;
  if (left.ms === 0) return <>Sale ended</>;
  return (
    <>
      {(left.d > 0 ? `${left.d}d ` : "") + `${pad(left.h)}h ${pad(left.m)}m ${pad(left.s)}s`}
    </>
  );
}
