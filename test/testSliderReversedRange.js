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

describe("Slider with a reversed range and snapWidth", function () {
    [[[5, 5, 0], 3, 2], [[2, 2, -2], 3, -1], [[5, 5, 0], 2, 1], [[5, 5, 0], 1, 0], [[0, 0, 5], 3, 3]].forEach(function (c) {
        it("stays in the range " + JSON.stringify(c[0]) + ", snapWidth " + c[1], function () {
            var div = document.createElement("div"), board, s;

            div.style.cssText = "width: 300px; height: 300px;";
            document.body.appendChild(div);
            board = JXG.JSXGraph.initBoard(div, {renderer: "svg", showCopyright: false, showNavigation: false});
            s = board.create("slider", [[-2, 0], [2, 0], c[0]], {snapWidth: c[1]});
            s.moveTo([2, 0]);
            board.update();
            expect(s.Value()).toBeCloseTo(c[2], 10);
            expect(s.X()).toBeCloseTo(-2 + 4 * (c[2] - c[0][0]) / (c[0][2] - c[0][0]), 8);
            JXG.JSXGraph.freeBoard(board);
            div.remove();
        });
    });
});
