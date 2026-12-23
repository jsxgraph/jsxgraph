describe("Test plane and sphere intersection circles", function () {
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

    it("keeps the circle in a moving plane in either parent order", function () {
        var slope = 0,
            plane = view.create("plane3d", [
                [0, 0, 0], [1, 0, 0], function () { return [0, 1, slope]; }
            ]),
            sphere = view.create("sphere3d", [[1, 1, 1], 2]),
            a = view.create("intersectioncircle3d", [plane, sphere], { numberPointsHigh: 5 }),
            b = view.create("intersectioncircle3d", [sphere, plane], { numberPointsHigh: 5 });

        expect(a.Radius()).toBeCloseTo(Math.sqrt(3), 12);
        slope = 1;
        board.update();

        [a, b].forEach(function (circle) {
            expect(circle.Radius()).toBeCloseTo(2, 12);
            expect(circle.center.coords).toEqual([1, 1, 1, 1]);
            expect(circle.normal[2]).toBeCloseTo(-Math.SQRT1_2, 12);
            expect(circle.normal[3]).toBeCloseTo(Math.SQRT1_2, 12);
            circle.curve.points.forEach(function (point) {
                expect(point[2]).toBeCloseTo(point[3], 10);
            });
        });
    });

    it("keeps a finite circle when the plane turns through a right angle", function () {
        var direction = [1, 0, 0],
            plane = view.create("plane3d", [
                [0, 0, 0], function () { return direction.slice(); }, [0, 1, 0]
            ]),
            sphere = view.create("sphere3d", [[0, 0, 0], 2]),
            circle = view.create("intersectioncircle3d", [sphere, plane], { numberPointsHigh: 5 });

        direction = [0, 0, 1];
        board.update();

        expect(circle.curve.points.length).toBeGreaterThan(1);
        circle.curve.points.forEach(function (point) {
            expect(point[1]).toBeCloseTo(0, 10);
            expect(Math.hypot(point[2], point[3])).toBeCloseTo(2, 10);
        });
    });
});
