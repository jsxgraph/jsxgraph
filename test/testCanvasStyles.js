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


describe("CanvasStyles", function () {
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

    function alpha(x, y) {
        var c = board.renderer.canvasRoot, scale = c.width / 400;
        return c.getContext("2d").getImageData(x * scale, y * scale, 1, 1).data[3];
    }

    [1, 0.5].forEach(function (opacity) {
        it("applies fill opacity to the entire gradient with second opacity " + opacity, function () {
            init({renderer: "canvas"});
            board.create("circle", [[0, 0], 4], {
                gradient: "linear", strokeWidth: 0, fillOpacity: 0.5, fillColor: "#ff0000",
                gradientSecondColor: "#0000ff", gradientSecondOpacity: opacity
            });
            board.update();
            expect(Math.abs(alpha(355, 200) - 128 * opacity)).toBeLessThan(6);
        });
    });

    it("accepts CSS fill colors at partial opacity", function () {
        init({renderer: "canvas"});
        ["hsl(120, 100%, 50%)", "color-mix(in srgb, red, blue)"].forEach(function (color) {
            if (CSS.supports("color", color)) {
                board.create("circle", [[0, 0], 4], {
                    gradient: "linear", fillOpacity: 0.5, fillColor: color
                });
                expect(alpha(70, 200)).toBeGreaterThan(80);
            }
        });
    });

    [
        ["#00ff00", 1], ["green", 1], ["rgb(0, 255, 0)", 1], ["hsl(120, 100%, 50%)", 1],
        ["rgba(0, 255, 0, 0.5)", 0.5], ["hsla(120, 100%, 50%, 0.5)", 0.5], ["#00ff0080", 0.5]
    ].forEach(function (color) {
        it("applies the second opacity to the gradient color " + color[0], function () {
            init({renderer: "canvas"});
            board.create("circle", [[0, 0], 4], {
                gradient: "linear", strokeWidth: 0, fillOpacity: 1, fillColor: "#ff0000",
                gradientSecondColor: color[0], gradientSecondOpacity: 0.6
            });
            board.update();
            expect(Math.abs(alpha(358, 200) - 255 * 0.6 * color[1])).toBeLessThan(8);
        });
    });

    it("keeps the corners of a square point sharp after a curve was drawn", function () {
        init({renderer: "canvas"});
        var before, after,
            corners = function () {
                // Just inside each outer corner: size 10, half of the stroke width 5.
                return [[186, 186], [213, 186], [186, 213], [213, 213]].map(function (p) {
                    return alpha(p[0], p[1]);
                });
            };
        board.create("point", [0, 0], {face: "[]", size: 10, strokeWidth: 10, name: "", layer: 9});
        board.update();
        before = corners();
        board.create("curve", [[3, 4, 4], [3, 4, 3]], {strokeWidth: 2});
        board.update();
        board.update();
        after = corners();
        expect(before).toEqual([255, 255, 255, 255]);
        expect(after).toEqual(before);
    });

    it("centres a square point's outline on all four sides", function () {
        init({renderer: "canvas"});
        board.create("point", [0, 0], {face: "[]", size: 20, strokeWidth: 8,
            withLabel: false, fillColor: "none"});
        expect(alpha(175, 200)).toBe(0);
        expect(alpha(224, 200)).toBe(0);
        expect(alpha(200, 175)).toBe(0);
        expect(alpha(200, 224)).toBe(0);
        expect(alpha(223, 200)).toBe(255);
    });
});
