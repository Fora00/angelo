import { isDemo } from "./path.ts";

/**
 * Google Analytics, at the user's request (2026-12-01). The ID is the Google tag
 * of Angelo's live WordPress site (Site Kit), so this site reports into his own
 * property: no new account. Loaded ONLY after the visitor accepts in the consent
 * banner (CookieConsent.astro), never before — the Garante's rule for analytics
 * cookies. Off in the noindex preview (`PUBLIC_DEMO=1`), so tests and friends
 * opening the preview do not land in his real statistics.
 */
export const GA_ID: string = "GT-MBH77ZLN";

export const analyticsOn = !isDemo && GA_ID !== "";

/** localStorage key holding "granted" | "denied". Not a cookie. */
export const CONSENT_KEY = "pig-consent";
