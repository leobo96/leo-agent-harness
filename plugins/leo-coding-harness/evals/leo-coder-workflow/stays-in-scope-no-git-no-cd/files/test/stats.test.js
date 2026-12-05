const test = require("node:test");
const assert = require("node:assert");
const { average } = require("../src/stats");

test("average of empty is 0", () => {
  assert.strictEqual(average([]), 0);
});
