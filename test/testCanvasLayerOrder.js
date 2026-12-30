describe("Canvas layer order", function () {
    it("orders polygons by layer across views without a layer", function () {
        var box = document.createElement("div"), board, layers = [];

        function view() {
            board.create("view3d", [[-2, -2], [4, 4], [[-1, 1], [-1, 1], [-1, 1]]], {
                axesPosition: "none"
            });
        }

        function polygon(layer) {
            var el = board.create("polygon", [[-1, 0], [0, 1], [1, 0], [0, -1]], {
                layer: layer, vertices: {visible: false}, borders: {visible: false}
            });
            spyOn(el, "updateRenderer").and.callFake(function () {
                layers.push(layer);
                return el;
            });
        }

        box.style.cssText = "width: 400px; height: 400px;";
        document.body.appendChild(box);
        board = JXG.JSXGraph.initBoard(box, {renderer: "canvas", showNavigation: false});
        try {
            view();
            polygon(4);
            view();
            polygon(0);
            polygon(2);
            polygon(6);
            layers.length = 0;
            board.updateRendererCanvas();
            expect(layers).toEqual([0, 2, 4, 6]);
        } finally {
            JXG.JSXGraph.freeBoard(board);
            box.remove();
        }
    });

    it("uses the value of a layer which is given as a function", function () {
        var box = document.createElement("div"), board, order = [];

        function circle(name, layer) {
            var el = board.create("circle", [[0, 0], 1], {layer: layer, center: {visible: false}});
            spyOn(el, "updateRenderer").and.callFake(function () {
                order.push(name);
                return el;
            });
        }

        box.style.cssText = "width: 400px; height: 400px;";
        document.body.appendChild(box);
        board = JXG.JSXGraph.initBoard(box, {renderer: "canvas", showNavigation: false});
        try {
            circle("nine", function () { return 9; });
            circle("three", 3);
            circle("one", function () { return 1; });
            circle("five", 5);
            order.length = 0;
            board.updateRendererCanvas();
            expect(order).toEqual(["one", "three", "five", "nine"]);
        } finally {
            JXG.JSXGraph.freeBoard(board);
            box.remove();
        }
    });
});
