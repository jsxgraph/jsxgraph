describe("SVG arrow focus", function () {
    var board, box;

    beforeEach(function () {
        box = document.createElement("div");
        box.style.cssText = "width: 400px; height: 400px;";
        document.body.appendChild(box);
        board = JXG.JSXGraph.initBoard(box, {
            renderer: "svg", boundingbox: [-5, 5, 5, -5], showCopyright: false, showNavigation: false
        });
    });

    afterEach(function () {
        JXG.JSXGraph.freeBoard(board);
        box.remove();
    });

    it("keeps keyboard focus during redraw and highlight", function () {
        var arrow = board.create("arrow", [[-2, 0], [2, 1]], { tabindex: 0 });
        if (JXG.isWebkitApple() || board.renderer.isIE) {
            // These browsers still need reinsertion to refresh a marker.
            spyOn(arrow.rendNode.parentNode, "insertBefore").and.callThrough();
            board.update();
            expect(arrow.rendNode.parentNode.insertBefore).toHaveBeenCalledWith(arrow.rendNode, arrow.rendNode);
            return;
        }
        arrow.rendNode.focus();
        expect(document.activeElement === arrow.rendNode).toBeTrue();
        board.update();
        expect(document.activeElement === arrow.rendNode).toBeTrue();
        arrow.highlight();
        arrow.noHighlight();
        expect(document.activeElement === arrow.rendNode).toBeTrue();
    });

    it("refreshes the marker viewBox without detaching the focused line", function () {
        var arrow = board.create("arrow", [[-2, 0], [2, 1]], {
            strokeWidth: 2, lastArrow: { type: 1, size: 6 }, tabindex: 0
        });
        arrow.rendNode.focus();
        expect(document.activeElement === arrow.rendNode).toBeTrue();
        arrow.setAttribute({ strokeWidth: 3, lastArrow: { size: 4 } });
        expect(arrow.rendNodeTriangleEnd.getAttribute("markerWidth")).toBe("12");
        expect(arrow.rendNodeTriangleEnd.getAttribute("viewBox")).toBe("0 0 30 30");
        if (!JXG.isWebkitApple() && !board.renderer.isIE) {
            expect(document.activeElement === arrow.rendNode).toBeTrue();
        }
    });
});
