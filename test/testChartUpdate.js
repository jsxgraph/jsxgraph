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

describe("Dynamic bar charts", function () {
    it("reads function-valued heights when an external event updates the board", function () {
        var container = document.createElement("div"),
            button = document.createElement("button"),
            board, chart,
            values = [1, 2, 3],
            heights = values.map((_, i) => () => values[i]);

        container.id = "chart-update-board";
        container.style.cssText = "width: 400px; height: 400px;";
        document.body.append(container, button);
        board = JXG.JSXGraph.initBoard(container.id, {
            axis: false,
            showCopyright: false,
            showNavigation: false
        });

        try {
            chart = board.create("chart", [[0, 1, 2], heights], { chartStyle: "bar" });
            expect(chart[0][1].vertices[1].Y()).toBe(2);
            button.addEventListener("click", function () {
                values[1] += 1;
                board.update();
            });
            button.click();
            expect(chart[0][1].vertices[1].Y()).toBe(3);
        } finally {
            JXG.JSXGraph.freeBoard(board);
            container.remove();
            button.remove();
        }
    });
});
