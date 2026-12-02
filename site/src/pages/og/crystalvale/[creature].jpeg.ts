import type { APIRoute, GetStaticPaths } from "astro";
import { getCollection } from "astro:content";
import { renderOg, ogResponse } from "../../../lib/og.ts";

/** One OG card per creature of Crystalvale, from its illustration. */
function sourcePath(image: unknown): string {
  const fsPath = (image as { fsPath?: unknown }).fsPath;
  if (typeof fsPath !== "string") {
    throw new Error("Creature image has no `fsPath`: Astro's image shape changed, update this endpoint.");
  }
  return fsPath;
}

export const getStaticPaths: GetStaticPaths = async () =>
  (await getCollection("creatures")).map((creature) => ({
    params: { creature: creature.id },
    props: { source: sourcePath(creature.data.image) },
  }));

export const GET: APIRoute = async ({ props }) =>
  ogResponse(await renderOg((props as { source: string }).source));
