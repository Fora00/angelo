/**
 * Crystal Echoes score pad — the page's only script (DECISIONS 2026-12-02).
 * Rules in lib/crystal-echoes/ranking.ts; state in lib/crystal-echoes/pad-state.ts.
 */
import { rank, communityLabel } from "../lib/crystal-echoes/ranking.ts";
import {
  MAX_PLAYERS, MIN_PLAYERS, NAME_MAX, PAD_KEY, defaultName, loadPad, newPad, padName, resizePad, savePad, type PadState,
} from "../lib/crystal-echoes/pad-state.ts";
import { loadGrids, saveGrids, withoutCommunities } from "../lib/crystal-echoes/grids.ts";
import { $, ask, el, enhance, live, readNumber, saved } from "./ce-ui.ts";

const root = $("ce-pad");
const calcPath = root.dataset.calc ?? "";
let state: PadState = loadPad() ?? newPad();
let built = -1;

const names = () => state.names.map((_, i) => padName(state, i));
const persist = () => saved(savePad(state));
/** The calculator's cards belong to these Communities: they go with the points. */
const clearBoards = () => void saveGrids(withoutCommunities(loadGrids()));

/** Builds the name and point fields; only when the number of players changes, so focus survives typing. */
function build() {
  const n = state.names.length;
  built = n;
  $("pad-count").textContent = `${n} giocatori`;
  (root.querySelector('[data-count="-1"]') as HTMLButtonElement).disabled = n <= MIN_PLAYERS;
  (root.querySelector('[data-count="1"]') as HTMLButtonElement).disabled = n >= MAX_PLAYERS;
  $("pad-mode").textContent = n === 2
    ? "Due giocatori: una Comunità a testa. Scrivi Echo + Armonia."
    : "Ogni Comunità è condivisa da due vicini. Scrivi Echo + Armonia di ognuna.";

  $("pad-names").replaceChildren(...state.names.map((name, i) => {
    const input = el("input", { id: `pad-name-${i}`, type: "text", value: name, maxLength: NAME_MAX, autocomplete: "off", placeholder: defaultName(i) });
    input.dataset.name = String(i);
    return el("li", {}, el("label", { htmlFor: input.id, textContent: `Giocatore ${i + 1}` }), input);
  }));

  $("pad-points").replaceChildren(...state.points.map((p, k) => {
    const input = el("input", {
      id: `pad-pts-${k}`, type: "text", inputMode: "numeric", pattern: "[0-9]*", autocomplete: "off",
      value: p === null ? "" : String(p),
    });
    input.dataset.points = String(k);
    const label = el("label", { htmlFor: input.id });
    label.dataset.community = String(k);
    const calc = el("a", { href: `${calcPath}?c=${k}`, className: "pad-calc", textContent: "Calcola" });
    calc.dataset.calc = String(k);
    return el("li", {}, label, el("div", { className: "pad-field" }, input, calc));
  }));
  labels();
}

/** Texts that depend on the names. */
function labels() {
  const list = names();
  root.querySelectorAll<HTMLLabelElement>("[data-community]").forEach((label) => {
    label.textContent = communityLabel(Number(label.dataset.community), list);
  });
  root.querySelectorAll<HTMLAnchorElement>("[data-calc]").forEach((a) => {
    const k = Number(a.dataset.calc);
    a.setAttribute("aria-label", `Calcola la ${communityLabel(k, list)}`);
  });
}

