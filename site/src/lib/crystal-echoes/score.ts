/**
 * Crystal Echoes: the points of one Community (a 4×4 grid), Echo + Armonia.
 * Pure TypeScript, no DOM: the calculator page and `node --test` both run it.
 *
 * Rules applied (rulebook pages in brackets):
 * - Choices ("Scegli una famiglia / riga / diagonale / un Echo") always take
 *   the option worth the MOST Armonia [p. 5]; they are computed, not asked.
 * - Adjacency [p. 5, 19]: ✦ orthogonal (4), ✕ diagonal (4), ✸ both (8).
 * - Zones [p. 6, figure]: "lato" = the whole outer ring (12 cells, corners
 *   included); "centro" = the middle 2×2; "angoli" = the 4 corners;
 *   "diagonali" = the two main diagonals. Byte's first/last row = top/bottom
 *   row [p. 15].
 * - Multi-family cards count for each of their families; Glisper for all four
 *   [p. 4]. Stecco: each multi-family card in its line counts as ONE of its
 *   families, chosen to make 3 different ones if possible [p. 17].
 * - Finfer [p. 15]: one Echo from 4 to 16, chosen for the Community's highest
 *   total, is the Echo every Finfer has for every ability (its own included);
 *   in the Community's Echo total Finfer still counts 4. With two Finfers the
 *   choice is one shared value (the card text would let them disagree; the
 *   best total never needs that).
 * - S-NA1L [p. 18]: the largest orthogonally connected region of the chosen
 *   family, anywhere in the Community (it need not include S-NA1L).
 *
 * Literal readings of ambiguous texts (listed in DECISIONS too):
 * - Rozea: the table value is per Rozea card (its printed max 23 = 5 + 18
 *   only works per card). 7 or more Rozea: the table has no row, so +0.
 * - "Carte in questa riga/colonna" (Lizz, Kurma, Stecco, Sterco, Byte, Ulisse,
 *   Sid, Calia) include the card itself; "altre" (Dummy, Sophion) excludes it.
 *   Counts of names (Kelvin, Glisper) and of Echo values (Radikan) include it.
 * - Otto / Sophion "5 carte", "altre 8": at least that many.
 * - Morph "carte non Morph al centro ottengono il massimo punteggio": a card in
 *   one of the 4 centre cells whose Echo + Armonia equals its printed max.
 * - Venomea copies the final Armonia of the best ✸ non-special, non-Venomea
 *   neighbour (Morph's bonus included).
 * - Stecco's end-of-game move (even outside the grid, p. 17) is not modelled:
 *   place Stecco where it ends up; a fifth card outside the 4×4 is not supported.
 */
import { CARD, FAMILIES, FAMILY_NAMES, type Card, type CardId, type Family } from "./cards.ts";

export type Grid = readonly (CardId | null)[];

export const SIZE = 4;
export const CELLS = SIZE * SIZE;

export interface CardScore {
  index: number;
  id: CardId;
  name: string;
  echo: number;
  armonia: number;
  max: number;
  /** How the Armonia came about, in Italian, for the breakdown. */
  note: string;
}

export interface CommunityScore {
  echo: number;
  armonia: number;
  total: number;
  cards: CardScore[];
  /** The Echo chosen for Finfer, when the Community has one. */
  finferEcho: number | null;
}

const row = (i: number) => Math.floor(i / SIZE);
const col = (i: number) => i % SIZE;
const at = (r: number, c: number) => (r >= 0 && r < SIZE && c >= 0 && c < SIZE ? r * SIZE + c : -1);

const ORTHO = [[-1, 0], [1, 0], [0, -1], [0, 1]] as const;
const DIAG = [[-1, -1], [-1, 1], [1, -1], [1, 1]] as const;
const around = (i: number, deltas: readonly (readonly [number, number])[]) =>
  deltas.map(([dr, dc]) => at(row(i) + dr, col(i) + dc)).filter((j) => j >= 0);

export const orthogonal = (i: number) => around(i, ORTHO);
export const diagonal = (i: number) => around(i, DIAG);
export const adjacent = (i: number) => around(i, [...ORTHO, ...DIAG]);

