/*
    Copyright 2008-2026
        Matthias Ehmann,
        Carsten Miller,
        Andreas Walter,
        Alfred Wassermann

    This file is part of JSXGraph.

    JSXGraph is free software dual licensed under the GNU LGPL or MIT License.

    You can redistribute it and/or modify it under the terms of the GNU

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

describe("View3D pointer axis speeds", function () {
    var board, target;

    beforeEach(function () {
        target = document.createElement("div");
        target.id = "axis-speed-3d-box";
        target.style.cssText = "width: 600px; height: 300px;";
        document.body.appendChild(target);
        board = JXG.JSXGraph.initBoard(target.id, {
            boundingbox: [-5, 5, 5, -5],
            showCopyright: false,
            showNavigation: false,
            registerEvents: false
        });
    });

    afterEach(function () {
        JXG.JSXGraph.freeBoard(board);
        target.remove();
    });

    function dispatchPointer(type, screenX, screenY) {
        target.dispatchEvent(new PointerEvent(type, {
            bubbles: true,
            pointerId: 1,
            screenX: screenX,
            screenY: screenY
        }));
    }

    function createViewAndDrag(elevationSpeed) {
        var view = board.create("view3d", [
            [-3, -3], [6, 6], [[-1, 1], [-1, 1], [-1, 1]]
        ], {
            az: { pointer: { speed: 1.5 }, slider: { min: 1, max: 5, start: 2 } },
            el: { pointer: { speed: elevationSpeed }, slider: { min: -0.5, max: 1, start: 0.2 } }
        });

        dispatchPointer("pointerdown", 100, 100);
        dispatchPointer("pointermove", 130, 160);
        dispatchPointer("pointerup", 130, 160);

        return view;
    }

    it("applies each axis speed, slider range, and board dimension in a diagonal drag", function () {
        var view = createViewAndDrag(0.5);

        expect(view.angles.az).toBeCloseTo(2 + 30 * 4 * 1.5 / 600, 10);
        expect(view.angles.el).toBeCloseTo(0.2 + 60 * 1.5 * 0.5 / 300, 10);
    });

    it("keeps elevation fixed at zero elevation speed during a diagonal drag", function () {
        var view = createViewAndDrag(0);

        expect(view.angles.az).toBeCloseTo(2 + 30 * 4 * 1.5 / 600, 10);
        expect(view.angles.el).toBeCloseTo(0.2, 10);
    });
});
