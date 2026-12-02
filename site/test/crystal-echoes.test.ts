// Hand-computed Communities, one or more per card. Cells are numbered
// row * 4 + column (0 = top left, 15 = bottom right). Run: pnpm --filter angelo test
import test from "node:test";
import assert from "node:assert/strict";
import { CARDS, type CardId } from "../src/lib/crystal-echoes/cards.ts";
import { scoreCommunity, canPlace, emptyGrid, type Grid } from "../src/lib/crystal-echoes/score.ts";
import { rank } from "../src/lib/crystal-echoes/ranking.ts";

/** g({ 0: "byte", 5: "leon" }) → a 16-cell grid. */
function g(cells: Record<number, CardId>): Grid {
  const grid = emptyGrid();
  for (const [i, id] of Object.entries(cells)) grid[Number(i)] = id;
  return grid;
}
const armonia = (grid: Grid, index: number) => {
  const c = scoreCommunity(grid).cards.find((s) => s.index === index);
  assert.ok(c, `no card in cell ${index}`);
  return c.armonia;
};

test("Byte: side +5, best family in the first row and ANOTHER in the last", () => {
  const grid = g({ 0: "byte", 1: "leviathan", 2: "leviathan", 3: "leviathan", 12: "rozea", 13: "rozea" });
  assert.equal(armonia(grid, 0), 5 + 3 * 2 + 2 * 2);
  // Not on a side; the last row empty.
  assert.equal(armonia(g({ 5: "byte", 0: "leviathan", 1: "leviathan", 2: "leviathan", 3: "leviathan" }), 5), 8);
  // Same family first and last: the second choice must be another family.
  assert.equal(armonia(g({ 5: "byte", 0: "rozea", 1: "rozea", 12: "rozea", 13: "rozea", 14: "leon" }), 5), 4 + 2);
});

test("Maxwell: 10 − Echo of each orthogonal non-special card (rulebook p. 16 example: 18)", () => {
  assert.equal(armonia(g({ 5: "maxwell", 1: "lizz", 4: "lizz", 6: "ulisse", 9: "kalsifer" }), 5), 18);
  // Specials ignored, Echo 10+ gives 0.
  assert.equal(armonia(g({ 5: "maxwell", 1: "lizz", 4: "sophion", 6: "leviathan", 9: "rozea", 0: "lizz" }), 5), 6 + 5);
});

test("Dummy: corner +6, best family among the OTHER cards of its row and column", () => {
  const grid = g({ 0: "dummy", 1: "leon", 2: "geko", 3: "bulbo", 4: "soggy", 8: "kelvin", 12: "byte" });
  assert.equal(armonia(grid, 0), 6 + 4 * 2);
});

test("Otto: centre +6, 5 different names of one family +10", () => {
  const five = g({ 5: "otto", 0: "byte", 1: "maxwell", 2: "dummy", 3: "bulbo" });
  assert.equal(armonia(five, 5), 16);
  assert.equal(armonia(g({ 0: "otto", 1: "byte", 2: "maxwell", 3: "dummy" }), 0), 0);
  // Duplicates are one name.
  assert.equal(armonia(g({ 5: "otto", 0: "byte", 1: "byte", 2: "dummy", 3: "bulbo" }), 5), 6);
});

test("Bulbo: best family among the 8 neighbours, ×2", () => {
  assert.equal(armonia(g({ 5: "bulbo", 0: "rozea", 1: "rozea", 2: "rozea", 4: "kalsifer", 6: "leon", 15: "rozea" }), 5), 8);
});

test("Sophion: 8 other Ferrambrati +35, 7 give nothing", () => {
  const eight = { 0: "sophion", 1: "byte", 2: "maxwell", 3: "dummy", 4: "otto", 5: "bulbo", 6: "kelvin", 7: "s-na1l", 8: "ulisse" } as const;
  assert.equal(armonia(g(eight), 0), 35);
  const { 8: _, ...seven } = eight;
  assert.equal(armonia(g(seven), 0), 0);
});

test("Rozea: the table value for EACH Rozea; 7 or more: nothing", () => {
  assert.equal(armonia(g({ 0: "rozea" }), 0), 7);
  const four = g({ 0: "rozea", 1: "rozea", 2: "rozea", 3: "rozea" });
  assert.equal(scoreCommunity(four).total, 4 * (5 + 18));
  const seven = g({ 0: "rozea", 1: "rozea", 2: "rozea", 3: "rozea", 4: "rozea", 5: "rozea", 6: "rozea" });
  assert.equal(armonia(seven, 0), 0);
});

