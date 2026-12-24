/*
    Copyright 2008-2025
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
describe("Test 3D plane rendering", function () {
    var board,
        container,
        axes = ["x", "y", "z"];

    beforeEach(function () {
        container = document.createElement("div");
        container.style.width = "500px";
        container.style.height = "500px";
        document.body.appendChild(container);
        board = JXG.JSXGraph.initBoard(container, {
            renderer: "svg",
            axis: false,
            grid: false,
            boundingbox: [-4, 4, 4, -4],
            resize: { enabled: false },
            showCopyright: false,
            showNavigation: false
        });
    });

    afterEach(function () {
        JXG.JSXGraph.freeBoard(board);
        container.remove();
    });

    function createView(wall) {
        return board.create(
            "view3d",
            [
                [-2, -2],
                [4, 4],
                [
                    [-1, 1],
                    [-1, 1],
                    [-1, 1]
                ]
            ],
            {
                axesPosition: "none",
                projection: "parallel",
                xPlaneRear: wall,
                yPlaneRear: wall,
                zPlaneRear: wall,
                xPlaneFront: wall,
                yPlaneFront: wall,
                zPlaneFront: wall
            }
        );
    }

    it("creates six planes without allocating meshes or faces when opted out", function () {
        var create = spyOn(board, "create").and.callThrough(),
            view = createView({ visible: false, type: "none" }),
            auxiliary = ["mesh3d", "polyhedron3d", "face3d"];

        expect(
            create.calls.allArgs().filter(function (args) {
                return auxiliary.indexOf(args[0]) !== -1;
            }).length
        ).toBe(0);
        axes.forEach(function (axis) {
            ["Rear", "Front"].forEach(function (side) {
                var wall = view.defaultAxes[axis + "Plane" + side];
                expect(wall.elType).toBe("axisplane3d");
                expect(wall.element2D.dataX).toEqual([]);
            });
        });
    });

    it("preserves the default shaded rear walls and wireframe front walls", function () {
        var view = createView({ visible: false });
        axes.forEach(function (axis) {
            var rear = view.defaultAxes[axis + "PlaneRear"],
                front = view.defaultAxes[axis + "PlaneFront"];
            expect(rear.polyhedron.faces.length).toBe(100);
            expect(rear.polyhedron.evalVisProp("shader.enabled")).toBeTrue();
            expect(front.mesh3d).toBeTruthy();
        });
    });

    it("clips an infinite plane against the walls with rendering omitted", function () {
        var view = createView({ visible: false, type: "none" }),
            plane = view.create(
                "plane3d",
                [
                    [0, 0, 0],
                    [1, -1, 0],
                    [1, 0, -1]
                ],
                {}
            ),
            corners = [
                [1, 1, -1, 0],
                [1, 1, 0, -1],
                [1, 0, 1, -1],
                [1, -1, 1, 0],
                [1, -1, 0, 1],
                [1, 0, -1, 1]
            ],
            path;

        view.setView(0.63, 0.54);
        path = plane.updateDataArray();
        expect(path.X.length).toBe(corners.length + 1);
        expect(path.Y.length).toBe(corners.length + 1);
        corners.forEach(function (corner) {
            var projected = view.project3DTo2D(corner);
            expect(
                path.X.some(function (x, i) {
                    return (
                        Math.abs(x - projected[1]) < 1e-8 &&
                        Math.abs(path.Y[i] - projected[2]) < 1e-8
                    );
                })
            ).toBeTrue();
        });
    });

    it("clips an infinite plane against a box that ends at zero", function () {
        // Corners of the plane x + y + z = -1.5 in the box [-1, 0]^3
        var view = board.create("view3d", [[-2, -2], [4, 4], [[-1, 0], [-1, 0], [-1, 0]]], { axesPosition: "none" }),
            plane = view.create("plane3d", [[-0.5, -0.5, -0.5], [1, -1, 0], [1, 0, -1]], { type: "none" }),
            corners = [
                [1, 0, -1, -0.5],
                [1, 0, -0.5, -1],
                [1, -0.5, 0, -1],
                [1, -1, 0, -0.5],
                [1, -1, -0.5, 0],
                [1, -0.5, -1, 0]
            ],
            path = plane.updateDataArray();

        expect(path.X.length).toBe(corners.length + 1);
        corners.forEach(function (corner) {
            var projected = view.project3DTo2D(corner);
            expect(
                path.X.some(function (x, i) {
                    return (
                        Math.abs(x - projected[1]) < 1e-8 &&
                        Math.abs(path.Y[i] - projected[2]) < 1e-8
                    );
                })
            ).toBeTrue();
        });
    });
});
