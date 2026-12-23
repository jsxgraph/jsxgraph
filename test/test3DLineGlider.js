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

describe("Gliders on Line3D", function () {
    var container, board, view;

    beforeEach(function () {
        container = document.createElement("div");
        container.style.cssText = "width: 500px; height: 500px;";
        document.body.appendChild(container);
        board = JXG.JSXGraph.initBoard(container, {
            renderer: "svg",
            boundingbox: [-8, 8, 8, -8],
            showCopyright: false,
            showNavigation: false
        });
        view = board.create("view3d", [[-4, -4], [8, 8], [[-3, 3], [-3, 3], [-3, 3]]], { axesPosition: "none" });
    });

    afterEach(function () {
        JXG.JSXGraph.freeBoard(board);
        container.remove();
    });

    it("uses the z coordinate when projecting onto a slanted segment", function () {
        var line = view.create("line3d", [[0, 0, 0], [1, 0, 1]]),
            p = view.create("point3d", [1, 0, 0, line]);

        expect(p.coords).toEqual([1, 0.5, 0, 0.5]);
        expect(p.position[0]).toBeCloseTo(0.5, 10);
    });

    it("keeps the foot point when the segment extends beyond the view box", function () {
        var line = view.create("line3d", [[0, 0, 0], [6, 0, 6]]),
            p = view.create("point3d", [1, 1, 0, line]),
            i;

        expect(p.coords).toEqual([1, 0.5, 0, 0.5]);
        for (i = 0; i < 5; i++) {
            board.update();
            expect(p.coords).toEqual([1, 0.5, 0, 0.5]);
            expect(p.position[0]).toBeCloseTo(1 / 12, 10);
        }
    });

    it("projects onto a vertical segment without losing the height", function () {
        var line = view.create("line3d", [[1, 1, -2], [1, 1, 2]]),
            p = view.create("point3d", [0, 2, 1, line]);

        expect(p.coords).toEqual([1, 1, 1, 1]);
        board.update();
        expect(p.coords).toEqual([1, 1, 1, 1]);
    });

    it("projects past both defining points of an extended line", function () {
        var line = view.create("line3d", [[0, 0, 0], [1, 0, 1]], {
                straightFirst: true, straightLast: true
            }),
            before = view.create("point3d", [-1, 1, -1, line]),
            after = view.create("point3d", [2, -1, 2, line]);

        board.update();
        expect(before.coords).toEqual([1, -1, 0, -1]);
        expect(after.coords).toEqual([1, 2, 0, 2]);
        expect(before.position[0]).toBe(-1);
        expect(after.position[0]).toBe(2);
    });

    it("respects the open and closed ends when a ray changes direction", function () {
        var forward = true,
            ray = view.create("line3d", [[0, 0, 0], [0, 0, 0.5]], {
                straightFirst: function () { return !forward; },
                straightLast: function () { return forward; }
            });

        expect(ray.projectCoords([1, 1, 0, -1], [])[3]).toBe(0);
        expect(ray.projectCoords([1, 1, 0, 2], [])[3]).toBe(2);
        forward = false;
        board.update();
        expect(ray.projectCoords([1, 1, 0, -1], [])[3]).toBe(-1);
        expect(ray.projectCoords([1, 1, 0, 2], [])[3]).toBe(0.5);
    });

    it("allows a drag along the extended part of a ray", function () {
        var ray = view.create("line3d", [[0, 0, 0], [1, 0, 1]], { straightLast: true }),
            p = view.create("point3d", [0.5, 0, 0.5, ray]),
            target = view.project3DTo2D([1, 2, 0, 2]);

        p.element2D.setPositionDirectly(JXG.COORDS_BY_USER, target.slice(1));
        board.update(p.element2D);
        expect(p.X()).toBeCloseTo(2, 8);
        board.update();
        expect(p.Z()).toBeCloseTo(2, 8);
    });

    it("does not overwrite an explicit infinite range during a drag", function () {
        var range = [-Infinity, Infinity],
            line = view.create("line3d", [[0, 0, 0], [1, 0, 1], range]),
            target = view.project3DTo2D([1, -2, 0, -2]);

        expect(line.projectScreenCoords(target.slice(1))[1]).toBeCloseTo(-2, 8);
        expect(range).toEqual([-Infinity, Infinity]);
    });

    it("keeps a glider when the segment turns vertical and back", function () {
        var x = 2,
            end = view.create("point3d", [function () { return x; }, 0, 2]),
            line = view.create("line3d", [[0, 0, 0], end]),
            p = view.create("point3d", [1, 0, 1, line]);

        expect(p.coords).toEqual([1, 1, 0, 1]);
        x = 0;
        board.update();
        expect(p.coords).toEqual([1, 0, 0, 1]);
        x = 2;
        board.update();
        expect(p.coords).toEqual([1, 0.5, 0, 0.5]);
    });
});
