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

    it("keeps keyboard focus available on draft points", function () {
        var point = board.create("point", [0, 0], {
            draft: {draft: true},
            tabindex: 0
        });

        expect(point.rendNode.getAttribute("tabindex")).toBe("0");
        point.rendNode.focus();
        expect(document.activeElement).toBe(point.rendNode);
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

    it("clears managed ARIA attributes when disabled and restores them when re-enabled", function () {
        var enabled = true,
            line = board.create("line", [[0, 0], [1, 0]], {
                aria: {enabled: function () { return enabled; }, hidden: true}
            }),
            text = board.create("text", [1, 1, "A"], {
                aria: {enabled: true, label: "First point"}
            });

        expect(line.rendNode.getAttribute("aria-hidden")).toBe("true");
        line.rendNode.setAttribute("aria-describedby", "caption");
        enabled = false;
        text.setAttribute({aria: {enabled: false}});
        board.update();
        expect(line.rendNode.hasAttribute("aria-hidden")).toBeFalse();
        expect(line.rendNode.getAttribute("aria-describedby")).toBe("caption");
        expect(text.rendNode.hasAttribute("aria-label")).toBeFalse();
        expect(text.rendNode.hasAttribute("aria-live")).toBeFalse();

        enabled = true;
        text.setAttribute({aria: {enabled: true}});
        board.update();
        expect(line.rendNode.getAttribute("aria-hidden")).toBe("true");
        expect(text.rendNode.getAttribute("aria-label")).toBe("First point");
    });

    it("removes null and undefined ARIA values but keeps false and zero", function () {
        var label = "Point A",
            point = board.create("point", [0, 0], {
                aria: {
                    enabled: true,
                    label: function () { return label; },
                    hidden: false,
                    valuenow: 0
                }
            });

        expect(point.rendNode.getAttribute("aria-label")).toBe(label);
        label = null;
        board.update();
        expect(point.rendNode.hasAttribute("aria-label")).toBeFalse();
        expect(point.rendNode.getAttribute("aria-hidden")).toBe("false");
        expect(point.rendNode.getAttribute("aria-valuenow")).toBe("0");
        label = "Point A";
        board.update();
        expect(point.rendNode.getAttribute("aria-label")).toBe(label);
        label = undefined;
        board.update();
        expect(point.rendNode.hasAttribute("aria-label")).toBeFalse();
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
