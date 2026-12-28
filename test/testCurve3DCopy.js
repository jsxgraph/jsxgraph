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
describe("Test Curve3D after removing transformations", function () {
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

    it("follows its source after the last translation is removed", function () {
        var a = 1,
            c = view.create('curve3d', [function (u) { return [a * u, u, 0]; }, [0, 1]]),
            t = view.create('transform3d', [1, 0, 0], {type: 'translate'}),
            k = view.create('curve3d', [c, t]);
        k.removeTransform(t);
        a = 2;
        board.update();
        expect(k.points).toEqual(c.points);
        expect(k.F(0.5)).toEqual(c.F(0.5));
        expect(k.element2D.rendNode.getAttribute('d')).toBe(c.element2D.rendNode.getAttribute('d'));
        k.addTransform(c, t);
        board.update();
        expect(k.X(0.5)).toBe(2);
    });

    it("restores data points after clearTransforms on a copy of a copy", function () {
        var c = view.create('curve3d', [[0, 1, 2], [1, 0, 1], [0, 1, 0]]),
            t = view.create('transform3d', [0, 0, 1], {type: 'translate'}),
            k = view.create('curve3d', [c, t]),
            m = view.create('curve3d', [k, t]);
        m.clearTransforms();
        board.update();
        expect(m.points).toEqual(k.points);
        expect(m.F(1)).toEqual(k.F(1));
        expect(m.points[0]).not.toBe(k.points[0]);
    });
});
