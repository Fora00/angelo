/**
 * SketchINK contapunti: the state and its rules, copied from the Godot app
 * (2–6 players, goal 30 punti Inchiostro, undo, reset, result at the end of the
 * turn). Pure, no DOM: the page and the tests use it.
 */

export const GOAL = 30;
export const MIN_PLAYERS = 2;
export const MAX_PLAYERS = 6;
export const NAME_MAX = 24;

export interface Player {
  name: string;
  score: number;
}

export interface State {
  players: Player[];
  /** Applied changes, newest last, for "Annulla ultimo". */
  history: { player: number; delta: number }[];
  view: "setup" | "game" | "result";
}

export const defaultName = (i: number) => `Giocatore ${i + 1}`;

export function newState(count = MIN_PLAYERS): State {
  return { players: Array.from({ length: count }, () => ({ name: "", score: 0 })), history: [], view: "setup" };
}

/** Changes the number of players, keeping the names already typed. */
export function setCount(state: State, count: number): State {
  const n = Math.min(MAX_PLAYERS, Math.max(MIN_PLAYERS, count));
  const players = Array.from({ length: n }, (_, i) => state.players[i] ?? { name: "", score: 0 });
  return { ...state, players, history: state.history.filter((h) => h.player < n) };
}

export function rename(state: State, i: number, name: string): State {
  const players = state.players.map((p, j) => (j === i ? { ...p, name: name.slice(0, NAME_MAX) } : p));
  return { ...state, players };
}

/** A blank name shows as the default one. */
export const displayName = (state: State, i: number) => state.players[i].name.trim() || defaultName(i);

/** Adds `delta` (negative to remove); a score never goes below 0. */
export function add(state: State, i: number, delta: number): State {
  const p = state.players[i];
  if (!p) return state;
  const score = Math.max(0, p.score + delta);
  const applied = score - p.score;
  if (applied === 0) return state;
  return {
    ...state,
    players: state.players.map((q, j) => (j === i ? { ...q, score } : q)),
    history: [...state.history, { player: i, delta: applied }],
  };
}

export function undo(state: State): State {
  const last = state.history.at(-1);
  if (!last) return state;
  return {
    ...state,
    players: state.players.map((q, j) => (j === last.player ? { ...q, score: Math.max(0, q.score - last.delta) } : q)),
    history: state.history.slice(0, -1),
  };
}

/** Everyone back to 0, names kept. */
export function reset(state: State): State {
  return { ...state, players: state.players.map((p) => ({ ...p, score: 0 })), history: [] };
}

export const goalReached = (state: State) => state.players.some((p) => p.score >= GOAL);

/** Highest score wins; equal highest is a "Parità". */
export function result(state: State): { tie: boolean; players: number[]; score: number } {
  const score = Math.max(...state.players.map((p) => p.score));
  const players = state.players.map((p, i) => (p.score === score ? i : -1)).filter((i) => i >= 0);
  return { tie: players.length > 1, players, score };
}

/** Saved state is untrusted (CONVENTIONS → Remembered details): whitelist and cap it. */
export function parse(raw: unknown): State | null {
  if (!raw || typeof raw !== "object") return null;
  const r = raw as Record<string, unknown>;
  if (!Array.isArray(r.players) || r.players.length < MIN_PLAYERS || r.players.length > MAX_PLAYERS) return null;
  const players: Player[] = [];
  for (const [i, p] of r.players.entries()) {
    if (!p || typeof p !== "object") return null;
    const { name, score } = p as Record<string, unknown>;
    players.push({
      name: typeof name === "string" ? name.slice(0, NAME_MAX) : defaultName(i),
      score: Number.isInteger(score) && (score as number) >= 0 && (score as number) < 10000 ? (score as number) : 0,
    });
  }
  const history = Array.isArray(r.history)
    ? r.history
        .filter((h): h is { player: number; delta: number } =>
          !!h && typeof h === "object" && Number.isInteger((h as { player: unknown }).player)
          && Number.isInteger((h as { delta: unknown }).delta)
          && (h as { player: number }).player >= 0 && (h as { player: number }).player < players.length)
        .slice(-500)
        .map((h) => ({ player: h.player, delta: h.delta }))
    : [];
  const view = r.view === "game" || r.view === "result" ? r.view : "setup";
  return { players, history, view };
}
