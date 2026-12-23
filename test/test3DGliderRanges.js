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

/* global JXG, describe, beforeEach, afterEach, it, expect */
describe("Test 3D gliders and parameter ranges", function () {
    var board, view, box;

    beforeEach(function () {
        box = document.createElement('div');
        box.id = 'jxgbox-glider-ranges';
        box.style.cssText = 'width: 500px; height: 500px;';
        document.body.appendChild(box);
        board = JXG.JSXGraph.initBoard(box.id, { renderer: 'svg', axis: false, boundingbox: [-8, 8, 8, -8], showCopyright: false, showNavigation: false });
        view = board.create('view3d', [[-6, -3], [8, 8], [[-3, 3], [-3, 3], [-3, 3]]]);
    });

    afterEach(function () {
        try { JXG.JSXGraph.freeBoard(board); } catch (e) { /* the board may be unusable after a failure */ }
        box.remove();
    });

    function expectCoords(c, e) {
        var i;

        for (i = 0; i < 4; i++) {
            expect(c[i]).toBeCloseTo(e[i], 3);
        }
    }

    it("glides on a plane with the default range", function () {
        var p = view.create('plane3d', [[0, 0, 0.5], [1, 0, 0], [0, 1, 0]]);

        expectCoords(view.create('point3d', [1, 1, 1, p]).coords, [1, 1, 1, 0.5]);
    });

    it("glides on a curve and a surface whose ranges are functions", function () {
        var f = function (t) { return [t, 0, 0.5]; },
            c = view.create('curve3d', [f, function () { return [0, 2]; }]),
            r = function () { return [-2, 2]; },
            s = view.create('functiongraph3d', [function () { return 0.5; }, r, r], { type: 'wireframe' });

        expectCoords(view.create('point3d', [1, 0, 0.5, c]).coords, [1, 1, 0, 0.5]);
        expectCoords(view.create('point3d', [1, 1, 0.5, s]).coords, [1, 1, 1, 0.5]);
    });

    it("glides on a transformed copy", function () {
        var c = view.create('curve3d', [function (t) { return [t, 0, 0.5]; }, [0, 2]]),
            t = view.create('transform3d', [0, 0, 1], { type: 'translate' }),
            d = view.create('curve3d', [c, t]);

        expectCoords(view.create('point3d', [1, 0, 1.5, d]).coords, [1, 1, 0, 1.5]);
    });

    it("keeps unbounded directions free when dragging along a half plane", function () {
        var p = view.create('plane3d', [[0, 0, 0], [1, 0, 0], [0, 1, 0], [0, Infinity], [-Infinity, Infinity]]),
            g = view.create('point3d', [-1, 1, 0, p]),
            s = view.project3DTo2D([1, 2, -1, 0]);
        expectCoords(g.coords, [1, 0, 1, 0]);
        expectCoords(p.projectScreenCoords(s.slice(1), g.position, false), [1, 2, -1, 0]);
    });

    it("rejects a data curve without leaving a broken point on the board", function () {
        var c = view.create('curve3d', [[-1, 0, 1], [0, 0, 0], [0, 0, 0]]),
            count = board.objectsList.length;
        expect(function () { view.create('point3d', [0, 0, 0, c]); }).toThrowError(/data curve/);
        expect(board.objectsList.length).toBe(count);
        board.update();
    });
});
