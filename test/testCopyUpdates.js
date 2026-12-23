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


describe("CopyUpdates", function () {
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

    var view, t;

    beforeEach(function () {
        init();
        view = board.create('view3d', [[-4, -4], [8, 8], [[-3, 3], [-3, 3], [-3, 3]]]);
        t = view.create('transform3d', [0, 0, 1], {type: 'translate'});
    });


    it("keeps changes to copy ranges local", function () {
        var s = view.create('line3d', [[0, 0, 0], [1, 0, 0]]),
            p = view.create('plane3d', [[0, 0, 0], [1, 0, 0], [0, 1, 0], [-1, 1], [0, 2]]),
            line = view.create('line3d', [s, t]),
            plane = view.create('plane3d', [p, t]);
        line.range[1] = 3;
        plane.range_u[0] = -2;
        plane.range_v[1] = 3;
        board.update();
        expect(s.endpoints[1].X()).toBeCloseTo(1, 8);
        expect(p.range_u).toEqual([-1, 1]);
        expect(p.range_v).toEqual([0, 2]);
    });

    it("uses the copy's own samples after clearTransforms", function () {
        var curve = view.create('curve3d', [function (u) { return [u, u, 0]; }, [0, 2]]),
            copy = view.create('curve3d', [curve, t]);
        copy.clearTransforms();
        copy.updateDataArray = function () {
            this.dataX = [1, 2];
            this.dataY = [0, 1];
            this.dataZ = [0, 0];
        };
        board.update();
        expect(copy.points.length).toBe(2);
        expect(copy.points[0]).toEqual([1, 1, 0, 0]);
    });

    it("accepts a function in place of a range array", function () {
        var range = function () { return [0, 1]; },
            line = view.create('line3d', [[0, 0, 0], [1, 0, 0], range]),
            copy = view.create('line3d', [line, t]);
        expect(copy.range).toBe(range);
    });
});
