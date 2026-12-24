describe("Range of Line3D", function () {
    var container, board, view, end;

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
        end = 2;
    });

    afterEach(function () {
        JXG.JSXGraph.freeBoard(board);
        container.remove();
    });

    function range() {
        return [-1, end];
    }

    it("can be a function returning an array", function () {
        var line = view.create("line3d", [[0, 0, 0], [1, 0, 0], range]);

        expect(line.element2D.visPropCalc.visible).toBeTrue();
        expect(line.endpoints[0].coords).toEqual([1, -1, 0, 0]);
        expect(line.endpoints[1].coords).toEqual([1, 2, 0, 0]);

        end = 1;
        board.update();
        expect(line.endpoints[1].coords).toEqual([1, 1, 0, 0]);
        end = Infinity;
        board.update();
        expect(line.endpoints[1].coords).toEqual([1, 3, 0, 0]);
    });

    it("limits a glider if it is a function", function () {
        var line = view.create("line3d", [[0, 0, 0], [1, 0, 0], range]),
            p = view.create("point3d", [3, 1, 0, line]),
            target = view.project3DTo2D([1, -3, 0, 0]);

        expect(p.coords).toEqual([1, 2, 0, 0]);
        end = 1;
        board.update();
        expect(p.coords).toEqual([1, 1, 0, 0]);
        p.element2D.setPositionDirectly(JXG.COORDS_BY_USER, target.slice(1));
        board.update(p.element2D);
        expect(p.X()).toBeCloseTo(-1, 10);
    });

    it("can be a function for a transformed copy", function () {
        var line = view.create("line3d", [[0, 0, 0], [1, 0, 0], [-1, 1]]),
            shift = view.create("transform3d", [0, 0, 2], { type: "translate" }),
            copy = view.create("line3d", [line, shift, range]);

        board.update();
        expect(copy.endpoints[0].coords).toEqual([1, -1, 0, 2]);
        expect(copy.endpoints[1].coords).toEqual([1, 2, 0, 2]);
    });
});
