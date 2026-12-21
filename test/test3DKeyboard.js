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

describe("View3D keyboard navigation", function () {
    var board, target;

    beforeEach(function () {
        target = document.createElement("div");
        target.id = "keyboard3dbox";
        target.style.cssText = "width: 400px; height: 400px;";
        document.body.appendChild(target);
        board = JXG.JSXGraph.initBoard(target.id, {
            boundingbox: [-5, 5, 5, -5],
            showCopyright: false,
            showNavigation: false,
            registerEvents: { pointer: false }
        });
    });

    afterEach(function () {
        JXG.JSXGraph.freeBoard(board);
        target.remove();
    });

    function createView(attributes) {
        return board.create("view3d", [
            [-3, -3], [6, 6], [[-1, 1], [-1, 1], [-1, 1]]
        ], attributes);
    }

    function press(key, modifiers, node) {
        var event = new KeyboardEvent("keydown", Object.assign({
            key: key,
            bubbles: true,
            cancelable: true
        }, modifiers));

        (node || target).dispatchEvent(event);
        return event.defaultPrevented;
    }

    it("rotates all three angles by the configured steps without a pointer", function () {
        var view = createView({
                el: { keyboard: { step: 5 } },
                bank: { keyboard: { key: "shift", step: 15 } }
            }),
            az = view.angles.az,
            el = view.angles.el,
            bank = view.angles.bank,
            ctrl = { ctrlKey: true },
            shift = { shiftKey: true };

        expect(press("ArrowRight")).toBeFalse();
        expect(view.angles.az).toBeCloseTo(az, 10);
        expect(press("ArrowRight", ctrl)).toBeTrue();
        expect(view.angles.az).toBeCloseTo(az + Math.PI / 18, 10);
        press("ArrowLeft", ctrl);
        expect(view.angles.az).toBeCloseTo(az, 10);
        press("ArrowUp", ctrl);
        expect(view.angles.el).toBeCloseTo(el - Math.PI / 36, 10);
        press("ArrowDown", ctrl);
        expect(view.angles.el).toBeCloseTo(el, 10);
        press(">", shift);
        expect(view.angles.bank).toBeCloseTo(bank + Math.PI / 12, 10);
        press("<", shift);
        expect(view.angles.bank).toBeCloseTo(bank, 10);
        expect(board._change3DView).toBeFalse();
    });

    it("respects individual views and leaves empty preset lists to the browser", function () {
        var first = createView({
                az: { keyboard: { key: "none" } },
                values: []
            }),
            second = createView({
                az: { keyboard: { enabled: false } },
                values: [[1, 0.5], [2, 0.6]]
            });

        first.setView(0.5, 0.5);
        expect(press("PageUp")).toBeTrue();
        expect(first.angles.az).toBeCloseTo(0.5, 10);
        expect(second.angles.az).toBeCloseTo(1, 10);
        expect(press("PageDown")).toBeTrue();
        expect(second.angles.az).toBeCloseTo(2, 10);
        press("ArrowRight");
        expect(first.angles.az).toBeCloseTo(0.5 + Math.PI / 18, 10);
        expect(second.angles.az).toBeCloseTo(2, 10);

        second.setAttribute({ values: [] });
        expect(press("PageUp")).toBeFalse();
        expect(press("PageDown")).toBeFalse();
        expect(second.nextView().previousView().setCurrentView(0)).toBe(second);
        expect(second.angles.az).toBeCloseTo(2, 10);
    });

    it("leaves disabled keys and text controls alone", function () {
        var view = createView({
                az: { keyboard: { enabled: false } },
                el: { keyboard: { key: "none" } }
            }),
            initial = view.matrix3DRot,
            input = document.createElement("input");

        target.appendChild(input);
        expect(press("ArrowRight", { ctrlKey: true })).toBeFalse();
        expect(press("PageUp", { ctrlKey: true })).toBeFalse();
        expect(press("PageDown", { altKey: true })).toBeFalse();
        expect(press("PageDown", { metaKey: true })).toBeFalse();
        expect(press("PageDown", {}, input)).toBeFalse();
        expect(press("ArrowDown", {}, input)).toBeFalse();
        board.removeKeyboardEventHandlers();
        expect(press("PageUp")).toBeFalse();
        expect(press("ArrowUp")).toBeFalse();
        expect(view.matrix3DRot).toEqual(initial);
    });

    it("leaves real arrow key codes to focused form controls and editable text", function () {
        var view = createView({ az: { keyboard: { key: "none" } } }),
            initial = view.matrix3DRot;

        ["input", "textarea", "select", "div"].forEach(function (tag) {
            var control = document.createElement(tag);

            control.id = target.id + "_" + tag;
            if (tag === "div") {
                control.contentEditable = "true";
            }
            target.appendChild(control);
            control.focus();
            expect(document.activeElement).toBe(control);
            expect(press("ArrowRight", { keyCode: 39 }, control)).withContext(tag).toBeFalse();
            expect(press("PageUp", { keyCode: 33 }, control)).withContext(tag).toBeFalse();
            expect(view.matrix3DRot).withContext(tag).toEqual(initial);
            control.remove();
        });
    });

    it("unregisters keyboard shortcuts when the view is removed", function () {
        var view = createView({}),
            other = createView({ values: [], az: { keyboard: { enabled: false } } });

        board.removeObject(view);
        expect(press("PageUp", { keyCode: 33 })).toBeFalse();
        expect(press("ArrowRight", { keyCode: 39, ctrlKey: true })).toBeFalse();
        expect(press("ArrowDown", { keyCode: 40, ctrlKey: true })).toBeTrue();
        expect(other.angles.el).toBeCloseTo(0.3 + Math.PI / 18, 10);
    });

    it("preserves an ongoing drag and its last pointer coordinates", function () {
        var view = createView({ el: { pointer: { enabled: false } } }),
            az = view.angles.az;

        target.dispatchEvent(new PointerEvent("pointerdown", { screenX: 10, pointerId: 1 }));
        expect(press("a")).toBeFalse();
        press("ArrowRight", { ctrlKey: true });
        expect(board._change3DView).toBeTrue();
        document.dispatchEvent(new PointerEvent("pointermove", { screenX: 30, pointerId: 1 }));
        document.dispatchEvent(new PointerEvent("pointerup", { pointerId: 1 }));
        expect(view.angles.az).toBeCloseTo(az + Math.PI / 18 + Math.PI / 10, 10);
        expect(board._change3DView).toBeFalse();
    });
});
