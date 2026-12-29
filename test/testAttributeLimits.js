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


describe("AttributeLimits", function () {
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

    it("removes a nonpositive or empty input limit and continues applying attributes", function () {
        var input;
        init();
        input = board.create("input", [0, 0, "", "x"], {maxLength: 3});
        ["", false, 0, NaN, function () { return null; }, -1, Infinity, Math.pow(2, 31)].forEach(function (limit) {
            input.setAttribute({maxLength: 3});
            input.setAttribute({maxLength: limit, fontSize: 20});
            expect(input.rendNodeInput.hasAttribute("maxlength")).toBe(false);
            expect(input.getAttribute("fontSize")).toBe(20);
        });
    });

    it("does not override the colours of individual faces during colour simulation", function () {
        var v, solid, original;
        init();
        v = board.create("view3d", [[-4, -4], [8, 8], [[-3, 3], [-3, 3], [-3, 3]]]);
        solid = v.create("polyhedron3d", [
            [[0, 0, 0], [2, 0, 0], [2, 2, 0], [0, 2, 0], [0, 0, 2]],
            [[0, 1, 2, 3], [0, 1, 4], [1, 2, 4], [2, 3, 4], [3, 0, 4]]
        ], {fillColorArray: ["#ff0000", "#00ff00"], fillOpacity: 1});
        function colours() {
            return solid.faces.map(function (face) {
                return face.element2D.evalVisProp("fillcolor").toLowerCase();
            });
        }
        original = colours();
        board.emulateColorblindness("protanopia");
        expect(colours()).not.toContain("#ffffff");
        board.emulateColorblindness("none");
        expect(colours()).toEqual(original);
    });
});
