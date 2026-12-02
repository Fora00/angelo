/**
 * Italian at `/…`, English at `/en/…` (DECISIONS 2026-12-02). Bilingual pages
 * live under `src/pages/[...lang]/`: `lang` is undefined for Italian and "en"
 * for English, so one file renders both. Everything that depends on the
 * language starts from `useLocale(Astro)`.
 */
import { i18n } from "../i18n/dictionaries.ts";
import { url } from "./path.ts";

export type Locale = "it" | "en";
export const LOCALES: Locale[] = ["it", "en"];

/** `Astro.params.lang` for a locale. */
export const langParam = (locale: Locale) => (locale === "en" ? "en" : undefined);

/** getStaticPaths for a page with no other parameter. */
export const bilingualPaths = () => LOCALES.map((locale) => ({ params: { lang: langParam(locale) } }));

/**
 * Pages that exist only in Italian: Angelo's legal texts (his to translate) and
 * the score apps (their interface is Italian). An English page linking to them
 * gets the Italian URL — never an /en/ URL that does not exist.
 */
export const ITALIAN_ONLY = [
  "/privacy-and-policy/",
  "/termini-e-condizioni/",
  "/giochi/sketchink/contapunti/",
  "/giochi/crystal-echoes/contapunti/",
  "/confronto/", // preview-only, for Angelo
];
export const isItalianOnly = (path: string) => ITALIAN_ONLY.some((p) => path.startsWith(p));

/** A root-relative path on this site, in `locale`, with the base: `/giochi/` → `/en/giochi/`. */
export const localePath = (path: string, locale: Locale) =>
  url(locale === "en" && !isItalianOnly(path) ? `/en${path}` : path);

export function useLocale(astro: { currentLocale?: string | undefined }) {
  const locale: Locale = astro.currentLocale === "en" ? "en" : "it";
  return {
    locale,
    t: i18n.useTranslations(locale),
    /** Same as `localePath(path, locale)`. */
    lp: (path: string) => localePath(path, locale),
  };
}
