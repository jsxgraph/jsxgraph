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

describe("Board position during pointer input", function () {
    var board, target, viewport, point;

    beforeEach(function () {
        // Keep scrolling local to this spec, independent of the Jasmine runner page.
        viewport = document.createElement("div");
        viewport.style.cssText = "position: fixed; left: 0; top: 0; width: 500px; height: 300px; overflow: auto;";
        target = document.createElement("div");
        target.style.cssText = "width: 400px; height: 400px; position: relative;";
        viewport.appendChild(target);
        document.body.appendChild(viewport);
        board = JXG.JSXGraph.initBoard(target, {
            renderer: "svg",
            resize: { enabled: false },
            boundingbox: [-4, 4, 4, -4],
            pan: { enabled: false },
            showCopyright: false,
            showNavigation: false
        });
        point = board.create("point", [0, 0]);
    });

    afterEach(function () {
        JXG.JSXGraph.freeBoard(board);
        viewport.remove();
    });

    function drag(device, change, whileHeld) {
        function send(type, dx) {
            var rect = target.getBoundingClientRect();
            target.dispatchEvent(new PointerEvent(type, {
                bubbles: true, cancelable: true, pointerId: 1, pointerType: device,
                button: type === "pointermove" ? -1 : 0, buttons: type === "pointerup" ? 0 : 1,
                clientX: rect.left + 200 + dx, clientY: rect.top + 200
            }));
        }

        board.getCoordsTopLeftCorner();
        if (!whileHeld) {
            change();
        }
        send("pointerdown", 0);
        if (whileHeld) {
            change();
        }
        send("pointermove", 50);
        send("pointerup", 50);
        expect(point.X()).toBeCloseTo(1, 6);
        expect(point.Y()).toBeCloseTo(0, 6);
    }

    function scroll() {
        viewport.scrollTop = 60;
        expect(viewport.scrollTop).toBe(60);
    }

    function shift() {
        target.style.left = "60px";
    }

    it("picks after scrolling", function () {
        drag("mouse", scroll, false);
    });

    it("tracks scrolling during a touch drag", function () {
        drag("touch", scroll, true);
    });

    it("picks after a layout shift", function () {
        drag("touch", shift, false);
    });

    it("tracks a layout shift during a mouse drag", function () {
        drag("mouse", shift, true);
    });
});
