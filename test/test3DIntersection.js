describe("Intersection3D", function () {
    var container, board, view;

    beforeEach(function () {
        container = document.createElement("div");
        container.style.width = "500px";
        container.style.height = "500px";
        document.body.appendChild(container);
        board = JXG.JSXGraph.initBoard(container, {
            renderer: "svg",
            boundingbox: [-8, 8, 8, -8],
            axis: false,
            showCopyright: false,
            showNavigation: false
        });
        view = board.create("view3d", [[-4, -4], [8, 8], [[-3, 3], [-3, 3], [-3, 3]]]);
    });

    afterEach(function () {
        JXG.JSXGraph.freeBoard(board);
        container.remove();
    });

    it("intersects two planes using their IDs and passes line attributes through", function () {
        var a = view.create("plane3d", [[0, 0, 1], [1, 0, 0], [0, 1, 0]]),
            b = view.create("plane3d", [[0, 2, 0], [1, 0, 0], [0, 0, 1]]),
            line = view.create("intersection3d", [a.id, b.id], { strokeWidth: 7 });

        expect(line.elType).toBe("intersectionline3d");
        expect(line.parents).toEqual([a.id, b.id]);
        expect(line.element2D.visProp.strokewidth).toBe(7);
        [line.point1, line.point2].forEach(function (point) {
            expect(point.Y()).toBeCloseTo(2, 10);
            expect(point.Z()).toBeCloseTo(1, 10);
        });
    });

    function horizontalPlane(z) {
        return view.create("plane3d", [[0, 0, z], [1, 0, 0], [0, 1, 0]], { type: "wireframe" });
    }

    function expectEmpty(line) {
        [line.point1, line.point2].forEach(function (point) {
            expect(point.F()).toEqual([1, NaN, NaN, NaN]);
            expect([point.X(), point.Y(), point.Z()]).toEqual([NaN, NaN, NaN]);
        });
    }

    it("continues updating later elements when the intersection leaves the box", function () {
        var y = 0,
            a = horizontalPlane(0),
            b = view.create("plane3d", [
                function () { return [0, y, 0]; }, [1, 0, 0], [0, 0, 1]
            ], { type: "wireframe" }),
            line = view.create("intersectionline3d", [a, b]),
            later = board.create("point", [function () { return y; }, 0]);

        expect(line.point1.Y()).toBeCloseTo(0, 10);
        y = 5;
        board.update();
        expectEmpty(line);
        expect(later.X()).toBe(5);
    });

    it("creates an empty intersection line for parallel planes", function () {
        var line = view.create("intersectionline3d", [horizontalPlane(0), horizontalPlane(1)]);
        board.update();
        expectEmpty(line);
    });

    it("makes the endpoints undefined when the planes become parallel", function () {
        var slope = 1,
            a = horizontalPlane(0),
            b = view.create("plane3d", [
                [0, 0, 1], [1, 0, 0], function () { return [0, 1, slope]; }
            ], { type: "wireframe" }),
            line = view.create("intersectionline3d", [a, b]);

        expect(line.point1.Y()).toBeCloseTo(-1, 10);
        slope = 0;
        board.update();
        expectEmpty(line);
    });

    it("keeps a moving plane and sphere intersection live in either order", function () {
        var z = 0,
            plane = view.create("plane3d", [[0, 0, function () { return z; }], [1, 0, 0], [0, 1, 0]]),
            sphere = view.create("sphere3d", [[0, 0, 0], 2]),
            a = view.create("intersection3d", [plane, sphere], { numberPointsHigh: 7 }),
            b = view.create("intersection3d", [sphere, plane]);

        expect(a.curve.visProp.numberpointshigh).toBe(7);
        expect(a.Radius()).toBeCloseTo(2, 10);
        z = 1;
        board.update();
        [a, b].forEach(function (circle) {
            expect(circle.elType).toBe("intersectioncircle3d");
            expect(circle.Radius()).toBeCloseTo(Math.sqrt(3), 10);
            expect(circle.center.Z()).toBeCloseTo(1, 10);
        });
    });

    it("returns the intersection circle of two spheres", function () {
        var a = view.create("sphere3d", [[-1, 0, 0], 2]),
            b = view.create("sphere3d", [[1, 0, 0], 2]),
            circle = view.create("intersection3d", [a, b]);

        expect(circle.elType).toBe("intersectioncircle3d");
        expect(circle.center.X()).toBeCloseTo(0, 10);
        expect(circle.Radius()).toBeCloseTo(Math.sqrt(3), 10);
    });

    it("rejects wrong parent counts and unsupported types before creating helpers", function () {
        var plane = view.create("plane3d", [[0, 0, 0], [1, 0, 0], [0, 1, 0]]),
            point = view.create("point3d", [1, 2, 3]),
            ids = Object.keys(view.objects),
            count = board.objectsList.length;

        [[plane], [plane, point], [point, plane], [plane, plane, point]].forEach(function (parents) {
            expect(function () {
                view.create("intersection3d", parents);
            }).toThrowError(/JSXGraph: Can't create/);
        });
        expect(board.objectsList.length).toBe(count);
        expect(Object.keys(view.objects)).toEqual(ids);
        board.fullUpdate();
    });

    it("rejects a parent outside this view", function () {
        var other = board.create("view3d", [[-4, -4], [8, 8], [[-3, 3], [-3, 3], [-3, 3]]]),
            a = view.create("sphere3d", [[0, 0, 0], 2]),
            b = other.create("sphere3d", [[0, 0, 1], 2]);

        expect(function () {
            view.create("intersection3d", [a, b]);
        }).toThrowError(/JSXGraph: Can't create/);
    });
});
