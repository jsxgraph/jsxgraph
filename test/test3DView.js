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

describe("View3D methods", function () {
    var container, board;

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
    });

    afterEach(function () {
        JXG.JSXGraph.freeBoard(board);
        container.remove();
    });

    function createView(attributes) {
        return board.create("view3d", [[-6, -3], [8, 8], [[-3, 3], [-3, 3], [-3, 3]]], attributes);
    }

    ["parallel", "central"].forEach(function (projection) {
        it("projects a 2D point onto planes with arbitrary normals, " + projection, function () {
            var view = createView({ projection: projection }),
                p = [1, 1, 2, 0.5],
                q = view.project3DTo2D(p),
                point = { coords: { usrCoords: [1, q[1] / q[0], q[2] / q[0]] } };

            // All planes contain p.
            [[0, 0, 0, 1], [0, 0, 0, 2], [0, 3, 0, 0], [0, 0, 0.1, 0], [0, 1, 2, 3]].forEach(function (normal) {
                var res = view.project2DTo3DPlane(point, normal, p);

                expect(res[1] / res[0]).toBeCloseTo(1, 8);
                expect(res[2] / res[0]).toBeCloseTo(2, 8);
                expect(res[3] / res[0]).toBeCloseTo(0.5, 8);
            });
        });
    });
});
