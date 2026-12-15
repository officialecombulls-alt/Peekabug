import { createContext, useContext } from "react";

/** Per-request CSP nonce, set by entry.server and read by root's scripts. */
const NonceContext = createContext<string | undefined>(undefined);
export const NonceProvider = NonceContext.Provider;

/**
 * Browsers hide the nonce attribute after load but keep it in the element's
 * `nonce` property, which React compares when it hydrates. Reading it back on
 * the client gives the same value the server rendered (React Router 7.18+
 * puts it on <Links> too), so hydration matches.
 */
function readPageNonce(): string | undefined {
  if (typeof document === "undefined") return undefined;
  return document.querySelector<HTMLElement>("script[nonce], link[nonce]")?.nonce || undefined;
}

export const useNonce = () => useContext(NonceContext) ?? readPageNonce();
