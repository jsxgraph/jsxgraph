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
describe("SVG keyboard focus", function () {
    var board, container;

    beforeEach(function () {
        container = document.createElement("div");
        container.style.cssText = "width: 300px; height: 200px";
        document.body.appendChild(container);
        board = JXG.JSXGraph.initBoard(container, {
            renderer: "svg",
            keyboard: { enabled: true }
        });
    });

    afterEach(function () {
        JXG.JSXGraph.freeBoard(board);
        container.remove();
    });

    it("omits tabindex on decorative lines without changing named points", function () {
        var line = board.create("line", [[0, 1], [1, 0]], {
                tabindex: null,
                aria: { enabled: true, hidden: true }
            }),
            point = board.create("point", [1, 2], {
                tabindex: 0,
                aria: { enabled: true, label: "Point A, draggable" }
            });

        expect(line.rendNode.hasAttribute("tabindex")).toBeFalse();
        expect(line.rendNode.getAttribute("aria-hidden")).toBe("true");
        expect(point.rendNode.getAttribute("tabindex")).toBe("0");
        expect(point.rendNode.getAttribute("aria-label")).toBe("Point A, draggable");
    });

    it("removes and restores focus on an existing element", function () {
        var point = board.create("point", [0, 0], { tabindex: 0 });

        point.setAttribute({ tabindex: null });
        expect(point.rendNode.hasAttribute("tabindex")).toBeFalse();
        point.setAttribute({ tabindex: -1 });
        expect(point.rendNode.getAttribute("tabindex")).toBe("-1");
        point.setAttribute({ tabindex: 0 });
        expect(point.rendNode.getAttribute("tabindex")).toBe("0");
    });

    it("keeps the evaluated value when replacing the tabindex with a callback", function () {
        var point = board.create("point", [0, 0], { tabindex: 0 }),
            index = 0;

        point.setAttribute({ tabindex: function () { return index; } });
        expect(point.rendNode.getAttribute("tabindex")).toBe("0");
        index = null;
        board.update();
        expect(point.rendNode.hasAttribute("tabindex")).toBeFalse();
        index = 1;
        board.update();
        expect(point.rendNode.getAttribute("tabindex")).toBe("1");
    });
});
