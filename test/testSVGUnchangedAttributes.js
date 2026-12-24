describe("SVG attributes in updates without a change", function () {
    var container, board;

    beforeEach(function () {
        container = document.createElement("div");
        container.style.cssText = "width: 400px; height: 400px;";
        document.body.appendChild(container);
        board = JXG.JSXGraph.initBoard(container, {
            renderer: "svg", boundingbox: [-5, 5, 5, -5], axis: true,
            showNavigation: false, showCopyright: false, resize: {enabled: false}
        });
    });

    afterEach(function () {
        JXG.JSXGraph.freeBoard(board);
        container.remove();
    });

    it("are not written again for lines, polygons, ticks, dashes and arrow heads", function () {
        var observer = new MutationObserver(function () {}),
            a = board.create("point", [-4, 0]),
            line = board.create("line", [a, [1, 2]], {dash: 2}),
            arrow = board.create("arrow", [[-3, -3], a]),
            polygon = board.create("polygon", [a, [1, 1], [2, -1]]),
            ticks = board.create("ticks", [line, 1]),
            changed = function () {
                return observer.takeRecords().filter(function (r) {
                    return r.type === "attributes";
                }).map(function (r) {
                    return r.target;
                });
            },
            targets;

        board.update();
        observer.observe(board.renderer.svgRoot, {attributes: true, subtree: true});
        board.update();
        expect(changed()).toEqual([]);

        a.moveTo([-4, 1]);
        targets = changed();
        [line, arrow, polygon, ticks].forEach(function (el) {
            expect(targets).toContain(el.rendNode);
        });

        line.setAttribute({dash: 3});
        expect(line.rendNode.getAttribute("stroke-dasharray")).toBe(
            board.renderer.dashArray[2].map(function (x) { return x * line.evalVisProp("strokewidth") * 0.5; }).join(",")
        );
        arrow.setAttribute({strokeWidth: 7});
        expect(arrow.rendNodeTriangleEnd.getAttribute("viewBox")).toBe("0 0 70 70");
        observer.disconnect();
    });
});
