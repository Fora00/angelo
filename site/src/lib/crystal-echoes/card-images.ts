/**
 * The 31 card pictures at the two sizes the calculator uses. Shared by the
 * calculator page (which hands them to its script as JSON) and the app's service
 * worker (which stores them at install, so the calculator works offline).
 * Same `getImage` options → same hashed URLs in both places.
 */
import { getImage } from "astro:assets";
import type { ImageMetadata } from "astro";
import { CARDS } from "./cards.ts";

const files = import.meta.glob<{ default: ImageMetadata }>("../../assets/carte-ce/*.webp", { eager: true });

export async function cardImages(): Promise<Record<string, { src: string; srcset: string; urls: string[] }>> {
  return Object.fromEntries(
    await Promise.all(
      CARDS.map(async (c) => {
        const file = files[`../../assets/carte-ce/${c.id}.webp`];
        if (!file) throw new Error(`missing card image ${c.id}.webp`);
        const small = await getImage({ src: file.default, width: 128, format: "avif", quality: 55 });
        const large = await getImage({ src: file.default, width: 201, format: "avif", quality: 55 });
        return [c.id, { src: small.src, srcset: `${small.src} 128w, ${large.src} 201w`, urls: [small.src, large.src] }];
      }),
    ),
  );
}
