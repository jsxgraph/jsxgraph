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

describe("View3D trackball", function () {
    var board, view, target;

    beforeEach(function () {
        target = document.createElement("div");
        target.id = "trackballbox";
        target.style.cssText = "position: fixed; left: 0; top: 0; width: 400px; height: 400px;";
        document.body.appendChild(target);
        board = JXG.JSXGraph.initBoard(target.id, {
            boundingbox: [-5, 5, 5, -5],
            showCopyright: false,
            showNavigation: false,
            registerEvents: false
        });
        view = board.create(
            "view3d",
            [
                [-3, -3],
                [6, 6],
                [
                    [-1, 1],
                    [-1, 1],
                    [-1, 1]
                ]
            ],
            {
                trackball: { enabled: true }
            }
        );
    });

    afterEach(function () {
        JXG.JSXGraph.freeBoard(board);
        target.remove();
    });

    function pointer(type, x, y) {
        target.dispatchEvent(
            new PointerEvent(type, {
                bubbles: true,
                pointerId: 1,
                pointerType: "mouse",
                isPrimary: true,
                buttons: type === "pointerup" ? 0 : 1,
                clientX: x,
                clientY: y,
                screenX: x,
                screenY: y
            })
        );
    }

    it("applies each move once, even when the board updates during a drag", function () {
        var initial = view.matrix3DRot,
            first,
            second;

        spyOn(view, "_trackballHandler").and.callThrough();
        pointer("pointerdown", 200, 200);
        pointer("pointermove", 230, 215);
        first = view.matrix3DRot;
        expect(first).not.toEqual(initial);

        board.update();
        board.update();
        expect(view.matrix3DRot).toEqual(first);

        pointer("pointermove", 245, 190);
        second = view.matrix3DRot;
        expect(second).not.toEqual(first);
        pointer("pointerup", 245, 190);
        pointer("pointermove", 250, 180);
        expect(view._trackballHandler).toHaveBeenCalledTimes(2);

        pointer("pointerdown", 250, 180);
        board.update();
        expect(view.matrix3DRot).toEqual(second);
        pointer("pointerup", 250, 180);
    });

    it("retains a pending move until the board resumes", function () {
        var initial = view.matrix3DRot,
            moved;

        pointer("pointerdown", 200, 200);
        board.suspendUpdate();
        pointer("pointermove", 230, 215);
        expect(view.matrix3DRot).toEqual(initial);
        board.unsuspendUpdate();
        moved = view.matrix3DRot;
        expect(moved).not.toEqual(initial);
        board.update();
        expect(view.matrix3DRot).toEqual(moved);
        pointer("pointerup", 230, 215);
    });

    it("keeps a deferred move when the pointer is released before resuming", function () {
        var initial = view.matrix3DRot;

        pointer("pointerdown", 200, 200);
        board.suspendUpdate();
        pointer("pointermove", 230, 215);
        pointer("pointerup", 230, 215);
        expect(view.matrix3DRot).toEqual(initial);
        board.unsuspendUpdate();
        expect(view.matrix3DRot).not.toEqual(initial);
    });

    it("keeps a pending rotation when the next move is stationary", function () {
        var initial = view.matrix3DRot;

        board.suspendUpdate();
        pointer("pointerdown", 200, 200);
        pointer("pointermove", 220, 200);
        pointer("pointermove", 220, 200);
        expect(view.matrix3DRot).toEqual(initial);
        board.unsuspendUpdate();
        expect(view.matrix3DRot).not.toEqual(initial);
        pointer("pointerup", 220, 200);
    });

    it("composes deferred turns in the same order as immediate updates", function () {
        var initial, expected;

        function turn() {
            pointer("pointerdown", 200, 200);
            pointer("pointermove", 230, 200);
            pointer("pointermove", 230, 240);
            pointer("pointerup", 230, 240);
        }

        view.bank_slide.setValue(0);
        view.setView(1, 0.5);
        initial = view.matrix3DRot;
        turn();
        expected = view.matrix3DRot;
        expect(expected).not.toEqual(initial);

        view.bank_slide.setValue(0);
        view.setView(1, 0.5);
        board.suspendUpdate();
        turn();
        expect(view.matrix3DRot).toEqual(initial);
        board.unsuspendUpdate();
        expect(view.matrix3DRot).toEqual(expected);
        board.update();
        expect(view.matrix3DRot).toEqual(expected);
    });
});
