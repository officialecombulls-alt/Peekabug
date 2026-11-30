import { BRAND } from "~/lib/brand";

/** The wide Kin & Day logo; `onDark` swaps to the white-text version for the footer. */
export function Logo({ onDark = false, className }: { onDark?: boolean; className?: string }) {
  const logo = onDark ? BRAND.logoOnDark : BRAND.logo;
  return <img className={className} src={logo.src} width={logo.width} height={logo.height} alt={BRAND.name} />;
}
