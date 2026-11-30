/** Unknown URLs: a branded 404 (root ErrorBoundary renders it inside LpPage). */
export function loader() {
  throw new Response("Not Found", { status: 404 });
}

export default function CatchAll() {
  return null;
}
