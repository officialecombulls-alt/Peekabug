import { AnalyticsEvent, gql } from "@shopify/hydrogen";
import { useCallback, useEffect, useMemo, useState } from "react";
import { useRouteLoaderData } from "react-router";

import { bundleOffers, type LpVariant } from "~/components/lp/bundles";
import { BuyBox, maxSavePercent } from "~/components/lp/BuyBox";
import { SaleContext } from "~/components/lp/Countdown";
import { Gallery } from "~/components/lp/Gallery";
import type { LpImage } from "~/components/lp/LpArt";
import { LpFooter } from "~/components/lp/LpFooter";
import { LpAnnouncement, LpHeader } from "~/components/lp/LpHeader";
import { parseReviews, reviewSummary, Reviews } from "~/components/lp/Reviews";
import {
  SbCompare,
  SbDetails,
  SbFaq,
  SbFinal,
  SbGift,
  SbGuarantee,
  SbPlan,
  SbSandpapers,
  SbSteps,
  SbTreatHunt,
  SB_BOARDS,
  SbWhy,
  SCRATCH_HERO,
  ScratchStickyBar,
} from "~/components/lp/ScratchBoardSections";
import {
  TC_HERO,
  TcCompare,
  TcDetails,
  TcFaq,
  TcFeatures,
  TcFinal,
  TcGuarantee,
  TcMuscles,
  TcProblem,
  TcStickyBar,
  TcSteps,
  TcWhy,
} from "~/components/lp/TwistCrawlerSections";
import {
  Benefits,
  Compare,
  ExplorersCode,
  Faq,
  Final,
  Gift,
  Guarantee,
  How,
  type LpVideo,
  Marquee,
  Specs,
  StickyBar,
  Videos,
  Where,
} from "~/components/lp/Sections";
import { type CartableVariant, useBundleCart } from "~/components/lp/useBundleCart";
import {
  BUNDLE_TIERS,
  DEFAULT_BUNDLE_QUANTITY,
  HERO_RATING,
  SALE_END,
  SCRATCH_BOARD_HANDLE,
  SCRATCH_BUNDLE_TIERS,
  SCRATCH_CHOICES,
  SCRATCH_RATING,
  TC_BUNDLE_TIERS,
  TC_RATING,
  TWIST_CRAWLER_HANDLE,
} from "~/lib/lp-config";
import {
  LP_BOX_IMAGE,
  LP_GIFT_IMAGE,
  LP_PRODUCT_CUTOUT,
  LP_SPEC_IMAGES,
  LP_WHERE_IMAGES,
  withDefaults,
} from "~/lib/lp-images";
import { trackMetaAddToCart } from "~/lib/meta-pixel";
import { formatMoney } from "~/lib/money";
import {
  SB_COMPARE_IMAGE,
  SB_DETAILS_IMAGE,
  SB_FINAL_IMAGE,
  SB_GIFT_IMAGE,
  SB_SANDPAPER_IMAGE,
} from "~/lib/scratch-board-images";
import { SCRATCH_BOARD_REVIEWS, SCRATCH_REVIEWS_ARE_SAMPLES } from "~/lib/scratch-board-reviews";
import { productPageMeta } from "~/lib/seo";
import { TC_PREVIEW_PRODUCT, TC_REVIEWS, TC_REVIEWS_ARE_SAMPLES } from "~/lib/twist-crawler";
import { storefrontClientContext } from "~/lib/storefront";
import type { loader as rootLoader } from "~/root";

import type { Route } from "./+types/lp";

/**
 * Product, section images and reviews in one Storefront API query. Section
 * images are product metafields (namespace "custom"); each one is read both as
 * a single file and as a list, so either metafield type works in admin.
 */
