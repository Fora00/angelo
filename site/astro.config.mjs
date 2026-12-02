// @ts-check
import { defineConfig, fontProviders } from "astro/config";
import sitemap from "@astrojs/sitemap";
import tailwind from "@tailwindcss/vite";
import { astroI18nConfig, sitemapI18nConfig, sitemapFilter } from "@factory/common";

import { site, builtLocales } from "./src/site.config.ts";

export default defineConfig({
  // Both derived from src/site.config.ts so the locale list exists once.
  site: site.siteUrl,
  // "/" on a real domain; "/<repo>/" on the GitHub Pages preview (set by the workflow).
  base: process.env.SITE_BASE ?? "/",
  // No fallback: a page that has no English twin has no /en/ URL at all (no
  // redirect stubs). Bilingual pages live under src/pages/[...lang]/ (DECISIONS 2026-12-02).
  i18n: { ...astroI18nConfig(site), fallback: undefined },

  // Both the hreflang map and the filter read `builtLocales`, not the full
  // supported list — otherwise the sitemap advertises the /en/ redirect stubs
  // Astro's i18n fallback emits, contradicting what <Seo> renders.
  // Astro self-hosts, subsets and preloads these — no manual woff2 (DECISIONS).
  // PROPOSAL pending Angelo: Cinzel is a classical Roman capital serif, the
  // closest OFL match to the "PURPLE INK GAMES" wordmark, and OFL so
  // self-hosting is licensed. Swap the `name` here to change the whole site.
  //
  // Display face ONLY. A second downloaded family for body text costs ~25 KB
  // against a 100 KB first-visit budget and is not distinguishable from the
  // system stack at reading sizes — so body stays on system-ui.
  fonts: [
    {
      provider: fontProviders.google(),
      name: "Cinzel",
      cssVariable: "--font-cinzel",
      weights: [400, 600, 700],
      subsets: ["latin"],
      fallbacks: ["Georgia", "serif"],
    },
  ],

  integrations:
    // A preview build is noindex everywhere; a sitemap listing its URLs would contradict that.
    process.env.PUBLIC_DEMO === "1"
      ? []
      : [
          sitemap({
            i18n: sitemapI18nConfig(site, { locales: [...builtLocales] }),
            filter: sitemapFilter(site, [...builtLocales]),
          }),
        ],

  vite: {
    plugins: [tailwind()],
    // Mandatory: Vite externalises workspace deps by default, which breaks
    // `.astro` files imported from node_modules. See plan/CONVENTIONS.md.
    ssr: { noExternal: ["@factory/design-system", "@factory/common"] },
  },
});
