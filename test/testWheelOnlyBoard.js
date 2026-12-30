/*
    Copyright 2008-2026
        Matthias Ehmann,
        Michael Gerhaeuser,
        Carsten Miller,
        Bianca Valentin,
        Alfred Wassermann,
        Peter Wilfahrt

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

describe("Wheel-only board", function () {
    it("lets wheel events through after the board is freed", function () {
        var box = document.createElement("div"), board, zoom;
        box.id = "wheel-only-board";
        box.style.cssText = "width: 250px; height: 250px";
        document.body.appendChild(box);

        function sendWheel(type) {
            var ev = new Event(type, {bubbles: true, cancelable: true});
            Object.defineProperty(ev, "wheelDelta", {value: 120});
            box.dispatchEvent(ev);
            return ev.defaultPrevented;
        }

        try {
            board = JXG.JSXGraph.initBoard(box, {
                registerEvents: {pointer: false, wheel: true},
                zoom: {wheel: true, needShift: false, needCtrl: false, center: "board"}
            });

            expect(sendWheel("mousewheel")).toBeTrue();
            expect(sendWheel("DOMMouseScroll")).toBeTrue();
            zoom = board.zoomX;
            JXG.JSXGraph.freeBoard(board);

            expect(sendWheel("mousewheel")).toBeFalse();
            expect(sendWheel("DOMMouseScroll")).toBeFalse();
            expect(board.zoomX).toBe(zoom);
        } finally {
            if (board && board.renderer) {
                JXG.JSXGraph.freeBoard(board);
            }
            box.remove();
        }
    });
});
