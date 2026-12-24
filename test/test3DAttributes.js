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

describe("Test 3D attributes", function () {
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
        view = board.create(
            "view3d",
            [
                [-4, -4],
                [8, 8],
                [
                    [-2, 2],
                    [-2, 2],
                    [-2, 2]
                ]
            ],
            { projection: "parallel" }
        );
    });

    afterEach(function () {
        JXG.JSXGraph.freeBoard(board);
        container.remove();
    });

    it("forwards point styles once and preserves 2D shortcuts", function () {
        var p = view.create("point3d", [1, 0, 0], { withLabel: false }),
            attrs = { strokeWidth: 7, strokeColor: "#336699", fillColor: "#cc6633" },
            setter = spyOn(p.element2D, "setAttribute").and.callThrough(),
            update = jasmine.createSpy("update");

        board.on("update", update);
        p.setAttribute(attrs);

        expect(setter).toHaveBeenCalledTimes(1);
        expect(setter).toHaveBeenCalledWith(attrs);
        expect(update).toHaveBeenCalledTimes(1);
        expect(p.getAttribute("fillColor")).toBe(attrs.fillColor);
        expect(p.getAttribute("highlightStrokeWidth")).toBe(attrs.strokeWidth);
    });

    it("resamples a curve before drawing a change of style", function () {
        var curve = view.create(
                "curve3d",
                [
                    function (t) {
                        return [t, t * t, 0];
                    },
                    [0, 1]
                ],
                { numberPointsHigh: 5 }
            ),
            setter = spyOn(curve.element2D, "setAttribute").and.callThrough(),
            update = jasmine.createSpy("update");

        board.update();
        expect(curve.points.length).toBe(5);
        board.on("update", update);
        curve.setAttribute("strokeColor:#336699", ["strokeWidth", 3], { numberPointsHigh: 9 });

        expect(setter).toHaveBeenCalledTimes(1);
        expect(setter).toHaveBeenCalledWith({ strokeColor: "#336699", strokeWidth: 3 });
        expect(update).toHaveBeenCalledTimes(1);
        expect(curve.points.length).toBe(9);
        expect(curve.element2D.dataX.length).toBe(9);
    });

    it("updates a wireframe once for 3D-only changes", function () {
        var surface = view.create(
                "functiongraph3d",
                [
                    function (x, y) {
                        return x * y;
                    },
                    [0, 1],
                    [0, 1]
                ],
                { type: "wireframe", stepsU: 2, stepsV: 2, needsRegularUpdate: false }
            ),
            setter = spyOn(surface.element2D, "setAttribute").and.callThrough(),
            update = jasmine.createSpy("update");

        board.fullUpdate();
        board.on("update", update);
        surface.setAttribute({ stepsU: 4, stepsV: 8 });

        expect(setter).not.toHaveBeenCalled();
        expect(update).toHaveBeenCalledTimes(1);
        expect(surface.points.length).toBe(5);
        expect(surface.points[0].length).toBe(9);
    });

    it("changes only the supplied values of a shader", function () {
        var cube = view.create(
            "polyhedron3d",
            [
                [
                    [0, 0, 0],
                    [1, 0, 0],
                    [0, 1, 0]
                ],
                [[0, 1, 2]]
            ],
            { fillColorArray: [], shader: { enabled: false, hue: 60, light: { dir: 0 } } }
        );

        cube.setAttribute({ shader: { enabled: true } });
        cube.setAttribute({ shader: { hue: 200, light: { type: 2 } } });

        expect(board.inUpdate).toBe(false);
        expect(cube.faces[0].evalVisProp("shader.enabled")).toBe(true);
        expect(cube.faces[0].evalVisProp("shader.light")).toEqual(
            jasmine.objectContaining({ type: 2, dir: 0 })
        );
        expect(cube.faces[0].element2D.evalVisProp("fillcolor")).toMatch(/^hsl\(200,/);
    });

    it("forwards attributes to the subelements of surfaces, planes and lines", function () {
        var f = function (x, y) {
                return x * y;
            },
            surface = view.create("functiongraph3d", [f, [0, 1], [0, 1]], {
                type: "shader",
                stepsU: 2,
                stepsV: 2
            }),
            plane = view.create(
                "plane3d",
                [
                    [0, 0, 0],
                    [1, 0, 0],
                    [0, 1, 0],
                    [-1, 1],
                    [-1, 1]
                ],
                { type: "wireframe" }
            ),
            line = view.create(
                "line3d",
                [
                    [0, 0, 0],
                    [1, 1, 1]
                ],
                { straightFirst: true }
            ),
            update = jasmine.createSpy("update");

        board.on("update", update);
        surface.setAttribute({ polyhedron: { fillOpacity: 0.3, shader: { hue: 200 } } });
        // One update for all faces
        expect(update).toHaveBeenCalledTimes(1);
        surface.polyhedron.faces.forEach(function (face) {
            expect(face.element2D.evalVisProp("fillopacity")).toBe(0.3);
            expect(face.element2D.evalVisProp("fillcolor")).toMatch(/^hsl\(200,/);
        });
        expect(surface.getAttribute("polyhedron").fillopacity).toBe(0.3);

        plane.setAttribute({ mesh3d: { strokeWidth: 4 } });
        expect(plane.mesh3d.evalVisProp("strokewidth")).toBe(4);

        // The defining point, not the end of the drawn ray
        line.setAttribute({ point1: { visible: true, size: 9 } });
        expect(line.point1.element2D.visPropCalc.visible).toBe(true);
        expect(line.point1.element2D.evalVisProp("size")).toBe(9);
        expect(line.endpoints[0].element2D.visPropCalc.visible).toBe(false);
        expect(line.getAttribute("point1").size).toBe(9);
    });

    it("leaves the center of a sphere to its 2D ellipse", function () {
        var p = view.create("point3d", [0, 0, 0], { size: 7 }),
            sphere = view.create("sphere3d", [p, 1], { center: { visible: true } });

        sphere.setAttribute({ center: { visible: false, size: 2 } });

        expect(sphere.element2D.center.visPropCalc.visible).toBe(false);
        expect(p.element2D.visPropCalc.visible).toBe(true);
        expect(p.element2D.evalVisProp("size")).toBe(7);
    });

    it("applies a new colormap to surfaces and planes", function () {
        var f = function (x, y) {
                return x;
            },
            range = [-1, 1],
            map = { min: [-1, 0], max: [1, 200] },
            parents = {
                functiongraph3d: [f, range, range],
                plane3d: [[0, 0, 0], [1, 0, 1], [0, 1, 0], range, range]
            };

        Object.keys(parents).forEach(function (type) {
            var attr = { type: "colormap", stepsU: 2, stepsV: 2 },
                changed = view.create(type, parents[type], attr),
                created = view.create(type, parents[type], Object.assign({ colormap: map }, attr)),
                color = function (el) {
                    return el.polyhedron.faces[0].element2D.evalVisProp("fillcolor");
                };

            expect(color(changed)).not.toBe(color(created));
            changed.setAttribute({ colormap: map });
            expect(color(changed)).toBe(color(created));
        });
    });

    it("changes and hides circles", function () {
        var circle = view.create(
                "circle3d",
                [
                    [0, 0, 0],
                    [0, 0, 1],
                    1
                ],
                { strokeColor: "#0000ff" }
            ),
            spheres = [-0.5, 0.5].map(function (x) {
                return view.create("sphere3d", [[x, 0, 0], 1]);
            }),
            intersection = view.create("intersectioncircle3d", spheres);

        [circle, intersection].forEach(function (el) {
            var drawn = el.curve.element2D;

            el.setAttribute({ strokeColor: "#ff0000", strokeWidth: 7 });
            expect(drawn.evalVisProp("strokecolor")).toBe("#ff0000");
            expect(drawn.evalVisProp("strokewidth")).toBe(7);
            expect(el.getAttribute("strokeWidth")).toBe(7);

            el.hide();
            expect(drawn.visPropCalc.visible).toBe(false);
            board.update();
            expect(drawn.visPropCalc.visible).toBe(false);
            el.show();
            expect(drawn.visPropCalc.visible).toBe(true);
        });
    });

    it("finds a renamed element by its new name", function () {
        var p = view.create("point3d", [0, 0, 0], { name: "P" }),
            q = view.create("point3d", [1, 0, 0]),
            name = q.name,
            solid = view.create(
                "polyhedron3d",
                [
                    [
                        [0, 0, 0],
                        [1, 0, 0],
                        [0, 1, 0],
                        [0, 0, 1]
                    ],
                    [
                        [0, 1, 2],
                        [0, 1, 3]
                    ]
                ],
                { name: "solid" }
            );

        p.setAttribute({ name: "S" });
        expect(p.name).toBe("S");
        expect(p.element2D.name).toBe("S");
        expect(view.select("S")).toBe(p);
        expect(view.select("P")).toBe("P");

        // The old name is free, but it is given only once.
        q.setName("T");
        expect(view.select("T")).toBe(q);
        expect(view.create("point3d", [2, 0, 0]).name).toBe(name);
        expect(q.name).toBe("T");

        // A polyhedron, not one of its faces
        solid.setAttribute({ name: "tetra" });
        expect(solid.name).toBe("tetra");
        expect(view.select("tetra")).toBe(solid);
        expect(view.select("solid")).toBe("solid");
    });

    it("hides a slider with its view, also if it is shown by a function or later", function () {
        var other = board.create("view3d", [[-2, -2], [4, 4], [[-1, 1], [-1, 1], [-1, 1]]], {
                az: {
                    slider: {
                        visible: function () {
                            return true;
                        }
                    }
                }
            }),
            isShown = function (v) {
                return [v.az_slide, v.az_slide.baseline, v.az_slide.label].map(function (el) {
                    return el.visPropCalc.visible;
                });
            };

        view.az_slide.setAttribute({ visible: true });
        [view, other].forEach(function (v) {
            expect(isShown(v)).toEqual([true, true, true]);
            v.hide();
            expect(isShown(v)).toEqual([false, false, false]);
            board.update();
            expect(isShown(v)).toEqual([false, false, false]);
            v.show();
            expect(isShown(v)).toEqual([true, true, true]);
        });
    });
});
