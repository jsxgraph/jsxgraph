describe("SVG curve fills", function () {
    var target, board, renderer, curve, node, color;

    beforeEach(function () {
        jasmine.clock().install();
        target = document.createElement("div");
        target.style.cssText = "width: 400px; height: 400px;";
        document.body.appendChild(target);
        board = JXG.JSXGraph.initBoard(target, {
            renderer: "svg",
            showCopyright: false,
            showNavigation: false,
            registerEvents: false
        });
        renderer = board.renderer;
        color = "#123456";
        curve = board.create("curve", [[0, 1, 1, 0], [0, 0, 1, 0]], {
            fillColor: function () { return color; },
            fillOpacity: 0.75
        });
        node = curve.rendNode;
        jasmine.clock().tick(10);
    });

    afterEach(function () {
        JXG.JSXGraph.freeBoard(board);
        target.remove();
        jasmine.clock().uninstall();
    });

    it("only schedules the color when a shaded curve retains its opacity", function () {
        var observer = new MutationObserver(function () {});

        observer.observe(node, { attributeFilter: ["fill", "fill-opacity", "pointer-events"] });
        spyOn(renderer, "_setAttribute").and.callThrough();
        color = "#654321";
        board.update();
        expect(renderer._setAttribute.calls.count()).toBe(1);
        expect(node.getAttribute("fill")).toBe("#123456");
        jasmine.clock().tick(10);
        expect(node.getAttribute("fill")).toBe(color);
        expect(observer.takeRecords().map(r => r.attributeName)).toEqual(["fill"]);
        observer.disconnect();
    });

    it("checks effective RGBA opacity and restores externally changed attributes", function () {
        color = "#33669980";
        board.update();
        jasmine.clock().tick(10);
        expect(node.getAttribute("fill")).toBe("#336699");
        expect(+node.getAttribute("fill-opacity")).toBeCloseTo(0.75 * 128 / 255, 3);
        node.removeAttribute("fill-opacity");
        node.removeAttribute("pointer-events");
        color = "#654321";
        board.update();
        expect(node.getAttribute("pointer-events")).toBe("visiblePainted");
        expect(node.hasAttribute("fill-opacity")).toBe(false);
        jasmine.clock().tick(10);
        expect(node.getAttribute("fill-opacity")).toBe("0.75");
    });

    it("restores opacity after a pending unfilled curve update", function () {
        color = "none";
        board.update();
        expect(node.getAttribute("pointer-events")).toBe("visibleStroke");
        color = "#654321";
        board.update();
        expect(node.getAttribute("pointer-events")).toBe("visiblePainted");
        jasmine.clock().tick(10);
        expect(node.getAttribute("fill-opacity")).toBe("0.75");
        expect(node.getAttribute("fill")).toBe(color);
    });

    it("accounts for a pending fill supplied with an explicit target node", function () {
        var other = board.create("curve", [[0, 1], [0, 1]], {
            fillColor: "#ff0000", fillOpacity: 0.2
        });

        renderer.setObjectFillColor(other, "red", 0.1, node);
        renderer.setObjectFillColor(curve, "blue", 0.75);
        jasmine.clock().tick(10);
        expect(node.getAttribute("fill-opacity")).toBe("0.75");
        expect(node.getAttribute("fill")).toBe("blue");
    });

    it("keeps all pending opacity changes across cache resets", function () {
        renderer.setObjectFillColor(curve, "red", 0.1);
        JXG.clearVisPropOld(curve);
        renderer.setObjectFillColor(curve, "green", 0.75);
        renderer.setObjectFillColor(curve, "blue", 0.75);
        jasmine.clock().tick(10);
        expect(node.getAttribute("fill-opacity")).toBe("0.75");
        expect(node.getAttribute("fill")).toBe("blue");
    });
});
