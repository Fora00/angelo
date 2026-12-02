/**
 * Writes the favicons from the studio's octopus mark (src/assets/purple-ink-games-mark.png,
 * the live site's own site icon) into public/:
 *   favicon.ico          — 16/32/48 px PNG entries, for whatever asks /favicon.ico
 *   apple-touch-icon.png — 180 px, OPAQUE (iOS paints transparency black)
 *
 * Re-run after changing the mark:  pnpm --filter angelo favicon
 *
 * The ICO container comes from @factory/common/og (`buildIco`).
 */
import { mkdirSync, writeFileSync } from "node:fs";
import sharp from "sharp";
import { buildIco } from "@factory/common/og";

const MARK = "src/assets/purple-ink-games-mark.png";

/** Transparent square icon, the mark filling it edge to edge. */
const icon = (size) =>
  sharp(MARK)
    .resize(size, size, { fit: "contain", background: { r: 0, g: 0, b: 0, alpha: 0 } })
    .png({ compressionLevel: 9 })
    .toBuffer();

mkdirSync("public", { recursive: true });
const images = await Promise.all([16, 32, 48].map(async (size) => ({ size, data: await icon(size) })));
writeFileSync("public/favicon.ico", buildIco(images));

// iOS: white ground, mark at ~76% so the rounded mask does not clip tentacles.
const inner = await sharp(MARK).resize(136, 136, { fit: "contain", background: { r: 255, g: 255, b: 255, alpha: 0 } }).png().toBuffer();
writeFileSync(
  "public/apple-touch-icon.png",
  await sharp({ create: { width: 180, height: 180, channels: 3, background: "#ffffff" } })
    .composite([{ input: inner, gravity: "centre" }])
    .png({ compressionLevel: 9 })
    .toBuffer(),
);
console.log("public/favicon.ico (16/32/48), apple-touch-icon.png (180)");
