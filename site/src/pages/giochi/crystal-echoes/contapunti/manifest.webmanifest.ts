import { webManifest } from "@factory/common/pwa";
import { APPS, appIcons } from "../../../../lib/apps.ts";

const app = APPS["crystal-echoes"];

export const GET = () =>
  new Response(
    JSON.stringify(
      webManifest({
        name: app.name,
        shortName: app.shortName,
        description: app.description,
        startUrl: app.scope,
        themeColor: app.themeColor,
        backgroundColor: app.backgroundColor,
        icons: appIcons(app),
        orientation: "any",
      }),
    ),
    { headers: { "Content-Type": "application/manifest+json" } },
  );
