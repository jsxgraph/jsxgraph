describe("Projection of 3D wireframe surfaces", function () {
    var container, board, view;

    beforeEach(function () {
        container = document.createElement("div");
        container.style.cssText = "width: 400px; height: 400px;";
        document.body.appendChild(container);
        board = JXG.JSXGraph.initBoard(container, {
            renderer: "svg", boundingbox: [-8, 8, 8, -8], axis: false,
            showNavigation: false, showCopyright: false, resize: {enabled: false}
        });
        view = board.create("view3d", [[-6, -3], [8, 8], [[-3, 3], [-3, 3], [-3, 3]]]);
    });

    afterEach(function () {
        JXG.JSXGraph.freeBoard(board);
        container.remove();
    });

    // Steps in u and v, number of vertices, number of points of the 2D curve (including gaps).
    // For 0 steps there are still two vertices, but no lines in this direction.
    [[4, 6, 5 * 7, 5 * 8 + 7 * 6], [0, 6, 2 * 7, 2 + 7 * 3], [4, 0, 5 * 2, 5 * 3 + 2]].forEach(function (item) {
        it("projects each vertex once for " + item[0] + " x " + item[1] + " steps", function () {
            var data, first, last,
                surface = view.create("functiongraph3d", [
                    function (x, y) { return x * y; }, [-2, 2], [-1, 1]
                ], {type: "wireframe", stepsU: item[0], stepsV: item[1]});

            board.update();
            spyOn(view, "project3DTo2D").and.callThrough();
            data = surface.updateDataArray2D();
            expect(view.project3DTo2D).toHaveBeenCalledTimes(item[2]);
            expect(data.X.length).toBe(item[3]);

            first = view.project3DTo2D(surface.points[0][0]);
            last = view.project3DTo2D(surface.points[surface.points.length - 1].slice(-1)[0]);
            [data.X, data.Y].forEach(function (values, i) {
                values = values.filter(function (v) { return !isNaN(v); });
                expect(values[0]).toBe(first[i + 1]);
                expect(values[values.length - 1]).toBe(last[i + 1]);
            });
        });
    });
});
