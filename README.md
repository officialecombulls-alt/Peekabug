# Peekabug: Kin & Day Snake Cam storefront

Single-product Shopify Hydrogen storefront (Hydrogen 2026.10, React Router 7, Oxygen).
Design source: `reference/source.html`. Admin setup: `docs/SHOPIFY-SETUP.md`.

## Run locally
```bash
npm install
npm run dev          # http://localhost:5173
```
Without a `.env` the app reads Shopify's mock.shop demo catalog (try `/lp/sweatpants`).
To use the real store, copy `.env.example` to `.env` and fill it (never commit `.env`).

## Where things live
- `app/lib/brand.ts`: brand name, email, domain, logos
- `app/lib/lp-config.ts`: product handle, add-on handle, sale end, bundle tiers, shipping promise
- `app/routes/lp.tsx`: product page (Storefront API query, metafield image slots)
- `app/components/lp/`: page sections, cart drawer, gallery
- `app/styles/lp.css`: styles ported from the reference

## Deploy
Every push runs `.github/workflows/oxygen-deployment-1000186887.yml` (`npm run deploy`).
A push to `main` deploys to production.
