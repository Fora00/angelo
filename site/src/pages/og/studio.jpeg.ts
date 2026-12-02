import type { APIRoute } from "astro";
import path from "node:path";
import { renderOg, ogResponse } from "../../lib/og.ts";

/**
 * OG card for the studio pages. Built once, emitted as a static file.
 *
 * The path is resolved from `process.cwd()` rather than `import.meta.url`,
 * which at build time points into the bundle rather than at the source tree.
 * Content-collection images carry their own `fsPath`; a plain ESM image import
 * does not, so a studio-level asset has to be located this way.
 */
const LOGO = path.join(process.cwd(), "src/assets/purple-ink-games-logo.png");

export const GET: APIRoute = async () => ogResponse(await renderOg(LOGO));