const LP_PRODUCT_QUERY = gql(`
  query SnakeCamProduct($handle: String!) {
    product(handle: $handle) {
      id
      handle
      title
      description
      vendor
      seo {
        title
        description
      }
      images(first: 10) {
        nodes {
          url
          altText
          width
          height
        }
      }
      cutout: metafield(namespace: "custom", key: "lp_cutout") {
        reference {
          ... on MediaImage {
            image {
              url
              altText
              width
              height
            }
          }
        }
      }
      videos: metafield(namespace: "custom", key: "lp_videos") {
        reference {
          ... on Video {
            id
            alt
            sources {
              url
              mimeType
            }
            previewImage {
              url
            }
          }
        }
        references(first: 6) {
          nodes {
            ... on Video {
              id
              alt
              sources {
                url
                mimeType
              }
              previewImage {
                url
              }
            }
          }
        }
      }
      whereImages: metafield(namespace: "custom", key: "lp_where_images") {
        reference {
          ... on MediaImage {
            image {
              url
              altText
              width
              height
            }
          }
        }
        references(first: 6) {
          nodes {
            ... on MediaImage {
              image {
                url
                altText
                width
                height
              }
            }
          }
        }
      }
      giftImage: metafield(namespace: "custom", key: "lp_gift_image") {
        reference {
          ... on MediaImage {
            image {
              url
              altText
              width
              height
            }
          }
        }
      }
      specImages: metafield(namespace: "custom", key: "lp_spec_images") {
        reference {
          ... on MediaImage {
            image {
              url
              altText
              width
              height
            }
          }
        }
        references(first: 8) {
          nodes {
            ... on MediaImage {
              image {
                url
                altText
                width
                height
              }
            }
          }
        }
      }
      boxImage: metafield(namespace: "custom", key: "lp_box_image") {
        reference {
          ... on MediaImage {
            image {
              url
              altText
              width
              height
            }
          }
        }
      }
      priceRange {
        minVariantPrice {
          amount
          currencyCode
        }
      }
      variants(first: 10) {
        nodes {
          id
          title
          sku
          availableForSale
          price {
            amount
            currencyCode
          }
          compareAtPrice {
            amount
            currencyCode
          }
          image {
            url
            altText
            width
            height
          }
        }
      }
    }
    # Customer reviews: "Review" metaobject entries in Shopify admin.
    reviews: metaobjects(type: "review", first: 100) {
      nodes {
        id
        updatedAt
        fields {
          key
          value
          reference {
            ... on MediaImage {
              image {
                url
                altText
                width
                height
              }
            }
          }
        }
      }
    }
  }
`);

/** A product offered in the scratch board page's picker: just what the hero and cart need. */
const SB_CHOICE_QUERY = gql(`
  query ScratchBoardChoice($handle: String!) {
    product(handle: $handle) {
      id
      handle
      title
      description
      vendor
      images(first: 10) {
        nodes {
          url
          altText
          width
          height
        }
      }
      variants(first: 10) {
        nodes {
          id
          title
          sku
          availableForSale
          price {
            amount
            currencyCode
          }
          compareAtPrice {
            amount
            currencyCode
          }
          image {
            url
            altText
            width
            height
          }
        }
      }
    }
  }
`);

type Ref = unknown;

/** The image of a file metafield reference; anything that isn't an image counts as empty. */
function refImage(reference: Ref): LpImage {
  return reference && typeof reference === "object" && "image" in reference
    ? (reference as { image: LpImage }).image
    : null;
}

type FileField = { reference?: Ref; references?: { nodes: Ref[] } | null } | null | undefined;

/** Images of a file metafield, whether it is "List of files" or "One file". */
function fieldImages(field: FileField): LpImage[] {
  if (field?.references) return field.references.nodes.map(refImage);
  return field?.reference ? [refImage(field.reference)] : [];
}

function fieldVideos(field: FileField): LpVideo[] {
  const nodes = field?.references ? field.references.nodes : field?.reference ? [field.reference] : [];
  return nodes.filter((node): node is LpVideo =>
    Boolean(node && typeof node === "object" && "sources" in node && Array.isArray((node as LpVideo).sources)),
  );
}

const FALLBACK_DESCRIPTION =
  "A kid-sized snake camera with a bendy 31-inch cable, 8 LED lights and a waterproof tip. Kids peek inside tree holes, ant tunnels and ponds and see what lives there, live on screen.";

const SCRATCH_FALLBACK_DESCRIPTION =
  "A solid wood dog nail scratch board with a hidden pull-out treat box. Your dog scratches the sandpaper top to reach the treats and files their own nails. No clippers, no stress.";

