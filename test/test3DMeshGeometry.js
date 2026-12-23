describe("Surface faces and mesh spacing", function () {
    var board, view, box;

    beforeEach(function () {
        box = document.createElement("div");
        box.style.cssText = "width:400px;height:400px";
        document.body.appendChild(box);
        board = JXG.JSXGraph.initBoard(box, { boundingbox: [-8, 8, 8, -8], axis: false });
        view = board.create("view3d", [[-6, -3], [8, 8], [[-3, 3], [-3, 3], [-3, 3]]]);
    });

    afterEach(function () {
        JXG.JSXGraph.freeBoard(board);
        box.remove();
    });

    [NaN, Infinity].forEach(function (missing) {
        it("hides only faces touching " + missing + " and restores them on update", function () {
            var height = 0,
                graph = view.create("functiongraph3d", [function (x, y) {
                    return x < 0 && y < 0 ? height : 0;
                }, [-1, 1], [-1, 1]], { type: "shader", stepsU: 2, stepsV: 2 }),
                faces = graph.polyhedron.faces;

            function drawn(face) {
                return face.element2D.isReal && face.element2D.visPropCalc.visible;
            }

            board.update();
            expect(faces.filter(drawn).length).toBe(4);
            height = missing;
            board.update();
            expect(faces.filter(drawn).length).toBe(3);
            expect(faces[0].element2D.dataX.length).toBe(0);
            height = 1;
            board.update();
            expect(faces.filter(drawn).length).toBe(4);
            expect(faces[0].element2D.rendNode.getAttribute("display")).not.toBe("none");
        });
    });
});