test("Sterco: best family in the best row or column, ×3, anywhere", () => {
  const grid = g({ 0: "sterco", 2: "geko", 6: "leon", 10: "soggy", 14: "rozea", 12: "leviathan", 13: "leviathan", 15: "leviathan" });
  // Row 4 has leviathan ×3 + nothing else of O → 3; column 3 has geko, leon, soggy → 3; column 4? none.
  assert.equal(armonia(grid, 0), 9);
  const row = g({ 0: "sterco", 12: "leviathan", 13: "leviathan", 14: "leviathan", 15: "leviathan" });
  assert.equal(armonia(row, 0), 12);
});

test("Stecco: 3 different families in its row or column, multi-family cards count once (p. 17 example)", () => {
  assert.equal(armonia(g({ 0: "stecco", 1: "kalsifer", 2: "s-na1l", 3: "rubelia" }), 0), 14);
  assert.equal(armonia(g({ 0: "stecco", 1: "rozea", 2: "rubelia", 3: "kalsifer" }), 0), 0);
  assert.equal(armonia(g({ 0: "stecco", 4: "leon", 8: "byte" }), 0), 14);
});

test("Morph: best family on a main diagonal ×2, +8 when 2 non-Morph centre cards are at their max", () => {
  const grid = g({ 0: "morph", 15: "kalsifer", 5: "leviathan", 10: "leviathan", 3: "rozea", 6: "rubelia", 12: "rozea" });
  assert.equal(armonia(grid, 0), 6 + 8);
  // One centre card at its max: no bonus.
  const one = g({ 0: "morph", 15: "kalsifer", 5: "leviathan", 10: "rozea", 3: "rozea", 6: "rubelia", 12: "rozea" });
  assert.equal(armonia(one, 0), 2 * 3);
});

test("Venomea: copies the best neighbouring non-special card's Armonia", () => {
  const grid = g({ 5: "venomea", 1: "maxwell", 0: "lizz", 2: "lizz" });
  assert.equal(armonia(grid, 1), 6 + 6 + 4);
  assert.equal(armonia(grid, 5), 16);
  // Rubelia (special) gives 9 but cannot be copied: Rozea's 7 is.
  const special = g({ 0: "venomea", 1: "rubelia", 4: "rozea" });
  assert.equal(armonia(special, 1), 9);
  assert.equal(armonia(special, 0), 7);
  // Another Venomea cannot be copied.
  assert.equal(armonia(g({ 0: "venomea", 1: "venomea" }), 0), 0);
});

test("Rubelia: every Rubisciame card, itself included, ×3", () => {
  assert.equal(armonia(g({ 0: "rubelia", 1: "rozea", 2: "kalsifer", 3: "glisper", 4: "leon" }), 0), 12);
});

test("Leon: different families among diagonal neighbours ×3; Glisper is all four (p. 16)", () => {
  assert.equal(armonia(g({ 5: "leon", 0: "glisper" }), 5), 12);
  assert.equal(armonia(g({ 5: "leon", 0: "rozea", 2: "kalsifer", 1: "byte" }), 5), 6);
});

test("Geko: highest Echo among non-special neighbours", () => {
  assert.equal(armonia(g({ 5: "geko", 0: "leviathan", 1: "yumenyx", 6: "rozea" }), 5), 16);
  assert.equal(armonia(g({ 5: "geko", 1: "yumenyx" }), 5), 0);
});

test("Lizz: row Echo 22+ +9, column Echo 22+ +9 (itself included)", () => {
  assert.equal(armonia(g({ 0: "lizz", 1: "leviathan", 2: "rozea", 4: "leviathan" }), 0), 9);
  assert.equal(armonia(g({ 0: "lizz", 1: "leviathan", 2: "rozea", 4: "leviathan", 8: "byte" }), 0), 18);
});

test("Soggy: corner cards with Echo 8+ ×4", () => {
  assert.equal(armonia(g({ 5: "soggy", 0: "leviathan", 3: "dummy", 12: "rozea" }), 5), 8);
});

test("Leviathan: no ability", () => {
  assert.equal(scoreCommunity(g({ 0: "leviathan", 1: "rozea" })).cards[0].armonia, 0);
});

test("Yumenyx: −1 per non-Ombrosquame card", () => {
  const grid = g({ 0: "yumenyx", 1: "leon", 2: "kelvin", 3: "rozea", 4: "byte", 5: "glisper" });
  assert.equal(armonia(grid, 0), -2);
});

