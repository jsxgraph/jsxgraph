// Run with node --test test/testDeclarations3D.cjs after building the distribution.
const fs = require("node:fs");
const path = require("node:path");
const test = require("node:test");
const assert = require("node:assert/strict");
const JXG = require("../distrib/jsxgraphsrc.js");

const view = fs.readFileSync(path.join(__dirname, "../src/index.d.ts"), "utf8")
    .match(/export class View3D [\s\S]*?\n    \}/)[0];

test("View3D.create() is declared for every 3D element", function () {
    // Views are created by the board, and faces by their polyhedron.
    const missing = Object.keys(JXG.elements).filter(function (name) {
        return /3d$/.test(name) && name !== "view3d" && name !== "face3d" && !view.includes('"' + name + '"');
    });
    assert.deepEqual(missing, []);
});

test("the types of transform3d are the documented ones", function () {
    const types = view.match(/elementType: "transform3d"[\s\S]*?type: ([^}]*)\}/)[1].match(/\w+/g);
    assert.deepEqual(types.sort(), [
        "affine", "affinematrix", "generic", "matrix", "rotate", "rotateX", "rotateY", "rotateZ", "scale", "translate"
    ]);
});

test("the methods which change or clear a 3D view are declared", function () {
    ["setView", "nextView", "previousView", "setCurrentView", "removeObject"].forEach(function (name) {
        assert.equal(typeof JXG.View3D.prototype[name], "function");
        assert.match(view, new RegExp("\\n        " + name + "\\("));
    });
});
