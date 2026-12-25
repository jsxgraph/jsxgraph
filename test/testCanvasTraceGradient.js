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

describe("Trace on a canvas board", function () {
    ["linear", "radial"].forEach(function (gradient) {
        it("works with a gradient: " + gradient, function () {
            var div = document.createElement("div"), board, p;

            div.style.cssText = "width: 300px; height: 300px;";
            document.body.appendChild(div);
            board = JXG.JSXGraph.initBoard(div, {
                renderer: "canvas", boundingbox: [-5, 5, 5, -5], showCopyright: false, showNavigation: false
            });
            p = board.create("point", [0, 0]);
            expect(function () {
                board.create("circle", [p, 2], {trace: true, fillColor: "#ff0000", gradient: gradient});
                p.moveTo([1, 0]);
            }).not.toThrow();
            JXG.JSXGraph.freeBoard(board);
            div.remove();
        });
    });
});