export function meta({ data }: Route.MetaArgs) {
  if (!data?.product) return [{ title: "PekkaBug" }];
  if (data.page === "scratch-board") {
    // Placeholder reviews never go into search results' structured data.
    const seoReviews = SCRATCH_REVIEWS_ARE_SAMPLES ? [] : data.reviews;
    return productPageMeta(data.product, seoReviews, `/lp/${data.product.handle}`, SCRATCH_FALLBACK_DESCRIPTION);
  }
  if (data.page === "twist-crawler") {
    const seoReviews = TC_REVIEWS_ARE_SAMPLES ? [] : data.reviews;
    const meta = productPageMeta(data.product, seoReviews, `/lp/${data.product.handle}`, TC_PREVIEW_PRODUCT.description);
    // The preview product isn't in Shopify yet: keep it out of search.
    return data.preview ? [...meta, { name: "robots", content: "noindex" }] : meta;
  }
  return productPageMeta(data.product, data.reviews, `/lp/${data.product.handle}`, FALLBACK_DESCRIPTION);
}

export async function loader({ context, params }: Route.LoaderArgs) {
  const handle = params.handle;
  if (!handle) throw new Response("Not Found", { status: 404 });

  const { data, errors } = await context.get(storefrontClientContext).graphql(LP_PRODUCT_QUERY, {
    variables: { handle },
  });
  if (errors?.length) console.error(`Product page query failed: ${errors.map((e) => e.message).join("\n")}`);
  if (handle === TWIST_CRAWLER_HANDLE) {
    return {
      page: "twist-crawler" as const,
      preview: !data?.product,
      choices: [],
      product: data?.product ?? (twistCrawlerPreviewProduct() as NonNullable<NonNullable<typeof data>["product"]>),
      reviews: TC_REVIEWS,
      saleActive: Date.now() < SALE_END,
    };
  }
  if (!data?.product) throw new Response("Not Found", { status: 404 });

  // The scratch board has its own page and, for now, its own static reviews.
  const page: "pekkabug" | "scratch-board" = handle === SCRATCH_BOARD_HANDLE ? "scratch-board" : "pekkabug";

  // Its picker: this product plus the others in SCRATCH_CHOICES, in that order; missing ones are left out.
  const { product } = data;
  const others =
    page === "scratch-board"
      ? await Promise.all(
          SCRATCH_CHOICES.filter((choice) => choice.handle !== handle).map(async (choice) => {
            const result = await context.get(storefrontClientContext).graphql(SB_CHOICE_QUERY, { variables: { handle: choice.handle } });
            if (result.errors?.length) console.error(`Choice ${choice.handle} query failed: ${result.errors.map((e) => e.message).join("\n")}`);
            return result.data?.product ?? null;
          }),
        )
      : [];
  const choices =
    page === "scratch-board"
      ? [product, ...others].flatMap((item) =>
          item
            ? [
                {
                  id: item.id,
                  handle: item.handle,
                  title: item.title,
                  vendor: item.vendor,
                  images: item.images.nodes,
                  variants: item.variants.nodes,
                  config: SCRATCH_CHOICES.find((choice) => choice.handle === item.handle),
                  description: item.description,
                },
              ]
            : [],
        )
      : [];

  return {
    page,
    preview: false,
    choices,
    product,
    reviews: page === "scratch-board" ? SCRATCH_BOARD_REVIEWS : parseReviews(data.reviews?.nodes ?? []),
    saleActive: Date.now() < SALE_END,
  };
}

type LpProduct = Route.ComponentProps["loaderData"]["product"];

