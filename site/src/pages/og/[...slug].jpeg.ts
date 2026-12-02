import type { APIRoute, GetStaticPaths } from "astro";
import { getCollection } from "astro:content";
import { renderOg, ogResponse } from "../../lib/og.ts";

/**
 * One OG card per game, composed from its own cover art.
 *
 * Content-collection images carry an `fsPath` at runtime, but Astro does not
 * expose it on the public `image()` output type. Narrow cast plus a runtime
 * guard, so if a future Astro drops the property this fails at build with a
 * readable message instead of handing sharp `undefined`.
 */
function sourcePath(cover: unknown): string {
  const fsPath = (cover as { fsPath?: unknown }).fsPath;
  if (typeof fsPath !== "string") {
    throw new Error(
      "Cover image has no `fsPath`. Astro's content-collection image shape " +
        "changed — the OG endpoint needs updating.",
    );
  }
  return fsPath;
}

export const getStaticPaths: GetStaticPaths = async () => {
  const games = await getCollection("games");
  return games.map((game) => ({
    params: { slug: game.id },
    props: { source: sourcePath(game.data.cover) },
  }));
};

export const GET: APIRoute = async ({ props }) =>
  ogResponse(await renderOg((props as { source: string }).source));
