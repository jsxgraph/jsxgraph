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
describe("Test 3D removal of meshes and ticks", function () {
    var board, view, box;

    beforeEach(function () {
        box = document.createElement('div');
        box.id = 'jxgbox-remove';
        box.style.cssText = 'width: 500px; height: 500px;';
        document.body.appendChild(box);
        board = JXG.JSXGraph.initBoard(box.id, { renderer: 'svg', axis: false, boundingbox: [-8, 8, 8, -8], showCopyright: false, showNavigation: false });
        view = board.create('view3d', [[-6, -3], [8, 8], [[-3, 3], [-3, 3], [-3, 3]]]);
    });

    afterEach(function () {
        try { JXG.JSXGraph.freeBoard(board); } catch (e) { /* the board may be unusable after a failure */ }
        box.remove();
    });

    [
        ['mesh3d', [[0, 0, 0], [1, 0, 0], [0, 1, 0], [-2, 2], [-2, 2]]],
        ['ticks3d', [[0, 0, 0], [1, 0, 0], 3, [0, 1, 0]]]
    ].forEach(function (c) {
        it("removes " + c[0], function () {
            var count = board.objectsList.length,
                el = view.create(c[0], c[1], { drawLabels: true });

            view.removeObject(el);
            expect(board.objectsList.length).toBe(count);
            el = view.create(c[0], c[1], { drawLabels: true });
            view.removeObject([el.id]);
            expect(board.objectsList.length).toBe(count);
            expect(board.objectsList.indexOf(el)).toBe(-1);
        });
    });
});
