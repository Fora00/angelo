import { defineSiteConfig } from "@factory/common";

/**
 * Where the build is served from.
 *
 * The studio's real site is still the WordPress one at purpleinkgames.com, and
 * this one does NOT claim that domain yet: it is a noindex preview for Angelo
 * (plan/DECISIONS.md 2026-12-01), whose workflow sets
 * `SITE_ORIGIN=https://fora00.github.io` and `SITE_BASE=/<repo>/` so that link
 * previews resolve there. Locally and by default it is a `.example` placeholder,
 * which can never resolve. Switch the default to the real domain only if Angelo
 * chooses this site over WordPress.
 */
const origin = globalThis.process?.env?.SITE_ORIGIN || "https://purpleinkgames.example";
/** The base path ("" or "/<repo>"), for paths read outside Astro (og:image below). */
const base = (globalThis.process?.env?.SITE_BASE ?? "/").replace(/\/$/, "");

export const site = defineSiteConfig({
  name: "Purple Ink Games",
  siteUrl: origin,
  // Angelo's own words, from the live site's home (2026-12-01).
  description:
    "Purple Ink Games è una casa editrice indipendente di giochi da tavolo. Mettiamo al centro la creatività, la cura dei dettagli e la passione per i giochi da tavolo.",
  // Angelo's own English, as on /en/ (`home.description` in i18n/en.json); used in JSON-LD.
  descriptions: {
    en: "Purple Ink Games is an independent board game publisher. We focus on creativity, attention to detail, and a passion for board games.",
  },

  locales: {
    default: "it",
    supported: ["it", "en"],
  },

  organization: {
    name: "Purple Ink Games",
    // 180 px opaque square, written by `pnpm --filter angelo favicon`.
    logo: `${base}/apple-touch-icon.png`,
  },

  // Composed at build time by src/pages/og/studio.jpeg.ts. Any page that does
  // not set its own image falls back to this, so nothing ships without a link
  // preview.
  defaultImage: {
    src: `${base}/og/studio.jpeg`,
    alt: "Purple Ink Games — logo",
    width: 1200,
    height: 630,
  },

  // PLACEHOLDER — Angelo must supply the real Substack publication.
  // `.example` is IANA-reserved and can never resolve, so a wrong value here
  // cannot quietly send anyone's address to a stranger's list. Swap the host
  // for the real one; the shape stays identical.
  newsletter: {
    provider: "substack",
    subscribeUrl: "https://purpleinkgames.example/subscribe",
    homeUrl: "https://purpleinkgames.example",
  },

  // The studio's profiles, as linked from the live site (2026-12-01). They
  // become schema.org `sameAs` on the Organization, which is how an assistant
  // corroborates that the studio and its profiles are one entity, and the
  // footer lists them. Facebook has no vanity URL; `&locale=` dropped.
  links: [
    { label: "Instagram", url: "https://www.instagram.com/purpleinkgames/" },
    { label: "Facebook", url: "https://www.facebook.com/profile.php?id=61594077425479" },
    { label: "YouTube", url: "https://www.youtube.com/@PurpleInkGames" },
    { label: "TikTok", url: "https://www.tiktok.com/@purple.ink.games" },
  ],
});

/**
 * Locales this site has actually published pages for. English since 2026-12-02,
 * but NOT on every page: the legal pages and the score apps are Italian only.
 * So BaseLayout advertises an `en` alternate only on pages that say they have one
 * (`bilingual`), and the sitemap lists only URLs that exist (no fallback stubs).
 */
export const builtLocales = ["it", "en"] as const;
