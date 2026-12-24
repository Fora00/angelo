/**
 * The calculator's saved boards: one per Community of the score pad, plus a
 * free one for whoever opens the calculator on its own. With a single board, the
 * second "Calcola" of a game opened on the FIRST Community's cards, one tap away
 * from writing its points twice (site review 2026-12-24).
 * Stored values are untrusted: whitelisted and capped.
 */
import { isCardId, type CardId } from "./cards.ts";
import { CELLS, canPlace, emptyGrid } from "./score.ts";
import { MAX_PLAYERS } from "./pad-state.ts";

export const GRIDS_KEY = "pig-crystal-echoes-comunita";
export type Board = (CardId | null)[];
/** A Community's index in the pad, or the free board. */
export type BoardKey = number | "free";

export interface Grids {
  boards: Partial<Record<string, Board>>;
  /** The board shown when the calculator is opened without choosing a Community. */
  last: BoardKey;
}

export const newGrids = (): Grids => ({ boards: {}, last: "free" });

const isKey = (k: unknown): k is BoardKey => k === "free" || (Number.isInteger(k) && (k as number) >= 0 && (k as number) < MAX_PLAYERS);

function parseBoard(raw: unknown): Board | null {
  if (!Array.isArray(raw) || raw.length !== CELLS) return null;
  const grid = raw.map((v) => (isCardId(v) ? v : null));
  // Specials stay unique even if the stored board says otherwise.
  return grid.map((id, i) => (id && !canPlace(grid.slice(0, i), i, id) ? null : id));
}

export function parseGrids(raw: unknown): Grids {
  const out = newGrids();
  if (!raw || typeof raw !== "object") return out;
  const r = raw as { grid?: unknown; boards?: unknown; last?: unknown };
  // Saved before 2026-12-24: a single board.
  const old = parseBoard(r.grid);
  if (old) out.boards.free = old;
  if (r.boards && typeof r.boards === "object") {
    for (const [k, v] of Object.entries(r.boards)) {
      const board = parseBoard(v);
      if (board && isKey(k === "free" ? k : Number(k))) out.boards[k] = board;
    }
  }
  if (isKey(r.last)) out.last = r.last;
  return out;
}

export const boardOf = (g: Grids, key: BoardKey): Board => [...(g.boards[key] ?? emptyGrid())];

export const withBoard = (g: Grids, key: BoardKey, board: Board): Grids => ({ boards: { ...g.boards, [key]: board }, last: key });

/** A new game, or other seats: the pad's Communities are gone, the free board stays. */
export const withoutCommunities = (g: Grids): Grids => ({ boards: g.boards.free ? { free: g.boards.free } : {}, last: "free" });

export function loadGrids(): Grids {
  try {
    return parseGrids(JSON.parse(localStorage.getItem(GRIDS_KEY) ?? "null"));
  } catch {
    return newGrids();
  }
}

export function saveGrids(g: Grids): boolean {
  try {
    localStorage.setItem(GRIDS_KEY, JSON.stringify(g));
    return true;
  } catch {
    return false;
  }
}
