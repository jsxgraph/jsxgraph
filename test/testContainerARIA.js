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

describe("ARIA attributes of the board container", function () {
    var page, div;

    beforeEach(function () {
        page = document.createElement("div");
        page.innerHTML = '<h2 id="aria-heading">Parabola</h2><p id="aria-text">Drag the point.</p>' +
            '<div style="width: 200px; height: 200px;"></div>';
        document.body.appendChild(page);
        div = page.lastChild;
    });

    afterEach(function () {
        page.remove();
    });

    function init(title) {
        return JXG.JSXGraph.initBoard(div, {
            renderer: "svg", title: title || "", showCopyright: false, showNavigation: false
        });
    }

    function state() {
        return [div.getAttribute("role"), div.getAttribute("aria-label")];
    }

    it("keep the role and the label of the author", function () {
        var board;

        div.setAttribute("role", "application");
        div.setAttribute("aria-label", "Parabola, use the arrow keys");
        board = init();
        expect(state()).toEqual(["application", "Parabola, use the arrow keys"]);
        JXG.JSXGraph.freeBoard(board);
        expect(state()).toEqual(["application", "Parabola, use the arrow keys"]);
    });

    it("are set by JSXGraph if the author gave none, and a title replaces a label", function () {
        JXG.JSXGraph.freeBoard(init());
        expect(state()).toEqual(["region", ""]);
        div.setAttribute("aria-label", "Label of the author");
        JXG.JSXGraph.freeBoard(init("Title"));
        expect(state()).toEqual(["region", "Title"]);
    });

    it("do not keep the title of an earlier board in the same container", function () {
        init("First board");
        JXG.JSXGraph.freeBoard(init());
        expect(state()).toEqual(["region", ""]);
    });

    it("do not keep a title which was changed later", function () {
        var board = init("First board");

        // The title is changed in the attributes of the board and in the container
        board.attr.title = "Second board";
        div.setAttribute("aria-label", "Second board");
        JXG.JSXGraph.freeBoard(board);
        JXG.JSXGraph.freeBoard(init());
        expect(state()).toEqual(["region", ""]);
    });

    it("may name elements of the page, which stay when the board is freed", function () {
        div.setAttribute("aria-labelledby", "aria-heading");
        div.setAttribute("aria-describedby", "aria-text");
        JXG.JSXGraph.freeBoard(init());
        expect(document.getElementById("aria-heading")).not.toBeNull();
        expect(document.getElementById("aria-text")).not.toBeNull();
    });
});
