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

describe("Polyhedron3D construction", function () {
    var target, board, view;

    beforeEach(function () {
        target = document.createElement("div");
        target.id = "polyhedronbox";
        target.style.cssText = "width: 400px; height: 400px;";
        document.body.appendChild(target);
        board = JXG.JSXGraph.initBoard(target.id, {
            boundingbox: [-5, 5, 5, -5],
            showCopyright: false,
            showNavigation: false,
            registerEvents: false
        });
        view = board.create("view3d", [[-3, -3], [6, 6], [[-1, 1], [-1, 1], [-1, 1]]]);
    });

    afterEach(function () {
        JXG.JSXGraph.freeBoard(board);
        target.remove();
    });

    function createTriangle() {
        return view.create("polyhedron3d", [
            [[0, 0, 0], [1, 0, 0], [0, 1, 0]],
            [[0, 1, 2]]
        ]);
    }

    it("leaves an outer suspension in effect until the caller resumes updates", function () {
        var update = jasmine.createSpy("update");

        board.on("update", update);
        board.suspendUpdate();
        createTriangle();
        expect(board.isSuspendedUpdate).toBeTrue();
        expect(update).not.toHaveBeenCalled();

        board.unsuspendUpdate();
        expect(update).toHaveBeenCalledTimes(1);
    });

    it("resumes its own batch without using console timers", function () {
        var update = jasmine.createSpy("update");

        board.on("update", update);
        spyOn(console, "time");
        spyOn(console, "timeEnd");

        createTriangle();
        expect(update).toHaveBeenCalledTimes(1);
        expect(console.time).not.toHaveBeenCalled();
        expect(console.timeEnd).not.toHaveBeenCalled();
    });

    it("resumes updates when a transformation fails", function () {
        var empty = view.create("polyhedron3d", [[], []]),
            shift = view.create("transform3d", [1, 0, 0], { type: "translate" });

        expect(function () {
            view.create("polyhedron3d", [empty, shift]);
        }).toThrowError(/has no faces/);
        expect(board.isSuspendedUpdate).toBeFalse();
    });
});
