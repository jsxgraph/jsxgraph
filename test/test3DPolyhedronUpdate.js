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

describe("Polyhedron3D updates", function () {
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

    it("samples each vertex of a tiled graph once on regular and full updates", function () {
        var slope = 0,
            height = jasmine.createSpy("height").and.callFake(function (x, y) {
                return slope * x * y;
            }),
            graph = view.create("functiongraph3d", [height, [-1, 1], [0, 1]], {
                type: "colormap", tiling: "rectangle", stepsU: 2, stepsV: 1
            }),
            mesh = graph.polyhedron.def;

        height.calls.reset();
        slope = 1;
        board.update();
        expect(height).toHaveBeenCalledTimes(6);
        expect(mesh.coords[5]).toEqual([1, 1, 1, 1]);

        height.calls.reset();
        slope = -1;
        board.fullUpdate();
        expect(height).toHaveBeenCalledTimes(6);
        expect(mesh.coords[5]).toEqual([1, 1, 1, -1]);
        expect(mesh.coords2D[5]).toEqual(view.project3DTo2D(mesh.coords[5]));
    });

    it("uses the same transformed coordinates for projection and face normals", function () {
        var height = 0,
            vertex = function () {
                return [0, 1, ++height];
            },
            poly = view.create("polyhedron3d", [
                [[0, 0, 0], [1, 0, 0], vertex, [1, 1, 0]],
                [[0, 1, 2], [1, 3, 2]]
            ]),
            shift = view.create("transform3d", [0, 0, 0.25], { type: "translate" }),
            face = poly.faces[0];

        poly.addTransform(poly, shift);
        height = 0;
        board.update();
        expect(height).toBe(1);
        expect(poly.def.coords[2]).toEqual([1, 0, 1, 1.25]);
        expect(poly.def.coords2D[2]).toEqual(view.project3DTo2D(poly.def.coords[2]));
        expect(face.normal[2]).toBeCloseTo(-Math.SQRT1_2, 12);
        expect(face.normal[3]).toBeCloseTo(Math.SQRT1_2, 12);
    });

    it("updates the parent visibility and still forwards explicit updates to its faces", function () {
        var visible = true,
            z = 0,
            poly = view.create("polyhedron3d", [
                [[0, 0, 0], [1, 0, 0], [0, 1, function () { return z; }]],
                [[0, 1, 2]]
            ], { visible: function () { return visible; } }),
            update = spyOn(poly.faces[0], "update").and.callThrough();

        visible = false;
        board.prepareUpdate().updateElements();
        expect(poly.visPropCalc.visible).toBe(false);
        expect(poly.faces[0].element2D.visPropCalc.visible).toBe(false);
        expect(update).toHaveBeenCalledTimes(1);

        z = 1;
        update.calls.reset();
        expect(poly.prepareUpdate().update()).toBe(poly);
        expect(update).toHaveBeenCalledTimes(1);
        expect(poly.def.coords[2][3]).toBe(1);

        visible = true;
        board.update();
        expect(poly.visPropCalc.visible).toBe(true);
        expect(poly.faces[0].element2D.visPropCalc.visible).toBe(true);
    });

    it("keeps a custom polyhedron update in the board traversal", function () {
        var poly = view.create("polyhedron3d", [
            [[0, 0, 0], [1, 0, 0], [0, 1, 0]],
            [[0, 1, 2]]
        ]);

        poly.update = jasmine.createSpy("custom update").and.returnValue(poly);
        board.update();
        expect(poly.update).toHaveBeenCalledTimes(1);
    });

    it("shades faces whose first vertices coincide or are collinear", function () {
        var poly = view.create("polyhedron3d", [
                [[0, 0, 1], [0, 0, 1], [1, 0, 1], [2, 0, 1], [2, 2, 1], [0, 2, 1]],
                [
                    [0, 1, 4, 5],    // First two vertices coincide
                    [2, 0, 1, 5],    // Vertices 2 and 3 coincide
                    [0, 2, 3, 4, 5], // First three vertices are collinear
                    [0, 3, 4, 5]
                ]
            ], { shader: { enabled: true } }),
            i;

        board.update();
        for (i = 0; i < 4; i++) {
            expect(Math.abs(poly.faces[i].normal[3])).toBeCloseTo(1, 12);
            expect(Math.abs(poly.faces[i].d)).toBeCloseTo(1, 12);
        }
        expect(poly.faces[0].element2D.evalVisProp("fillcolor"))
            .toBe(poly.faces[3].element2D.evalVisProp("fillcolor"));
    });

    it("shades both poles of a parametric sphere", function () {
        var sphere = view.create("parametricsurface3d", [
                function (u, v) { return Math.sin(u) * Math.cos(v); },
                function (u, v) { return Math.sin(u) * Math.sin(v); },
                function (u, v) { return Math.cos(u); },
                [0, Math.PI], [0, 2 * Math.PI]
            ], { type: "shader", tiling: "rectangle", stepsU: 4, stepsV: 4 });

        sphere.polyhedron.faces.forEach(function (face) {
            expect(JXG.Math.norm(face.normal)).toBeCloseTo(1, 12);
        });
    });
});
