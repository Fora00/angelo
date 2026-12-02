/**
 * The score pad's saved state, shared by the pad and the Community calculator
 * ("Usa nel segnapunti"). Stored values are untrusted: whitelisted and capped.
 */
export const PAD_KEY = "pig-crystal-echoes-segnapunti";
export const MIN_PLAYERS = 2;
export const MAX_PLAYERS = 10;
export const NAME_MAX = 24;

export interface PadState {
  names: string[];
  /** Points of Community k (between player k and k+1; with 2 players, player k's own). */
  points: (number | null)[];
  /** ♛ cards in Community k, asked only for a tie. */
  specials: (number | null)[];
}

export const defaultName = (i: number) => `Giocatore ${i + 1}`;

export function newPad(players = 3): PadState {
  return {
    // Empty: the field shows "Giocatore N" as a placeholder, nothing to delete first.
    names: Array.from({ length: players }, () => ""),
    points: Array.from({ length: players }, () => null),
    specials: Array.from({ length: players }, () => null),
  };
}

const num = (v: unknown, max: number) => (Number.isInteger(v) && (v as number) >= 0 && (v as number) <= max ? (v as number) : null);

export function parsePad(raw: unknown): PadState | null {
  if (!raw || typeof raw !== "object") return null;
  const r = raw as Record<string, unknown>;
  if (!Array.isArray(r.names) || r.names.length < MIN_PLAYERS || r.names.length > MAX_PLAYERS) return null;
  const n = r.names.length;
  const names = r.names.map((v, i) => (typeof v === "string" ? v.slice(0, NAME_MAX) : defaultName(i)));
  const list = (v: unknown, max: number) => Array.from({ length: n }, (_, k) => (Array.isArray(v) ? num(v[k], max) : null));
  return { names, points: list(r.points, 9999), specials: list(r.specials, 16) };
}

/** Changes the number of players, keeping what was typed for the first ones. */
export function resizePad(s: PadState, players: number): PadState {
  const n = Math.min(MAX_PLAYERS, Math.max(MIN_PLAYERS, players));
  const keep = <T,>(list: T[], fill: (i: number) => T) => Array.from({ length: n }, (_, i) => (i < list.length ? list[i] : fill(i)));
  // Communities depend on who sits next to whom: changing the count clears them.
  const sameSeats = n === s.names.length;
  return {
    names: keep(s.names, () => ""),
    points: sameSeats ? s.points : Array.from({ length: n }, () => null),
    specials: sameSeats ? s.specials : Array.from({ length: n }, () => null),
  };
}

export function loadPad(): PadState | null {
  try {
    const raw = localStorage.getItem(PAD_KEY);
    return raw ? parsePad(JSON.parse(raw)) : null;
  } catch {
    return null;
  }
}

export function savePad(s: PadState): boolean {
  try {
    localStorage.setItem(PAD_KEY, JSON.stringify(s));
    return true;
  } catch {
    return false;
  }
}

export const padName = (s: PadState, i: number) => s.names[i].trim() || defaultName(i);
