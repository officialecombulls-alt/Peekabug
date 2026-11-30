/**
 * Everything brand-specific in one place. A rebrand is an edit to this file
 * plus new logo files in public/brand/. Never write the brand name, email or
 * domain anywhere else in the code.
 *
 * TODO before launch: set the real contact email and production domain.
 */
export const BRAND = {
  /** Trading name, as customers see it. Never invent a legal entity name. */
  name: "Kin & Day",
  /** Public contact address (also used in the policies). */
  email: "hello@example.com",
  /** Production domain without protocol; used for canonical URLs and structured data. */
  domain: "example.com",
  /** One-line description for the footer and the Organization structured data. */
  tagline: "Gear for curious kids and the grown-ups who explore with them.",
  /** Wide logo (dark text, for light backgrounds) and its intrinsic size. */
  logo: { src: "/brand/kinday-logo.svg", width: 656, height: 174 },
  /** Wide logo with white text, for the dark footer. */
  logoOnDark: { src: "/brand/kinday-logo-white.svg", width: 656, height: 174 },
  /** Square mark for the sticky bar and social previews. */
  mark: { src: "/brand/kinday-icon.svg", width: 512, height: 512 },
  /** Image used when a page is shared and has no product photo. */
  socialImage: "/brand/kinday-social-1080.png",
} as const;

export const SITE_URL = `https://${BRAND.domain}`;
