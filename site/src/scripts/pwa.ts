/**
 * The score apps as PWAs: registers the worker named on <body data-sw> (only in
 * production builds, see BaseLayout) and drives the "Installa" box rendered by
 * AppInstall.astro. Everything degrades to nothing where the browser lacks it.
 */
import { canInstall, captureInstallPrompt, isIos, isStandalone, onInstallChange, promptInstall, registerServiceWorker } from "@factory/common/pwa-client";

export function startApp() {
  const { sw, swScope } = document.body.dataset;
  if (sw && swScope) void registerServiceWorker(sw, swScope);

  const box = document.querySelector<HTMLElement>("[data-install]");
  if (!box || isStandalone()) return;
  const button = box.querySelector<HTMLButtonElement>("button")!;
  const ios = box.querySelector<HTMLElement>("[data-install-ios]")!;
  const update = () => {
    const prompt = canInstall();
    button.hidden = !prompt;
    ios.hidden = prompt || !isIos();
    box.hidden = button.hidden && ios.hidden;
  };
  captureInstallPrompt();
  onInstallChange(update);
  button.addEventListener("click", () => void promptInstall());
  update();
}
