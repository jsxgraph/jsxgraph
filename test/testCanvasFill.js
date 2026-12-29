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

describe("Canvas renderer: fill", function () {
    var div, board;

    function alpha(x, y) {
        var c = board.renderer.canvasRoot, s = c.width / 300;
        return c.getContext("2d").getImageData(s * (150 + 30 * x), s * (150 - 30 * y), 1, 1).data[3];
    }

    beforeEach(function () {
        div = document.createElement("div");
        div.style.cssText = "width: 300px; height: 300px;";
        document.body.appendChild(div);
        board = JXG.JSXGraph.initBoard(div, {
            renderer: "canvas", boundingbox: [-5, 5, 5, -5], showCopyright: false, showNavigation: false
        });
    });
    afterEach(function () {
        JXG.JSXGraph.freeBoard(board);
        div.remove();
    });

    ["o", "[]", "<>", "^"].forEach(function (face) {
        it("fillColor 'none' leaves the inside of a point empty, face: " + face, function () {
            board.create("point", [0, 0], {face: face, size: 12, fillColor: "none", withLabel: false});
            board.update();
            expect(alpha(0, 0)).toBe(0);
        });
    });

    it("uses gradientSecondOpacity", function () {
        board.create("circle", [[0, 0], 4], {
            strokeWidth: 0, fillColor: "#ff0000", fillOpacity: 1, gradient: "linear",
            gradientSecondColor: "#0000ff", gradientSecondOpacity: 0, center: {visible: false}
        });
        board.update();
        expect(alpha(-3.8, 0)).toBeGreaterThan(200);
        expect(alpha(3.8, 0)).toBeLessThan(50);
    });

    it("keeps a square outline when its fill is transparent", function () {
        board.create("point", [0, 0], {
            face: "[]", size: 12, fillOpacity: 0, strokeWidth: 3, withLabel: false
        });
        board.update();
        expect(alpha(0, 0)).toBe(0);
        expect(alpha(0.4, 0)).toBeGreaterThan(0);
    });

    it("applies the second stop opacity on top of fillOpacity", function () {
        board.create("circle", [[0, 0], 4], {
            strokeWidth: 0, fillColor: "#ff0000", fillOpacity: 0.25, gradient: "linear",
            gradientSecondColor: "#0000ff", gradientSecondOpacity: 0.75, center: {visible: false}
        });
        board.update();
        expect(Math.abs(alpha(-3.8, 0) - 64)).toBeLessThan(10);
        expect(Math.abs(alpha(3.8, 0) - 48)).toBeLessThan(10);
    });

    it("reads gradientSecondOpacity as a number and ignores what is none", function () {
        [["0.5", 128], [null, 255]].forEach(function (pair) {
            var circle = board.create("circle", [[0, 0], 4], {
                strokeWidth: 0, fillColor: "#ff0000", fillOpacity: 1, gradient: "linear",
                gradientSecondColor: "#0000ff", gradientSecondOpacity: pair[0], center: {visible: false}
            });
            board.update();
            expect(Math.abs(alpha(3.8, 0) - pair[1])).toBeLessThan(12);
            board.removeObject(circle);
            board.update();
        });
    });
});
