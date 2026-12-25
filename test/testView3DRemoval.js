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
describe("Test 3D helper elements after removal", function () {
    var board, view, box;

    beforeEach(function () {
        box = document.createElement('div');
        box.id = 'jxgbox-leftovers';
        box.style.cssText = 'width: 500px; height: 500px;';
        document.body.appendChild(box);
        board = JXG.JSXGraph.initBoard(box.id, { renderer: 'svg', axis: false, boundingbox: [-8, 8, 8, -8], showCopyright: false, showNavigation: false });
        view = board.create('view3d', [[-6, -3], [8, 8], [[-3, 3], [-3, 3], [-3, 3]]]);
    });

    afterEach(function () {
        try { JXG.JSXGraph.freeBoard(board); } catch (e) { /* the board may be unusable after a failure */ }
        box.remove();
    });

    it("removes the sliders with the view", function () {
        var count = board.objectsList.length,
            v = board.create('view3d', [[-6, -3], [8, 8], [[-3, 3], [-3, 3], [-3, 3]]]);

        board.removeObject(v);
        expect(board.objectsList.length).toBe(count);
    });

    it("removes helper points with their element", function () {
        [['plane3d', [[0, 0, 0], [1, 0, 0], [0, 1, 0]]], ['sphere3d', [[0, 0, 0], 1]], ['polygon3d', [[0, 0, 0], [1, 0, 0], [0, 1, 0]]]].forEach(function (c) {
            var count = board.objectsList.length;

            view.removeObject(view.create(c[0], c[1]));
            expect(board.objectsList.length).toBe(count);
        });
    });

    it("keeps a point supplied by the author", function () {
        var p = view.create('point3d', [1, 2, 3]);
        view.removeObject(view.create('plane3d', [p, [1, 0, 0], [0, 1, 0]]));
        expect(view.select(p.id)).toBe(p);
    });

    it("removes the SVG of the entire view on every cycle (#959)", function () {
        var count = box.querySelectorAll('*').length, v, i;
        for (i = 0; i < 2; i++) {
            v = board.create('view3d', [[-2, -2], [4, 4], [[-2, 2], [-2, 2], [-1, 1]]]);
            v.create('point3d', [0, 0, 0]);
            board.removeObject(v);
            expect(box.querySelectorAll('*').length).toBe(count);
        }
    });

    it("cleans up the arrowheads in the SVG definitions", function () {
        var count = box.querySelectorAll('marker').length,
            arrow = board.create('arrow', [[1, 1], [2, 2]]);
        expect(box.querySelectorAll('marker').length).toBeGreaterThan(count);
        board.removeObject(arrow);
        expect(box.querySelectorAll('marker').length).toBe(count);
    });
});
