describe("Colors in SVG exports", function () {
    var container, board, hot;

    function color() {
        return hot ? "#ff0000" : "#0000ff";
    }

    function exported(el) {
        var svg = decodeURIComponent(escape(atob(board.renderer.dumpToDataURI().split(",")[1])));

        return new DOMParser().parseFromString(svg, "image/svg+xml").getElementById(el.rendNode.id);
    }

    beforeEach(function () {
        jasmine.clock().install();
        hot = false;
        container = document.createElement("div");
        container.style.cssText = "width: 400px; height: 400px;";
        document.body.appendChild(container);
        board = JXG.JSXGraph.initBoard(container, {
            renderer: "svg", boundingbox: [-5, 5, 5, -5], axis: false,
            showNavigation: false, showCopyright: false, resize: {enabled: false}
        });
    });

    afterEach(function () {
        JXG.JSXGraph.freeBoard(board);
        container.remove();
        jasmine.clock().uninstall();
    });

    it("shows the colors of the update right before the export", function () {
        var circle = board.create("circle", [[0, 0], 1], {strokeColor: color, fillColor: color}),
            segment = board.create("segment", [[-2, 3], [2, 3]], {strokeColor: "#0000ff"}),
            text = board.create("text", [0, -3, "text"], {strokeColor: color, display: "html"}),
            node;

        jasmine.clock().tick(10);
        hot = true;
        board.update();
        segment.setAttribute({strokeColor: "#00ff00"});

        node = exported(circle);
        expect(node.getAttribute("stroke")).toBe("#ff0000");
        expect(node.getAttribute("fill")).toBe("#ff0000");
        expect(exported(segment).getAttribute("stroke")).toBe("#00ff00");
        expect(exported(text).style.color).toBe("rgb(255, 0, 0)");

        // A change after the export must not be lost.
        segment.setAttribute({strokeColor: "#123456"});
        jasmine.clock().tick(10);
        expect(segment.rendNode.getAttribute("stroke")).toBe("#123456");
        expect(circle.rendNode.getAttribute("stroke")).toBe("#ff0000");
    });

    it("sets the changed colors in one timer and in their order", function () {
        var timers = 0,
            setTimer = window.setTimeout,
            circles = [1, 2, 3, 4].map(function (r) {
                return board.create("circle", [[0, 0], r], {strokeColor: color, fillColor: color});
            });

        jasmine.clock().tick(10);
        // A spy would be removed after the mock clock and leave its setTimeout behind.
        window.setTimeout = function () {
            timers++;
            return setTimer.apply(window, arguments);
        };
        try {
            [true, false, true].forEach(function (value) {
                hot = value;
                board.update();
            });
        } finally {
            window.setTimeout = setTimer;
        }
        expect(timers).toBe(1);
        expect(circles[0].rendNode.getAttribute("stroke")).toBe("#0000ff");

        jasmine.clock().tick(10);
        circles.forEach(function (circle) {
            expect(circle.rendNode.getAttribute("stroke")).toBe("#ff0000");
            expect(circle.rendNode.getAttribute("fill")).toBe("#ff0000");
        });
    });
});
