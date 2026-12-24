/**
 * Crystal Echoes Community calculator — the page's only script (DECISIONS 2026-12-02).
 * Scoring is lib/crystal-echoes/score.ts; this file draws the board and listens.
 */
import { CARD, GROUPS, isCardId, type CardId } from "../lib/crystal-echoes/cards.ts";
import { canPlace, emptyGrid, scoreCommunity } from "../lib/crystal-echoes/score.ts";
import { boardOf, loadGrids, saveGrids, withBoard, type BoardKey } from "../lib/crystal-echoes/grids.ts";
import { communityLabel } from "../lib/crystal-echoes/ranking.ts";
import { loadPad, padName, savePad } from "../lib/crystal-echoes/pad-state.ts";
import { $, ask, el, enhance, live, saved } from "./ce-ui.ts";

const images = JSON.parse($("ce-card-images").textContent ?? "{}") as Record<CardId, { src: string; srcset: string }>;

const where = (i: number) => `riga ${Math.floor(i / 4) + 1}, colonna ${(i % 4) + 1}`;

// Which Community: "Calcola" on the pad says it (?c=1); otherwise the last one open.
const pad = loadPad();
const asked = new URLSearchParams(location.search).get("c") ?? "";
const fromPad = pad !== null && /^\d+$/.test(asked) && Number(asked) < pad.points.length;
const last = loadGrids().last;
const board: BoardKey = fromPad ? Number(asked) : pad && last !== "free" && last < pad.points.length ? last : "free";
let grid = boardOf(loadGrids(), board);
/** The cell the sheet is editing. */
let selected = 0;
/** The family shown when the sheet opens: the last one used. */
let family = "F";
// Read again before writing: another tab may have saved another Community.
const save = () => saved(saveGrids(withBoard(loadGrids(), board, grid)));

const cells = [...document.querySelectorAll<HTMLButtonElement>(".calc-cell")];
const sheet = $<HTMLDialogElement>("calc-sheet");

function cardImage(id: CardId, sizes: string) {
  const img = el("img", { src: images[id]?.src ?? "", alt: "", width: 201, height: 280, decoding: "async" });
  img.srcset = images[id]?.srcset ?? "";
  img.sizes = sizes;
  return img;
}

function renderBoard() {
  const next = grid.indexOf(null);
  cells.forEach((cell, i) => {
    const id = grid[i];
    if ((cell.dataset.card ?? "") !== (id ?? "")) {
      cell.dataset.card = id ?? "";
      cell.querySelector("img")?.remove();
      cell.querySelector(".calc-cell-name")!.textContent = id ? CARD[id].name : "";
      if (id) cell.prepend(cardImage(id, "(min-width: 52rem) 100px, 22vw"));
    }
    cell.classList.toggle("is-next", i === next);
    cell.setAttribute("aria-label", `${where(i)}: ${id ? CARD[id].name : "vuota"}`);
  });
}

function renderScore() {
  const s = scoreCommunity(grid);
  $("calc-score").textContent = `Punteggio: ${s.total}`;
  $("calc-total").textContent = `Echo ${s.echo} + Armonia ${s.armonia} = ${s.total}`;
  const finfer = $("calc-finfer");
  finfer.hidden = s.finferEcho === null;
  finfer.textContent = s.finferEcho === null ? "" : `Finfer vale Echo ${s.finferEcho} per le altre carte (nel totale conta 4).`;
  $("calc-rows").replaceChildren(...s.cards.map((c) =>
    el("tr", {},
      el("th", { scope: "row" }, c.name, el("br"), el("small", { textContent: where(c.index) })),
      el("td", { textContent: String(c.echo) }),
      el("td", { textContent: String(c.armonia) }),
      el("td", { textContent: c.note }))));
  return s;
}

function render() {
  renderBoard();
  renderScore();
}

/** Fills the sheet with one family's cards, for the selected cell. */
function showFamily(id: string) {
  const group = GROUPS.find((g) => g.id === id);
  if (!group) return;
  family = id;
  $("calc-families").querySelectorAll<HTMLButtonElement>("[data-group]").forEach((b) => {
    b.setAttribute("aria-pressed", String(b.dataset.group === id));
  });
  $("calc-cards").replaceChildren(...group.cards.map((c) => {
    const allowed = canPlace(grid, selected, c.id);
    const b = el("button", { type: "button", className: "calc-card", disabled: !allowed },
      cardImage(c.id, "(min-width: 40rem) 120px, 28vw"), c.name);
    b.dataset.pick = c.id;
    if (grid[selected] === c.id) b.setAttribute("aria-current", "true");
    b.setAttribute("aria-label", `${c.name}, Echo ${c.echo}${c.special ? ", speciale" : ""}${allowed ? "" : " (già nella Comunità)"}: ${c.text}`);
    return el("li", {}, b);
  }));
}

