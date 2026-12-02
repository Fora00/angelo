import { getCollection } from "astro:content";
import { localePath, type Locale } from "./locale.ts";
import { localizeChapter } from "./l10n.ts";

/** The development diary of Crystal Echoes: index and chapters. */
export const diaryPath = (locale: Locale = "it") => localePath("/giochi/crystal-echoes/diario-di-sviluppo/", locale);
export const chapterPath = (id: string, locale: Locale = "it") => localePath(`/giochi/crystal-echoes/diario-di-sviluppo/${id}/`, locale);

/** Chapters in reading order, in `locale`. */
export async function chapters(locale: Locale = "it") {
  const all = (await getCollection("diary")).sort((a, b) => a.data.order - b.data.order);
  return Promise.all(all.map((c) => localizeChapter(c, locale)));
}
