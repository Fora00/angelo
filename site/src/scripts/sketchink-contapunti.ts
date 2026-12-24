/**
 * SketchINK contapunti — the page's only script (DECISIONS 2026-12-02).
 * State and rules live in lib/sketchink/scorer.ts; this file draws and listens.
 * Names are inserted as text (textContent / value), never as HTML.
 */
import {
  GOAL, MAX_PLAYERS, MIN_PLAYERS, NAME_MAX,
  add, displayName, goalReached, newState, parse, rename, reset, result, setCount, undo,
  type State,
} from "../lib/sketchink/scorer.ts";
import { startApp } from "./pwa.ts";

const KEY = "pig-sketchink-contapunti";
const STEPS = [-1, 1, 2, 3, 5];

const $ = <T extends HTMLElement = HTMLElement>(id: string) => document.getElementById(id) as T;
/** Properties are DOM properties (`textContent`, `htmlFor`…); a string child is a text node. */
function el<K extends keyof HTMLElementTagNameMap>(tag: K, props: Record<string, unknown> = {}, ...children: (Node | string)[]): HTMLElementTagNameMap[K] {
  const node = document.createElement(tag);
  Object.assign(node, props);
  node.append(...children);
  return node;
}

let saveOk = true;
function load(): State {
  try {
    const raw = localStorage.getItem(KEY);
    return (raw && parse(JSON.parse(raw))) || newState();
  } catch {
    saveOk = false;
    return newState();
  }
}
function save() {
  try {
    localStorage.setItem(KEY, JSON.stringify(state));
  } catch {
    saveOk = false;
  }
  if (!saveOk) $("sk-saved").textContent = "Salvataggio non disponibile: tieni aperta la pagina.";
}

let state = load();
const live = (text: string) => {
  // Re-set so the same sentence twice is announced twice.
  $("sk-live").textContent = "";
  requestAnimationFrame(() => ($("sk-live").textContent = text));
};

function show(view: State["view"], focus = false) {
  state = { ...state, view };
  for (const v of ["setup", "game", "result"] as const) $(`sk-${v}`).hidden = v !== view;
  render();
  save();
  if (focus) {
    const heading = document.querySelector<HTMLElement>(`#sk-${view} h2`);
    heading?.setAttribute("tabindex", "-1");
    heading?.focus();
  }
}

function renderSetup() {
  const n = state.players.length;
  $("sk-count-label").textContent = `${n} giocatori`;
  ($("sk-setup").querySelector('[data-count="-1"]') as HTMLButtonElement).disabled = n <= MIN_PLAYERS;
  ($("sk-setup").querySelector('[data-count="1"]') as HTMLButtonElement).disabled = n >= MAX_PLAYERS;
  const list = $("sk-names");
  // Keep existing inputs (and the caret) when only the count changes.
  while (list.children.length > n) list.lastElementChild!.remove();
  for (let i = list.children.length; i < n; i++) {
    const id = `sk-name-${i}`;
    const input = el("input", { id, type: "text", maxLength: NAME_MAX, autocomplete: "off", placeholder: `Giocatore ${i + 1}` });
    input.dataset.player = String(i);
    list.append(el("li", {},
      el("label", { htmlFor: id, className: "sk-num" }, el("span", { className: "sr-only" }, "Nome del giocatore "), String(i + 1).padStart(2, "0")),
      input));
  }
  // A game under way: "Inizia partita" resumes it, a second button starts from 0.
  const playing = state.players.some((p) => p.score > 0);
  $("sk-start").textContent = playing ? "Torna alla partita" : "Inizia partita";
  $("sk-start-new").hidden = !playing;
  list.querySelectorAll("input").forEach((input, i) => {
    if (document.activeElement !== input) input.value = state.players[i].name;
  });
}

function renderGame() {
  const list = $("sk-players");
  list.replaceChildren(...state.players.map((p, i) => {
    const name = displayName(state, i);
    const pad = el("div", { className: "sk-pad", role: "group" });
    pad.setAttribute("aria-label", `Punti di ${name}`);
    for (const step of STEPS) {
      const b = el("button", {
        type: "button",
        className: `sk-btn ${step < 0 ? "sk-btn--dark" : "sk-btn--light"}`,
        textContent: step < 0 ? `-${-step}` : `+${step}`, // ASCII: the font has no U+2212
        disabled: step < 0 && p.score === 0,
      });
      b.setAttribute("aria-label", `${name}: ${step < 0 ? "togli" : "aggiungi"} ${Math.abs(step)}`);
      b.dataset.player = String(i);
      b.dataset.step = String(step);
      pad.append(b);
    }
    const score = el("p", { className: "sk-score" }, String(p.score), el("small", {}, " / " + GOAL));
    return el("li", { className: `sk-player${p.score >= GOAL ? " is-goal" : ""}` },
      el("div", { className: "sk-player-head" },
        el("div", {},
          el("h3", { className: "sk-player-name", textContent: name }),
          el("p", { className: "sk-left", textContent: p.score >= GOAL ? "Obiettivo raggiunto" : `Mancano ${GOAL - p.score}` })),
        score),
      pad);
  }));
  const goal = $("sk-goal");
  goal.hidden = !goalReached(state);
  goal.textContent = `${GOAL} raggiunti: completa il turno, poi premi Risultato.`;
  ($("sk-undo") as HTMLButtonElement).disabled = state.history.length === 0;
}

