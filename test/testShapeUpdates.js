/*
    Copyright 2008-2026
        Matthias Ehmann,
        Carsten Miller,
        Andreas Walter,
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


describe("ShapeUpdates", function () {
    var div, board;

    function init(options, w, h) {
        div = document.createElement("div");
        div.style.cssText = "width:" + (w || 400) + "px;height:" + (h || 400) + "px;";
        document.body.appendChild(div);
        board = JXG.JSXGraph.initBoard(div, Object.assign({
            boundingbox: [-5, 5, 5, -5], resize: {enabled: false},
            showCopyright: false, showNavigation: false
        }, options));
        return board;
    }

    afterEach(function () {
        JXG.JSXGraph.freeBoard(board);
        div.remove();
    });

    it("snaps descending values even when the step is negative", function () {
        var s;
        init();
        s = board.create("slider", [[-3, 0], [3, 0], [10, 7, 0]], {snapWidth: -2});
        s.setValue(10);
        expect(s.Value()).toBe(10);
        s.setValue(4);
        expect(s.Value()).toBe(4);
    });

    it("does not reuse the id of a surviving set of ticks", function () {
        var axis, a, b;
        init({axis: true, grid: true});
        axis = board.defaultAxes.x;
        a = board.create("ticks", [axis, 1]);
        axis.removeTicks(axis.defaultTicks);
        b = board.create("ticks", [axis, 2]);
        board.fullUpdate();
        expect(b.id).not.toBe(a.id);
        expect(board.objects[a.id]).toBe(a);
    });

    ["arc", "sector", "semicircle"].forEach(function (kind) {
        it("draws a " + kind + " on a nanometre scale", function () {
            var p, arc;
            init({boundingbox: [-5e-8, 5e-8, 5e-8, -5e-8]});
            p = [[0, 0], [2.5e-8, 0]];
            if (kind !== "semicircle") {
                p.push([0, 2.5e-8]);
            }
            arc = board.create(kind, p);
            expect(arc.rendNode.getBBox().width).toBeGreaterThan(90);
        });
    });

    it("allows a forward loop to remove every set of ticks", function () {
        var axis, ticks, i;
        init({axis: true});
        axis = board.defaultAxes.x;
        board.create("ticks", [axis, 1]);
        board.create("ticks", [axis, 2]);
        ticks = axis.ticks.slice();
        for (i = 0; i < axis.ticks.length; i++) {
            axis.removeTicks(axis.ticks[i]);
        }
        axis.removeAllTicks();
        ticks.forEach(function (tick) {
            expect(board.objects[tick.id] === undefined).toBe(true);
        });
    });

    it("excludes elements with no bounds of their own", function () {
        var line, ticks, c;
        init({boundingbox: [15, 25, 25, 15]});
        line = board.create("line", [[19, 20], [21, 20]]);
        ticks = board.create("ticks", [line, 1]);
        c = board.create("circle", [[20, 20], 1]);
        board.zoomElements([c, ticks]);
        expect(board.getBoundingBox()[0]).toBeCloseTo(18.5, 6);
    });


    it("ignores a label but counts a real point at the origin", function () {
        var c, p;
        init({boundingbox: [15, 25, 25, 15]});
        c = board.create("circle", [[5, 5], 1], {withLabel: true});
        board.zoomElements([c, c.label]);
        expect(board.getBoundingBox()[0]).toBeCloseTo(3.5, 6);
        p = board.create("point", [0, 0]);
        board.zoomElements([c, p]);
        expect(board.getBoundingBox()[0]).toBeLessThan(0);
    });

    it("centres nearly identical points without increasing the scale", function () {
        init();
        board.zoomElements([board.create("point", [0.3, 0]), board.create("point", [0.1 + 0.2, 0])]);
        expect(board.unitX).toBeCloseTo(40, 6);
        expect(board.getBoundingBox()[0]).toBeCloseTo(-4.7, 6);
    });
});
