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
    //
    // The a.run.app and on.aws hosts below: this pixel's Conversions API Gateway, exactly as Meta's own
    // config for the pixel names it (connect.facebook.net/signals/config/<pixel ID>,
    // "openbridge" endpoint + fallbackDomain). With a gateway set, fbevents.js sends
    // the storefront's events there instead of facebook.com/tr, so blocking these
    // drops them. If Meta ever moves the gateway, the console shows CSP errors for
    // the new address: copy it from that config, never allow *.run.app or *.on.aws.
    directives: {
      scriptSrc: ["https://connect.facebook.net"],
      connectSrc: [
        "https://connect.facebook.net",
        "https://www.facebook.com",
        "https://*.conversionsapigateway.com",
        "https://mpc-prod-27-s6uit34pua-uk.a.run.app",
        "https://e5-cce25cf3b4a5476fbb3aaa2312efbe1a.ecs.us-east-2.on.aws",
      ],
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
