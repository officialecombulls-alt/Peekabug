import { type RouteConfig, index, route } from "@react-router/dev/routes";

export default [
  index("routes/home.tsx"),
  route("lp/:handle", "routes/lp.tsx"),
  route("products/:handle", "routes/product.tsx"),
  route("cart", "routes/cart.tsx"),
  route("policies/:handle", "routes/policy.tsx"),
  route("contact", "routes/contact.tsx"),
  route("robots.txt", "routes/robots.ts"),
  route("sitemap.xml", "routes/sitemap.ts"),
  route("collections/*", "routes/to-product.tsx", { id: "collections" }),
  route("collections", "routes/to-product.tsx", { id: "collections-index" }),
  route("search", "routes/to-product.tsx", { id: "search" }),
  route("account/*", "routes/to-product.tsx", { id: "account" }),
  route("*", "routes/catchall.tsx"),
] satisfies RouteConfig;
