describe("Vectorfield3D", function () {
    var container, board, view,
        steps = [-1, 2, 1];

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

    // The first shaft of the field, it starts at (-1, -1, -1).
    function firstVector(field) {
        return ["dataX", "dataY", "dataZ"].map(function (key) {
            return field[key][1] - field[key][0];
        });
    }

    it("accepts functions that do not declare three parameters", function () {
        [
            function (x, y) { return [-y, x, 0]; },
            function () { return [1, -1, 0]; },
            function (x, y, z, t) { return [-y, x, t || 0]; }
        ].forEach(function (f) {
            expect(firstVector(view.create("vectorfield3d", [f, steps, steps, steps], { scale: 1 }))).toEqual([1, -1, 0]);
        });
    });

    it("accepts the field as JessieCode string", function () {
        ["[-y, x, 2 * z]", ["-y", "x", "2 * z"]].forEach(function (term) {
            expect(firstVector(view.create("vectorfield3d", [term, steps, steps, steps], { scale: 1 }))).toEqual([1, -1, -2]);
        });
    });

    it("rejects incomplete parents", function () {
        var f = function (x, y, z) { return [x, y, z]; };

        [[[f, f], steps, steps, steps], [f, [0, 1], steps, steps], [f, steps, [0, 1], steps], [f, steps, steps]].forEach(function (parents) {
            expect(function () {
                view.create("vectorfield3d", parents);
            }).toThrowError(/Can't create vector field 3D/);
        });
    });
});
