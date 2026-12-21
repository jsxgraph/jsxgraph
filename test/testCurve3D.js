describe("Test 3D curve sampling", function () {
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
        view = board.create("view3d", [[-4, -4], [8, 8], [[-2, 2], [-2, 2], [-2, 2]]]);
    });

    afterEach(function () {
        JXG.JSXGraph.freeBoard(board);
        container.remove();
    });

    it("includes both endpoints with the requested number of samples", function () {
        var curve = view.create("curve3d", [
            function (u) {
                return [u, u * u, 0];
            },
            [0, 1]
        ], { numberPointsHigh: 10 });

        board.update();

        expect(curve.numberPoints).toBe(10);
        expect(curve.points[0]).toEqual([1, 0, 0, 0]);
        expect(curve.points[curve.numberPoints - 1]).toEqual([1, 1, 1, 0]);
        expect(curve.element2D.numberPoints).toBe(10);
    });

    it("uses the start for a singleton and repeats the parameter for a constant interval", function () {
        var start = 0.1, end = 1, steps = 1,
            curve = view.create("curve3d", [
                function (u) {
                    return [u, 0, 0];
                },
                function () {
                    return [start, end];
                }
            ], {
                numberPointsHigh: function () {
                    return steps;
                }
            });

        expect(curve.points).toEqual([[1, start, 0, 0]]);

        end = start;
        steps = 3;
        board.update();
        expect(curve.points).toEqual([[1, start, 0, 0], [1, start, 0, 0], [1, start, 0, 0]]);

        end = 0;
        board.update();
        expect(curve.points).toEqual([]);
    });

    it("skips sampling with nonfinite bounds or sample counts", function () {
        var end = Infinity, steps = 10,
            curve = view.create("curve3d", [
                function () {
                    // Fail on the first unexpected call, even if an old loop would
                    // otherwise keep sampling indefinitely for an infinite count.
                    throw new Error("Invalid input reached the sampler");
                },
                function () {
                    return [0, end];
                }
            ], {
                numberPointsHigh: function () {
                    return steps;
                }
            });

        expect(curve.numberPoints).toBe(0);

        end = 1;
        steps = Infinity;
        board.update();
        expect(curve.numberPoints).toBe(0);
    });
});
