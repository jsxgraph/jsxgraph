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

    ["image", "text"].forEach(function (kind) {
        it("replaces and clears the rotation of an internal " + kind, function () {
            var el = kind === "image" ?
                board.create("image", ["data:,", [0, 0], [2, 1]], { rotate: 30 }) :
                board.create("text", [0, 0, "t"], { display: "internal", rotate: 30 });
            el.setAttribute({ rotate: 30 });
            el.setAttribute({ rotate: 10 });
            expect(el.evalVisProp("rotate")).toBe(10);
            expect(el.transformations.length).toBe(5);
            el.setAttribute({ rotate: 0 });
            expect(el.transformations.length).toBe(0);
            expect(el.rendNode.hasAttribute("transform")).toBeFalse();
        });
    });

    it("keeps a separate transform when clearing an image rotation", function () {
        var im = board.create("image", ["data:,", [0, 0], [2, 1]]),
            shift = board.create("transform", [1, 1], { type: "translate" });
        shift.bindTo(im);
        im.setAttribute({ rotate: 45 });
        im.setAttribute({ rotate: 0 });
        expect(im.transformations.length).toBe(1);
        expect(im.transformations[0]).toBe(shift);
    });

    it("sets and removes the HTML rotation", function () {
        var text = board.create("text", [0, 0, "A"]);
        text.setAttribute({ rotate: 30 });
        expect(text.rendNode.style.transform).toContain("matrix");
        text.setAttribute({ rotate: 0 });
        expect(text.rendNode.style.transform).toBe("");
        expect(text.rendNode.style.transformOrigin).toBe("");
    });

    it("turns a gradient off with null", function () {
        var c = board.create("circle", [[0, 0], 1], { gradient: "linear" });
        c.setAttribute({ gradient: null });
        expect(c.evalVisProp("gradient")).toBeNull();
        expect(c.rendNode.style.fill).toBe("");
    });

    it("ignores a null name without losing the name lookup", function () {
        var p = board.create("point", [0, 0], { name: "P" });
        p.setAttribute({ name: null });
        expect(board.select("P") === p).toBeTrue();
    });

    it("does not pass unrelated null values to scalar validators", function () {
        var p = board.create("point", [0, 0], { size: 4 });
        p.setAttribute({ size: null, dash: null, strokeWidth: null, cssClass: null,
            fixed: null, snapToGrid: null, highlight: null });
        expect(p.evalVisProp("size")).toBe(4);
    });
});
