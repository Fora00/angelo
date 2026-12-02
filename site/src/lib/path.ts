/**
 * Internal links must respect Astro's `base`: on a GitHub project page the site
 * lives at `/<repo>/`, and a hard-coded `/giochi/` would 404. Use this for every
 * root-relative href, and for every path handed to a JSON-LD builder or used as
 * an og:image. Never for absolute URLs or `#fragment`-only links.
 * Same helper as amarti/site and annina/site (CONVENTIONS → "Internal links go through url()").
 */
const base = import.meta.env.BASE_URL.replace(/\/$/, "");
export const url = (path: string) => `${base}${path}`;

/**
 * True for the GitHub Pages preview shown to Angelo. Such a build must not be
 * indexed: the studio's real site is still the WordPress one at
 * purpleinkgames.com, and two indexable copies would compete with it.
 */
export const isDemo = import.meta.env.PUBLIC_DEMO === "1";

/** Dev server or the preview build: where preview-only pages (`/confronto/`) exist. */
export const isPreview = import.meta.env.DEV || isDemo;
