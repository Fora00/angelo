/**
 * The two score apps as installable PWAs (DECISIONS 2026-12-02). Each owns its
 * own path: the manifest and the service worker live inside it, so the worker's
 * scope needs no special header and the rest of the site is never controlled by
 * it. The site's hashed build assets (`/_astro/`) sit outside that path, so the
 * worker is told about them (`assetPaths`).
 */
import type { PwaIcon } from "@factory/common/pwa";
import { url } from "./path.ts";

export interface ScoreApp {
  id: "sketchink" | "crystal-echoes";
  name: string;
  shortName: string;
  description: string;
  /** Absolute path, base included, trailing slash. */
  scope: string;
  /** Pages stored at install (the first is the offline fallback). */
  pages: string[];
  themeColor: string;
  backgroundColor: string;
  /** Bump when the worker's options change. Pages refresh from the network anyway. */
  version: string;
}

export const APPS: Record<ScoreApp["id"], ScoreApp> = {
  sketchink: {
    id: "sketchink",
    name: "Contapunti SketchINK",
    shortName: "SketchINK",
    description: "Il contapunti di SketchINK: da 2 a 6 giocatori, obiettivo 30 punti Inchiostro. Funziona anche offline.",
    scope: url("/giochi/sketchink/contapunti/"),
    pages: [url("/giochi/sketchink/contapunti/")],
    themeColor: "#0d0d0d",
    backgroundColor: "#0d0d0d",
    version: "v1",
  },
  "crystal-echoes": {
    id: "crystal-echoes",
    name: "Contapunti Crystal Echoes",
    shortName: "Crystal Echoes",
    description: "Segnapunti e calcolatore delle Comunità di Crystal Echoes. Funziona anche offline.",
    scope: url("/giochi/crystal-echoes/contapunti/"),
    pages: [url("/giochi/crystal-echoes/contapunti/"), url("/giochi/crystal-echoes/contapunti/comunita/")],
    themeColor: "#fbd15b",
    backgroundColor: "#fbd15b",
    version: "v1",
  },
};

export const appIcons = (app: ScoreApp): PwaIcon[] => [
  { src: `${app.scope}icons/icon-192.png`, sizes: "192x192", type: "image/png", purpose: "any" },
  { src: `${app.scope}icons/icon-512.png`, sizes: "512x512", type: "image/png", purpose: "any" },
  { src: `${app.scope}icons/icon-maskable-512.png`, sizes: "512x512", type: "image/png", purpose: "maskable" },
];

/** What BaseLayout needs to make a page part of an app. */
export const appHead = (app: ScoreApp) => ({
  manifest: `${app.scope}manifest.webmanifest`,
  worker: `${app.scope}sw.js`,
  scope: app.scope,
  themeColor: app.themeColor,
  appleIcon: `${app.scope}icons/apple-touch-icon.png`,
  title: app.shortName,
});
export type AppHead = ReturnType<typeof appHead>;

/** The site's hashed build assets, outside every app's scope. */
export const ASSET_PATHS = [url("/_astro/")];
