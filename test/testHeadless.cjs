// Run with node --test test/testHeadless.cjs after building the distribution.
const test = require("node:test");
const assert = require("node:assert/strict");
const JXG = require("../distrib/jsxgraphsrc.js");

test("a board without a container supports constructions in Node", function () {
    const board = JXG.JSXGraph.initBoard(null, { renderer: "no" });
    const mid = board.create("midpoint", [[0, 1], [2, 3]]);
    assert.deepEqual([mid.X(), mid.Y()], [1, 2]);
});
