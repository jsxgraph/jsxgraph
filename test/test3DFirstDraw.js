describe("First draw in an existing View3D", function () {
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

    function drawn(el) {
        var node = el.element2D.rendNode;
        expect(getComputedStyle(node).display).not.toBe("none");
        expect(node.getBoundingClientRect().width).toBeGreaterThan(0);
    }

    it("samples a curve before drawing it", function () {
        drawn(view.create("curve3d", [Math.cos, Math.sin, function (t) { return t; }, [0, 2]]));
    });

    it("draws a circle at creation", function () {
        drawn(view.create("circle3d", [[0, 0, 0], [0, 0, 1], 2]).curve);
    });

    it("draws a vector field after installing its sampler", function () {
        drawn(view.create("vectorfield3d", [
            function (x, y, z) { return [1, 1, 1]; }, [-1, 2, 1], [-1, 2, 1], [-1, 2, 1]
        ]));
    });

    ["wireframe", "shader"].forEach(function (type) {
        it("draws a " + type + " surface at creation", function () {
            var graph = view.create("functiongraph3d", [
                function (x, y) { return x * y; }, [-1, 1], [-1, 1]
            ], { type: type, stepsU: 3, stepsV: 3 });
            drawn(type === "shader" ? graph.polyhedron.faces[0] : graph);
        });
    });

    it("draws a bounded plane with inherited visibility", function () {
        var plane = view.create("plane3d", [
            [0, 0, 0], [1, 0, 0], [0, 1, 0], [-2, 2], [-2, 2]
        ]);
        drawn(plane.polyhedron.faces[0]);
    });
});
