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

describe("Board pointer coordinates in zoomed and scaled layouts", function () {
    var wrapper, box, board;

    beforeEach(function () {
        wrapper = document.createElement("div");
        wrapper.style.cssText = "position: fixed; left: 100px; top: 100px; transform-origin: 0 0;";
        box = document.createElement("div");
        box.style.cssText = "width: 500px; height: 500px;";
        wrapper.appendChild(box);
        document.body.appendChild(wrapper);
        board = JXG.JSXGraph.initBoard(box, {
            renderer: "svg",
            resize: { enabled: false },
            boundingbox: [-5, 5, 5, -5], showNavigation: false, showCopyright: false
        });
    });

    afterEach(function () {
        JXG.JSXGraph.freeBoard(board);
        wrapper.remove();
    });

    function drag(x, y, type) {
        function send(event, dx, dy) {
            box.dispatchEvent(new PointerEvent(event, {
                bubbles: true, cancelable: true, pointerId: 1, pointerType: type,
                button: event === "pointermove" ? -1 : 0, buttons: event === "pointerup" ? 0 : 1,
                clientX: x + dx, clientY: y + dy
            }));
        }

        send("pointerdown", 0, 0);
        send("pointermove", 24, -12);
        send("pointerup", 24, -12);
    }

    [
        "zoom: 150%",
        "scale: 0.6 1.5",
        "scale: 1.5; transform: matrix(1, 0.25, 0.25, 1, 0, 0)"
    ].forEach(function (style) {
        it("keeps a point under the pointer with " + style, function () {
            var point = board.create("point", [1, 1]), before, after;

            wrapper.style.cssText += style;
            before = point.rendNode.getBoundingClientRect();
            drag(before.left + before.width / 2, before.top + before.height / 2, "mouse");
            after = point.rendNode.getBoundingClientRect();
            expect(after.left - before.left).toBeCloseTo(24, 0);
            expect(after.top - before.top).toBeCloseTo(-12, 0);
        });
    });

    it("combines stylesheet zoom on an ancestor with scale on the board", function () {
        var style = document.createElement("style"), rect, pos;

        style.textContent = ".jxg-pointer-zoom { zoom: 125%; }";
        wrapper.appendChild(style);
        wrapper.className = "jxg-pointer-zoom";
        box.style.scale = "80% 120%";
        box.style.transformOrigin = "0 0";
        rect = box.getBoundingClientRect();
        pos = board.getMousePosition(new MouseEvent("mousemove", {
            clientX: rect.left + 100, clientY: rect.top + 150
        }));
        expect(pos[0]).toBeCloseTo(100, 5);
        expect(pos[1]).toBeCloseTo(100, 5);
    });

    it("uses the same transformed position for user coordinates and hit testing", function () {
        var point = board.create("point", [2, -1]), rect, event, hits, coords;

        wrapper.style.transform = "scale(0.6)";
        rect = point.rendNode.getBoundingClientRect();
        event = new MouseEvent("mousedown", {
            clientX: rect.left + rect.width / 2, clientY: rect.top + rect.height / 2
        });
        hits = board.getAllUnderMouse(event);
        coords = hits.pop();
        expect(coords[0]).toBeCloseTo(2, 5);
        expect(coords[1]).toBeCloseTo(-1, 5);
        expect(hits).toContain(point);
    });

    ["segment", "circle", "polygon"].forEach(function (type) {
        it("translates a " + type + " from the first pointer move", function () {
            var parents = {
                    segment: [[-4, -1], [-4, 1]],
                    circle: [[0, 3], [1, 3]],
                    polygon: [[0, -1], [2, -1], [2, -3], [0, -3]]
                },
                element = board.create(type, parents[type], {hasInnerPoints: type === "polygon"}),
                rect = element.rendNode.getBoundingClientRect();

            drag(rect.left + rect.width / 2, type === "circle" ? rect.top : rect.top + rect.height / 2,
                type === "polygon" ? "touch" : "mouse");
            expect(element.rendNode.getBoundingClientRect().left - rect.left).toBeCloseTo(24, 5);
        });
    });
});
