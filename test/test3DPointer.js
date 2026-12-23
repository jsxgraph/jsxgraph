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

describe("View3D pointer navigation", function () {
    var board, target;

    beforeEach(function () {
        target = document.createElement("div");
        target.id = "pointer3dbox";
        target.style.cssText = "width: 400px; height: 400px;";
        document.body.appendChild(target);
        board = JXG.JSXGraph.initBoard(target.id, {
            boundingbox: [-5, 5, 5, -5],
            showCopyright: false,
            showNavigation: false,
            registerEvents: false
        });
    });

    afterEach(function () {
        pointer("pointerup");
        JXG.JSXGraph.freeBoard(board);
        target.remove();
    });

    function createView(attributes) {
        return board.create("view3d", [
            [-3, -3], [6, 6], [[-1, 1], [-1, 1], [-1, 1]]
        ], attributes);
    }

    function pointer(type, options) {
        var node = type === "pointerdown" || type === "pointermove" ? target : document;

        node.dispatchEvent(new PointerEvent(type, Object.assign({
            bubbles: true,
            pointerId: 1,
            screenX: 100,
            screenY: 100
        }, options)));
    }

    function wheel() {
        var event = new WheelEvent("wheel", { bubbles: true, cancelable: true, deltaY: 10 });
        target.dispatchEvent(event);
        return event.defaultPrevented;
    }

    ["mouse", "touch"].forEach(function (device) {
        it("refreshes 2D dependencies in the " + device + " release update", function () {
            var view, point, az,
                options = { pointerType: device, buttons: 1, clientX: 20, clientY: 20 };

            board.attr.pan.enabled = false;
            board.addPointerEventHandlers();
            view = createView({});
            az = view.angles.az;
            point = board.create("point", [function () { return view.angles.az; }, -4]);

            pointer("pointerdown", options);
            options.screenX = 140;
            pointer("pointermove", options);
            expect(view.angles.az).not.toBeCloseTo(az, 8);
            expect(board._change3DView).toBeTrue();

            if (device === "touch") {
                pointer("pointerup", { pointerType: device, pointerId: 2 });
                expect(board._change3DView).toBeTrue();
            }
            spyOn(board, "update").and.callThrough();
            options.buttons = 0;
            pointer(device === "mouse" ? "pointerup" : "pointercancel", options);
            expect(point.X()).toBeCloseTo(view.angles.az, 8);
            expect(board.update).toHaveBeenCalledTimes(1);
        });
    });

    it("keeps updating 2D elements when navigation is disabled", function () {
        var disabled = { pointer: { enabled: false } },
            x = 1,
            point = board.create("point", [function () { return x; }, 0]);

        createView({ az: disabled, el: disabled, bank: disabled });
        pointer("pointerdown");
        x = 2;
        board.update();
        expect(point.X()).toBeCloseTo(2, 10);
        expect(board._change3DView).toBeFalse();
        expect(wheel()).toBeFalse();
    });

    it("only starts a matching gesture when several views share the board", function () {
        var disabled = { pointer: { enabled: false } },
            first = createView({
                az: { pointer: { button: 2, key: "ctrl" } },
                el: disabled,
                bank: disabled
            }),
            second = createView({ trackball: { enabled: true, key: "shift" } }),
            initial = second.matrix3DRot,
            az = first.angles.az;

        pointer("pointerdown", { button: 2 });
        expect(board._change3DView).toBeFalse();
        pointer("pointerup");
        pointer("pointerdown", { ctrlKey: true });
        expect(board._change3DView).toBeFalse();
        pointer("pointerup");
        pointer("pointerdown", { button: 2, ctrlKey: true });
        pointer("pointerdown", { pointerId: 2, shiftKey: true });
        pointer("pointermove", { pointerId: 2, screenY: 140 });
        pointer("pointercancel", { pointerId: 2 });
        expect(board._change3DView).toBeTrue();
        pointer("pointermove", { screenX: 120 });
        expect(first.angles.az).toBeCloseTo(az + Math.PI / 10, 10);
        expect(second.matrix3DRot).toEqual(initial);
        pointer("pointercancel");
        expect(board._change3DView).toBeFalse();
    });

    it("ignores a second pointer until the original gesture ends", function () {
        var view = createView({}),
            az = view.angles.az;

        pointer("pointerdown");
        pointer("pointerdown", { pointerId: 2, screenX: 200 });
        pointer("pointermove", { pointerId: 2, screenX: 220 });
        expect(view.angles.az).toBeCloseTo(az, 10);
        pointer("pointercancel", { pointerId: 2 });
        pointer("pointerup", { pointerId: 2 });
        expect(board._change3DView).toBeTrue();
        pointer("pointermove", { screenX: 120 });
        expect(view.angles.az).toBeCloseTo(az + Math.PI / 10, 10);
        pointer("pointerup");
        expect(board._change3DView).toBeFalse();
    });

    it("releases the combined move and wheel listeners on cancellation", function () {
        var view = createView({}),
            stopped;

        pointer("pointerdown");
        expect(wheel()).toBeTrue();
        pointer("pointermove", { screenX: 110, screenY: 115 });
        pointer("pointercancel");
        expect(board._change3DView).toBeFalse();
        stopped = view.matrix3DRot;
        expect(wheel()).toBeFalse();
        pointer("pointermove", { screenX: 130, screenY: 120 });
        expect(view.matrix3DRot).toEqual(stopped);

        pointer("pointerdown");
        pointer("pointermove", { screenX: 140 });
        expect(view.matrix3DRot).not.toEqual(stopped);
        pointer("pointerup");
        expect(board._change3DView).toBeFalse();
        expect(wheel()).toBeFalse();
    });

    it("detaches document and container listeners when a view is removed mid-drag", function () {
        var view = createView({});

        pointer("pointerdown");
        expect(wheel()).toBeTrue();
        board.removeObject(view);
        expect(board._change3DView).toBeFalse();
        expect(wheel()).toBeFalse();
        pointer("pointermove", { screenX: 120 });
        pointer("pointerup");
        pointer("pointerdown");
        expect(board._change3DView).toBeFalse();
        expect(wheel()).toBeFalse();
    });

    it("keeps the other view active when one participant in a drag is removed", function () {
        var removed = createView({}),
            other = createView({}),
            az = other.angles.az;

        spyOn(removed, "_az_elEventHandler").and.callThrough();
        pointer("pointerdown");
        board.removeObject(removed);
        expect(board._change3DView).toBeTrue();
        pointer("pointermove", { screenX: 120 });
        expect(removed._az_elEventHandler).not.toHaveBeenCalled();
        expect(other.angles.az).toBeCloseTo(az + Math.PI / 10, 10);
        pointer("pointercancel");
        expect(board._change3DView).toBeFalse();
    });

    it("cancels a trackball drag outside the board and removes its local listener", function () {
        var view = createView({ trackball: { enabled: true, outside: false } }),
            initial = view.matrix3DRot,
            stopped;

        pointer("pointerdown");
        pointer("pointermove", { screenY: 115 });
        stopped = view.matrix3DRot;
        expect(stopped).not.toEqual(initial);
        // Cleanup must use the target on which the gesture began.
        view.setAttribute({ trackball: { outside: true } });
        stopped = view.matrix3DRot;
        pointer("pointercancel");
        pointer("pointermove", { screenY: 130 });
        expect(view.matrix3DRot).toEqual(stopped);
        expect(board._change3DView).toBeFalse();
    });
});
