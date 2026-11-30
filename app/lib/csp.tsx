import { createContext, useContext } from "react";

/** Per-request CSP nonce, set by entry.server and read by root's scripts. */
const NonceContext = createContext<string | undefined>(undefined);
export const NonceProvider = NonceContext.Provider;
export const useNonce = () => useContext(NonceContext);
