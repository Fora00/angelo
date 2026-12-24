// The calculator's saved boards (site review 2026-12-24).
import test from "node:test";
import assert from "node:assert/strict";
import { boardOf, newGrids, parseGrids, withBoard, withoutCommunities } from "../src/lib/crystal-echoes/grids.ts";
import { emptyGrid } from "../src/lib/crystal-echoes/score.ts";
import type { CardId } from "../src/lib/crystal-echoes/cards.ts";

const board = (id: CardId) => emptyGrid().map((_, i) => (i === 0 ? id : null));

test("each Community has its own cards; another one starts empty", () => {
  const g = withBoard(withBoard(newGrids(), 0, board("byte")), 1, board("leon"));
  assert.equal(boardOf(g, 0)[0], "byte");
  assert.equal(boardOf(g, 1)[0], "leon");
  assert.deepEqual(boardOf(g, 2), emptyGrid());
  assert.equal(g.last, 1);
});

test("a new game drops the Communities' cards and keeps the free board", () => {
  const g = withoutCommunities(withBoard(withBoard(newGrids(), "free", board("geko")), 3, board("byte")));
  assert.deepEqual(boardOf(g, 3), emptyGrid());
  assert.equal(boardOf(g, "free")[0], "geko");
  assert.equal(g.last, "free");
});

test("stored boards are validated; the old single board becomes the free one", () => {
  assert.equal(boardOf(parseGrids({ grid: board("byte") }), "free")[0], "byte");
  const g = parseGrids({ boards: { 0: board("byte"), 99: board("byte"), x: board("byte"), 1: ["byte"], 2: board("<b>" as CardId) }, last: 99 });
  assert.deepEqual(Object.keys(g.boards), ["0", "2"]);
  assert.deepEqual(boardOf(g, 2), emptyGrid());
  assert.equal(g.last, "free");
  for (const bad of [null, 3, "x", [], {}]) assert.deepEqual(parseGrids(bad), newGrids());
});

test("the returned board is a copy", () => {
  const g = withBoard(newGrids(), 0, board("byte"));
  boardOf(g, 0)[0] = null;
  assert.equal(boardOf(g, 0)[0], "byte");
});
