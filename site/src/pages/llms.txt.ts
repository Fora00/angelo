import type { APIRoute } from "astro";
import { getCollection } from "astro:content";
import { llmsTxt } from "@factory/common";
import { site } from "../site.config.ts";
import { url } from "../lib/path.ts";
import { creatures, creaturePath, worldPath } from "../lib/crystalvale.ts";
import { frontmatter as world } from "../content/pages/crystalvale.md";
import { frontmatter as learn } from "../content/pages/impara-a-giocare.md";
import { frontmatter as diary } from "../content/pages/diario.md";
import { chapters, chapterPath, diaryPath } from "../lib/diary.ts";

export const GET: APIRoute = async () => {
  const games = (await getCollection("games"))
    .filter((game) => !game.data.noindex)
    .sort((a, b) => a.data.order - b.data.order);
  const crystalvale = await creatures();
  const diaryChapters = await chapters();

  return new Response(
    llmsTxt({
      config: site,
      sections: [
        {
          title: "Studio",
          links: [{ title: site.name, path: url("/"), summary: site.description }],
        },
        {
          title: "Giochi",
          links: games.map((game) => ({
            title: game.data.title,
            path: url(`/giochi/${game.id}/`),
            summary: game.data.summary,
          })),
        },
        {
          title: "Crystal Echoes: come si gioca e il mondo di Crystalvale",
          links: [
            {
              title: `${learn.title} a Crystal Echoes`,
              path: url("/giochi/crystal-echoes/impara-a-giocare/"),
              summary: learn.summary,
            },
            { title: world.title, path: worldPath(), summary: world.summary },
            ...crystalvale.map((creature) => ({
              title: creature.data.title,
              path: creaturePath(creature.id),
              summary: creature.data.summary,
            })),
          ],
        },
        {
          title: `${diary.title} di Crystal Echoes`,
          links: [
            { title: diary.title, path: diaryPath(), summary: diary.summary },
            ...diaryChapters.map((chapter) => ({
              title: `${chapter.data.order}. ${chapter.data.title}`,
              path: chapterPath(chapter.id),
              summary: chapter.data.summary,
            })),
          ],
        },
      ],
    }),
    { headers: { "Content-Type": "text/plain; charset=utf-8" } },
  );
};
