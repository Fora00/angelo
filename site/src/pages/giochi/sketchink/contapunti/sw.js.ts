import { serviceWorkerSource } from "@factory/common/pwa";
import { APPS, ASSET_PATHS } from "../../../../lib/apps.ts";

const app = APPS.sketchink;

export const GET = () =>
  new Response(
    serviceWorkerSource({
      cachePrefix: `pig-${app.id}`,
      version: app.version,
      scope: app.scope,
      precache: app.pages,
      // No data travels over the network: scores live in localStorage. Nothing to bypass.
      bypass: [],
      assetPaths: ASSET_PATHS,
      precacheAssets: true,
    }),
    { headers: { "Content-Type": "text/javascript" } },
  );
