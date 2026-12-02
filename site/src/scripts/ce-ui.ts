/**
 * Small DOM helpers for the two Crystal Echoes tools. A string child is a TEXT
 * node: nothing a player typed is ever parsed as HTML.
 */
import { startApp } from "./pwa.ts";

export const $ = <T extends HTMLElement = HTMLElement>(id: string) => document.getElementById(id) as T;

/** Properties are DOM properties (`textContent`, `htmlFor`, `disabled`…), set as such. */
export function el<K extends keyof HTMLElementTagNameMap>(
  tag: K,
  props: Record<string, unknown> = {},
  ...children: (Node | string)[]
): HTMLElementTagNameMap[K] {
  const node = document.createElement(tag);
  Object.assign(node, props);
  node.append(...children);
  return node;
}

export function live(text: string) {
  const region = $("ce-live");
  region.textContent = "";
  requestAnimationFrame(() => (region.textContent = text));
}

/** The native <dialog>, or confirm() where it is missing. */
export function ask(title: string, text: string, ok: string): Promise<boolean> {
  const dialog = $<HTMLDialogElement>("ce-confirm");
  if (typeof dialog.showModal !== "function") return Promise.resolve(window.confirm(`${title}\n${text}`));
  $("ce-confirm-title").textContent = title;
  $("ce-confirm-text").textContent = text;
  $("ce-confirm-ok").textContent = ok;
  dialog.returnValue = "";
  dialog.showModal();
  return new Promise((resolve) => dialog.addEventListener("close", () => resolve(dialog.returnValue === "ok"), { once: true }));
}

export function saved(ok: boolean) {
  if (!ok) $("ce-saved").textContent = "Salvataggio non disponibile: tieni aperta la pagina.";
}

export function enhance() {
  document.querySelector<HTMLElement>("[data-nojs]")!.hidden = true;
  startApp();
}

/** A number typed in a field, or null when it is empty or not a whole number ≥ 0. */
export function readNumber(input: HTMLInputElement, max: number): number | null {
  const v = input.value.trim();
  if (!/^\d+$/.test(v)) return null;
  const n = Number(v);
  return n <= max ? n : null;
}