export const ROWS = [0, 1, 2, 3].map((r) => [0, 1, 2, 3].map((c) => r * SIZE + c));
export const COLS = [0, 1, 2, 3].map((c) => [0, 1, 2, 3].map((r) => r * SIZE + c));
export const DIAGONALS = [[0, 5, 10, 15], [3, 6, 9, 12]];
export const CORNERS = [0, 3, 12, 15];
export const CENTRE = [5, 6, 9, 10];
export const isSide = (i: number) => row(i) === 0 || row(i) === SIZE - 1 || col(i) === 0 || col(i) === SIZE - 1;

const ROZEA = [0, 7, 13, 15, 18, 15, 13];

/** Everything an ability may look at, for one choice of Finfer's Echo. */
class Ctx {
  readonly cards: (Card | null)[];
  readonly finferEcho: number;
  constructor(grid: Grid, finferEcho: number) {
    this.finferEcho = finferEcho;
    this.cards = Array.from({ length: CELLS }, (_, i) => (grid[i] ? CARD[grid[i] as CardId] : null));
  }
  card(i: number) { return this.cards[i]; }
  filled(cells: readonly number[]) { return cells.filter((j) => this.cards[j]); }
  /** The Echo abilities see: Finfer's is the chosen one. */
  echo(i: number) {
    const c = this.cards[i];
    if (!c) return 0;
    return c.id === "finfer" ? this.finferEcho : c.echo;
  }
  has(i: number, f: Family) { return this.cards[i]?.families.includes(f) ?? false; }
  special(i: number) { return this.cards[i]?.special ?? false; }
  all() { return this.filled([...Array(CELLS).keys()]); }
  count(cells: readonly number[], test: (j: number) => boolean) { return cells.filter((j) => this.cards[j] && test(j)).length; }
}

type Ability = (ctx: Ctx, i: number) => { armonia: number; note: string };

const fam = (f: Family) => FAMILY_NAMES[f];
/** The family (first in F, O, R, V order on a tie) with the most `score`. */
function bestFamily(score: (f: Family) => number): [Family, number] {
  let best: [Family, number] = ["F", -Infinity];
  for (const f of FAMILIES) {
    const s = score(f);
    if (s > best[1]) best = [f, s];
  }
  return best;
}

/** Can 3 cards of `cells` be given 3 different families, one each? (Stecco, p. 17) */
function threeFamilies(ctx: Ctx, cells: readonly number[]): boolean {
  const sets = ctx.filled(cells).map((j) => ctx.card(j)!.families);
  for (let a = 0; a < sets.length; a++)
    for (let b = a + 1; b < sets.length; b++)
      for (let c = b + 1; c < sets.length; c++)
        for (const x of sets[a]) for (const y of sets[b]) for (const z of sets[c])
          if (x !== y && y !== z && x !== z) return true;
  return false;
}

function largestRegion(ctx: Ctx, f: Family): number {
  const seen = new Set<number>();
  let best = 0;
  for (let i = 0; i < CELLS; i++) {
    if (seen.has(i) || !ctx.has(i, f)) continue;
    let size = 0;
    const stack = [i];
    seen.add(i);
    while (stack.length) {
      const j = stack.pop()!;
      size++;
      for (const k of orthogonal(j)) if (!seen.has(k) && ctx.has(k, f)) { seen.add(k); stack.push(k); }
    }
    best = Math.max(best, size);
  }
  return best;
}

const lineHas = (ctx: Ctx, cells: readonly number[], test: (j: number) => boolean, n: number) => ctx.count(cells, test) >= n;

