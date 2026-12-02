import { getCollection, getEntry } from "astro:content";
import { localePath, type Locale } from "./locale.ts";
import { localizeCreature, localizeGame } from "./l10n.ts";

/**
 * Crystalvale is Crystal Echoes' world: its page and the creatures' pages live
 * under the game, wear the game's theme and share its breadcrumb trail. One
 * game has a world, so this is a module of this site, not a shared shape.
 */
export const GAME_ID = "crystal-echoes";
export const worldPath = (locale: Locale = "it") => localePath(`/giochi/${GAME_ID}/crystalvale/`, locale);
export const creaturePath = (id: string, locale: Locale = "it") => localePath(`/giochi/${GAME_ID}/crystalvale/${id}/`, locale);

export async function crystalEchoes(locale: Locale = "it") {
  const game = await getEntry("games", GAME_ID);
  if (!game) throw new Error(`games/${GAME_ID} is missing: Crystalvale pages need it.`);
  return localizeGame(game, locale);
}

/** Every creature, in the live site's order, in `locale`. */
export async function creatures(locale: Locale = "it") {
  const all = (await getCollection("creatures")).sort((a, b) => a.data.order - b.data.order);
  return Promise.all(all.map((c) => localizeCreature(c, locale)));
}
