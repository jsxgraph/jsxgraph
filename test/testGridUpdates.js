describe("Grid updates", function () {
    var box, board;
    beforeEach(function () {
        box = document.createElement("div");
        box.style.cssText = "width: 300px; height: 300px;";
        document.body.appendChild(box);
        board = JXG.JSXGraph.initBoard(box, {
            boundingbox: [-2, 2, 2, -2], resize: {enabled: false}
        });
    });

    afterEach(function () {
        JXG.JSXGraph.freeBoard(board);
        box.remove();
    });

    it("returns to straight segments after drawing circles", function () {
        var face = "circle",
            grid = board.create("grid", [], {
                majorStep: 1, minorElements: 1,
                major: {face: function () { return face; }},
                minor: {visible: true, face: function () { return face; }}
            });
        grid.updateDataArray();
        grid.minorGrid.updateDataArray();
        expect(grid.bezierDegree).toBe(3);
        expect(grid.minorGrid.bezierDegree).toBe(3);

        face = "line";
        grid.updateDataArray();
        grid.minorGrid.updateDataArray();
        expect(grid.bezierDegree).toBe(1);
        expect(grid.minorGrid.bezierDegree).toBe(1);
    });

    it("leaves pairs returned by the author unchanged", function () {
        var step = ["auto", "1"], count = ["auto", "2"],
            major = [4, 5], minor = [2, 3];

        var g = board.create("grid", [], {
            majorStep: function () { return step; },
            minorElements: function () { return count; },
            major: {size: function () { return major; }},
            minor: {visible: true, size: function () { return minor; }}
        });
        board.update();
        g.minorGrid.updateDataArray();
        expect(step).toEqual(["auto", "1"]);
        expect(count).toEqual(["auto", "2"]);
        expect(major).toEqual([4, 5]);
        expect(minor).toEqual([2, 3]);
    });
});
