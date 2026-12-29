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

describe("zoomElements", function () {
    var div, board;

    beforeEach(function () {
        div = document.createElement("div");
        div.style.cssText = "width: 400px; height: 300px;";
        document.body.appendChild(div);
        board = JXG.JSXGraph.initBoard(div, {boundingbox: [-4, 3, 4, -3]});
    });

    afterEach(function () {
        JXG.JSXGraph.freeBoard(board);
        div.remove();
    });

    it("centres a single point at the existing scale", function () {
        board.zoomElements([board.create("point", [1, 2])]);
        expect(board.getBoundingBox()).toEqual([-3, 5, 5, -1]);
    });

    it("ignores 3D elements without screen bounds", function () {
        var view = board.create("view3d", [[-2, -2], [4, 4], [[-1, 1], [-1, 1], [-1, 1]]]),
            point = view.create("point3d", [1, 1, 1]);
        board.zoomElements([point]);
        expect(board.getBoundingBox()).toEqual([-4, 3, 4, -3]);
        board.zoomElements([point, board.create("point", [2, 1])]);
        expect(board.getBoundingBox()).toEqual([-2, 4, 6, -2]);
    });

    it("keeps a circle of radius 0 at the origin in view", function () {
        var box;

        board.zoomElements([board.create("circle", [[0, 0], 0]), board.create("point", [8, 8])]);
        box = board.getBoundingBox();
        expect(box[0]).toBeLessThan(0);
        expect(box[3]).toBeLessThan(0);
        expect(box[1]).toBeGreaterThan(8);
        expect(box[2]).toBeGreaterThan(8);
    });
});
