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

describe("3D clearTransforms", function () {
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
        view = board.create("view3d", [[-4, -4], [8, 8], [[-2, 2], [-2, 2], [-2, 2]]]);
    });

    afterEach(function () {
        JXG.JSXGraph.freeBoard(board);
        container.remove();
    });

    [
        ["point3d", [0, 0, 0]],
        ["curve3d", [function (u) { return [u, 0, 0]; }, [0, 1]]],
        ["parametricsurface3d", [function (u, v) { return [u, v, 0]; }, [0, 1], [0, 1]]],
        ["line3d", [[0, 0, 0], [1, 0, 0]]],
        ["plane3d", [[0, 0, 0], [1, 0, 0], [0, 1, 0]]],
        ["polyhedron3d", [[[0, 0, 0], [1, 0, 0], [0, 1, 0]], [[0, 1, 2]]]]
    ].forEach(function (example) {
        it("clears the transformation stack and base of a " + example[0], function () {
            var base = view.create(example[0], example[1]),
                shift = view.create("transform3d", [1, 0, 0], { type: "translate" }),
                copy = view.create(example[0], [base, shift]),
                owner = copy.faces ? copy.faces[0] : copy;

            expect(owner.transformations).toEqual([shift]);
            expect(copy.clearTransforms()).toBe(copy);
            expect(owner.transformations).toEqual([]);
            expect(owner.baseElement).toBeNull();
            if (copy.point) {
                expect(copy.point.transformations).toEqual([]);
                expect(copy.point.baseElement).toBeNull();
            }
            expect(copy.clearTransforms()).toBe(copy);
        });
    });
});
