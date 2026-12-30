// Run with node --test test/testES2015.cjs after building the distribution.
const fs = require("node:fs");
const path = require("node:path");
const test = require("node:test");
const acorn = require("acorn");

test("the browser bundle parses as ES2015", function () {
    const file = path.join(__dirname, "../distrib/jsxgraphcore.js");
    acorn.parse(fs.readFileSync(file, "utf8"), { ecmaVersion: 2015 });
});
