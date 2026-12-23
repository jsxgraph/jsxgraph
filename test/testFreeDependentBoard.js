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

describe("freeBoard() of a dependent board", function () {
    it("does not break updates of the main board", function () {
        var point, copy, divs = [0, 1].map(function () {
                var div = document.createElement("div");
                div.style.cssText = "width: 300px; height: 300px;";
                document.body.appendChild(div);
                return div;
            }),
            boards = divs.map(function (div) {
                return JXG.JSXGraph.initBoard(div, {renderer: "svg", showCopyright: false, showNavigation: false});
            });

        boards[0].addChild(boards[1]);
        JXG.JSXGraph.freeBoard(boards[1]);
        expect(function () { boards[0].update(); }).not.toThrow();
        boards[1] = JXG.JSXGraph.initBoard(divs[1], {});
        point = boards[0].create("point", [0, 0]);
        copy = boards[1].create("point", [function () { return point.X(); }, 0]);
        boards[0].addChild(boards[1]);
        point.moveTo([2, 0]);
        expect(copy.X()).toBeCloseTo(2, 6);
        JXG.boards.noBoard = null;
        expect(function () { JXG.JSXGraph.freeBoard(boards[1]); }).not.toThrow();
        delete JXG.boards.noBoard;
        JXG.JSXGraph.freeBoard(boards[0]);
        divs.forEach(function (div) { div.remove(); });
    });
});
