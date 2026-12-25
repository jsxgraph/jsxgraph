describe("Surface faces and mesh spacing", function () {
    var board, view, box;

    beforeEach(function () {
        box = document.createElement("div");
        box.style.cssText = "width:400px;height:400px";
        document.body.appendChild(box);
        board = JXG.JSXGraph.initBoard(box, { boundingbox: [-8, 8, 8, -8], axis: false });
        view = board.create("view3d", [[-6, -3], [8, 8], [[-3, 3], [-3, 3], [-3, 3]]]);
    });

    afterEach(function () {
        JXG.JSXGraph.freeBoard(board);
        box.remove();
    });

    [NaN, Infinity].forEach(function (missing) {
        it("hides only faces touching " + missing + " and restores them on update", function () {
            var height = 0,
                graph = view.create("functiongraph3d", [function (x, y) {
                    return x < 0 && y < 0 ? height : 0;
                }, [-1, 1], [-1, 1]], { type: "shader", stepsU: 2, stepsV: 2 }),
                faces = graph.polyhedron.faces;

            function drawn(face) {
                return face.element2D.isReal && face.element2D.visPropCalc.visible;
            }

            board.update();
            expect(faces.filter(drawn).length).toBe(4);
            height = missing;
            board.update();
            expect(faces.filter(drawn).length).toBe(3);
            expect(faces[0].element2D.dataX.length).toBe(0);
            height = 1;
            board.update();
            expect(faces.filter(drawn).length).toBe(4);
            expect(faces[0].element2D.rendNode.getAttribute("display")).not.toBe("none");
        });
    });

    function grid(range, step) {
        var mesh = view.create("mesh3d", [
            [0, 0, 0], [1, 0, 0], [0, 1, 0], range, [-1, 1]
        ], { stepWidthU: step });
        // Read mesh positions in the plane's own coordinate system.
        spyOn(view, "project3DTo2D").and.callFake(function (point) {
            return [1, point[0], point[1]];
        });
        mesh.updateDataArray();
        return Array.from(new Set(mesh.dataX.filter(Number.isFinite))).sort(function (a, b) {
            return a - b;
        });
    }

    it("places unit grid lines at the integers inside fractional bounds", function () {
        expect(grid([-2.5, 2.5], 1)).toEqual([-2, -1, 0, 1, 2]);
    });

    it("keeps decimal steps and includes a boundary at a multiple of the step", function () {
        var positions = grid([0, 0.3], 0.1);
        expect(positions.length).toBe(4);
        positions.forEach(function (x, i) {
            expect(x).toBeCloseTo(i / 10, 12);
        });
    });

    it("draws a single grid line when only one multiple is in range", function () {
        expect(grid([0.4, 0.6], 0.5)).toEqual([0.5]);
    });

    it("tiles the unit square once across alternating triangle rows", function () {
        var surface = { F: function (u, v) { return [u, v, 0]; } },
            mesh = JXG.Math.Tiling.triangulation(surface, [0, 1], [0, 1], 4, 3),
            vertices = mesh[0].map(function (get) { return get(); }),
            area = 0, seen = new Set();

        mesh[1].forEach(function (face) {
            var a = vertices[face[0]], b = vertices[face[1]], c = vertices[face[2]];
            seen.add(face.slice().sort().join(","));
            area += Math.abs((b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0])) / 2;
        });
        expect(seen.size).toBe(mesh[1].length);
        expect(area).toBeCloseTo(1, 12);
    });
});
