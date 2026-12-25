describe("Last samples of 3D meshes", function () {
    var box, board, view;

    beforeEach(function () {
        box = document.createElement("div");
        box.style.cssText = "width: 400px; height: 400px;";
        document.body.appendChild(box);
        board = JXG.JSXGraph.initBoard(box, {
            boundingbox: [-5, 5, 5, -5], resize: { enabled: false }
        });
        view = board.create("view3d", [[-3, -3], [6, 6], [[-3, 3], [-3, 3], [-3, 3]]]);
        board.update();
    });

    afterEach(function () {
        JXG.JSXGraph.freeBoard(board);
        box.remove();
    });

    it("includes both boundaries of a wireframe with the default 30 steps", function () {
        var surface = view.create("parametricsurface3d", [
            function (u, v) { return [u, v, Math.sqrt(9 - u * u) + Math.sqrt(9 - v * v)]; },
            [-3, 3], [3, -3]
        ], {type: "wireframe"});

        expect(surface.points.length).toBe(31);
        expect(surface.points[30][30]).toEqual([1, 3, -3, 0]);
        expect(surface.points[30].every(function (p) { return Number.isFinite(p[3]); })).toBeTrue();
    });

    it("evaluates the vector field exactly at the ends of its three ranges", function () {
        var last;
        view.create("vectorfield3d", [
            function (x, y, z) {
                last = [x, y, z];
                return [1, 0, 0];
            }, [-3, 30, 3], [3, 10, -3], [0, 10, 1]
        ], {arrowHead: {enabled: false}});
        expect(last).toEqual([3, -3, 1]);
    });
});
