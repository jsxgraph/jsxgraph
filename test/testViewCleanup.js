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


describe("ViewCleanup", function () {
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

    function createView(attr) {
        return board.create('view3d', [[-4, -4], [8, 8], [[-3, 3], [-3, 3], [-3, 3]]], attr);
    }

    it("does not evaluate view dependencies during removal", function () {
        var v, p, count = 0, i;
        init();
        v = createView();
        p = v.create('point3d', [1, 2, 1]);
        board.suspendUpdate();
        for (i = 0; i < 33; i++) {
            v.create('point3d', [i / 20, 1, 1]);
        }
        board.unsuspendUpdate();
        v.create('text3d', [0, 0, 0, function () { return String(v.objects[p.id].X()); }]);
        board.on('update', function () { count++; });
        board.removeObject(v);
        expect(board.objects[v.id]).toBeUndefined();
        expect(count).toBeLessThan(33);
        expect(board.isSuspendedUpdate).toBe(false);
    });

    it("ignores a request to remove only the projection of a point", function () {
        var v, p, projection;
        init();
        v = createView();
        p = v.create('point3d', [1, 2, 1]);
        projection = p.element2D;
        v.removeObject(projection);
        expect(board.objects[projection.id] === projection).toBe(true);
        expect(v.objects[p.id] === p).toBe(true);
    });

    it("retains names owned by the second view", function () {
        var a, b;
        init();
        a = createView();
        b = createView();
        board.removeObject(a);
        expect(board.select('az') === b.az_slide).toBe(true);
        expect(board.select('el') === b.el_slide).toBe(true);
    });
});
