describe("Ticks3D", function () {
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
        view = board.create("view3d", [[-4, -4], [8, 8], [[-3, 3], [-3, 3], [-3, 3]]], { axesPosition: "none" });
    });

    afterEach(function () {
        JXG.JSXGraph.freeBoard(board);
        container.remove();
    });

    // The ticks start on the line, i.e. at every third entry of the data arrays.
    function expectTicks(ticks, coords) {
        expect(ticks.dataX.length).toBe(3 * coords.length);
        coords.forEach(function (c, i) {
            var c2d = view.project3DTo2D(c);

            expect(ticks.dataX[3 * i]).toBeCloseTo(c2d[1], 10);
            expect(ticks.dataY[3 * i]).toBeCloseTo(c2d[2], 10);
        });
    }

    it("accepts functions for all parameters", function () {
        var x = 0, len = 2, turn = false,
            point3 = function () { return [x, 1, -1]; },
            point4 = function () { return [1, x, 1, -1]; },
            dir1 = function () { return turn ? [0, 2, 0] : [2, 0, 0]; },
            length = function () { return len; },
            dir2 = function () { return [0, 0, 1]; },
            ticks = [
                view.create("ticks3d", [point3, dir1, length, dir2]),
                view.create("ticks3d", [point4, dir1, length, dir2])
            ];

        ticks.forEach(function (t) {
            expectTicks(t, [[0, 1, -1], [1, 1, -1], [2, 1, -1]]);
            expect(t.labels.map(function (label) { return label.coords[1]; })).toEqual([0, 1, 2]);
        });
        x = -1;
        len = 1;
        turn = true;
        board.update();
        ticks.forEach(function (t) {
            expectTicks(t, [[-1, 1, -1], [-1, 2, -1]]);
        });
    });

    it("follows a point", function () {
        var p = view.create("point3d", [0, 1, 0]),
            ticks = view.create("ticks3d", [p, [0, 0, 1], 1, [1, 0, 0]]);

        expectTicks(ticks, [[0, 1, 0], [0, 1, 1]]);
        p.setPosition([2, 1, -1]);
        board.update();
        expectTicks(ticks, [[2, 1, -1], [2, 1, 0]]);
        expect(p.coords).toEqual([1, 2, 1, -1]);
    });

    it("draws the last tick for decimal distances", function () {
        [[0.3, 0.1, 4], [2, 0.1, 21], [100.1 - 100, 0.1, 2], [0.95, 0.1, 10], ["3", 1, 4]].forEach(function (c) {
            var ticks = view.create("ticks3d", [[0, 0, 0], [1, 0, 0], c[0], [0, 1, 0]], { ticksDistance: c[1] });

            expect(ticks.dataX.length).toBe(3 * c[2]);
            expect(ticks.labels.length).toBe(c[2]);
        });
    });

    it("draws the last tick of the axes of a view", function () {
        var v = board.create("view3d", [[-4, -4], [8, 8], [[-1, 1], [-1, 1], [-1, 1]]], {
                axesPosition: "border",
                xAxisBorder: { ticks3d: { ticksDistance: 0.1 } }
            }),
            ticks = v.defaultAxes.xAxisBorderTicks;

        expect(ticks.dataX.length).toBe(3 * 21);
        expect(ticks.labels[20].coords[1]).toBeCloseTo(1, 10);
    });
});
