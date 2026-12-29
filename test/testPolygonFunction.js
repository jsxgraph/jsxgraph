/*
    Copyright 2008-2025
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

describe("Polygons given by a function", function () {
    var container, board, view;

    beforeEach(function () {
        container = document.createElement("div");
        container.style.cssText = "width: 500px; height: 500px;";
        document.body.appendChild(container);
        board = JXG.JSXGraph.initBoard(container, {
            renderer: "svg",
            boundingbox: [-8, 8, 8, -8],
            showCopyright: false,
            showNavigation: false
        });
        view = board.create("view3d", [[-6, -3], [8, 8], [[-3, 3], [-3, 3], [-3, 3]]]);
    });

    afterEach(function () {
        JXG.JSXGraph.freeBoard(board);
        container.remove();
    });

    it("creates a polygon from a function returning a list of coordinate arrays", function () {
        var k = 1,
            p = board.create("polygon", [function () { return [[0, 0], [k, 0], [k, 1], [0, 1]]; }]);

        expect(p.vertices.length).toBe(5);
        expect(p.borders.length).toBe(4);
        expect(p.Area()).toBeCloseTo(1, 12);
        k = 3;
        board.update();
        expect(p.vertices[2].X()).toBe(3);
        expect(p.Area()).toBeCloseTo(3, 12);
    });

    it("creates a polygonal chain from a function returning a list of coordinate arrays", function () {
        var chain = board.create("polygonalchain", [function () { return [[0, 0], [1, 0], [1, 1]]; }]);

        expect(chain.vertices.length).toBe(3);
        expect(chain.borders.length).toBe(2);
        expect(chain.vertices[2].Y()).toBe(1);
    });

    it("creates a polygon3d from a function returning a list of coordinate arrays", function () {
        var k = 1,
            list,
            p = view.create("polygon3d", [function () {
                list = [[0, 0, 0], [k, 0, 0], [0, k, 1]];
                return list;
            }]);

        expect(p.vertices.length).toBe(3);
        expect(p.vertices[1].coords).toEqual([1, 1, 0, 0]);
        k = 2;
        board.update();
        expect(p.vertices[1].coords).toEqual([1, 2, 0, 0]);
        expect(p.vertices[2].coords).toEqual([1, 0, 2, 1]);
        expect(list[2]).toEqual([0, 2, 1]);
    });

    it("hides the polygon while a point is missing in the list", function () {
        var list = [[0, 0], [1, 0], [0, 1]],
            p = board.create("polygon", [function () { return list; }]);

        list = [[0, 0], [1, 0]];
        board.update();
        expect(p.isReal).toBe(false);
        list = [[0, 0], [1, 0], [0, 2]];
        board.update();
        expect(p.isReal).toBe(true);
        expect(p.vertices[2].Y()).toBe(2);
    });

    it("still takes functions which return one point each", function () {
        var p = board.create("polygon", [
            function () { return [0, 0]; }, function () { return [1, 0]; }, function () { return [1, 0, 2]; }
        ]);

        expect(p.vertices.length).toBe(4);
        expect(p.vertices[2].Y()).toBe(2);
    });

    it("still takes a function which returns one point as a column vector", function () {
        var p = board.create("polygon", [
            function () { return JXG.Math.matMatMult([[1, 0, 0], [1, 1, 0], [0, 0, 1]], [[1], [2], [3]]); }, [0, 0], [3, 0]
        ]);

        expect(p.vertices.length).toBe(4);
        expect(p.vertices[0].X()).toBe(3);
        expect(p.vertices[0].Y()).toBe(3);
    });
});
