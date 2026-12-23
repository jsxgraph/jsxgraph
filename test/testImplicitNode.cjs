const test = require("node:test");
const assert = require("node:assert/strict");
const lib = require("../distrib/jsxgraphsrc.js");

test("plot an implicit curve in Node without a global JXG", function () {
    const board = lib.JSXGraph.initBoard(null, {renderer: "no"});
    const curve = board.create("implicitcurve", ["x^2+y^2-4"]);
    assert.ok(curve.dataX.length > 0);
});