/** Stand-in for the Twist Crawler while the store has no product with its handle: shown, not sold. */
function twistCrawlerPreviewProduct() {
  const money = (amount: string) => ({ amount, currencyCode: "USD" as const });
  const images = TC_PREVIEW_PRODUCT.images.flatMap((image) =>
    image ? [{ url: image.url, altText: image.altText ?? null, width: image.width ?? null, height: image.height ?? null }] : [],
  );
  return {
    id: "gid://shopify/Product/twist-crawler-preview",
    handle: TWIST_CRAWLER_HANDLE,
    title: TC_PREVIEW_PRODUCT.title,
    description: TC_PREVIEW_PRODUCT.description,
    vendor: "",
    seo: { title: null, description: null },
    images: { nodes: images },
    cutout: null,
    videos: null,
    whereImages: null,
    giftImage: null,
    specImages: null,
    boxImage: null,
    priceRange: { minVariantPrice: money(TC_PREVIEW_PRODUCT.price) },
    variants: {
      nodes: [
        {
          id: "gid://shopify/ProductVariant/twist-crawler-preview",
          title: "Default Title",
          sku: null,
          availableForSale: false,
          price: money(TC_PREVIEW_PRODUCT.price),
          compareAtPrice: money(TC_PREVIEW_PRODUCT.compareAtPrice),
          image: images[0] ?? null,
        },
      ],
    },
  } as unknown;
}

/** Same PRODUCT_VIEWED payload a product page publishes, for Shopify analytics and the pixel. */
function ProductViewedTracker({ product }: { product: LpProduct }) {
  useEffect(() => {
    const variant = product.variants.nodes.find((node) => node.availableForSale) ?? product.variants.nodes[0];
    window.Shopify?.analytics?.publish(AnalyticsEvent.PRODUCT_VIEWED, {
      products: [
        {
          id: product.id,
          title: product.title,
          price: variant?.price ?? product.priceRange.minVariantPrice,
          vendor: product.vendor ?? "",
          variantId: variant?.id ?? product.id,
          variantTitle: variant?.title ?? product.title,
          quantity: 1,
          sku: variant?.sku ?? undefined,
        },
      ],
    });
  }, [product]);
  return null;
}

function scrollToBundles(event?: React.MouseEvent) {
  event?.preventDefault();
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  document.querySelector(".bundles, .choices")?.scrollIntoView({ behavior: reduced ? "auto" : "smooth", block: "center" });
  const button = document.getElementById("atc");
  window.setTimeout(() => {
    button?.classList.remove("flash");
    void button?.offsetWidth;
    button?.classList.add("flash");
  }, 600);
}

