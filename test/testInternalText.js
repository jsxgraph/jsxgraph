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

describe("Text with display 'internal'", function () {
    var div, board;

    beforeEach(function () {
        div = document.createElement("div");
        div.style.cssText = "width: 200px; height: 200px;";
        document.body.appendChild(div);
        board = JXG.JSXGraph.initBoard(div, {
            renderer: "svg", showCopyright: false, showNavigation: false
        });
    });

    afterEach(function () {
        JXG.JSXGraph.freeBoard(board);
        div.remove();
    });

    it("shows a name with an index without HTML tags", function () {
        var name = "k_{ab}^{12}",
            point = board.create("point", [1, 1], {name: "A_1", label: {display: "internal"}}),
            text = board.create("text", [0, 0, "x^2 + <value>1</value>"], {display: "internal"}),
            dynamic = board.create("text", [0, 1, function () { return name; }], {display: "internal"});

        expect(point.label.rendNode.textContent).toBe("A_1");
        expect(text.rendNode.textContent).toBe("x^2 + 1.00");
        expect(dynamic.rendNode.textContent).toBe("k_{ab}^{12}");
        name = "f_1";
        board.update();
        expect(dynamic.rendNode.textContent).toBe("f_1");
    });

    it("does not change the subscripts of HTML texts", function () {
        var point = board.create("point", [1, 1], {name: "A_1"});

        expect(point.label.rendNode.innerHTML).toBe("A<sub>1</sub>");
    });
});
