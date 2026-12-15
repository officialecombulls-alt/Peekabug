import { createContentSecurityPolicy } from "@shopify/hydrogen";
import { isbot } from "isbot";
import { renderToReadableStream } from "react-dom/server";
import { type EntryContext, type RouterContextProvider, ServerRouter } from "react-router";

import { NonceProvider } from "~/lib/csp";
import { envContext, isMockShop } from "~/lib/storefront";

export default async function handleRequest(
  request: Request,
  responseStatusCode: number,
  responseHeaders: Headers,
  reactRouterContext: EntryContext,
  context: RouterContextProvider,
) {
  const env = context.get(envContext);

  const csp = createContentSecurityPolicy({
    shop: {
      storeDomain: isMockShop(env) ? "mock.shop" : env.PUBLIC_STORE_DOMAIN,
      checkoutDomain: env.PUBLIC_CHECKOUT_DOMAIN,
    },
    // Meta pixel (app/lib/meta-pixel.ts): the loader script and its tracking requests.
    // conversionsapigateway.com is Meta's own server connection (Conversions API
    // gateway); fbevents.js sends each event there too when it's on in Events Manager.
    // fbevents.js also opens a small facebook.com frame.
    directives: {
      scriptSrc: ["https://connect.facebook.net"],
      connectSrc: ["https://connect.facebook.net", "https://www.facebook.com", "https://*.conversionsapigateway.com"],
      imgSrc: ["https://www.facebook.com"],
      frameSrc: ["https://www.facebook.com"],
    },
  });

  let statusCode = responseStatusCode;
  const body = await renderToReadableStream(
    <NonceProvider value={csp.nonce}>
      <ServerRouter context={reactRouterContext} url={request.url} nonce={csp.nonce} />
    </NonceProvider>,
    {
      nonce: csp.nonce,
      signal: request.signal,
      onError(error) {
        console.error(error);
        statusCode = 500;
      },
    },
  );

  if (isbot(request.headers.get("user-agent"))) {
    await body.allReady;
  }

  responseHeaders.set("Content-Type", "text/html");
  csp.applyResponseHeaders(responseHeaders);

  return new Response(body, { headers: responseHeaders, status: statusCode });
}
