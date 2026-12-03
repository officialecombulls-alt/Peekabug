# Shopify admin setup for the Kin & Day Snake Cam store

Every key, handle and amount below is copied from the code (`app/routes/lp.tsx`,
`app/root.tsx`, `app/lib/lp-config.ts`). If you change one in admin, the code must
change too, and the other way round.

What updates by itself (no developer needed): product photos, prices, compare-at
prices, section images, videos, reviews, policies, SEO title/description.
What needs a code change: layout, page copy, new sections, renamed fields, bundle %.

---

## 1. Store basics
1. **Online Store → Preferences → Password protection:** off.
2. **Settings → Payments:** activate a payment provider (Shopify Payments if available).
3. **Settings → Store details:** store name "Kin & Day", your real contact email and business address.

## 2. The Snake Cam product
**Products → Snake Cam:**
1. **Title:** the product name shoppers search for (it is the page's H1), e.g. "Kin & Day Snake Cam".
2. **Description:** one plain paragraph (used for Google when the SEO description is empty).
3. **Media:** gallery photos in order, square, 1500 × 1500 px or larger. Add **alt text** to each.
4. **Price** and **Compare-at price.** Every "was" price and "SAVE %" on the page is computed from these.
5. **Shipping:** tick **This is a physical product** and enter the **packaged weight**.
6. **Search engine listing → Edit:** page title (≤ 60 characters), meta description (≤ 155), and
   **URL handle = `pekkabug`** (must equal `LP_PRODUCT_HANDLE` in `app/lib/lp-config.ts`).
7. **Status: Active**, and the **Hydrogen** sales channel ticked.

## 3. microSD card add-on (optional)
Create a second product **"32GB microSD card"** with **URL handle `microsd-card-32gb`**,
a price, physical + weight, Active, Hydrogen channel on. While it exists and is in stock,
the page shows the "Add a 32GB microSD card" checkbox, the cart upsell and the FAQ price.
Without it, all three disappear by themselves.

## 4. Section images and videos (product metafields)

**A. Create each definition once:** Settings → Metafields and metaobjects → **Products** →
Add definition → Name → click "Namespace and key" and **edit it to exactly the key below** →
Select type **File** → One file or List of files as shown → accepted file types as shown →
turn **Storefronts** access **on** → Save.

| Section on the page | Name | Namespace and key | Type | Files | Slot shape · min size |
|---|---|---|---|---|---|
| Hero first slide (product on soft gradient with callouts), comparison table, closing CTA, sticky bar | LP Cutout | `custom.lp_cutout` | File · **One** · Images | 1 transparent PNG of the product alone | any · 1200 px tall |
| "See it in action" videos | LP Videos | `custom.lp_videos` | File · **List** · **Videos** | up to 6 (design has 5) | 9:16 vertical |
| "Where will they peek first?" cards | LP Where images | `custom.lp_where_images` | File · **List** · Images | 6 | 4:3 · 1200 × 900 |
| "The gift that gets used" | LP Gift image | `custom.lp_gift_image` | File · **One** · Images | 1 | 4:5 · 1200 × 1500 |
| "Small explorer, real camera" spec cards | LP Spec images | `custom.lp_spec_images` | File · **List** · Images | 8 | 1:1 · 800 × 800 |
| "What's in the box" | LP Box image | `custom.lp_box_image` | File · **One** · Images | 1 | 16:10 · 1600 × 1000 |

**B. Upload:** Products → Snake Cam → Metafields (bottom of the page) → click a field → upload
→ for lists, **drag into this order** → Save. Keep subjects centered: the CDN crops edges to the slot.

| Field | Order of files |
|---|---|
| `custom.lp_videos` | 1 First-look reaction · 2 Tree hole → rock → fish tank · 3 Parent: why we chose it · 4 Unboxing & first switch-on · 5 Rainy day: indoor treasure hunt |
| `custom.lp_where_images` | 1 Ant tunnel on screen · 2 Tip inside a tree hollow · 3 Peeking under a rock · 4 Cable in a fish tank · 5 Checking a bird box (from outside) · 6 Under the sofa, winter |
| `custom.lp_spec_images` | 1 Beetle on screen, 1080p (1080p) · 2 Cable curled in an S-bend (31") · 3 Tip with 8 LEDs lit (8 LEDs) · 4 Tip half-submerged in water (IP67) · 5 Screen showing a ladybug (2.4") · 6 Handle with battery icon (~2 hrs) · 7 USB-C plugging in (USB-C) · 8 Tip near a snail shell (2–10 cm) |

Empty slots show a soft Kin & Day sun-and-hills illustration; the video section stays
hidden until at least one video is uploaded.

## 5. Reviews (metaobject)
**A. Definition (once):** Settings → Metafields and metaobjects → **Metaobjects** → Add definition →
Name "Review", **type `review`** → fields:

| Field | Key | Type | Required |
|---|---|---|---|
| Name | `name` | Single line text | Yes |
| Rating | `rating` | Rating, 1 to 5 | Yes |
| Review | `review` | Multi-line text | Yes |
| Title | `title` | Single line text | No |
| Photo | `photo` | File · One · Images | No |
| Verified buyer | `verified` or `verified_buyer` | True or false | No |
| Date | `date` | Date | No |
| Store reply | `reply` or `store_reply` | Multi-line text | No |

Turn **Storefronts** access on and **Active-draft status** on. Save.

**B. Entries:** Content → Metaobjects → Review → Add entry → fill → **Status: Active** → Save.
Only real customer reviews. The reviews section is always on the page; with no entries it shows
"No reviews yet", and each Active entry appears there as soon as it is saved.

The star rating above the hero headline comes from `HERO_RATING` in `app/lib/lp-config.ts`
also sets the reviews section's summary, so the two always match. It is currently a **test
value (4.7 / 1,970)** for the pre-launch store: before the store opens to shoppers, set it to
the real average and count, or to `null` to calculate both from these Review entries.

## 6. Bundle discounts (must match `BUNDLE_TIERS`)
**Discounts → Create discount → Amount off products → Method: Automatic discount.** Create two:

| Title (shown at checkout) | Value | Applies to | Minimum purchase requirement |
|---|---|---|---|
| Bundle: 2 Snake Cams | **Percentage 10%** | Specific products → Snake Cam | Minimum quantity of items: **2** |
| Bundle: 3 Snake Cams | **Percentage 15%** | Specific products → Snake Cam | Minimum quantity of items: **3** |

Leave the microSD card out of "Applies to". Shopify applies the best eligible one.

## 7. Shipping and Markets
The page currently promises **free shipping on every order** and **"Order now, receive by
<today + 4 days>"** (`SHIPPING` in `lp-config.ts`, copied from the design). Before launch:
1. **Settings → Shipping and delivery:** a **0.00** flat rate for every country you sell to,
   or tell us the real rates and we change the page.
2. Confirm the real delivery time. If 4 days isn't reliable, we change `deliveryDays`.
3. **Settings → Markets:** every country you ship to is in an active market.
4. Send us the "When will it arrive?" FAQ answer; it is hidden until then.

## 8. Domains
1. Settings → Domains → **Connect existing domain** → your domain. DNS: `A @ → 23.227.38.65`,
   `CNAME www → shops.myshopify.com`, `CNAME checkout → shops.myshopify.com`.
2. **Sales channels → Hydrogen → (storefront) → Storefront settings → Domains:** assign the
   apex and `www` to **Production**, apex as primary.
3. Settings → Domains → add `checkout.<your domain>` → make it the **Online Store primary domain**.
4. Tell us the domain: it goes into `app/lib/brand.ts` (canonical URLs, sitemap, structured data).

## 9. Online Store theme redirect
Online Store → Themes → ⋯ → Edit code → `layout/theme.liquid`, right after `<head>`:
```liquid
<script>window.location.replace('https://YOUR-DOMAIN' + window.location.pathname + window.location.search);</script>
```

## 10. Policies
Settings → Policies → fill **Refund**, **Shipping**, **Privacy**, **Terms of service** → **Save** each.
The refund policy must match the **30-day money-back promise** on the page. An unsaved policy
makes its footer link show "Page not found".

## 11. Checkout branding
Settings → Brand (logo, colors) and Settings → Checkout → Customize: use the Kin & Day logo,
Forest `#163D2A`, Sun `#FF7A1A` for buttons, Cream `#FFF9EC`.

## 12. Meta pixel (optional)
Install the **Facebook & Instagram** channel, connect your pixel, set data sharing to Maximum,
then send us the **Pixel ID** (public, fine to paste in chat). It goes in `app/lib/meta-pixel.ts`.

## 13. Sale end
The page drops the "Cyber Week" wording by itself at **Tue Dec 1, 2026, 11:59:59 pm US Eastern**.
At the same moment, end or keep the bundle discounts and update compare-at prices so the page
and checkout agree.
