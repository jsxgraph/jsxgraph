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

describe("Pointer release", function () {
    var board, target, rect;

    beforeEach(function () {
        target = document.createElement("div");
        target.id = "release-box";
        target.style.cssText = "width: 400px; height: 400px;";
        document.body.appendChild(target);
        board = JXG.JSXGraph.initBoard(target.id, {
            boundingbox: [-4, 4, 4, -4],
            pan: { enabled: false },
            showCopyright: false,
            showNavigation: false,
            // Only the first move fits in the frame budget.
            maxFrameRate: 0.01
        });
        rect = target.getBoundingClientRect();
    });

    afterEach(function () {
        send("pointercancel", 0, 0);
        JXG.JSXGraph.freeBoard(board);
        target.remove();
    });

    function send(type, x, buttons, device, id) {
        var evt = new PointerEvent(type, {
            bubbles: true, cancelable: true, pointerId: id || 1, pointerType: device || "mouse",
            button: type === "pointermove" ? -1 : 0, buttons: buttons,
            clientX: rect.left + 200 + x, clientY: rect.top + 200,
            screenX: 200 + x, screenY: 200
        });
        if (buttons === undefined) {
            Object.defineProperty(evt, "buttons", { value: undefined });
        }
        target.dispatchEvent(evt);
    }

    ["mouse", "touch"].forEach(function (device) {
        it("applies only the last skipped " + device + " move before up handlers", function () {
            var p = board.create("point", [0, 0]), moves = [], released;
            p.on("drag", function () { moves.push(p.X()); });
            p.on("up", function () { released = p.X(); });
            send("pointerdown", 0, 1, device);
            send("pointermove", 50, 1, device);
            send("pointermove", 75, 1, device);
            send("pointermove", 100, 1, device);
            expect(moves.length).toBe(1);
            send("pointerup", 100, 0, device);
            expect(released).toBeCloseTo(2, 6);
            expect(moves.length).toBe(2);
        });
    });

    it("discards skipped moves on cancel and after a newer handled move", function () {
        var p = board.create("point", [0, 0]);
        send("pointerdown", 0, 1);
        send("pointermove", 50, 1);
        send("pointermove", 100, 1);
        send("pointercancel", 100, 0);
        expect(p.X()).toBeCloseTo(1, 6);
        send("pointerdown", 50, 1);
        send("pointermove", 75, 1);
        board.touchMoveLast = 0;
        send("pointermove", 125, 1);
        send("pointerup", 125, 0);
        expect(p.X()).toBeCloseTo(2.5, 6);
    });

    it("ends a mouse drag on a buttonless move even inside the frame limit", function () {
        var p = board.create("point", [0, 0]);
        send("pointerdown", 0, 1);
        send("pointermove", 50, 1);
        send("pointermove", 100, 0);
        expect(board.mode).toBe(board.BOARD_MODE_NONE);
        board.touchMoveLast = 0;
        send("pointermove", 150, 0);
        expect(p.X()).toBeCloseTo(1, 6);
    });

    it("keeps dragging without button data or for a touch with zero buttons", function () {
        var p = board.create("point", [0, 0]);
        send("pointerdown", 0, 1);
        send("pointermove", 50, undefined);
        expect(p.X()).toBeCloseTo(1, 6);
        send("pointerup", 50, 0);
        send("pointerdown", 50, 1, "touch", 2);
        send("pointermove", 100, 0, "touch", 2);
        expect(p.X()).toBeCloseTo(2, 6);
        send("pointerup", 100, 0, "touch", 2);
    });

    it("ends rotation only when the owning mouse reports no buttons", function () {
        var view = board.create("view3d", [
                [-3, -3], [6, 6], [[-1, 1], [-1, 1], [-1, 1]]
            ]),
            az = view.angles.az;
        send("pointerdown", -160, 1);
        send("pointermove", -140, 0, "mouse", 2);
        send("pointermove", -120, undefined);
        expect(view.angles.az).not.toBeCloseTo(az, 8);
        az = view.angles.az;
        send("pointermove", -100, 0);
        send("pointermove", -80, 0);
        expect(view.angles.az).toBeCloseTo(az, 8);
        expect(board._change3DView).toBeFalse();
        expect(board.hasPointerUp).toBeFalse();
    });
});
