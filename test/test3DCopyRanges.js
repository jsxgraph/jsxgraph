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
describe("Test 3D transformed copies", function () {
    var board, view, box;

    beforeEach(function () {
        box = document.createElement('div');
        box.id = 'jxgbox-transformed-copies';
        box.style.cssText = 'width: 500px; height: 500px;';
        document.body.appendChild(box);
        board = JXG.JSXGraph.initBoard(box.id, { renderer: 'svg', axis: false, boundingbox: [-8, 8, 8, -8], showCopyright: false, showNavigation: false });
        view = board.create('view3d', [[-6, -3], [8, 8], [[-3, 3], [-3, 3], [-3, 3]]]);
    });

    afterEach(function () {
        try { JXG.JSXGraph.freeBoard(board); } catch (e) { /* the board may be unusable after a failure */ }
        box.remove();
    });

    it("keeps a segment a segment", function () {
        var s = view.create('line3d', [[0, 0, 0], [1, 0, 0]]),
            t = view.create('transform3d', [0, 0, 1], { type: 'translate' }),
            c = view.create('line3d', [s, t]);

        board.update();
        expect(c.endpoints[0].X()).toBeCloseTo(0, 10);
        expect(c.endpoints[1].X()).toBeCloseTo(1, 10);
        expect(c.endpoints[1].Z()).toBeCloseTo(1, 10);
    });

    it("extends the copy of a segment if straightFirst or straightLast is given", function () {
        var s = view.create('line3d', [[0, 0, 0], [1, 0, 0]]),
            t = view.create('transform3d', [0, 0, 1], { type: 'translate' }),
            c = view.create('line3d', [s, t], { straightFirst: true, straightLast: true });

        board.update();
        expect(c.endpoints[0].X()).toBeCloseTo(-3, 8);
        expect(c.endpoints[1].X()).toBeCloseTo(3, 8);
    });

    it("inherits both finite plane ranges unless the copy overrides them", function () {
        var p = view.create('plane3d', [[0, 0, 0], [1, 0, 0], [0, 1, 0], [-1, 1], [0, 2]]),
            t = view.create('transform3d', [0, 0, 1], { type: 'translate' }),
            c = view.create('plane3d', [p, t]),
            d = view.create('plane3d', [p, t, [-2, 2], [-3, 3]]);
        expect(c.range_u).toEqual([-1, 1]);
        expect(c.range_v).toEqual([0, 2]);
        expect(d.range_u).toEqual([-2, 2]);
        expect(d.range_v).toEqual([-3, 3]);
    });
});