const ABILITIES: Record<CardId, Ability> = {
  byte: (ctx, i) => {
    const side = isSide(i) ? 5 : 0;
    let best = { pts: -1, a: "F" as Family, b: "O" as Family, na: 0, nb: 0 };
    for (const a of FAMILIES) for (const b of FAMILIES) {
      if (a === b) continue;
      const na = ctx.count(ROWS[0], (j) => ctx.has(j, a));
      const nb = ctx.count(ROWS[SIZE - 1], (j) => ctx.has(j, b));
      if (2 * (na + nb) > best.pts) best = { pts: 2 * (na + nb), a, b, na, nb };
    }
    return {
      armonia: side + best.pts,
      note: `${side ? "lato +5 · " : ""}prima riga ${fam(best.a)} ${best.na}×2 · ultima riga ${fam(best.b)} ${best.nb}×2`,
    };
  },
  maxwell: (ctx, i) => {
    const near = ctx.filled(orthogonal(i)).filter((j) => !ctx.special(j));
    const pts = near.reduce((s, j) => s + Math.max(0, 10 - ctx.echo(j)), 0);
    return { armonia: pts, note: near.length ? `adiacenti: ${near.map((j) => `10−${ctx.echo(j)}`).join(" ")}` : "nessuna adiacente" };
  },
  dummy: (ctx, i) => {
    const corner = CORNERS.includes(i) ? 6 : 0;
    const line = [...ROWS[row(i)], ...COLS[col(i)]].filter((j) => j !== i);
    const [f, n] = bestFamily((f) => ctx.count(line, (j) => ctx.has(j, f)));
    return { armonia: corner + 2 * n, note: `${corner ? "angolo +6 · " : ""}${fam(f)} in riga e colonna ${n}×2` };
  },
  otto: (ctx, i) => {
    const centre = CENTRE.includes(i) ? 6 : 0;
    const [f, n] = bestFamily((f) => new Set(ctx.all().filter((j) => ctx.has(j, f)).map((j) => ctx.card(j)!.id)).size);
    const bonus = n >= 5 ? 10 : 0;
    return { armonia: centre + bonus, note: `${centre ? "centro +6 · " : ""}${fam(f)}: ${n} nomi diversi${bonus ? " +10" : ""}` };
  },
  bulbo: (ctx, i) => {
    const [f, n] = bestFamily((f) => ctx.count(adjacent(i), (j) => ctx.has(j, f)));
    return { armonia: 2 * n, note: `${fam(f)} adiacenti ${n}×2` };
  },
  sophion: (ctx, i) => {
    const n = ctx.count(ctx.all(), (j) => j !== i && ctx.has(j, "F"));
    return { armonia: n >= 8 ? 35 : 0, note: `altre Ferrambrati: ${n}${n >= 8 ? " +35" : " (servono 8)"}` };
  },
  rozea: (ctx) => {
    const n = ctx.count(ctx.all(), (j) => ctx.card(j)!.id === "rozea");
    return { armonia: ROZEA[n] ?? 0, note: `${n} Rozea` };
  },
  sterco: (ctx) => {
    let best = { pts: 0, f: "F" as Family, line: "riga 1" };
    for (const f of FAMILIES) {
      [...ROWS, ...COLS].forEach((cells, k) => {
        const pts = 3 * ctx.count(cells, (j) => ctx.has(j, f));
        if (pts > best.pts) best = { pts, f, line: k < SIZE ? `riga ${k + 1}` : `colonna ${k - SIZE + 1}` };
      });
    }
    return { armonia: best.pts, note: `${fam(best.f)} in ${best.line} ${best.pts / 3}×3` };
  },
  stecco: (ctx, i) => {
    const r = threeFamilies(ctx, ROWS[row(i)]);
    const c = threeFamilies(ctx, COLS[col(i)]);
    return { armonia: r || c ? 14 : 0, note: r ? "3 famiglie in riga +14" : c ? "3 famiglie in colonna +14" : "meno di 3 famiglie" };
  },
  morph: (ctx, i) => {
    let best = { pts: 0, f: "F" as Family, d: 0 };
    for (const f of FAMILIES) DIAGONALS.forEach((cells, d) => {
      const pts = 2 * ctx.count(cells, (j) => ctx.has(j, f));
      if (pts > best.pts) best = { pts, f, d };
    });
    // The centre bonus needs the other cards' final points: added in a later pass.
    void i;
    return { armonia: best.pts, note: `${fam(best.f)} in diagonale ${best.d + 1} ${best.pts / 2}×2` };
  },
  venomea: () => ({ armonia: 0, note: "" }), // computed after the others
  rubelia: (ctx) => {
    const n = ctx.count(ctx.all(), (j) => ctx.has(j, "R"));
    return { armonia: 3 * n, note: `Rubisciame ${n}×3` };
  },
  leon: (ctx, i) => {
    const fams = new Set(ctx.filled(diagonal(i)).flatMap((j) => ctx.card(j)!.families));
    return { armonia: 3 * fams.size, note: `famiglie in diagonale ${fams.size}×3` };
  },
  geko: (ctx, i) => {
    const echoes = ctx.filled(adjacent(i)).filter((j) => !ctx.special(j)).map((j) => ctx.echo(j));
    const pts = echoes.length ? Math.max(...echoes) : 0;
    return { armonia: pts, note: echoes.length ? `Echo più alto adiacente ${pts}` : "nessuna adiacente" };
  },
  lizz: (ctx, i) => {
    const sum = (cells: readonly number[]) => ctx.filled(cells).reduce((s, j) => s + ctx.echo(j), 0);
    const r = sum(ROWS[row(i)]);
    const c = sum(COLS[col(i)]);
    return { armonia: (r >= 22 ? 9 : 0) + (c >= 22 ? 9 : 0), note: `Echo riga ${r}, colonna ${c}` };
  },
  soggy: (ctx) => {
    const n = ctx.count(CORNERS, (j) => ctx.echo(j) >= 8);
    return { armonia: 4 * n, note: `angoli con Echo 8+ ${n}×4` };
  },
  leviathan: () => ({ armonia: 0, note: "nessuna abilità" }),
  yumenyx: (ctx) => {
    const n = ctx.count(ctx.all(), (j) => !ctx.has(j, "O"));
    return { armonia: 0 - n, note: `non Ombrosquame ${n}×−1` };
  },
  sid: (ctx) => {
    const ok = (cells: readonly number[]) => ctx.filled(cells).length === SIZE && new Set(cells.map((j) => ctx.echo(j))).size === SIZE;
    const r = ROWS.some(ok);
    const c = COLS.some(ok);
    return { armonia: (r ? 9 : 0) + (c ? 9 : 0), note: `riga con 4 Echo diversi: ${r ? "sì" : "no"} · colonna: ${c ? "sì" : "no"}` };
  },
  calia: (ctx) => {
    const ok = (cells: readonly number[]) => {
      const counts = new Map<number, number>();
      for (const j of ctx.filled(cells)) counts.set(ctx.echo(j), (counts.get(ctx.echo(j)) ?? 0) + 1);
      return [...counts.values()].some((n) => n >= 3);
    };
    const r = ROWS.some(ok);
    const c = COLS.some(ok);
    return { armonia: (r ? 8 : 0) + (c ? 8 : 0), note: `riga con 3 Echo uguali: ${r ? "sì" : "no"} · colonna: ${c ? "sì" : "no"}` };
  },
  ruth: (ctx, i) => {
    const n = ctx.count(adjacent(i), (j) => ctx.echo(j) <= 7);
    return { armonia: 2 * n, note: `adiacenti con Echo 7 o meno ${n}×2` };
  },
  finfer: (ctx) => {
    const counts = DIAGONALS.map((cells) => new Set(ctx.filled(cells).map((j) => ctx.echo(j))).size);
    const d = counts[1] > counts[0] ? 1 : 0;
    return { armonia: 4 * counts[d], note: `Echo diversi in diagonale ${d + 1} ${counts[d]}×4 · Echo scelto ${ctx.finferEcho}` };
  },
  silvia: (ctx, i) => {
    const counts = new Map<number, number>();
    for (const j of ctx.filled(adjacent(i))) counts.set(ctx.echo(j), (counts.get(ctx.echo(j)) ?? 0) + 1);
    let best: [number, number] = [0, 0];
    for (const [echo, n] of counts) if (n > best[1]) best = [echo, n];
    return { armonia: 3 * best[1], note: best[1] ? `adiacenti con Echo ${best[0]} ${best[1]}×3` : "nessuna adiacente" };
  },
  radikan: (ctx) => {
    const n = new Set(ctx.all().map((j) => ctx.echo(j))).size;
    return { armonia: 4 * n, note: `Echo diversi ${n}×4` };
  },
  kelvin: (ctx) => {
    const [f, n] = bestFamily((f) => new Set(ctx.all().filter((j) => ctx.has(j, f)).map((j) => ctx.card(j)!.id)).size);
    return { armonia: 2 * n, note: `${fam(f)} con nomi diversi ${n}×2` };
  },
  kurma: (ctx, i) => {
    const r = lineHas(ctx, ROWS[row(i)], (j) => ctx.echo(j) >= 8, 3);
    const c = lineHas(ctx, COLS[col(i)], (j) => ctx.echo(j) >= 8, 3);
    return { armonia: (r ? 8 : 0) + (c ? 8 : 0), note: `3 carte Echo 8+ in riga: ${r ? "sì" : "no"} · in colonna: ${c ? "sì" : "no"}` };
  },
  "s-na1l": (ctx) => {
    const [f, n] = bestFamily((f) => largestRegion(ctx, f));
    return { armonia: n, note: `regione ${fam(f)} di ${n}` };
  },
  kalsifer: (ctx) => {
    const counts = new Map<CardId, number>();
    for (const j of ctx.all()) counts.set(ctx.card(j)!.id, (counts.get(ctx.card(j)!.id) ?? 0) + 1);
    const pairs = [...counts.values()].reduce((s, n) => s + Math.floor(n / 2), 0);
    return { armonia: 3 * pairs, note: `coppie con lo stesso nome ${pairs}×3` };
  },
  ulisse: (ctx) => {
    const [f, pts] = bestFamily((f) => (ROWS.every((cells) => ctx.count(cells, (j) => ctx.has(j, f)) > 0) ? 9 : 0)
      + (COLS.every((cells) => ctx.count(cells, (j) => ctx.has(j, f)) > 0) ? 9 : 0));
    return { armonia: pts, note: pts ? `${fam(f)} in ogni ${pts === 18 ? "riga e colonna" : "riga o colonna"} +${pts}` : "nessuna famiglia in ogni riga o colonna" };
  },
  "krass-e-buzz": (ctx, i) => {
    const echoes = ctx.filled(orthogonal(i)).filter((j) => !ctx.special(j)).map((j) => ctx.echo(j));
    const pts = echoes.length ? Math.min(...echoes) : 0;
    return { armonia: pts, note: echoes.length ? `Echo più basso adiacente ${pts}` : "nessuna adiacente" };
  },
  glisper: (ctx) => {
    const n = new Set(ctx.all().map((j) => ctx.card(j)!.id)).size;
    return { armonia: n, note: `nomi diversi ${n}` };
  },
};

