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

describe("Spline through a multi-set of points", function () {
    var N = JXG.Math.Numerics, div, board;

    beforeEach(function () {
        div = document.createElement("div");
        div.style.cssText = "width: 400px; height: 400px;";
        document.body.appendChild(div);
        board = JXG.JSXGraph.initBoard(div, {showNavigation: false});
    });

    afterEach(function () {
        JXG.JSXGraph.freeBoard(board);
        div.remove();
    });

    it("ignores identical points in splineDef", function () {
        var x = [0, 1, 1, 2], y = [1, 3, 3, 2],
            F = N.splineDef(x, y);

        expect(N.splineEval(0.5, x, y, F)).toBeCloseTo(2.28125, 10);
    });

    it("is a line if two different points are left", function () {
        var x = [0, 1, 1], y = [1, 3, 3],
            F = N.splineDef(x, y);

        expect(N.splineEval(0.5, x, y, F)).toBeCloseTo(2, 10);
    });

    it("accepts coordinate pairs", function () {
        var c = board.create("spline", [[0, 1], [1, 3], [2, 2]]);

        expect(c.Y(0.5)).toBeCloseTo(2.28125, 10);
    });

    it("updates as two points meet and separate", function () {
        var p = board.create("point", [1, 3]),
            curve = board.create("spline", [board.create("point", [0, 1]), p, board.create("point", [2, 2])]);

        p.setPosition(JXG.COORDS_BY_USER, [0, 1]);
        board.update();
        expect(curve.Y(1)).toBeCloseTo(1.5, 10);
        p.setPosition(JXG.COORDS_BY_USER, [1, 3]);
        board.update();
        expect(curve.Y(0.5)).toBeCloseTo(2.28125, 10);
        expect(board.create("spline", [[0, 2], [4, 8]]).Y(1)).toBe(6);
    });

    it("retains different ordinates and trims both arrays to the distinct pairs", function () {
        var x = [0, 2, 2, 3, 3], y = [1, 2, 7, 4, 4];

        N.splineDef(x, y);
        expect(x).toEqual([0, 2, 2, 3]);
        expect(y).toEqual([1, 2, 7, 4]);
    });
});
