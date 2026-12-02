/**
 * Crystal Echoes score pad (rulebook p. 12 and p. 14). Pure, no DOM.
 *
 * 3+ players sit in a circle and each Community is SHARED by two neighbours:
 * Community k lies between player k and player k+1 (the last one between the
 * last player and the first), so N players have N Communities and each player
 * has two. A player's score is the lower of their two; the higher one breaks a
 * tie; then fewer special cards (♛) in the lower one; then the tied players all
 * win. When both of a player's Communities give the same points, either is
 * "the lower": the one with fewer specials is used.
 *
 * 2 players (p. 14): one Community each, the highest wins, a tie is a shared win.
 */

export interface PadPlayer {
  name: string;
}

export interface Standing {
  player: number;
  name: string;
  final: number;
  high: number;
  /** Communities (indexes) that give this player's lower score. */
  lowCommunities: number[];
  /** 1 = winner; equal places are shared. */
  place: number;
}

export interface Ranking {
  standings: Standing[];
  winners: number[];
  /** Communities whose ♛ count is needed to settle the first place, and is missing. */
  needSpecials: number[];
  /** Missing Community points: the ranking is not complete yet. */
  incomplete: boolean;
}

/** The two Communities of player `p` (for 2 players, only their own). */
export function communitiesOf(p: number, players: number): number[] {
  if (players === 2) return [p];
  return [(p - 1 + players) % players, p];
}

/** "Comunità Anna – Bruno" (or "Comunità di Anna" with 2 players). */
export function communityLabel(k: number, names: readonly string[]): string {
  if (names.length === 2) return `Comunità di ${names[k]}`;
  return `Comunità ${names[k]} – ${names[(k + 1) % names.length]}`;
}

export const communityCount = (players: number) => players;

export function rank(
  names: readonly string[],
  points: readonly (number | null)[],
  specials: readonly (number | null)[],
): Ranking {
  const n = names.length;
  const incomplete = points.slice(0, communityCount(n)).some((p) => p === null || !Number.isFinite(p));
  const pts = (k: number) => points[k] ?? 0;

  const standings: Standing[] = names.map((name, p) => {
    const mine = communitiesOf(p, n);
    const values = mine.map(pts);
    const final = Math.min(...values);
    const high = Math.max(...values);
    return { player: p, name, final, high, lowCommunities: mine.filter((k) => pts(k) === final), place: 0 };
  });

  const two = n === 2;
  const cmpScore = (a: Standing, b: Standing) => b.final - a.final || (two ? 0 : b.high - a.high);
  const fewestSpecials = (s: Standing) => {
    const known = s.lowCommunities.map((k) => specials[k]).filter((v): v is number => typeof v === "number");
    return known.length ? Math.min(...known) : null;
  };

  standings.sort((a, b) => cmpScore(a, b) || a.player - b.player);

  // Ties on points at the top: the ♛ count decides (3+ players only).
  const top = standings.filter((s) => cmpScore(s, standings[0]) === 0);
  let needSpecials: number[] = [];
  let winners = top.map((s) => s.player);
  if (!two && top.length > 1) {
    needSpecials = [...new Set(top.flatMap((s) => s.lowCommunities))].filter((k) => typeof specials[k] !== "number");
    if (needSpecials.length === 0) {
      const counts = top.map(fewestSpecials) as number[];
      const least = Math.min(...counts);
      winners = top.filter((_, i) => counts[i] === least).map((s) => s.player);
    }
  }

  // Places: winners 1st; everyone else by points, equal points share a place.
  const rest = standings.filter((s) => !winners.includes(s.player));
  const ordered = [...standings.filter((s) => winners.includes(s.player)), ...rest];
  ordered.forEach((s, i) => {
    if (winners.includes(s.player)) s.place = 1;
    else {
      const prev = ordered[i - 1];
      s.place = prev && !winners.includes(prev.player) && cmpScore(prev, s) === 0 ? prev.place : i + 1;
    }
  });

  return { standings: ordered, winners, needSpecials, incomplete };
}