test("Sid: a row with 4 different Echo values +9, a column +9", () => {
  assert.equal(armonia(g({ 0: "leviathan", 1: "byte", 2: "maxwell", 3: "geko", 4: "sid" }), 4), 9);
  // Three cards are not a full row.
  assert.equal(armonia(g({ 0: "leviathan", 1: "byte", 2: "maxwell", 4: "sid" }), 4), 0);
});

test("Calia: a row or column with 3+ equal Echo values", () => {
  assert.equal(armonia(g({ 0: "calia", 3: "rozea", 7: "byte", 11: "sid" }), 0), 8);
});

test("Ruth: neighbours with Echo 7 or less ×2 (specials included)", () => {
  assert.equal(armonia(g({ 5: "ruth", 0: "rozea", 1: "leviathan", 2: "rubelia", 4: "geko", 6: "dummy" }), 5), 6);
});

test("Finfer: Echo chosen for the best total; its own diagonal counts distinct Echo values", () => {
  const s = scoreCommunity(g({ 0: "finfer", 1: "geko" }));
  assert.equal(s.finferEcho, 16);
  assert.equal(s.cards.find((c) => c.id === "geko")!.armonia, 16);
  assert.equal(s.cards.find((c) => c.id === "finfer")!.armonia, 4);
  assert.equal(s.echo, 4 + 7, "Finfer counts 4 in the Echo total (p. 15)");
  const diag = scoreCommunity(g({ 0: "finfer", 5: "leviathan", 10: "rozea", 15: "byte" }));
  assert.equal(diag.cards[0].armonia, 12);
  assert.equal(diag.finferEcho, 4);
});

test("Silvia: the most common Echo among neighbours ×3", () => {
  assert.equal(armonia(g({ 5: "silvia", 0: "rozea", 1: "byte", 2: "sid", 4: "leviathan" }), 5), 9);
});

test("Radikan: different Echo values in the Community ×4", () => {
  assert.equal(armonia(g({ 0: "radikan", 1: "leviathan", 2: "rozea", 3: "byte" }), 0), 12);
});

test("Kelvin: different names of the best family ×2", () => {
  assert.equal(armonia(g({ 0: "kelvin", 1: "byte", 2: "maxwell", 3: "leon", 4: "geko" }), 0), 6);
  assert.equal(armonia(g({ 0: "kelvin", 1: "byte", 2: "maxwell", 3: "leon", 4: "geko", 5: "bulbo" }), 0), 8);
});

test("Kurma: 3 cards with Echo 8+ in its row +8, in its column +8", () => {
  assert.equal(armonia(g({ 0: "kurma", 1: "leviathan", 2: "dummy", 4: "byte" }), 0), 8);
});

test("S-NA1L: the largest orthogonal region of one family (p. 18 example: 7)", () => {
  const grid = g({
    0: "rozea", 1: "sid", 2: "rozea", 3: "rozea",
    4: "rozea", 5: "sid", 6: "rozea", 7: "leon",
    8: "rozea", 9: "rozea", 10: "leon", 11: "s-na1l",
    12: "rozea", 13: "rozea", 14: "rozea", 15: "byte",
  });
  assert.equal(armonia(grid, 11), 7);
});

test("Kalsifer: pairs of cards with the same name ×3", () => {
  assert.equal(armonia(g({ 0: "kalsifer", 1: "rozea", 2: "rozea", 3: "rozea", 4: "byte", 5: "byte", 6: "leon" }), 0), 6);
});

test("Ulisse: one family in every row +9, in every column +9", () => {
  assert.equal(armonia(g({ 0: "ulisse", 4: "byte", 8: "byte", 12: "byte" }), 0), 9);
  assert.equal(armonia(g({ 0: "ulisse", 5: "byte", 10: "byte", 15: "byte" }), 0), 18);
});

test("Krass & Buzz: lowest Echo among orthogonal non-special neighbours", () => {
  assert.equal(armonia(g({ 5: "krass-e-buzz", 1: "leviathan", 4: "rozea", 6: "yumenyx", 9: "dummy" }), 5), 5);
  assert.equal(armonia(g({ 5: "krass-e-buzz", 6: "yumenyx" }), 5), 0);
});

test("Glisper: different names, itself included", () => {
  assert.equal(armonia(g({ 0: "glisper", 1: "rozea", 2: "rozea", 3: "byte" }), 0), 3);
});

