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

describe("Pointer events of an element with the keyboard focus", function () {
    var board, target, rect, events;

    beforeEach(function () {
        target = document.createElement("div");
        target.id = "focused-element";
        target.style.cssText = "width: 400px; height: 400px;";
        document.body.appendChild(target);
        board = JXG.JSXGraph.initBoard(target.id, {
            boundingbox: [-4, 4, 4, -4],
            keyboard: { enabled: true },
            showCopyright: false,
            showNavigation: false
        });
        rect = target.getBoundingClientRect();
        events = [];
    });

    afterEach(function () {
        JXG.JSXGraph.freeBoard(board);
        target.remove();
    });

    function move(x) {
        board.touchMoveLast = 0; // Do not skip this event because of the frame rate
        target.dispatchEvent(new PointerEvent("pointermove", {
            bubbles: true, cancelable: true, pointerId: 1, pointerType: "mouse", button: -1, buttons: 0,
            clientX: rect.left + 200 + x, clientY: rect.top + 200
        }));
    }

    function observe(el) {
        ["over", "move", "out"].forEach(function (type) {
            el.on(type, function () { events.push(type); });
        });
    }

    it("are 'over' and 'out' once, when the pointer enters and leaves", function () {
        var p = board.create("point", [0, 0], { size: 8, tabindex: 0, withLabel: false });

        observe(p);
        board.keyFocusInListener({ target: p.rendNode });
        expect(p.highlighted).toBeTrue();
        move(0);
        move(1);
        move(2);
        expect(events).toEqual(["over", "move", "move"]);
        move(100);
        expect(events).toEqual(["over", "move", "move", "out"]);
        expect(p.highlighted).toBeTrue();
    });

    it("do not depend on the focus being set or removed above the element", function () {
        var p = board.create("point", [0, 0], { size: 8, tabindex: 0, withLabel: false });

        observe(p);
        move(0);
        board.keyFocusInListener({ target: p.rendNode });
        move(1);
        board.keyFocusOutListener({ target: p.rendNode });
        move(2);
        move(100);
        expect(events).toEqual(["over", "move", "move", "out"]);
        expect(p.highlighted).toBeFalse();
    });
});
