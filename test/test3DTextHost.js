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

describe("Text3D on a host", function () {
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
        view = board.create("view3d", [[-4, -4], [8, 8], [[-3, 3], [-3, 3], [-3, 3]]], { axesPosition: "none" });
    });

    afterEach(function () {
        JXG.JSXGraph.freeBoard(board);
        container.remove();
    });

    function expectPosition(text, x, y, z) {
        expect(text.X()).toBeCloseTo(x, 5);
        expect(text.Y()).toBeCloseTo(y, 5);
        expect(text.Z()).toBeCloseTo(z, 5);
    }

    function checkHost(host, start, x, y, z) {
        var text = view.create("text3d", [start, "A", host]),
            i;

        expectPosition(text, x, y, z);
        for (i = 0; i < 5; i++) {
            board.update();
            expectPosition(text, x, y, z);
        }
    }

    it("keeps text on its plane", function () {
        var plane = view.create("plane3d", [
            [0, 0, 0], [1, 0, 0], [0, 1, 0], [-2, 2], [-2, 2]
        ]);
        checkHost(plane, [1, 1, 2], 1, 1, 0);
    });

    it("keeps text on its curve", function () {
        var curve = view.create("curve3d", [
            function (u) { return [u, 0, 0]; }, [-2, 2]
        ]);
        checkHost(curve, [1, 1, 2], 1, 0, 0);
    });

    it("keeps text on a slanted line", function () {
        var line = view.create("line3d", [[0, 0, 0], [1, 0, 1]]);
        checkHost(line, [1, 0, 0], 0.5, 0, 0.5);
    });

    it("keeps text on its parametric surface", function () {
        var surface = view.create("parametricsurface3d", [
            function (u, v) { return [u, v, u]; }, [-2, 2], [-2, 2]
        ], { stepsU: 2, stepsV: 2 });
        checkHost(surface, [1, 0.75, 0], 0.5, 0.75, 0.5);
    });

    it("keeps text on a translated sphere", function () {
        var sphere = view.create("sphere3d", [[1, 1, 0], 1]);
        checkHost(sphere, [1, 3, 0], 1, 2, 0);
    });

    it("projects a dragged label back onto its host", function () {
        var plane = view.create("plane3d", [
                [0, 0, 0], [1, 0, 0], [0, 1, 0], [-2, 2], [-2, 2]
            ]),
            text = view.create("text3d", [0, 0, 0, "A", plane], { fixed: false }),
            target = view.project3DTo2D([1, 0.5, -1, 0]);

        text.element2D.setPositionDirectly(JXG.COORDS_BY_USER, target.slice(1));
        board.update(text.element2D);
        expectPosition(text, 0.5, -1, 0);
        board.update();
        expectPosition(text, 0.5, -1, 0);
    });
});
