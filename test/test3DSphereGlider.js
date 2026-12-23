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

describe("Gliders on Sphere3D", function () {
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

    it("keeps the closest point on a sphere at the origin across updates", function () {
        var sphere = view.create("sphere3d", [[0, 0, 0], 2]),
            p = view.create("point3d", [2, 2, 0, sphere]),
            i;

        for (i = 0; i < 4; i++) {
            expect(p.X()).toBeCloseTo(Math.SQRT2, 10);
            expect(p.Y()).toBeCloseTo(Math.SQRT2, 10);
            expect(p.Z()).toBeCloseTo(0, 10);
            board.update();
        }
    });

    it("projects relative to the center of a translated sphere", function () {
        var sphere = view.create("sphere3d", [[1, 1, -1], 1]),
            p = view.create("point3d", [1, 3, -1, sphere]),
            i;

        for (i = 0; i < 4; i++) {
            expect(p.coords).toEqual([1, 1, 2, -1]);
            board.update();
        }
    });

    it("chooses the positive x direction for a glider at the center", function () {
        var sphere = view.create("sphere3d", [[1, 1, -1], 1]),
            p = view.create("point3d", [1, 1, -1, sphere]);

        expect(p.coords).toEqual([1, 2, 1, -1]);
        expect(sphere.X.apply(sphere, p.position)).toBeCloseTo(p.X(), 10);
        expect(sphere.Y.apply(sphere, p.position)).toBeCloseTo(p.Y(), 10);
        expect(sphere.Z.apply(sphere, p.position)).toBeCloseTo(p.Z(), 10);
    });

    it("recovers gliders from their parameters on the negative x half of the xz plane", function () {
        var sphere = view.create("sphere3d", [[1, 0.5, -1], 1]);

        [-0.6, 0, 0.6].forEach(function (z) {
            var p = view.create("point3d", [1 - Math.sqrt(1 - z * z), 0.5, -1 + z, sphere]);

            expect(sphere.X.apply(sphere, p.position)).toBeCloseTo(p.X(), 10);
            expect(sphere.Y.apply(sphere, p.position)).toBeCloseTo(p.Y(), 10);
            expect(sphere.Z.apply(sphere, p.position)).toBeCloseTo(p.Z(), 10);
        });
    });

    it("follows a small drag from the negative x direction", function () {
        var sphere = view.create("sphere3d", [[1, 0.5, -1], 1]),
            p = view.create("point3d", [0, 0.5, -1, sphere]),
            target = view.project3DTo2D([1, 1 - Math.cos(0.05), 0.5 - Math.sin(0.05), -1]);

        p.element2D.setPositionDirectly(JXG.COORDS_BY_USER, target.slice(1));
        board.update(p.element2D);
        expect(p.element2D.X()).toBeCloseTo(target[1], 4);
        expect(p.element2D.Y()).toBeCloseTo(target[2], 4);
        expect(p.distance(sphere.center)).toBeCloseTo(1, 8);
    });

    ["parallel", "central"].forEach(function (projection) {
        it("follows a large drag from the pole in " + projection + " projection", function () {
            var sphere, p, target;

            view.setAttribute({ projection: projection });
            board.update();
            expect(view.projectionType).toBe(projection);
            sphere = view.create("sphere3d", [[1, 0.5, -1], 1]);
            p = view.create("point3d", [1, 0.5, 0, sphere]);
            target = view.project3DTo2D([1, 1.36, 0.98, -0.2]);
            p.element2D.setPositionDirectly(JXG.COORDS_BY_USER, target.slice(1));
            board.update(p.element2D);
            expect(p.element2D.X()).toBeCloseTo(target[1], 5);
            expect(p.element2D.Y()).toBeCloseTo(target[2], 5);
            expect(p.distance(sphere.center)).toBeCloseTo(1, 8);
            expect(sphere.X.apply(sphere, p.position)).toBeCloseTo(p.X(), 8);
            expect(sphere.Y.apply(sphere, p.position)).toBeCloseTo(p.Y(), 8);
            expect(sphere.Z.apply(sphere, p.position)).toBeCloseTo(p.Z(), 8);
            board.update();
            expect(p.element2D.X()).toBeCloseTo(target[1], 5);
            expect(p.element2D.Y()).toBeCloseTo(target[2], 5);
        });
    });

    it("keeps gliders on opposite sides when dragged to the projected center", function () {
        var sphere = view.create("sphere3d", [[0, 0, 0], 1]),
            a = view.create("point3d", [0, 0, 1, sphere]),
            b = view.create("point3d", [0, 0, -1, sphere]),
            target = view.project3DTo2D(sphere.center.coords).slice(1);

        [a, b].forEach(function (p) {
            p.element2D.setPositionDirectly(JXG.COORDS_BY_USER, target);
            board.update(p.element2D);
        });
        expect(a.distance(b)).toBeCloseTo(2, 8);
        expect(a.Z()).toBeGreaterThan(0);
        expect(b.Z()).toBeLessThan(0);
    });

    it("keeps the glider on a translated sphere during and after a drag", function () {
        var sphere = view.create("sphere3d", [[1, 1, -1], 1]),
            p = view.create("point3d", [1, 2, -1, sphere]),
            target = view.project3DTo2D([1, 1, 1.8, -0.4]),
            dragged;

        spyOn(sphere, "projectScreenCoords").and.callThrough();
        p.element2D.setPositionDirectly(JXG.COORDS_BY_USER, target.slice(1));
        board.update(p.element2D);
        expect(sphere.projectScreenCoords).toHaveBeenCalled();
        expect(p.distance(sphere.center)).toBeCloseTo(1, 8);
        expect(p.element2D.X()).toBeCloseTo(target[1], 4);
        expect(p.element2D.Y()).toBeCloseTo(target[2], 4);
        dragged = p.coords.slice();
        board.update();
        expect(p.X()).toBeCloseTo(dragged[1], 8);
        expect(p.Y()).toBeCloseTo(dragged[2], 8);
        expect(p.Z()).toBeCloseTo(dragged[3], 8);
    });
});
