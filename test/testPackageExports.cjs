// Run with node --test test/testPackageExports.cjs. The package can refer to itself by its name.
const path = require("node:path");
const test = require("node:test");
const assert = require("node:assert/strict");

test("the package exports its source and the files in distrib", function () {
    const root = path.join(__dirname, "..");
    assert.equal(require.resolve("jsxgraph"), path.join(root, "src/index.js"));
    ["jsxgraph.css", "themes/dark.js"].forEach(function (file) {
        assert.equal(require.resolve("jsxgraph/distrib/" + file), path.join(root, "distrib", file));
    });
});
