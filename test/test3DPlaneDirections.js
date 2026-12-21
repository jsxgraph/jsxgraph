describe("Test 3D plane directions", function () {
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

    it("preserves callback arrays when updating a bounded plane", function () {
        var point = view.create("point3d", [-2, 0, 1]),
            u = [2, 0, 0],
            v = [0, 0, 1, 1],
            plane = view.create("plane3d", [
                point,
                function () { return u; },
                function () { return v; },
                [-2, 2], [-2, 2]
            ], { type: "wireframe" }),
            reference;

        expect(u).toEqual([2, 0, 0]);
        expect(v).toEqual([0, 0, 1, 1]);

        u[1] = 1;
        v[3] = 2;
        board.update();

        reference = view.create("plane3d", [
            point, [2, 1, 0], [0, 1, 2], [-2, 2], [-2, 2]
        ], { type: "wireframe" });
        expect(plane.dataX.length).toBe(5);
        expect(plane.dataX).toEqual(reference.dataX);
        expect(plane.dataY).toEqual(reference.dataY);
        expect(u).toEqual([2, 1, 0]);
        expect(v).toEqual([0, 0, 1, 2]);
    });
});
