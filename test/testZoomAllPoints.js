describe("Zoom to all visible points", function () {
    var board, box;

    afterEach(function () {
        JXG.JSXGraph.freeBoard(board);
        box.remove();
    });

    function check(w, h, x, y, sx, sy, fixed) {
        var points;
        box = document.createElement("div");
        box.style.width = w + "px";
        box.style.height = h + "px";
        document.body.appendChild(box);
        board = JXG.JSXGraph.initBoard(box, {
            boundingbox: [-5 * sx, 5 * sy, 5 * sx, -5 * sy],
            keepaspectratio: fixed, showNavigation: false, showCopyright: false
        });
        points = [board.create("point", [-x, -y]), board.create("point", [x, y])];
        board.create("point", [1000, 1000], {visible: false});
        board.zoomAllPoints();
        points.forEach(function (point) {
            var c = point.coords.scrCoords;
            expect(c[1]).toBeGreaterThan(0);
            expect(c[1]).toBeLessThan(w);
            expect(c[2]).toBeGreaterThan(0);
            expect(c[2]).toBeLessThan(h);
        });
        expect(sx * board.unitX).toBeGreaterThan(0);
        expect(sy * board.unitY).toBeGreaterThan(0);
        if (fixed) {
            expect(Math.abs(board.unitX)).toBeCloseTo(Math.abs(board.unitY), 8);
        }
        expect(board.unitX * sx * x + board.unitY * sy * y).toBeGreaterThan(50);
    }

    it("fits a horizontal span on a wide board", function () {
        check(600, 300, 20, 1, 1, 1, true);
    });

    it("fits a vertical span on a tall board", function () {
        check(300, 600, 1, 20, 1, 1, true);
    });

    it("preserves reversed x and y directions", function () {
        check(600, 300, 20, 3, -1, -1, true);
    });

    it("keeps a reversed x axis with independent scales", function () {
        check(300, 600, 20, 1, -1, 1, false);
    });
});
