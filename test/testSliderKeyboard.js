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

describe("Arrow keys on snapping sliders", function () {
    var div, board;

    beforeEach(function () {
        div = document.createElement("div");
        div.style.cssText = "width: 500px; height: 500px;";
        document.body.appendChild(div);
        board = JXG.JSXGraph.initBoard(div, {boundingbox: [-5, 5, 5, -5]});
    });

    afterEach(function () {
        JXG.JSXGraph.freeBoard(board);
        div.remove();
    });

    function arrow(slider, code) {
        var event = new KeyboardEvent("keydown", {bubbles: true, cancelable: true});
        Object.defineProperty(event, "keyCode", {value: code});
        slider.rendNode.dispatchEvent(event);
        return slider.Value();
    }

    [5, 12.5, 50].forEach(function (max) {
        it("moves one step in either direction for a " + (250 / max) + " pixel step", function () {
            var s = board.create("slider", [[-3, 3], [2, 3], [0, 1, max]], {snapWidth: 1, tabIndex: 0});
            expect(arrow(s, 39)).toBeCloseTo(2, 8);
            expect(arrow(s, 39)).toBeCloseTo(3, 8);
            expect(arrow(s, 37)).toBeCloseTo(2, 8);
        });
    });

    it("goes to the adjacent snap value on a vertical slider", function () {
        var s = board.create("slider", [[0, -3], [0, 2], [0, 1, 8]], {
            snapValues: [6, 1, 3, 8], snapValueDistance: 100, tabIndex: 0
        });
        expect(arrow(s, 38)).toBeCloseTo(3, 8);
        expect(arrow(s, 40)).toBeCloseTo(1, 8);
    });

    [5, 6].forEach(function (length) {
        it("keeps the intermediate snap-width steps on a " + (50 * length) + " pixel slider", function () {
            var s = board.create("slider", [[-3, 3], [length - 3, 3], [1, 1, 100]], {
                snapWidth: 1, snapValues: [1, 22, 77, 100], snapValueDistance: 5, tabIndex: 0
            }), i;
            for (i = 6; i <= 17; i++) {
                expect(arrow(s, 39)).toBeCloseTo(i, 7);
            }
            expect(arrow(s, 39)).toBeCloseTo(22, 7);
            expect(arrow(s, 39)).toBeCloseTo(27, 7);
            expect(arrow(s, 37)).toBeCloseTo(22, 7);
            for (i = 17; i >= 6; i--) {
                expect(arrow(s, 37)).toBeCloseTo(i, 7);
            }
            expect(arrow(s, 37)).toBeCloseTo(1, 7);
        });
    });

    it("uses keyboard.dx on a smooth slider with zero attraction distance", function () {
        var s = board.create("slider", [[-3, 3], [2, 3], [0, 1, 10]], {
            snapValues: [0, 5, 10], tabIndex: 0
        });
        expect(arrow(s, 39)).toBeCloseTo(1.4, 7);
        expect(arrow(s, 37)).toBeCloseTo(1, 7);
    });

    it("visits successive snap values when their attraction ranges overlap", function () {
        var s = board.create("slider", [[-3, 3], [2, 3], [0, 0, 10]], {
            snapValues: [0, 3, 4, 10], snapValueDistance: 100, tabIndex: 0
        });
        [3, 4, 10].forEach(function (v) { expect(arrow(s, 39)).toBeCloseTo(v, 7); });
        [4, 3, 0].forEach(function (v) { expect(arrow(s, 37)).toBeCloseTo(v, 7); });
    });
});
