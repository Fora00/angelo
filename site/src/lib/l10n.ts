/**
 * Content in a locale: the Italian entry, with its English twin's words laid
 * over it (content.config.ts → "English"). `entry` is what `render()` takes —
 * the English one when it exists, so the Markdown body follows the language.
 */
import { getCollection, getEntry, type CollectionEntry } from "astro:content";
import type { Locale } from "./locale.ts";

type Game = CollectionEntry<"games">;
type Creature = CollectionEntry<"creatures">;
type Chapter = CollectionEntry<"diary">;

export interface Localized<E extends { data: unknown }> {
  id: string;
  data: E["data"];
  /** Pass to `render()`. */
  entry: E | CollectionEntry<"gamesEn"> | CollectionEntry<"creaturesEn">;
}

function byIndex<A, B>(what: string, base: A[], over: B[] | undefined, merge: (a: A, b: B) => A): A[] {
  if (!over) return base;
  if (over.length !== base.length) throw new Error(`l10n: ${what} has ${over.length} items in English, ${base.length} in Italian`);
  return base.map((a, i) => merge(a, over[i]));
}

async function need<C extends "gamesEn" | "creaturesEn" | "diaryEn">(collection: C, id: string) {
  const en = await getEntry(collection, id);
  // Every bilingual page must have its English: a missing file is a build error, never Italian under /en/.
  if (!en) throw new Error(`l10n: missing English for ${collection}/${id} (src/content/en/)`);
  return en;
}

export async function localizeGame(game: Game, locale: Locale): Promise<Localized<Game>> {
  if (locale === "it") return { id: game.id, data: game.data, entry: game };
  const en = await need("gamesEn", game.id);
  const d = game.data;
  const e = en.data;
  return {
    id: game.id,
    entry: en,
    data: {
      ...d,
      title: e.title ?? d.title,
      tagline: e.tagline,
      coverAlt: e.coverAlt,
      summary: e.summary,
      faq: e.faq,
      languages: e.languages ?? d.languages,
      components: e.components ?? d.components,
      artwork: d.artwork && { ...d.artwork, alt: e.artworkAlt ?? d.artwork.alt },
      resources: byIndex(`${game.id}.resources`, d.resources, e.resources, (a, b) => ({ ...a, label: b.label, note: b.note })),
      factions: byIndex(`${game.id}.factions`, d.factions, e.factions, (a, b) => ({ ...a, name: b.name, text: b.text })),
      outro: d.outro && e.outro
        ? { ...d.outro, title: e.outro.title, text: e.outro.text, question: e.outro.question, link: { ...d.outro.link, label: e.outro.linkLabel } }
        : d.outro,
    },
  };
}

export async function getGames(locale: Locale) {
  const games = (await getCollection("games")).sort((a, b) => a.data.order - b.data.order);
  return Promise.all(games.map((g) => localizeGame(g, locale)));
}

export async function localizeCreature(c: Creature, locale: Locale): Promise<Localized<Creature>> {
  if (locale === "it") return { id: c.id, data: c.data, entry: c };
  const en = await need("creaturesEn", c.id);
  return { id: c.id, entry: en, data: { ...c.data, title: en.data.title ?? c.data.title, imageAlt: en.data.imageAlt, summary: en.data.summary } };
}

/**
 * A diary chapter in `locale`. The English blocks follow the English text's own
 * paragraphs (they do not match the Italian one for one); its pictures are the
 * Italian chapter's, taken IN ORDER — an English `img` takes the next Italian
 * image, a `gallery` the next gallery — and every Italian picture must be used.
 */
export async function localizeChapter(ch: Chapter, locale: Locale): Promise<{ id: string; data: Chapter["data"] }> {
  if (locale === "it") return { id: ch.id, data: ch.data };
  const en = await need("diaryEn", ch.id);
  const pictures = ch.data.blocks.filter((b) => b.type === "img" || b.type === "gallery");
  const links = ch.data.blocks.filter((b) => b.type === "links");
  type Block = Chapter["data"]["blocks"][number];
  const blocks: Block[] = en.data.blocks.map((b): Block => {
    if (b.type === "img" || b.type === "gallery") {
      const it = pictures.shift();
      if (!it || it.type !== b.type) throw new Error(`l10n: diario/${ch.id}: English ${b.type} where Italian has ${it?.type ?? "no more pictures"}`);
      if (it.type === "img" && b.type === "img") return { ...it, alt: b.alt };
      if (it.type === "gallery" && b.type === "gallery") return { ...it, images: byIndex(`diario/${ch.id}.gallery`, it.images, b.alts, (img, alt) => ({ ...img, alt })) };
    }
    if (b.type === "links") {
      const it = links.shift();
      if (!it || it.type !== "links") throw new Error(`l10n: diario/${ch.id}: English links where Italian has none`);
      return { ...it, items: byIndex(`diario/${ch.id}.links`, it.items, b.labels, (item, label) => ({ ...item, label })) };
    }
    return b as Block;
  });
  if (pictures.length) throw new Error(`l10n: diario/${ch.id}: ${pictures.length} Italian picture(s) not placed in English`);
  return { id: ch.id, data: { ...ch.data, title: en.data.title, summary: en.data.summary, blocks } };
}
