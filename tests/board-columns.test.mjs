/*
  boardColumnSplit decides where a shop's boards break into two desktop
  columns. The rule that matters: the first column is a PREFIX of the list,
  so reading order on a phone and on a desktop is the same list.
*/
import test from "node:test";
import assert from "node:assert/strict";
import { load } from "./_load.mjs";

const { boardColumnSplit } = load("src/data/shops.ts");
const board = (n, noted = 0) => ({
  flavors: Array.from({ length: n }, (_, i) => (i < noted ? { note: "x" } : {})),
});

test("one long board stands alone beside the three short ones", () => {
  assert.equal(boardColumnSplit([board(28), board(11), board(7), board(6)]), 1);
});

test("four even boards split two and two", () => {
  assert.equal(boardColumnSplit([board(10), board(10), board(10), board(10)]), 2);
});

test("a long last board takes the second column by itself", () => {
  assert.equal(boardColumnSplit([board(5), board(5), board(5), board(30)]), 3);
});

test("described flavors count double, so they pull the break earlier", () => {
  assert.equal(boardColumnSplit([board(8), board(10), board(12)]), 2);
  assert.equal(boardColumnSplit([board(8, 8), board(10), board(12)]), 1);
});

test("nothing to split: no boards, or one", () => {
  assert.equal(boardColumnSplit([]), 0);
  assert.equal(boardColumnSplit([board(12)]), 1);
});
