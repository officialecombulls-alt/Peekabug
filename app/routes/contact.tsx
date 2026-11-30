import { LP_HOME, LpPage } from "~/components/lp/LpPage";
import { BRAND } from "~/lib/brand";
import { RETURN_DAYS, SALE_END } from "~/lib/lp-config";
import { textPageMeta } from "~/lib/seo";

import type { Route } from "./+types/contact";

export function meta() {
  return textPageMeta(
    "Contact us",
    `Questions about your order, shipping or returns? Email ${BRAND.email} and a real person will reply.`,
    "/contact",
  );
}

export function loader() {
  return { saleActive: Date.now() < SALE_END };
}

export default function ContactRoute({ loaderData }: Route.ComponentProps) {
  return (
    <LpPage title="Contact us" saleActive={loaderData.saleActive}>
      <p className="contact-lead">
        Questions about your order, shipping, returns or the Snake Cam? Email us and a real person will reply.
      </p>

      <div className="contact-card">
        <span className="eyebrow">Email us</span>
        <a className="contact-email" href={`mailto:${BRAND.email}`}>
          {BRAND.email}
        </a>
        <a className="btn btn-buy contact-btn" href={`mailto:${BRAND.email}`}>
          Send an email
        </a>
      </div>

      <div className="policy-body">
        <h2>To help us reply faster, include</h2>
        <ul>
          <li>Your order number, if you&apos;ve ordered (it&apos;s in your confirmation email)</li>
          <li>The email address you used at checkout</li>
          <li>A photo, if something arrived damaged or isn&apos;t working</li>
        </ul>

        <h2>Quick answers</h2>
        <ul>
          <li>
            <a href="/policies/shipping-policy">Shipping policy</a>: where we ship, delivery times and tracking
          </li>
          <li>
            <a href="/policies/refund-policy">Refund policy</a>: our {RETURN_DAYS}-day money-back promise
          </li>
          <li>
            <a href={`${LP_HOME}#faq`}>FAQs</a>: ages, battery, waterproofing and more
          </li>
        </ul>
      </div>
    </LpPage>
  );
}
