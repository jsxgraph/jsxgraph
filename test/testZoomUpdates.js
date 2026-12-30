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

describe("Board zoom updates", function () {
    var box, board;

    beforeEach(function () {
        box = document.createElement("div");
        box.style.cssText = "width: 500px; height: 500px;";
        document.body.appendChild(box);
        board = JXG.JSXGraph.initBoard(box, {boundingbox: [-5, 5, 5, -5]});
    });

    afterEach(function () {
        JXG.JSXGraph.freeBoard(board);
        box.remove();
    });

    it("uses the new zoom factors when redrawing for setBoundingBox", function () {
        var point = board.create("point", [1, 1], {
            size: function () { return board.zoomX + board.zoomY; }
        }), radius = point.rendNode.getAttribute("rx");

        board.zoomIn();
        board.setBoundingBox([-5, 5, 5, -5]);
        expect(point.rendNode.getAttribute("rx")).toBe(radius);

        board.setBoundingBox([-2.5, 5, 2.5, -5], false, "update");
        expect(+point.rendNode.getAttribute("rx")).toBe(+radius + 1);
    });

    ["zoomIn", "zoomOut", "setZoom", "zoom100", "zoomAllPoints"].forEach(function (method) {
        it("updates the board once for " + method, function () {
            var count = 0;

            board.create("point", [1, 1]);
            board.create("point", [3, -1]);
            board.zoomIn();
            board.on("update", function () { count++; });
            if (method === "setZoom") {
                board.setZoom(2, 2);
            } else {
                board[method]();
            }
            expect(count).toBe(1);
        });
    });
});
