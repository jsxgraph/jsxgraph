describe("Board updates while elements are removed", function () {
    var container, board, updates;

    beforeEach(function () {
        container = document.createElement("div");
        container.style.cssText = "width: 400px; height: 400px;";
        document.body.appendChild(container);
        board = JXG.JSXGraph.initBoard(container, {
            renderer: "svg", boundingbox: [-8, 8, 8, -8], axis: true,
            showNavigation: false, showCopyright: false, resize: {enabled: false}
        });
        board.on("update", function () { updates++; });
    });

    afterEach(function () {
        JXG.JSXGraph.freeBoard(board);
        container.remove();
    });

    [
        ["an axis", function () { return board.create("axis", [[0, 0], [1, 2]]); }],
        ["a slider", function () { return board.create("slider", [[1, 1], [4, 1], [0, 1, 2]]); }],
        ["a polygon", function () { return board.create("polygon", [[0, 0], [1, 0], [0, 1]]); }],
        ["a list with both default axes", function () { return [board.defaultAxes.x, board.defaultAxes.y]; }]
    ].forEach(function (item) {
        it("updates the board once if " + item[0] + " is removed", function () {
            var el = item[1](),
                nodes = [].concat(el).map(function (e) { return e.rendNode; }),
                evaluations;

            board.create("text", [0, -5, function () { evaluations++; return "x"; }]);
            board.update();
            updates = 0;
            evaluations = 0;
            board.removeObject(el);

            expect(updates).toBe(1);
            expect(evaluations).toBeLessThan(3);
            nodes.forEach(function (node) {
                expect(container.contains(node)).toBe(false);
            });

            board.update();
            expect(updates).toBe(2);
        });
    });

    it("does not update a suspended board", function () {
        var axis = board.create("axis", [[0, 0], [1, 2]]);

        board.suspendUpdate();
        updates = 0;
        board.removeObject(axis);
        expect(updates).toBe(0);
        expect(board.isSuspendedUpdate).toBe(true);
        board.unsuspendUpdate();
        expect(updates).toBeGreaterThan(0);
    });
});
