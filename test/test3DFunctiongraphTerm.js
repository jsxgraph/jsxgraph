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

describe("Terms of functiongraph3d", function () {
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

    ["x", "y"].forEach(function (term, i) {
        it("plots the term '" + term + "' although an axis has the same name", function () {
            var graph;

            // An axis of the view has this name.
            expect(view.select(term).name).toBe(term);
            graph = view.create("functiongraph3d", [term, [-1, 1], [-1, 1]], { stepsU: 2, stepsV: 2 });
            expect(graph.Z(0.5, 0.25)).toBe([0.5, 0.25][i]);
        });
    });

    it("plots the term 'x' in JessieCode", function () {
        board.jc.scope.locals.view = view;
        board.jc.parse("f = functiongraph3d(view, 'x', [-1, 1], [-1, 1]);");
        expect(board.jc.scope.locals.f.Z(0.5, 0.25)).toBe(0.5);
    });
});
