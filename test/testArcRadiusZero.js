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

describe("Arc and sector with radius 0", function () {
    ["arc", "sector", "minorarc", "majorarc", "minorsector"].forEach(function (type) {
        it("can be updated and drawn: " + type, function () {
            var div = document.createElement("div"), board, M, R, A, arc;

            div.style.cssText = "width: 500px; height: 500px;";
            document.body.appendChild(div);
            board = JXG.JSXGraph.initBoard(div, {
                renderer: "svg", boundingbox: [-5, 5, 5, -5], showCopyright: false, showNavigation: false
            });
            M = board.create("point", [1, 1]);
            R = board.create("point", [3, 1]);
            A = board.create("point", [-2.5, -2]);
            arc = board.create(type, [M, R, A]);

            [[1, 1, -2.5, -2], [2.5, 5.5, -3, -3.5], [-1, -3, -5.5, -1], [-5.5, -5.5, 0.5, 1]].forEach(function (c) {
                M.setPosition(JXG.COORDS_BY_USER, [c[0], c[1]]);
                A.setPosition(JXG.COORDS_BY_USER, [c[2], c[3]]);
                expect(function () { R.moveTo([c[0], c[1]]); }).not.toThrow();
                expect(board.renderer.svgRoot.outerHTML).not.toMatch(/Infinity|NaN/);
                expect(arc.dataX.length).toBe(0);
            });
            R.moveTo([3, 1]);
            expect(arc.dataX.length).toBeGreaterThan(0);
            JXG.JSXGraph.freeBoard(board);
            div.remove();
        });
    });
});
