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

describe("Grid on axes without ticks", function () {
    var div, board;

    beforeEach(function () {
        div = document.createElement("div");
        div.style.cssText = "width: 300px; height: 300px;";
        document.body.appendChild(div);
        board = JXG.JSXGraph.initBoard(div, {
            renderer: "svg", axis: true, grid: true, showCopyright: false, showNavigation: false
        });
    });
    afterEach(function () {
        JXG.JSXGraph.freeBoard(board);
        div.remove();
    });

    it("survives removeAllTicks() of a default axis", function () {
        board.defaultAxes.x.removeAllTicks();
        board.defaultAxes.y.removeAllTicks();
        expect(function () { board.fullUpdate(); }).not.toThrow();
        expect(function () { board.zoomIn(); }).not.toThrow();
        expect(function () { board.create("grid", []); }).not.toThrow();
    });

    it("allows a replacement after removing the last default ticks", function () {
        var axis = board.defaultAxes.x;
        axis.removeTicks(axis.defaultTicks);
        board.fullUpdate();
        board.create("ticks", [axis, 2]);
        expect(function () { board.zoomIn(); }).not.toThrow();
    });
});
