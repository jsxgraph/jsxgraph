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


describe("PointerMembership", function () {
    var div, board;

    function init(options, w, h) {
        div = document.createElement("div");
        div.style.cssText = "width:" + (w || 400) + "px;height:" + (h || 400) + "px;";
        document.body.appendChild(div);
        board = JXG.JSXGraph.initBoard(div, Object.assign({
            boundingbox: [-5, 5, 5, -5], resize: {enabled: false},
            showCopyright: false, showNavigation: false
        }, options));
        return board;
    }

    afterEach(function () {
        JXG.JSXGraph.freeBoard(board);
        div.remove();
    });

    function fire(type, x, id, primary) {
        var rect = div.getBoundingClientRect();
        board.touchMoveLast = 0;
        div.dispatchEvent(new PointerEvent(type, {
            bubbles: true, cancelable: true, pointerType: id ? "touch" : "mouse",
            pointerId: id || 1, isPrimary: primary !== false, button: 0,
            buttons: type === "pointerup" ? 0 : 1, clientX: rect.left + x, clientY: rect.top + 200
        }));
    }

    it("keeps the earlier point draggable if two points have the same id", function () {
        var p;
        init();
        p = board.create("point", [-3, 0], {id: "duplicate"});
        board.create("point", [3, 0], {id: "duplicate"});
        fire("pointerdown", 80);
        fire("pointermove", 120);
        fire("pointerup", 120);
        expect(p.X()).toBeCloseTo(-2, 6);
    });
});
