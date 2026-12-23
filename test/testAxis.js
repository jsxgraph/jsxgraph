describe("Axis construction", function () {
    var container, board;

    function initBoard(defaultAxes) {
        container = document.createElement("div");
        container.style.width = "500px";
        container.style.height = "500px";
        document.body.appendChild(container);
        board = JXG.JSXGraph.initBoard(container, {
            axis: defaultAxes,
            showCopyright: false,
            showNavigation: false
        });
    }

    afterEach(function () {
        JXG.JSXGraph.freeBoard(board);
        container.remove();
    });

    function lines() {
        return board.objectsList.filter(function (el) {
            return el.elType === "line" || el.elType === "axis";
        });
    }

    it("creates just the two default axes", function () {
        initBoard(true);
        expect(lines().length).toBe(2);
        expect(lines()).toContain(board.defaultAxes.x);
        expect(lines()).toContain(board.defaultAxes.y);
    });

    it("leaves no line behind when removing an axis", function () {
        var axis;

        initBoard(false);
        axis = board.create("axis", [[0, 0], [1, 0]]);
        board.removeObject(axis);
        expect(lines().length).toBe(0);
    });

    it("reports invalid parents as an axis construction error", function () {
        initBoard(false);
        expect(function () {
            board.create("axis", [1, 2]);
        }).toThrowError(/Can't create axis/);
    });
});
