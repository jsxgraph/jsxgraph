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
describe("Test plotting of curves", function () {
    var board;

    document.getElementsByTagName("body")[0].innerHTML =
        '<div id="jxgbox" style="width: 100px; height: 100px;"></div>';
    board = JXG.JSXGraph.initBoard("jxgbox", {
        renderer: "svg",
        axis: true,
        grid: false,
        // boundingbox: [-8, 8, 8, -8],
        boundingbox: [-10, 10, 10, -10],
        resize: {enabled: false},
        showCopyright: false,
        showNavigation: false
    });

    it("Plot tangens", function () {
        var c, l;
        
        c = board.create('curve', [a => a, a => -Math.tan(a), 0, 2 * Math.PI], {
            strokeWidth: 2
        });

        l = c.rendNode.getAttribute('d').match(new RegExp("L", "g") || []).length;

        expect(l).toBeGreaterThan(400);
    });

    it("Drops removed data points before computing curve bounds and visibility", function () {
        var c = board.create("curve", [[0, 1, 4], [0, 1, -3]]),
            observer = new MutationObserver(function () {}),
            path, i;

        c.dataX.pop();
        c.dataY.pop();
        board.update();
        expect(c.bounds()).toEqual([0, 1, 1, 0]);
        path = c.rendNode.getAttribute("d");

        c.dataX = [];
        c.dataY = [];
        board.update();
        expect(c.isReal).toBeFalse();
        expect(c.visPropCalc.visible).toBeFalse();

        observer.observe(c.rendNode, {attributeFilter: ["d"]});
        for (i = 0; i < 5; i++) {
            board.update();
        }
        expect(observer.takeRecords().length).toBe(0);
        observer.disconnect();

        c.dataX = [2, 3];
        c.dataY = [1, 0];
        board.update();
        expect(c.isReal).toBeTrue();
        expect(c.visPropCalc.visible).toBeTrue();
        expect(c.bounds()).toEqual([2, 1, 3, 0]);
        expect(c.rendNode.getAttribute("d")).toContain("L");
        expect(c.rendNode.getAttribute("d")).not.toEqual(path);
    });

    it("Does not restore removed data points when smoothing a curve", function () {
        var c = board.create("curve", [[0, 1, 2], [0, 1, 0]], {rdpSmoothing: true});

        c.dataX = [0, 1];
        c.dataY = [0, 1];
        board.update();
        expect(c.numberPoints).toBe(2);
        expect(c.bounds()).toEqual([0, 1, 1, 0]);
    });

});

describe("Objects depending on a shrinking data curve", function () {
    var board, container;

    beforeEach(function () {
        container = document.createElement("div");
        container.style.cssText = "width: 200px; height: 200px;";
        document.body.appendChild(container);
        board = JXG.JSXGraph.initBoard(container, {
            renderer: "svg",
            boundingbox: [-5, 5, 5, -5],
            resize: {enabled: false},
            showCopyright: false,
            showNavigation: false
        });
    });

    afterEach(function () {
        JXG.JSXGraph.freeBoard(board);
        container.remove();
    });

    it("hides a line intersection until the curve has a segment again", function () {
        var c = board.create("curve", [[0, 1, 4], [0, 1, -3]]),
            line = board.create("line", [[0, 0.5], [1, 0.5]]),
            point = board.create("intersection", [c, line, 0]);

        expect(point.X()).toBeCloseTo(0.5, 10);
        c.dataX = [];
        c.dataY = [];
        board.update();
        expect(point.isReal).toBeFalse();
        board.resizeContainer(300, 300);
        expect(point.isReal).toBeFalse();

        c.dataX = [2, 3];
        c.dataY = [1, 0];
        board.update();
        expect(point.isReal).toBeTrue();
        expect(point.X()).toBeCloseTo(2.5, 10);
    });

    ["tangent", "normal"].forEach(function (type) {
        it("uses the last remaining segment for a glider's " + type, function () {
            var c = board.create("curve", [[0, 1, 2, 3], [0, 2, 2, 1]]),
                glider = board.create("glider", [2.5, 1.5, c]),
                line = board.create(type, [glider]);

            c.dataX.length = 2;
            c.dataY.length = 2;
            board.update();
            expect(line.Slope()).toBeCloseTo(type === "tangent" ? 2 : -0.5, 10);

            c.dataX = [];
            c.dataY = [];
            board.update();
            expect(line.isReal).toBeFalse();

            c.dataX = [0, 1, 2, 3];
            c.dataY = [0, 2, 2, 1];
            board.update();
            expect(line.isReal).toBeTrue();
            expect(line.Slope()).toBeCloseTo(type === "tangent" ? -1 : 1, 10);
        });
    });

    it("returns the usual empty bounds when a cubic curve loses all its points", function () {
        var c = board.create("curve", [[0, 1, 2, 3], [0, 1, 0, 1]]);

        c.bezierDegree = 3;
        c.dataX = [];
        c.dataY = [];
        board.update();
        expect(c.bounds()).toEqual([Infinity, -Infinity, -Infinity, Infinity]);
    });

    it("stops detecting the old interior after a resize", function () {
        var c = board.create("curve", [[-2, 2, 2, -2, -2], [-2, -2, 2, 2, -2]], {
            hasInnerPoints: true
        });

        expect(c.hasPoint(100, 100)).toBeTrue();
        c.dataX.length = 2;
        c.dataY.length = 2;
        board.resizeContainer(300, 300);
        expect(c.hasPoint(150, 150)).toBeFalse();
        expect(c.hasPoint(150, 210)).toBeTrue();
    });
});

describe("Interval evaluation of error functions", function () {
    var ia = JXG.Math.IntervalArithmetic;

    it("Encloses the endpoints and interior of monotone error functions", function () {
        var x = ia.Interval(-0.5, 0.75);

        ["erf", "erfc", "erfi"].forEach(function (name) {
            var range = ia[name](x),
                a = JXG.Math[name](x.lo),
                b = JXG.Math[name](x.hi);

            expect(range.lo).toBeLessThanOrEqual(Math.min(a, b));
            expect(range.hi).toBeGreaterThanOrEqual(Math.max(a, b));
            expect(range.lo).toBeCloseTo(Math.min(a, b), 12);
            expect(range.hi).toBeCloseTo(Math.max(a, b), 12);
            expect(ia.isEmpty(ia[name](ia.EMPTY))).toBeTrue();
            expect(ia[name](0).lo).toBeCloseTo(JXG.Math[name](0), 12);
        });
    });

    it("Intersects the argument of the inverse error function with its domain", function () {
        var range = ia.erfi(ia.Interval(-2, 0.5));

        expect(range.lo).toBe(-Infinity);
        expect(range.hi).toBeCloseTo(0.4769362762044699, 12);
        expect(ia.erfi(ia.Interval(0, 1)).hi).toBe(Infinity);
        expect(ia.isEmpty(ia.erfi(ia.Interval(1.1, 1.2)))).toBeTrue();
        expect(ia.isEmpty(ia.erfi(ia.Interval(-2, -1.1)))).toBeTrue();
    });
});
