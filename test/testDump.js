/*
    Copyright 2008-2026
        Matthias Ehmann,
        Michael Gerhaeuser,
        Carsten Miller,
        Alfred Wassermann

    This file is part of JSXGraph.

    JSXGraph is free software dual licensed under the GNU LGPL or MIT License.

    You can redistribute it and/or modify it under the terms of the

      * GNU Lesser General Public License as published by
        the Free Software Foundation, either version 3 of the License, or
        (at your option) any later version
      OR
      * MIT License: https://github.com/jsxgraph/jsxgraph/blob/master/LICENSE.MIT

    JSXGraph is distributed in the hope that it will be useful,
    but WITHOUT ANY WARRANTY; without even the implied warranty of
    MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE.  See the
    GNU Lesser General Public License for more details.

    You should have received a copy of the GNU Lesser General Public License and
    the MIT License along with JSXGraph. If not, see <https://www.gnu.org/licenses/>
    and <https://opensource.org/licenses/MIT/>.
 */

describe("Text literals in board exports", function () {
    ["toJessie", "toJavaScript"].forEach(function (method) {
        it("preserves quotes and backslashes in " + method, function () {
            var container = document.createElement("div"),
                values = ['He said "hello"', '"quoted"', "'single'", "C:\\notes\\test"],
                board, ids, script;

            container.style.cssText = "width: 200px; height: 200px;";
            document.body.appendChild(container);
            board = JXG.JSXGraph.initBoard(container, {renderer: "no", resize: {enabled: false}});
            try {
                ids = values.map(function (value, index) {
                    return board.create("text", [0, index, value]).id;
                });
                script = JXG.Dump[method](board);
                ids.forEach(function (id) {
                    board.removeObject(id);
                });
                if (method === "toJessie") {
                    board.jc.parse(script);
                } else {
                    new Function("board", script)(board);
                }
                ids.forEach(function (id, index) {
                    expect(board.objects[id].plaintext).toBe(values[index]);
                });
            } finally {
                JXG.JSXGraph.freeBoard(board);
                container.remove();
            }
        });
    });
});

describe("Transformed points in board exports", function () {
    ["toJessie", "toJavaScript"].forEach(function (method) {
        it("preserves the base point and the order of numeric transformations in " + method, function () {
            var container = document.createElement("div"),
                board, base, shift, turn, translated, rotated, scale, shear, mapped, script;

            container.style.cssText = "width: 200px; height: 200px;";
            document.body.appendChild(container);
            board = JXG.JSXGraph.initBoard(container, {renderer: "no", resize: {enabled: false}});
            try {
                base = board.create("point", [1, 2]);
                shift = board.create("transform", [2, 3], {type: "translate"});
                turn = board.create("transform", [Math.PI / 2, [1, 2]], {type: "rotate"});
                translated = board.create("point", [base, shift]);
                rotated = board.create("point", [base, [shift, turn]]);
                scale = board.create("transform", [[[2, 0], [0, 3]]], {type: "affinematrix"});
                shear = board.create("transform", [[[1, 0, 0], [0, 1, 1], [0, 0, 1]]], {type: "matrix"});
                mapped = board.create("point", [base, [scale, shear]]);
                script = JXG.Dump[method](board);
                board.removeObject([mapped, rotated, translated, base]);
                if (method === "toJessie") {
                    board.jc.parse(script);
                } else {
                    new Function("board", script)(board);
                }

                translated = board.objects[translated.id];
                rotated = board.objects[rotated.id];
                mapped = board.objects[mapped.id];
                expect(translated.X()).toBe(3);
                expect(translated.Y()).toBe(5);
                expect(rotated.X()).toBeCloseTo(-2, 10);
                expect(rotated.Y()).toBeCloseTo(4, 10);
                expect(mapped.X()).toBe(8);
                expect(mapped.Y()).toBe(6);
                board.objects[base.id].moveTo([-3, 1]);
                expect(translated.X()).toBe(-1);
                expect(translated.Y()).toBe(4);
                expect(rotated.X()).toBeCloseTo(-1, 10);
                expect(rotated.Y()).toBeCloseTo(0, 10);
                expect(mapped.X()).toBe(-3);
                expect(mapped.Y()).toBe(3);
            } finally {
                JXG.JSXGraph.freeBoard(board);
                container.remove();
            }
        });
    });
});