function openSheet(i: number) {
  selected = i;
  const current = grid[i];
  // A card already there: open its own family, so changing it is one tap.
  if (current) family = GROUPS.find((g) => g.cards.some((c) => c.id === current))?.id ?? family;
  $("calc-picker-title").textContent = `Carta per ${where(i)}`;
  $("calc-remove").hidden = !current;
  showFamily(family);
  if (typeof sheet.showModal === "function") sheet.showModal();
  else sheet.setAttribute("open", "");
}
function closeSheet(focus: number) {
  if (typeof sheet.close === "function") sheet.close();
  else sheet.removeAttribute("open");
  cells[focus]?.focus();
}

document.querySelector(".calc-grid")!.addEventListener("click", (e) => {
  const cell = (e.target as HTMLElement).closest<HTMLButtonElement>("[data-cell]");
  if (cell) openSheet(Number(cell.dataset.cell));
});
$("calc-families").addEventListener("click", (e) => {
  const b = (e.target as HTMLElement).closest<HTMLButtonElement>("[data-group]");
  if (b) showFamily(b.dataset.group!);
});
$("calc-cards").addEventListener("click", (e) => {
  const b = (e.target as HTMLElement).closest<HTMLButtonElement>("[data-pick]");
  if (!b || b.disabled || !isCardId(b.dataset.pick)) return;
  const id = b.dataset.pick;
  const at = selected;
  grid[at] = id;
  save();
  render();
  // Focus moves to the next empty cell, so a whole Community goes in quickly.
  const next = grid.indexOf(null);
  closeSheet(next >= 0 ? next : at);
  live(`${CARD[id].name} in ${where(at)}. Punteggio: ${scoreCommunity(grid).total}.`);
});
$("calc-close").addEventListener("click", () => closeSheet(selected));
// A tap on the backdrop closes the sheet too.
sheet.addEventListener("click", (e) => {
  if (e.target === sheet) closeSheet(selected);
});
$("calc-remove").addEventListener("click", () => {
  const id = grid[selected];
  if (!id) return;
  grid[selected] = null;
  save();
  render();
  closeSheet(selected);
  live(`${CARD[id].name} tolta da ${where(selected)}. Punteggio: ${scoreCommunity(grid).total}.`);
});
$("calc-reset").addEventListener("click", async () => {
  if (!grid.some(Boolean)) return;
  if (!(await ask("Svuotare la Comunità?", "Tutte le carte verranno tolte dalla griglia.", "Svuota"))) return;
  grid = emptyGrid();
  save();
  render();
  cells[0].focus();
  live("Comunità vuota. Punteggio: 0.");
});

// "Usa nel segnapunti": only when a score pad exists on this device.
if (pad) {
  const select = $<HTMLSelectElement>("calc-community");
  const names = pad.names.map((_, i) => padName(pad, i));
  select.replaceChildren(...pad.points.map((_, k) => el("option", { value: String(k), textContent: communityLabel(k, names) })));
  if (board !== "free") select.value = String(board);
  $("calc-use").hidden = false;
  // Came from the pad's "Calcola": write and go straight back.
  if (fromPad) $("calc-help").textContent = `${communityLabel(Number(asked), names)}: tocca una casella per metterci (o cambiare) una carta.`;
  if (fromPad) $("calc-write").textContent = "Scrivi e torna al segnapunti";
  $("calc-write").addEventListener("click", () => {
    const current = loadPad() ?? pad;
    const k = Number(select.value);
    if (!(k >= 0 && k < current.points.length)) return;
    const s = scoreCommunity(grid);
    current.points[k] = s.total;
    // The ♛ count is known here: it is what a tie-break would ask.
    current.specials[k] = grid.filter((id) => id && CARD[id].special).length;
    const ok = savePad(current);
    $("calc-written").textContent = ok
      ? `${s.total} punti scritti nella ${communityLabel(k, current.names.map((_, i) => padName(current, i)))}.`
      : "Salvataggio non riuscito.";
    if (ok && fromPad) location.href = $<HTMLAnchorElement>("calc-to-pad").href;
  });
}

// Back button: the browser may show this page as it was left, with old names and cards.
addEventListener("pageshow", (e) => {
  if (e.persisted) location.reload();
});

enhance();
$("ce-calc").hidden = false;
render();
