describe("Reusing arrays in constructions", function () {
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

    function checkCoordinates(kind, create) {
        it("keeps the coordinate array returned to " + kind, function () {
            var xyz = [1, 2, 3],
                check = create(function () { return xyz; });
            board.update();
            board.update();
            if (check) {
                check();
            }
            expect(xyz).toEqual([1, 2, 3]);
        });
    }

    checkCoordinates("text3d", function (get) {
        var text = view.create("text3d", [get, "A"]);
        return function () { expect(text.coords).toEqual([1, 1, 2, 3]); };
    });

    checkCoordinates("line3d", function (get) {
        view.create("line3d", [[0, 0, 0], get, [0, 1]]);
    });

    checkCoordinates("curve3d", function (get) {
        var curve = view.create("curve3d", [get, [0, 1]], { numberPointsHigh: 2 }),
            shift = view.create("transform3d", [0, 0, 2], { type: "translate" }),
            copy = view.create("curve3d", [curve, shift]);
        return function () {
            expect(copy.F(0)).toEqual([1, 2, 5]);
            expect(curve.points[1]).toEqual([1, 1, 2, 3]);
        };
    });

    checkCoordinates("parametricsurface3d", function (get) {
        var surface = view.create("parametricsurface3d", [get, [0, 1], [0, 1]], {
            type: "wireframe", stepsU: 1, stepsV: 1
        });
        return function () { expect(surface.points[1][1]).toEqual([1, 1, 2, 3]); };
    });

    checkCoordinates("polyhedron3d", function (get) {
        view.create("polyhedron3d", [[get, [0, 1, 0], [0, 0, 0]], [[0, 1, 2]]]);
    });

    checkCoordinates("transform3d", function (get) {
        var turn = view.create("transform3d", [1, [0, 0, 1], get], { type: "rotate" });
        view.create("point3d", [view.create("point3d", [1, 0, 0]), turn]);
    });

    it("updates a polyhedron through a temporarily missing vertex", function () {
        var vertex = [0, 0, 0],
            solid = view.create("polyhedron3d", [
                [function () { return vertex; }, [1, 0, 0], [0, 1, 0]], [[0, 1, 2]]
            ]);

        board.update();
        expect(solid.def.coords[0]).toEqual([1, 0, 0, 0]);
        vertex = false;
        board.update();
        expect(solid.def.coords[0]).toBe(false);
        vertex = [0, 0, 0];
        board.update();
        expect(solid.def.coords[0]).toEqual([1, 0, 0, 0]);
    });

    it("accepts a temporary false direction during a line update", function () {
        var active = true,
            line = view.create("line3d", [[0, 0, 0], function () {
                return active ? [1, 0, 0] : false;
            }, [0, 1]]);

        active = false;
        line.prepareUpdate().update();
        expect(line.vec).toBe(false);
        active = true;
        line.prepareUpdate().update();
        board.update();
        expect(line.vec).toEqual([0, 1, 0, 0]);
    });

    it("skips a temporarily absent 3D field vector and resumes plotting it", function () {
        var active = true, range = [0, 1, 1],
            field = view.create("vectorfield3d", [function (x, y, z) {
                return active ? [1, 2, 3] : false;
            }, range, range, range], { scale: 0.5 });

        active = false;
        board.update();
        expect(field.dataX).toEqual([]);
        active = true;
        board.update();
        expect(field.dataZ[1]).toBe(1.5);
    });

    it("accepts indexed field vectors without a slice method", function () {
        var range = [0, 1, 1],
            field = board.create("vectorfield", [function (x, y) {
                return { 0: 2, 1: 4, length: 2 };
            }, range, range], { scale: 0.5 });
        board.update();
        expect(field.dataY[1]).toBe(2);
    });

    it("accepts typed coordinates for a circle normal", function () {
        var circle = view.create("circle3d", [[0, 0, 0], function () {
            return new Float64Array([0, 0, 1]);
        }, 1]);
        board.update();
        expect(JXG.Math.norm(circle.normal)).toBe(1);
    });

    it("accepts array-like face lists", function () {
        var faces = { 0: [0, 1, 2], length: 1 },
            solid = view.create("polyhedron3d", [[[0, 0, 0], [1, 0, 0], [0, 1, 0]], faces]);
        expect(solid.faces.length).toBe(1);
    });

    it("accepts a moveAlong queue without a slice method", function () {
        var point = view.create("point3d", [0, 0, 0]),
            path = { 0: [2, 1, 1], length: 1, shift: Array.prototype.shift };
        return point.moveAlong(path, 10).then(function () {
            expect(point.coords).toEqual([1, 2, 1, 1]);
        });
    });

    it("scales plotted vectors without scaling a shared 2D vector", function () {
        var velocity = [2, 4], range = [0, 1, 1],
            field = board.create("vectorfield", [function (x, y) {
                return velocity;
            }, range, range], { scale: 0.5 });
        board.update();
        expect(velocity).toEqual([2, 4]);
        expect(field.dataY[1]).toBe(2);
    });

    it("scales plotted vectors without scaling a shared 3D vector", function () {
        var velocity = [2, 4, 6], range = [0, 1, 1],
            field = view.create("vectorfield3d", [function (x, y, z) {
                return velocity;
            }, range, range, range], { scale: 0.5 });
        board.update();
        expect(velocity).toEqual([2, 4, 6]);
        expect(field.dataZ[1]).toBe(3);
    });

    it("uses a private homogeneous unit normal for a circle", function () {
        var normal = [0, 0, 5],
            circle = view.create("circle3d", [[0, 0, 0], normal, 1]);
        expect(normal).toEqual([0, 0, 5]);
        expect(circle.normal).toEqual([0, 0, 0, 1]);
    });

    it("leaves a homogeneous normal returned by a function intact", function () {
        var normal = [0, 0, 0, 5];
        view.create("circle3d", [[0, 0, 0], function () { return normal; }, 1]);
        board.update();
        expect(normal).toEqual([0, 0, 0, 5]);
    });

    it("retains face attributes when the same data defines another polyhedron", function () {
        var vertices = [[0, 0, 0], [1, 0, 0], [0, 1, 0]],
            face = [[0, 1, 2], { fillColor: "red" }], faces = [face], second;
        view.create("polyhedron3d", [vertices, faces]);
        second = view.create("polyhedron3d", [vertices, faces]);
        expect(faces[0]).toBe(face);
        expect(second.faces[0].element2D.evalVisProp("fillcolor")).toBe("red");
    });

    it("keeps a moveAlong path reusable and limits the callback to its move", function () {
        var point = view.create("point3d", [0, 0, 0]),
            path = [[1, 2, 3], [3, 2, 1]],
            callback = jasmine.createSpy("finished");

        return point.moveAlong(path, 20, { callback: callback }).then(function () {
            expect(point.coords).toEqual([1, 3, 2, 1]);
            expect(path).toEqual([[1, 2, 3], [3, 2, 1]]);
            return point.moveAlong([[0, 0, 0]], 10);
        }).then(function () {
            expect(callback.calls.count()).toBe(1);
        });
    });
});