describe("Test JXG.Dump", function () {
    var board;

    document.getElementsByTagName("body")[0].innerHTML =
        '<div id="jxgbox" style="width: 100px; height: 100px;"></div>';
    board = JXG.JSXGraph.initBoard("jxgbox", {
        renderer: "no",
        axis: false,
        grid: false,
        boundingbox: [-5, 5, 5, -5],
        resize: {enabled: false},
        showCopyright: false,
        showNavigation: false
    });

    it("round trips curves given as coordinate pairs through JessieCode", function () {
        var container = document.createElement("div"),
            options = {renderer: "no", resize: {enabled: false}},
            plot, curve, script;

        container.style.cssText = "width: 200px; height: 200px;";
        document.body.appendChild(container);
        plot = JXG.JSXGraph.initBoard(container, options);
        try {
            curve = plot.create("curve", [[[1, 4], [2, 5], [3, 6]]]);
            script = JXG.Dump.toJessie(plot);
            plot.removeObject(curve);
            plot.jc.parse(script);
            expect(plot.objects[curve.id].dataX).toEqual([1, 2, 3]);
            expect(plot.objects[curve.id].dataY).toEqual([4, 5, 6]);
        } finally {
            JXG.JSXGraph.freeBoard(plot);
            container.remove();
        }
    });

    it("toJessie", function () {
        var s, p, txt,
        id, re;

        p = board.create("point", [2, 1]);
        s = board.create("line", [2, 1, 2]);
        s = board.create("text", [3, 2, "test"]);
        s = board.create("circle", [p, 5]);
        s = board.create("circle", [[1, 1], 5]);
        txt = JXG.Dump.toJessie(board);

        expect(txt.indexOf("point(2, 1) <<")).toBeGreaterThan(-1);
        expect(txt).toContain('text(1, 3, 2, "test") <<');

        // 16.7.2026:
        // Before we added 2 board.sketches
        // expect(txt.match(/line\("jxgBoard\d+P3", "jxgBoard\d+P4"\) <</).length).toBeGreaterThan(0);
        // expect(txt.match(/circle\("jxgBoard\d+P1", 5\) <</).length).not.toBeNull();
        // expect(txt.match(/circle\("jxgBoard\d+P8", 5\) <</)).not.toBeNull();
        // After we added 2 board.sketches
        expect(txt.match(/line\("jxgBoard\d+P5", "jxgBoard\d+P6"\) <</).length).toBeGreaterThan(0);
        expect(txt.match(/circle\("jxgBoard\d+P3", 5\) <</).length).not.toBeNull();
        expect(txt.match(/circle\("jxgBoard\d+P10", 5\) <</)).not.toBeNull();

        // id = board.id;
        // re = new RegExp(String.raw`line\("${id}P3", "${id}P4"\) <<`, "g");
        // expect(txt.match(re)).not.toBeNull();
        // re = new RegExp(String.raw`circle\("${id}P1", 5\) <<`, "g");
        // expect(txt.match(re)).not.toBeNull();
        // re = new RegExp(String.raw`circle\("${id}P8", 5\) <<`, "g");
        // expect(txt.match(re)).not.toBeNull();
    });

    it("keeps coordinates and dynamic text when exporting to JessieCode", function () {
        var container = document.createElement("div"),
            plot, point, text, script;

        container.style.cssText = "width: 200px; height: 200px;";
        document.body.appendChild(container);
        plot = JXG.JSXGraph.initBoard(container, {renderer: "no", resize: {enabled: false}});
        try {
            point = plot.create("point", [1, 2], {name: "P"});
            text = plot.create("text", [3, 2, "Value = <value>X(P)</value>"]);
            script = JXG.Dump.toJessie(plot);
            plot.removeObject(point);
            expect(plot.objects[text.id]).toBeUndefined();
            plot.jc.parse(script);
            text = plot.objects[text.id];
            expect(text.X()).toBe(3);
            expect(text.Y()).toBe(2);
            plot.objects[point.id].moveTo([4, 2]);
            expect(text.plaintext).toContain("Value = 4");
        } finally {
            JXG.JSXGraph.freeBoard(plot);
            container.remove();
        }
    });
});
