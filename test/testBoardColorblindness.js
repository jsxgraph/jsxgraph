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

describe("Board colour vision simulation", function () {
    it("redraws once and restores the original face colours", function () {
        var div = document.createElement("div"), board, view, faces, original, updates = 0;

        function colours() {
            return faces.map(function (face) { return face.element2D.rendNode.getAttribute("fill"); });
        }

        div.style.cssText = "width: 400px; height: 400px;";
        document.body.appendChild(div);
        board = JXG.JSXGraph.initBoard(div, {});
        view = board.create("view3d", [[-3, -3], [6, 6], [[-2, 2], [-2, 2], [-2, 2]]]);
        view.create("functiongraph3d", [function (x, y) { return x * y; }, [-1, 1], [-1, 1]], {
            type: "colorarray", stepsU: 2, stepsV: 2,
            polyhedron: {fillOpacity: 1, shader: {enabled: false}, fillColorArray: ["#ff0000", "#009900"]}
        });
        board.update();
        faces = board.objectsList.filter(function (o) { return o.elType === "face3d"; });
        original = colours();
        expect(original.length).toBeGreaterThan(0);
        board.on("update", function () { updates++; });
        board.emulateColorblindness("protanopia");
        expect(updates).toBe(1);
        board.suspendUpdate();
        board.emulateColorblindness("none");
        expect(board.isSuspendedUpdate).toBe(true);
        board.unsuspendUpdate();
        expect(colours()).toEqual(original);
        JXG.JSXGraph.freeBoard(board);
        div.remove();
    });
});
