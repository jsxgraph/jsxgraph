describe("3D coordinate recovery", function () {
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

    it("re-evaluates a point and its projection after an undefined coordinate", function () {
        var a = 1,
            p = view.create("point3d", [function () { return Math.sqrt(a); }, 0, 0]);

        a = -1;
        board.update();
        expect(p.X()).toBeNaN();
        a = 4;
        board.update();
        expect(p.X()).toBe(2);
        expect(p.element2D.X()).toBeCloseTo(view.project3DTo2D([1, 2, 0, 0])[1], 10);
    });

    it("recovers a point created with an undefined coordinate array", function () {
        var xyz = [NaN, 0, 0],
            p = view.create("point3d", [function () { return xyz; }]);

        board.update();
        xyz[0] = 2;
        board.update();
        expect(xyz).toEqual([2, 0, 0]);
        expect(p.coords).toEqual([1, 2, 0, 0]);
    });

    it("restores text after repeated undefined updates", function () {
        var a = 1,
            text = view.create("text3d", [function () { return Math.sqrt(a); }, 0, 0, "A"]);

        a = -1;
        board.update();
        board.update();
        expect(text.X()).toBeNaN();
        a = 4;
        board.update();
        expect(text.X()).toBe(2);
        expect(text.element2D.X()).toBeCloseTo(view.project3DTo2D([1, 2, 0, 0])[1], 10);
    });

    it("recovers text without modifying the array supplied by its callback", function () {
        var xyz = [1, 0, 0],
            text = view.create("text3d", [function () { return xyz; }, "A"]);

        xyz[0] = NaN;
        board.update();
        expect(text.X()).toBeNaN();
        xyz[0] = 2;
        board.update();
        expect(xyz).toEqual([2, 0, 0]);
        expect(text.coords).toEqual([1, 2, 0, 0]);
    });

    it("restores dependent lines and planes when the point becomes valid", function () {
        var x = 1,
            p = view.create("point3d", [function () { return x; }, 0, 0]),
            line = view.create("line3d", [p, [0, 0, 1]]),
            plane = view.create("plane3d", [
                p, [0, 1, 0], [0, 0, 1], [-1, 1], [-1, 1]
            ], { type: "wireframe" });

        x = NaN;
        board.update();
        expect(line.endpoints[0].X()).toBeNaN();
        expect(plane.d).toBeNaN();
        x = 2;
        board.update();
        expect(line.endpoints[0].X()).toBeCloseTo(2, 10);
        expect(plane.d).toBeCloseTo(2, 10);
        expect(plane.dataX.every(Number.isFinite)).toBeTrue();
    });

    it("still moves free points and text when their projections are dragged", function () {
        var p = view.create("point3d", [0, 0, 0]),
            text = view.create("text3d", [0, 0, 0, "A"]),
            target = view.project3DTo2D([1, 1, -1, 0]);

        [p, text].forEach(function (el) {
            el.element2D.coords.setCoordinates(JXG.COORDS_BY_USER, target);
            board.update(el.element2D);
            board.update();
            expect(el.X()).toBeCloseTo(1, 8);
            expect(el.Y()).toBeCloseTo(-1, 8);
            expect(el.Z()).toBeCloseTo(0, 8);
        });
    });
});