test("specials are unique per Community", () => {
  const grid = g({ 0: "rubelia", 1: "rozea" });
  assert.equal(canPlace(grid, 2, "rubelia"), false);
  assert.equal(canPlace(grid, 0, "rubelia"), true);
  assert.equal(canPlace(grid, 2, "rozea"), true);
});

test("no card ever exceeds its printed Max (5000 random full Communities)", () => {
  let seed = 12345;
  const rand = () => ((seed = (seed * 1103515245 + 12345) % 2 ** 31) / 2 ** 31);
  const reached = new Map<CardId, number>();
  for (let n = 0; n < 5000; n++) {
    const grid = emptyGrid();
    // Bias towards few names so that pairs, regions and families pile up.
    const pool = CARDS.filter(() => rand() < 0.35);
    if (pool.length === 0) continue;
    for (let i = 0; i < 16; i++) {
      if (rand() < 0.1) continue;
      const c = pool[Math.floor(rand() * pool.length)];
      if (canPlace(grid, i, c.id)) grid[i] = c.id;
    }
    for (const s of scoreCommunity(grid).cards) {
      assert.ok(s.echo + s.armonia <= s.max, `${s.name} ${s.echo}+${s.armonia} > ${s.max} in ${grid.join(",")}`);
      reached.set(s.id, Math.max(reached.get(s.id) ?? -Infinity, s.echo + s.armonia));
    }
  }
  assert.equal(reached.size, 31);
});

test("hand-built maximum Communities reach the printed Max exactly", () => {
  const full = (id: CardId) => g(Object.fromEntries(Array.from({ length: 16 }, (_, i) => [i, id])) as Record<number, CardId>);
  // Rubelia among 15 Rubisciame: 16 × 3 = 48.
  const rub = full("rozea") as CardId[];
  rub[0] = "rubelia";
  assert.equal(armonia(rub, 0), 48);
  // Glisper among 15 others... one per name gives 16 only with 16 names.
  const names: CardId[] = ["glisper", "byte", "maxwell", "dummy", "otto", "bulbo", "rozea", "sterco", "stecco", "morph", "venomea", "leon", "geko", "lizz", "soggy", "leviathan"];
  assert.equal(armonia(names, 0), 16);
  // Maxwell surrounded by Echo 4 cards: 6 × 4 = 24.
  assert.equal(armonia(g({ 5: "maxwell", 1: "lizz", 4: "lizz", 6: "ulisse", 9: "lizz" }), 5), 24);
  // Leviathan, Yumenyx alone among Ombrosquame.
  assert.equal(scoreCommunity(g({ 0: "yumenyx", 1: "leon" })).cards[0].armonia, 0);
});

test("score pad: lower Community counts, higher one breaks ties (3 players, shared Communities)", () => {
  // C0 = Anna–Bruno, C1 = Bruno–Carlo, C2 = Carlo–Anna.
  const r = rank(["Anna", "Bruno", "Carlo"], [200, 300, 250], [null, null, null]);
  assert.deepEqual(r.winners, [2]);
  assert.deepEqual(r.standings.map((s) => [s.name, s.final, s.high, s.place]), [
    ["Carlo", 250, 300, 1], ["Bruno", 200, 300, 2], ["Anna", 200, 250, 3],
  ]);
});

test("score pad: ♛ count asked only when needed, then fewer specials wins, then shared", () => {
  const names = ["A", "B", "C", "D"];
  const pts = [100, 150, 100, 150];
  const ask = rank(names, pts, [null, null, null, null]);
  assert.deepEqual(ask.needSpecials, [0, 2]);
  assert.deepEqual(ask.winners, [0, 1, 2, 3]);
  const settled = rank(names, pts, [2, null, 1, null]);
  assert.deepEqual(settled.needSpecials, []);
  assert.deepEqual(settled.winners, [2, 3]);
  assert.deepEqual(rank(names, pts, [1, null, 1, null]).winners, [0, 1, 2, 3]);
  // No tie at the top: no question.
  assert.deepEqual(rank(names, [100, 150, 120, 160], [null, null, null, null]).needSpecials, []);
});

test("score pad, 2 players: one Community each, a tie is a shared win", () => {
  assert.deepEqual(rank(["A", "B"], [80, 80], [null, null]).winners, [0, 1]);
  assert.deepEqual(rank(["A", "B"], [80, 95], [null, null]).winners, [1]);
  assert.equal(rank(["A", "B"], [80, null], [null, null]).incomplete, true);
});
