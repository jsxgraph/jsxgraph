describe("Changing element attributes", function () {
    var board, box;

    beforeEach(function () {
        box = document.createElement("div");
        box.style.cssText = "width: 400px; height: 400px;";
        document.body.appendChild(box);
        board = JXG.JSXGraph.initBoard(box, {
            boundingbox: [-5, 5, 5, -5], showCopyright: false, showNavigation: false
        });
    });

    afterEach(function () {
        JXG.JSXGraph.freeBoard(board);
        box.remove();
    });

    it("changes the layer of HTML text and controls in their original container", function () {
        box.style.zIndex = "10";
        [
            board.create("text", [0, 0, "a"]),
            board.create("button", [0, 1, "b", function () {}]),
            board.create("checkbox", [0, 2, "c"]),
            board.create("input", [0, 3, "1", "d"]),
            board.create("point", [2, 1], { name: "P" }).label
        ].forEach(function (el) {
            el.setAttribute({ layer: 7 });
            expect(el.rendNode.parentNode === box).toBeTrue();
            expect(el.rendNode.style.zIndex).toBe("17");
            expect(el.rendNode.getBoundingClientRect().width).toBeGreaterThan(0);
        });
    });
});
