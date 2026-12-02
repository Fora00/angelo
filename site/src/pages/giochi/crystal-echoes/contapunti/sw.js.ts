import { serviceWorkerSource } from "@factory/common/pwa";
import { APPS, ASSET_PATHS } from "../../../../lib/apps.ts";
import { cardImages } from "../../../../lib/crystal-echoes/card-images.ts";

const app = APPS["crystal-echoes"];

export const GET = async () => {
  // The card pictures are not in the HTML (the script loads them): list them here.
  const cards = Object.values(await cardImages()).flatMap((c) => c.urls);
  return new Response(
    serviceWorkerSource({
      cachePrefix: `pig-${app.id}`,
      version: app.version,
      scope: app.scope,
      precache: [...app.pages, ...cards],
      // No data travels over the network: scores live in localStorage. Nothing to bypass.
      bypass: [],
      assetPaths: ASSET_PATHS,
      precacheAssets: true,
    }),
    { headers: { "Content-Type": "text/javascript" } },
  );
};
