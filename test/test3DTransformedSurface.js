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

describe("Transformed Surface3D meshes", function () {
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
        view = board.create("view3d", [[-4, -4], [8, 8], [[-2, 2], [-2, 2], [-2, 2]]]);
    });

    afterEach(function () {
        JXG.JSXGraph.freeBoard(board);
        container.remove();
    });

    it("projects a Point3D glider onto a translated wireframe and follows its height", function () {
        var height = 0.5,
            attr = { type: "wireframe", stepsU: 2, stepsV: 2 },
            base = view.create("parametricsurface3d", [
                function (u, v) { return [u, v, 0]; }, [-1, 1], [-1, 1]
            ], attr),
            up = view.create("transform3d", [0, 0, function () { return height; }], { type: "translate" }),
            copy = view.create("parametricsurface3d", [base, up], attr),
            glider = view.create("point3d", [0.25, -0.5, 0, copy]);

        board.update();
        expect(glider.X()).toBeCloseTo(0.25, 5);
        expect(glider.Y()).toBeCloseTo(-0.5, 5);
        expect(glider.Z()).toBeCloseTo(height, 5);

        height = 1;
        board.update();
        expect(glider.Z()).toBeCloseTo(height, 5);
    });

    ["shader", "colormap", "colorarray"].forEach(function (type) {
        it("draws a wireframe of a " + type + " surface and its transformed copy", function () {
            var attr = { type: type, stepsU: 2, stepsV: 2 },
                wire = { type: "wireframe", stepsU: 3, stepsV: 2 },
                base = view.create("parametricsurface3d", [
                    function (u, v) { return [u, v, u * v]; }, [0, 1], [0, 1]
                ], attr),
                up = view.create("transform3d", [0, 0, 0.5], { type: "translate" }),
                first = view.create("parametricsurface3d", [base, up], wire),
                shaded = view.create("parametricsurface3d", [base, up], attr),
                second = view.create("parametricsurface3d", [shaded, up], wire);

            board.update();
            expect(first.points.length).toBe(4);
            expect(first.element2D.dataX.some(Number.isFinite)).toBe(true);
            expect(second.points.length).toBe(4);
            expect(second.element2D.dataX.some(Number.isFinite)).toBe(true);
            expect(first.points[3][2]).toEqual([1, 1, 1, 1.5]);
            expect(second.points[3][2]).toEqual([1, 1, 1, 2]);
        });

        it("uses the base surface's live parameter ranges for " + type, function () {
            var lower = -1,
                attr = {
                    type: type, tiling: type === "shader" ? "triangle" : "rectangle",
                    stepsU: 2, stepsV: 2
                },
                base = view.create("parametricsurface3d", [
                    function (u, v) { return [u, v, u + v]; },
                    function () { return [lower, 1]; }, [0, 1]
                ], attr),
                shift = view.create("transform3d", [0, 0, 1], { type: "translate" }),
                copy = view.create("parametricsurface3d", [base, shift], attr);

            expect(copy.polyhedron.def.coords[0]).toEqual([1, -1, 0, 0]);
            lower = -0.5;
            board.update();
            expect(copy.polyhedron.def.coords[0]).toEqual([1, -0.5, 0, 0.5]);
            expect(base.polyhedron.def.coords[0]).toEqual([1, -0.5, 0, -0.5]);

            copy.removeTransform(shift);
            board.update();
            expect(copy.polyhedron.def.coords[0]).toEqual(base.polyhedron.def.coords[0]);
        });
    });

    ["removeTransform", "clearTransforms"].forEach(function (method) {
        it("returns a wireframe to its immediate base after " + method, function () {
            var attr = { type: "wireframe", stepsU: 2, stepsV: 2 },
                height = 0,
                base = view.create("parametricsurface3d", [
                    function (u, v) { return [u, v, height]; }, [0, 1], [0, 1]
                ], attr),
                up = view.create("transform3d", [0, 0, 0.5], { type: "translate" }),
                first = view.create("parametricsurface3d", [base, up], attr),
                second = view.create("parametricsurface3d", [first, up], attr);

            board.update();
            expect(second.points[0][0]).toEqual([1, 0, 0, 1]);
            if (method === "removeTransform") {
                second.removeTransform(up);
            } else {
                second.clearTransforms();
            }
            height = 0.25;
            board.update();
            expect(first.points[0][0]).toEqual([1, 0, 0, 0.75]);
            expect(second.points).toEqual(first.points);
        });
    });
});
