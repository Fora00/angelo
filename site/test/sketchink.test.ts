import test from "node:test";
import assert from "node:assert/strict";
import { add, undo, reset, result, goalReached, newState, setCount, rename, parse, displayName } from "../src/lib/sketchink/scorer.ts";

test("adds, never below 0, and undoes the last applied change", () => {
  let s = newState(3);
  s = add(s, 0, 5);
  s = add(s, 1, 1);
  s = add(s, 1, -3); // only −1 applied
  assert.deepEqual(s.players.map((p) => p.score), [5, 0, 0]);
  s = undo(s);
  assert.deepEqual(s.players.map((p) => p.score), [5, 1, 0]);
  s = undo(s);
  s = undo(s);
  s = undo(s); // nothing left
  assert.deepEqual(s.players.map((p) => p.score), [0, 0, 0]);
});

test("30 is the goal; highest wins, equal highest is a tie", () => {
  let s = newState(3);
  s = add(add(s, 0, 30), 2, 31);
  assert.equal(goalReached(s), true);
  assert.deepEqual(result(s), { tie: false, players: [2], score: 31 });
  s = add(s, 0, 1);
  assert.deepEqual(result(s), { tie: true, players: [0, 2], score: 31 });
});

test("reset keeps names; player count 2–6 keeps typed names", () => {
  let s = rename(newState(2), 0, "Anna");
  s = add(s, 0, 7);
  s = reset(s);
  assert.equal(s.players[0].name, "Anna");
  assert.equal(s.players[0].score, 0);
  assert.equal(setCount(s, 9).players.length, 6);
  assert.equal(setCount(s, 1).players.length, 2);
  assert.equal(setCount(s, 4).players[0].name, "Anna");
  assert.equal(displayName(rename(s, 1, "  "), 1), "Giocatore 2");
});

test("saved state is validated", () => {
  assert.equal(parse(null), null);
  assert.equal(parse({ players: [{ name: "x", score: 1 }] }), null);
  const s = parse({ players: [{ name: "A".repeat(99), score: -4 }, { name: 3, score: 12 }], history: [{ player: 9, delta: 1 }, { player: 1, delta: 12 }], view: "evil" });
  assert.ok(s);
  assert.equal(s.players[0].name.length, 24);
  assert.equal(s.players[0].score, 0);
  assert.equal(s.players[1].name, "Giocatore 2");
  assert.deepEqual(s.history, [{ player: 1, delta: 12 }]);
  assert.equal(s.view, "setup");
});