export default function ProductPage({ loaderData }: Route.ComponentProps) {
  const { page, product, reviews, saleActive, choices, preview } = loaderData;
  const isScratch = page === "scratch-board";
  const isTwist = page === "twist-crawler";
  const tiers = isScratch ? SCRATCH_BUNDLE_TIERS : isTwist ? TC_BUNDLE_TIERS : BUNDLE_TIERS;
  // The microSD add-on belongs to the PekkaBug only.
  const rootAddon = useRouteLoaderData<typeof rootLoader>("root")?.addon ?? null;
  const addon = isScratch || isTwist ? null : rootAddon;

  // Scratch board page: the product picked in "Choose your board" drives the gallery, headline and cart.
  const [chosen, setChosen] = useState(product.handle);
  const shown = choices.find((choice) => choice.handle === chosen) ?? {
    id: product.id,
    handle: product.handle,
    title: product.title,
    vendor: product.vendor,
    images: product.images.nodes,
    variants: product.variants.nodes,
  };

  const variantNode = shown.variants.find((node) => node.availableForSale) ?? shown.variants[0];
  const variant: LpVariant | undefined = variantNode
    ? { id: variantNode.id, title: variantNode.title, price: variantNode.price, compareAtPrice: variantNode.compareAtPrice }
    : undefined;
  const camera: CartableVariant | null = variantNode
    ? {
        id: variantNode.id,
        title: variantNode.title,
        price: variantNode.price,
        image: variantNode.image ?? shown.images[0] ?? null,
        product: { id: shown.id, title: shown.title, handle: shown.handle, vendor: shown.vendor },
      }
    : null;

  const offers = useMemo(() => (variant ? bundleOffers(tiers, variant) : []), [tiers, variant?.id, variant?.price.amount, variant?.compareAtPrice?.amount]);
  // No bundle savings on the scratch board page: a compare-at saving isn't a bundle saving.
  const maxSave = isScratch || isTwist ? null : maxSavePercent(offers);
  const [quantity, setQuantity] = useState(DEFAULT_BUNDLE_QUANTITY);
  const [addonChecked, setAddonChecked] = useState(false);
  const selected = offers.find((offer) => offer.quantity === quantity) ?? offers[0];

  const { addBundle, busy, error } = useBundleCart();
  const buy = useCallback(() => {
    if (!camera || !selected) return;
    trackMetaAddToCart({
      variantId: camera.id,
      title: shown.title,
      quantity: selected.quantity,
      value: selected.total,
      currency: selected.currencyCode,
    });
    void addBundle(camera, selected.quantity, addonChecked ? addon : null, addon);
  }, [camera, selected, addonChecked, addon, addBundle, shown.title]);

  const cutout = refImage(product.cutout?.reference);
  const productShot = cutout ?? product.images.nodes[0] ?? null;
  const videos = fieldVideos(product.videos);
  /** One rating for the hero line and the reviews summary, so they always match. */
  const rating = isScratch ? (SCRATCH_RATING ?? reviewSummary(reviews)) : (HERO_RATING ?? reviewSummary(reviews));

  if (isTwist) {
    const twistRating = TC_RATING ?? reviewSummary(reviews);
    return (
      <SaleContext.Provider value={saleActive}>
        <div className="lp sb tc">
          {preview ? null : <ProductViewedTracker product={product} />}
          <LpAnnouncement maxSavePercent={null} tiers={tiers} />
          <LpHeader sections={{ videos: false, reviews: true }} />
          <main id="main-content" tabIndex={-1}>
            <section className="wrap hero" id="buy">
              <Gallery cutout={null} images={product.images.nodes} title={product.title} />
              <BuyBox
                copy={preview ? { ...TC_HERO, soldOutLabel: "Preview: not on sale yet" } : TC_HERO}
                productTitle={product.title}
                rating={twistRating}
                ratingLinked
                offers={offers}
                selected={selected}
                onSelect={setQuantity}
                addon={null}
                addonChecked={false}
                onAddonChange={setAddonChecked}
                onBuy={buy}
                busy={busy}
                error={error}
                available={Boolean(variantNode?.availableForSale)}
              />
            </section>
            <TcProblem onShop={scrollToBundles} />
            <TcWhy />
            <TcMuscles onShop={scrollToBundles} />
            <TcSteps />
            <TcFeatures onShop={scrollToBundles} />
            <TcCompare productImage={product.images.nodes[0] ?? null} />
            <TcDetails />
            <Reviews reviews={reviews} productTitle={product.title} summary={twistRating} eyebrow="" />
            <TcGuarantee />
            <TcFaq />
            <TcFinal onShop={scrollToBundles} />
          </main>
          <LpFooter />
          <TcStickyBar productImage={product.images.nodes[0] ?? null} onShop={scrollToBundles} />
        </div>
      </SaleContext.Provider>
    );
  }

  if (isScratch) {
    const productImage = cutout ?? product.images.nodes[0] ?? null;
    /** Section images, in order: spare sandpapers, final (metafield custom.lp_where_images). */
    const sbImages = fieldImages(product.whereImages);
    const board = shown.handle === product.handle ? undefined : SB_BOARDS[shown.handle];
    return (
      <SaleContext.Provider value={saleActive}>
        <div className="lp sb">
          <ProductViewedTracker product={product} />
          <LpAnnouncement maxSavePercent={maxSave} tiers={tiers} />
          <LpHeader sections={{ videos: videos.length > 0, reviews: true }} />
          <main id="main-content" tabIndex={-1}>
            <section className="wrap hero" id="buy">
              <Gallery
                key={shown.handle}
                cutout={shown.handle === product.handle ? cutout : null}
                images={shown.images}
                title={shown.title}
              />
              <BuyBox
                copy={SCRATCH_HERO}
                choices={choices.map((choice) => {
                  const first = choice.variants.find((node) => node.availableForSale) ?? choice.variants[0];
                  return {
                    handle: choice.handle,
                    title: choice.title,
                    name: choice.config?.name ?? choice.title,
                    about: choice.description || choice.config?.about || "",
                    specs: choice.config?.specs ?? [],
                    image: choice.config?.image ? { url: choice.config.image, altText: choice.title } : (choice.images[0] ?? first?.image ?? null),
                    price: first?.price ?? { amount: "0", currencyCode: "USD" },
                    compareAtPrice: first?.compareAtPrice ?? null,
                    available: Boolean(first?.availableForSale),
                  };
                })}
                chosen={shown.handle}
                onChoose={setChosen}
                productTitle={shown.title}
                rating={rating}
                ratingLinked
                offers={offers}
                selected={selected}
                onSelect={setQuantity}
                addon={null}
                addonChecked={false}
                onAddonChange={setAddonChecked}
                onBuy={buy}
                busy={busy}
                error={error}
                available={Boolean(variantNode?.availableForSale)}
              />
            </section>
            <SbTreatHunt onShop={scrollToBundles} board={board} />
            <SbWhy />
            <SbSandpapers image={sbImages[0]?.url ? sbImages[0] : SB_SANDPAPER_IMAGE} onShop={scrollToBundles} board={board} />
            <SbSteps />
            <SbPlan />
            <SbGift image={refImage(product.giftImage?.reference) ?? SB_GIFT_IMAGE} maxSave={maxSave} onShop={scrollToBundles} board={board} />
            <Videos
              videos={videos}
              title="Watch the treat hunt"
              lede="Scratch, sniff, scratch again. Every pass files their nails a little shorter."
              label="Scratch board video"
            />
            <SbCompare productImage={cutout ?? SB_COMPARE_IMAGE} board={board} />
            <SbDetails image={refImage(product.boxImage?.reference) ?? SB_DETAILS_IMAGE} board={board} />
            <Reviews
              reviews={reviews}
              productTitle={product.title}
              summary={rating}
              eyebrow=""
            />
            <SbGuarantee />
            <SbFaq />
            {board ? null : <SbFinal image={sbImages[1]?.url ? sbImages[1] : SB_FINAL_IMAGE} maxSave={maxSave} onShop={scrollToBundles} />}
          </main>
          <LpFooter />
          <ScratchStickyBar productImage={productImage} maxSave={maxSave} onShop={scrollToBundles} />
        </div>
      </SaleContext.Provider>
    );
  }

  return (
    <SaleContext.Provider value={saleActive}>
      <div className="lp">
        <ProductViewedTracker product={product} />
        <LpAnnouncement maxSavePercent={maxSave} />
        <LpHeader sections={{ videos: videos.length > 0, reviews: true }} />
        <main id="main-content" tabIndex={-1}>
          <section className="wrap hero" id="buy">
            <Gallery cutout={cutout} images={product.images.nodes} title={product.title} />
            <BuyBox
              productTitle={product.title}
              rating={rating}
              ratingLinked
              offers={offers}
              selected={selected}
              onSelect={setQuantity}
              addon={addon}
              addonChecked={addonChecked}
              onAddonChange={setAddonChecked}
              onBuy={buy}
              busy={busy}
              error={error}
              available={Boolean(variantNode?.availableForSale)}
            />
          </section>
          <Marquee />
          <Videos videos={videos} />
          <Compare productImage={cutout ?? LP_PRODUCT_CUTOUT} />
          <Where images={withDefaults(fieldImages(product.whereImages), LP_WHERE_IMAGES)} />
          <Benefits />
          <How />
          <Gift image={refImage(product.giftImage?.reference) ?? LP_GIFT_IMAGE} maxSave={maxSave} onShop={scrollToBundles} />
          <Specs
            images={withDefaults(fieldImages(product.specImages), LP_SPEC_IMAGES)}
            boxImage={refImage(product.boxImage?.reference) ?? LP_BOX_IMAGE}
          />
          <ExplorersCode />
          <Reviews reviews={reviews} productTitle={product.title} summary={rating} />
          <Guarantee />
          <Faq addonPrice={addon ? formatMoney(addon.price.amount, addon.price.currencyCode) : null} />
          <Final productImage={cutout ?? LP_PRODUCT_CUTOUT} maxSave={maxSave} onShop={scrollToBundles} />
        </main>
        <LpFooter />
        <StickyBar productImage={productShot} maxSave={maxSave} onShop={scrollToBundles} />
      </div>
    </SaleContext.Provider>
  );
}
