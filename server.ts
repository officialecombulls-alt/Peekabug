import { createRequestHandler, RouterContextProvider } from "react-router";
import * as serverBuild from "virtual:react-router/server-build";

import { envContext } from "~/lib/storefront";

/** Oxygen Worker entry: threads env, cache and waitUntil into React Router's context. */
export default {
  async fetch(request: Request, env: Env, executionContext: ExecutionContext): Promise<Response> {
    try {
      const routerContext = new RouterContextProvider();
      routerContext.cache = await caches.open("hydrogen");
      routerContext.set(envContext, env);
      routerContext.env = env;
      routerContext.waitUntil = executionContext.waitUntil.bind(executionContext);
      const handleRequest = createRequestHandler(serverBuild, import.meta.env.MODE);
      return await handleRequest(request, routerContext as never);
    } catch (error) {
      console.error(error);
      return new Response("An unexpected error occurred", { status: 500 });
    }
  },
};
