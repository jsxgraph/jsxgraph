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

describe("SVG markers of arrows", function () {
    var div, board;

    function markers() {
        return board.renderer.defs.querySelectorAll("marker").length;
    }

    beforeEach(function () {
        div = document.createElement("div");
        div.style.cssText = "width: 300px; height: 300px;";
        document.body.appendChild(div);
        board = JXG.JSXGraph.initBoard(div, {renderer: "svg", showCopyright: false, showNavigation: false});
    });
    afterEach(function () {
        JXG.JSXGraph.freeBoard(board);
        div.remove();
    });

    ["a b", "a/b", ":r1:", "f(x)", "a'b", "ü"].forEach(function (id) {
        it("resolves and reuses the marker for " + id, function () {
            var n = markers(), arrow = board.create("arrow", [[0, 0], [1, 1]], {id: id}), url;

            board.update();
            url = arrow.rendNode.getAttribute("marker-end");
            expect(url).toMatch(/^url\("#.*"\)$/);
            expect(document.getElementById(decodeURIComponent(url.slice(6, -2)))).toBe(arrow.rendNodeTriangleEnd);
            expect(markers()).toBe(n + 1);
        });
    });

    it("removes both markers with the curve", function () {
        var n = markers(), c = board.create("curve", [[0, 1, 2], [0, 1, 0]], {
            firstArrow: true, lastArrow: true
        });
        expect(markers()).toBe(n + 2);
        board.removeObject(c);
        expect(markers()).toBe(n);
    });

    it("removes the markers of traces in clearTrace", function () {
        var n = markers(), p = board.create("point", [0, 0]),
            arrow = board.create("arrow", [p, [2, 2]], {trace: true});

        p.moveTo([1, 0]);
        p.moveTo([1, 1]);
        arrow.clearTrace();
        expect(markers()).toBe(n + 1);
        board.removeObject(arrow);
        expect(markers()).toBe(n);
    });
});
