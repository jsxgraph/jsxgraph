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

describe("Keyboard zoom", function () {
    // keyCode of the plus and minus keys: Chromium and Safari 187/189, number pad 107/109, Firefox 171/173
    [["+", 61, "_", 173], ["+", 187, "-", 189], ["+", 107, "-", 109], ["+", 171, "_", 173]].forEach(function (c) {
        it("works with the key codes " + c[1] + " and " + c[3], function () {
            var div = document.createElement("div"), board, p;

            function press(key, code) {
                var evt = new KeyboardEvent("keydown", {key: key, shiftKey: true, bubbles: true, cancelable: true});
                Object.defineProperty(evt, "keyCode", {value: code});
                p.rendNode.dispatchEvent(evt);
            }
            div.style.cssText = "width: 300px; height: 300px;";
            document.body.appendChild(div);
            board = JXG.JSXGraph.initBoard(div, {renderer: "svg", showCopyright: false, showNavigation: false});
            p = board.create("point", [0, 0]);
            press(c[0], c[1]);
            expect(board.zoomX).toBeCloseTo(1.25, 10);
            press(c[2], c[3]);
            expect(board.zoomX).toBeCloseTo(1, 10);
            JXG.JSXGraph.freeBoard(board);
            div.remove();
        });
    });
});
