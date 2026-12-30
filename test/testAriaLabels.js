describe("ARIA labels that are functions", function () {
    var board, container;

    beforeEach(function () {
        container = document.createElement("div");
        container.style.cssText = "width: 400px; height: 400px;";
        document.body.appendChild(container);
        board = JXG.JSXGraph.initBoard(container, {
            renderer: "svg",
            boundingbox: [-5, 5, 5, -5],
            showCopyright: false,
            showNavigation: false
        });
    });

    afterEach(function () {
        JXG.JSXGraph.freeBoard(board);
        container.remove();
    });

    function label(el) {
        return el.rendNode.getAttribute("aria-label");
    }

    it("can read the value of their own slider", function () {
        var s = board.create("slider", [[-3, -3], [3, -3], [0, 1, 2]], {
            aria: {
                enabled: true,
                label: function (el) { return "volume " + el.Value(); }
            }
        });

        expect(label(s)).toBe("volume 1");
        s.setValue(2);
        board.update();
        expect(label(s)).toBe("volume 2");
    });

    it("can read an element that is created later", function () {
        var q,
            p = board.create("point", [1, 1], {
                aria: {
                    enabled: true,
                    label: function (el) { return "distance " + el.Dist(q); }
                }
            });

        expect(p.rendNode.hasAttribute("aria-label")).toBe(false);
        q = board.create("point", [3, 1]);
        board.update();
        expect(label(p)).toBe("distance 2");
    });

    it("still report an error after their first value", function () {
        var fail = false,
            p = board.create("point", [1, 1], {
                aria: {
                    enabled: true,
                    label: function () {
                        if (fail) {
                            throw new Error("label");
                        }
                        return "ready";
                    }
                }
            });

        expect(label(p)).toBe("ready");
        fail = true;
        expect(function () { board.update(); }).toThrowError("label");

        fail = false;
        p.setAttribute({ aria: { enabled: false } });
        expect(p.rendNode.hasAttribute("aria-label")).toBe(false);

        fail = true;
        expect(function () {
            p.setAttribute({ aria: { enabled: true } });
        }).toThrowError("label");
        fail = false;
    });
});
