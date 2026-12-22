describe("Test 3D plane coordinates", function () {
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

    it("uses the same coordinates for a wireframe corner and a filled plane", function () {
        var point = view.create("point3d", [-2, 0, 1]),
            parents = [
                point, [2, 0, 0], function () { return [0, 3, 4]; }, [-2, 2], [-1, 1]
            ],
            wire = view.create("plane3d", parents, { type: "wireframe" }),
            filled = view.create("plane3d", parents, { stepsU: 1, stepsV: 1 }),
            corner = wire.F(2, 1),
            projected = view.project3DTo2D(corner);

        expect(corner).toEqual([1, 0, 0.6, 1.8]);
        expect(corner).toEqual(filled.F(2, 1));
        expect(projected[1]).toBeCloseTo(wire.dataX[2], 12);
        expect(projected[2]).toBeCloseTo(wire.dataY[2], 12);
    });

    it("evaluates all three spatial coordinates on an infinite plane", function () {
        var plane = view.create("plane3d", [
            [1, 2, -1], [0, 0, 0, 2], [0, -3, 0, 0]
        ]);

        expect(plane.X(2, 3)).toBe(-2);
        expect(plane.Y(2, 3)).toBe(2);
        expect(plane.Z(2, 3)).toBe(1);
    });
});
