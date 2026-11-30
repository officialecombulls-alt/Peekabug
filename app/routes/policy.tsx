import { gql } from "@shopify/hydrogen";

import { LpPage } from "~/components/lp/LpPage";
import { BRAND } from "~/lib/brand";
import { SALE_END } from "~/lib/lp-config";
import { textPageMeta } from "~/lib/seo";
import { storefrontClientContext } from "~/lib/storefront";

import type { Route } from "./+types/policy";

/** Store policies, written in Shopify admin under Settings → Policies. */
const POLICY_QUERY = gql(`
  query StorePolicies {
    shop {
      privacyPolicy {
        ...PolicyFields
      }
      refundPolicy {
        ...PolicyFields
      }
      shippingPolicy {
        ...PolicyFields
      }
      termsOfService {
        ...PolicyFields
      }
    }
  }
  fragment PolicyFields on ShopPolicy {
    id
    handle
    title
    body
  }
`);

/** Bold a short first line ("<p>What we refund<br>…") so plain-text sections read as headings. */
function boldSectionTitles(html: string): string {
  return html.replace(/<p>([^<]{2,60}?)<br\s*\/?>/g, (match, title: string) =>
    /[.,:;!?]\s*$/.test(title) || title.trim().startsWith("-") ? match : `<p><strong>${title}</strong><br>`,
  );
}

export function meta({ data }: Route.MetaArgs) {
  if (!data) return [{ title: BRAND.name }];
  return textPageMeta(
    data.policy.title,
    `${data.policy.title} for ${BRAND.name}: how orders, shipping, refunds and your data are handled.`,
    `/policies/${data.policy.handle}`,
  );
}

export async function loader({ context, params }: Route.LoaderArgs) {
  const { data, errors } = await context.get(storefrontClientContext).graphql(POLICY_QUERY);
  if (errors?.length) console.error(`Policy query failed: ${errors.map((e) => e.message).join("\n")}`);
  const shop = data?.shop;
  const policy = [shop?.privacyPolicy, shop?.refundPolicy, shop?.shippingPolicy, shop?.termsOfService].find(
    (candidate) => candidate?.handle === params.handle,
  );
  // A policy that isn't saved in admin is null here: the shopper gets the branded 404.
  if (!policy) throw new Response("Not Found", { status: 404 });
  return { policy: { ...policy, body: boldSectionTitles(policy.body) }, saleActive: Date.now() < SALE_END };
}

export default function PolicyRoute({ loaderData }: Route.ComponentProps) {
  const { policy, saleActive } = loaderData;
  return (
    <LpPage title={policy.title} saleActive={saleActive}>
      {/* Policy HTML is authored by the merchant in Shopify admin. */}
      <div className="policy-body" dangerouslySetInnerHTML={{ __html: policy.body }} />
    </LpPage>
  );
}