let lastWinner = "";
function standings() {
  const list = names();
  const r = rank(list, state.points, state.specials);
  const ranking = $("pad-ranking");
  const winner = $("pad-winner");

  // Tie-break on special cards, only when the first place needs it.
  const fieldset = $("pad-specials");
  const needed = r.incomplete ? [] : [...new Set([...r.needSpecials, ...askedSpecials(r)])].sort((a, b) => a - b);
  fieldset.hidden = needed.length === 0;
  const current = [...$("pad-specials-list").querySelectorAll<HTMLInputElement>("input")].map((i) => i.dataset.specials).join();
  if (current !== needed.join()) {
    $("pad-specials-list").replaceChildren(...needed.map((k) => {
      const input = el("input", {
        id: `pad-sp-${k}`, type: "text", inputMode: "numeric", pattern: "[0-9]*", autocomplete: "off",
        value: state.specials[k] === null ? "" : String(state.specials[k]),
      });
      input.dataset.specials = String(k);
      return el("li", {}, el("label", { htmlFor: input.id, textContent: `♛ nella ${communityLabel(k, list)}` }), input);
    }));
  }

  if (r.incomplete) {
    const wrong = [...root.querySelectorAll<HTMLInputElement>("[data-points]")].some((i) => i.value.trim() !== "" && readNumber(i, 9999) === null);
    winner.textContent = wrong ? "Controlla i punti: solo numeri interi, senza spazi." : "Scrivi i punti di tutte le Comunità.";
    ranking.replaceChildren();
    return;
  }
  const winners = r.winners.map((i) => list[i]);
  winner.textContent = r.needSpecials.length
    ? `Pareggio tra ${winners.join(", ")}: servono le carte speciali.`
    : winners.length > 1 ? `Vincono a pari merito: ${winners.join(", ")}!` : `Vince ${winners[0]}!`;
  ranking.replaceChildren(...r.standings.map((s) => {
    const other = state.names.length === 2 ? "" : `l'altra: ${s.high}`;
    return el("li", { className: r.winners.includes(s.player) && !r.needSpecials.length ? "is-winner" : "" },
      el("span", { className: "pad-place", textContent: `${s.place}°` }),
      el("span", { textContent: s.name }),
      el("span", { className: "pad-final" }, `${s.final}`, el("small", { textContent: other || "punti" })));
  }));
  if (winner.textContent !== lastWinner) {
    lastWinner = winner.textContent ?? "";
    live(lastWinner);
  }
}

/** Keep showing the ♛ fields once they were needed and filled, so an answer does not vanish under the cursor. */
function askedSpecials(r: ReturnType<typeof rank>): number[] {
  const top = r.standings.filter((s) => s.final === r.standings[0].final && s.high === r.standings[0].high);
  if (state.names.length === 2 || top.length < 2) return [];
  return top.flatMap((s) => s.lowCommunities);
}

function render() {
  if (built !== state.names.length) build();
  standings();
}

root.addEventListener("click", (e) => {
  const b = (e.target as HTMLElement).closest<HTMLButtonElement>("[data-count]");
  if (!b) return;
  const n = state.names.length + Number(b.dataset.count);
  const hasPoints = state.points.some((p) => p !== null);
  const go = () => {
    state = resizePad(state, n);
    clearBoards();
    persist();
    render();
  };
  if (!hasPoints) return go();
  void (async () => {
    if (await ask("Cambiare il numero di giocatori?", "Le Comunità cambiano: i punti scritti e le carte del calcolatore verranno cancellati. I nomi restano.", "Cambia")) go();
  })();
});

root.addEventListener("input", (e) => {
  const input = e.target as HTMLInputElement;
  if (input.dataset.name) {
    state.names[Number(input.dataset.name)] = input.value.slice(0, NAME_MAX);
    labels();
  } else if (input.dataset.points) {
    state.points[Number(input.dataset.points)] = readNumber(input, 9999);
  } else if (input.dataset.specials) {
    state.specials[Number(input.dataset.specials)] = readNumber(input, 16);
  } else return;
  persist();
  standings();
});

$("pad-new").addEventListener("click", async () => {
  if (!(await ask("Nuova partita?", "I punti e le carte del calcolatore verranno cancellati. I nomi restano.", "Nuova partita"))) return;
  state = { names: state.names, points: state.points.map(() => null), specials: state.specials.map(() => null) };
  clearBoards();
  persist();
  built = -1;
  render();
  live("Nuova partita.");
  $("pad-pts-0").focus();
});

// Back button, or the calculator in another tab: this page may still hold the points
// of before, and the next key typed would write them over the new ones.
function reread() {
  state = loadPad() ?? newPad();
  built = -1;
  render();
}
addEventListener("pageshow", (e) => {
  if (e.persisted) reread();
});
addEventListener("storage", (e) => {
  if (e.key === PAD_KEY) reread();
});

enhance();
root.hidden = false;
render();