function scoreWith(grid: Grid, finferEcho: number): CommunityScore {
  const ctx = new Ctx(grid, finferEcho);
  const filled = ctx.all();
  const result = new Map<number, CardScore>();
  for (const i of filled) {
    const c = ctx.card(i)!;
    const { armonia, note } = ABILITIES[c.id](ctx, i);
    result.set(i, { index: i, id: c.id, name: c.name, echo: c.echo, armonia, max: c.max, note });
  }

  const venomea = () => {
    for (const i of filled) {
      if (ctx.card(i)!.id !== "venomea") continue;
      let best: CardScore | null = null;
      for (const j of ctx.filled(adjacent(i))) {
        const c = ctx.card(j)!;
        if (c.special || c.id === "venomea") continue;
        const s = result.get(j)!;
        if (!best || s.armonia > best.armonia) best = s;
      }
      const s = result.get(i)!;
      s.armonia = best ? Math.max(0, best.armonia) : 0;
      s.note = best ? `copia ${best.name} (${best.armonia})` : "nessuna adiacente da copiare";
    }
  };
  const morph = () => {
    const atMax = CENTRE.filter((j) => {
      const s = result.get(j);
      return s && s.id !== "morph" && s.echo + s.armonia === s.max;
    });
    for (const i of filled) {
      if (ctx.card(i)!.id !== "morph") continue;
      const s = result.get(i)!;
      const base = ABILITIES.morph(ctx, i);
      const bonus = atMax.length >= 2 ? 8 : 0;
      s.armonia = base.armonia + bonus;
      s.note = `${base.note} · al centro al massimo: ${atMax.length}${bonus ? " +8" : ""}`;
    }
  };
  // Venomea copies Morph and Morph looks at Venomea: base → copy → bonus → copy
  // again settles it (a Venomea copying Morph can never itself reach its max).
  venomea();
  morph();
  venomea();

  const cards = [...result.values()].sort((a, b) => a.index - b.index);
  const echo = cards.reduce((s, c) => s + c.echo, 0);
  const armonia = cards.reduce((s, c) => s + c.armonia, 0);
  return { echo, armonia, total: echo + armonia, cards, finferEcho: null };
}

/** The Community's points, every choice taken for the most Armonia. */
export function scoreCommunity(grid: Grid): CommunityScore {
  if (!grid.includes("finfer")) return scoreWith(grid, 4);
  let best: CommunityScore | null = null;
  for (let e = 4; e <= 16; e++) {
    const s = scoreWith(grid, e);
    if (!best || s.total > best.total) best = { ...s, finferEcho: e };
  }
  return best!;
}

/** Specials are unique per Community (p. 3): may `id` go in `index`? */
export function canPlace(grid: Grid, index: number, id: CardId): boolean {
  if (!CARD[id].special) return true;
  return !grid.some((g, j) => j !== index && g === id);
}

export const emptyGrid = (): (CardId | null)[] => Array.from({ length: CELLS }, () => null);
