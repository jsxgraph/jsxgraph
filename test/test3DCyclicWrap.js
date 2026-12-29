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
describe("Test 3D cyclic gliders", function () {
    var board, view, box;

    beforeEach(function () {
        box = document.createElement('div');
        box.id = 'jxgbox-cyclic-wrap';
        box.style.cssText = 'width: 500px; height: 500px;';
        document.body.appendChild(box);
        board = JXG.JSXGraph.initBoard(box.id, { renderer: 'svg', axis: false, boundingbox: [-8, 8, 8, -8], showCopyright: false, showNavigation: false });
        view = board.create('view3d', [[-6, -3], [8, 8], [[-3, 3], [-3, 3], [-3, 3]]]);
    });

    afterEach(function () {
        try { JXG.JSXGraph.freeBoard(board); } catch (e) { /* the board may be unusable after a failure */ }
        box.remove();
    });

    it("wraps the parameter into the range", function () {
        [[0, 2], [0.25, 2.25], [-1, 1]].forEach(function (r) {
            var f = function (t) { return [2 * Math.cos(t), 2 * Math.sin(t), 0]; },
                c = view.create('curve3d', [f, [r[0] * Math.PI, r[1] * Math.PI]]),
                s = view.project3DTo2D(f(1.5)),
                q = c.projectScreenCoords([s[1], s[2]], [1.2], true);

            expect(q[1]).toBeCloseTo(f(1.5)[0], 2);
            expect(q[2]).toBeCloseTo(f(1.5)[1], 2);
        });
    });

    it("keeps a negative angle inside [-PI, PI] after release", function () {
        var f = function (t) { return [2 * Math.cos(t), 2 * Math.sin(t), 0]; },
            c = view.create('curve3d', [f, [-Math.PI, Math.PI]]),
            s = view.project3DTo2D(f(-1.5)), params = [-1.2],
            q = c.projectScreenCoords(s.slice(1), params, true);
        expect(params[0]).toBeCloseTo(-1.5, 3);
        expect(c.projectCoords(q, params)[2]).toBeCloseTo(f(-1.5)[1], 3);
    });
});
