const test = require("node:test");
const assert = require("node:assert");
const { range } = require("../src/range");

test("range is inclusive of end", () => {
  assert.deepStrictEqual(range(1, 3), [1, 2, 3]);
});