function renderResult() {
  const r = result(state);
  const names = r.players.map((i) => displayName(state, i));
  $("sk-winner").textContent = r.tie ? `Parità: ${names.join(", ")} (${r.score})` : `Punteggio più alto: ${names[0]} (${r.score})`;
  const order = state.players.map((p, i) => ({ i, score: p.score })).sort((a, b) => b.score - a.score || a.i - b.i);
  $("sk-ranking").replaceChildren(...order.map(({ i, score }) =>
    el("li", {}, el("span", { textContent: displayName(state, i) }), el("span", { textContent: `${score} punti` }))));
}

function render() {
  if (state.view === "setup") renderSetup();
  if (state.view === "game") renderGame();
  if (state.view === "result") renderResult();
}

/** The native <dialog>, or confirm() where it is missing. */
function ask(title: string, text: string, ok: string): Promise<boolean> {
  const dialog = $<HTMLDialogElement>("sk-confirm");
  if (typeof dialog.showModal !== "function") return Promise.resolve(window.confirm(`${title}\n${text}`));
  $("sk-confirm-title").textContent = title;
  $("sk-confirm-text").textContent = text;
  $("sk-confirm-ok").textContent = ok;
  dialog.returnValue = "";
  dialog.showModal();
  return new Promise((resolve) => dialog.addEventListener("close", () => resolve(dialog.returnValue === "ok"), { once: true }));
}

// Setup
$("sk-setup").addEventListener("click", async (e) => {
  const b = (e.target as HTMLElement).closest<HTMLButtonElement>("[data-count]");
  if (!b) return;
  const n = state.players.length + Number(b.dataset.count);
  // Fewer players mid-game: the last one's points would be gone for good.
  const leaving = state.players.length - 1;
  if (n <= leaving && state.players[leaving].score > 0) {
    const { score } = state.players[leaving];
    if (!(await ask(`Togliere ${displayName(state, leaving)}?`, `${score === 1 ? "Il suo punto verrà cancellato" : `I suoi ${score} punti verranno cancellati`}.`, "Togli"))) return;
  }
  state = setCount(state, n);
  renderSetup();
  save();
});
$("sk-names").addEventListener("input", (e) => {
  const input = e.target as HTMLInputElement;
  state = rename(state, Number(input.dataset.player), input.value);
  save();
});
$("sk-start").addEventListener("click", () => show("game", true));
$("sk-start-new").addEventListener("click", async () => {
  if (!(await ask("Inizia nuova partita?", "Tutti ripartiranno da 0. I nomi resteranno gli stessi.", "Nuova partita"))) return;
  state = reset(state);
  show("game", true);
});

// Game
$("sk-players").addEventListener("click", (e) => {
  const b = (e.target as HTMLElement).closest<HTMLButtonElement>("[data-step]");
  if (!b) return;
  const i = Number(b.dataset.player);
  const before = goalReached(state);
  state = add(state, i, Number(b.dataset.step));
  save();
  renderGame();
  // The list was redrawn: put focus back on the same button.
  ($("sk-players").querySelector(`[data-player="${i}"][data-step="${b.dataset.step}"]`) as HTMLButtonElement | null)?.focus();
  const p = state.players[i];
  live(`${displayName(state, i)}: ${p.score} punti.${!before && goalReached(state) ? ` ${GOAL} raggiunti: completa il turno, poi premi Risultato.` : ""}`);
});
$("sk-undo").addEventListener("click", () => {
  const last = state.history.at(-1);
  if (!last) return;
  state = undo(state);
  save();
  renderGame();
  live(`Annullato. ${displayName(state, last.player)}: ${state.players[last.player].score} punti.`);
  if (!state.history.length) $("sk-result-btn").focus();
});
$("sk-result-btn").addEventListener("click", () => show("result", true));
$("sk-reset").addEventListener("click", async () => {
  if (!(await ask("Azzerare i punteggi?", "Tutti ripartiranno da 0. I nomi resteranno gli stessi.", "Azzera"))) return;
  state = reset(state);
  save();
  renderGame();
  live("Punteggi azzerati.");
});
$("sk-edit").addEventListener("click", () => show("setup", true));

// Result
$("sk-back").addEventListener("click", () => show("game", true));
$("sk-new").addEventListener("click", async () => {
  if (!(await ask("Inizia nuova partita?", "Tutti ripartiranno da 0. I nomi resteranno gli stessi.", "Nuova partita"))) return;
  state = reset(state);
  show("game", true);
  live("Nuova partita: tutti a 0.");
});

// Enhanced: hide the no-JS note, show the saved view.
document.querySelector<HTMLElement>("[data-nojs]")!.hidden = true;
show(state.view);
startApp();
