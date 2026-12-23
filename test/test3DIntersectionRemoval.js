describe("Removing 3D lines and intersections", function () {
    var container, board, view;

    beforeEach(function () {
        container = document.createElement("div");
        container.style.width = "500px";
        container.style.height = "500px";
        document.body.appendChild(container);
        board = JXG.JSXGraph.initBoard(container, {
            renderer: "svg",
            boundingbox: [-8, 8, 8, -8],
            axis: false,
            showCopyright: false,
            showNavigation: false
        });
        view = board.create("view3d", [[-4, -4], [8, 8], [[-3, 3], [-3, 3], [-3, 3]]]);
    });

    afterEach(function () {
        JXG.JSXGraph.freeBoard(board);
        container.remove();
    });

    function expectRemoval(type, parents) {
        var x = jasmine.createSpy("x").and.returnValue(1),
            fixed = board.create("point", [x, 1], { needsRegularUpdate: false }),
            ids = Object.keys(view.objects),
            boardIds = Object.keys(board.objects),
            count = board.objectsList.length,
            gradients = container.querySelectorAll("radialGradient").length,
            update = jasmine.createSpy("update"),
            el = view.create(type, parents, { name: "result" });

        x.calls.reset();
        board.on("update", update);
        view.removeObject(el);
        expect(x).not.toHaveBeenCalled();
        expect(update).toHaveBeenCalledTimes(1);
        board.off("update", update);
        board.fullUpdate();

        expect(Object.keys(view.objects)).toEqual(ids);
        expect(Object.keys(board.objects)).toEqual(boardIds);
        expect(board.objectsList.length).toBe(count);
        expect(view.elementsByName.result).toBeUndefined();
        expect(container.querySelectorAll("radialGradient").length).toBe(gradients);
        board.removeObject(fixed);
    }

    it("removes shadow endpoints and preserves both user points", function () {
        var a = view.create("point3d", [0, 0, 0]),
            b = view.create("point3d", [1, 2, 1]);

        expectRemoval("line3d", [a, b]);
    });

    it("releases all temporary points of a transformed line", function () {
        var line = view.create("line3d", [[0, 0, 0], [1, 0, 0]]),
            shift = view.create("transform3d", [1, 0, 0], { type: "translate" });

        expectRemoval("line3d", [line, shift]);
    });

    it("stops evaluating the planes of a removed intersection line", function () {
        var a = view.create("plane3d", [[0, 0, 0], [1, 0, 0], [0, 1, 0]]),
            b = view.create("plane3d", [[0, 0, 0], [1, 0, 0], [0, 0, 1]]),
            intersect = spyOn(view, "intersectionPlanePlane").and.callThrough(),
            calls;

        board.fullUpdate();
        calls = intersect.calls.count();
        expectRemoval("intersectionline3d", [a, b]);
        intersect.calls.reset();
        board.fullUpdate();
        expect(intersect.calls.count()).toBe(calls);
    });

    it("removes a dependent circle with its parent while updates are suspended", function () {
        var a = view.create("sphere3d", [[0, 0, 0], 2]),
            b = view.create("sphere3d", [[1, 0, 0], 2]),
            circle = view.create("intersectioncircle3d", [a, b]),
            update = jasmine.createSpy("update");

        board.on("update", update);
        board.suspendUpdate();
        view.removeObject(a);

        expect(view.objects[circle.id]).toBeUndefined();
        expect(view.objects[circle.center.id]).toBeUndefined();
        expect(board.objects[circle.center.element2D.id]).toBeUndefined();
        expect(view.objects[b.id]).toBe(b);
        expect(update).not.toHaveBeenCalled();
        board.unsuspendUpdate();
        expect(update).toHaveBeenCalledTimes(1);
    });

    it("removes the internal center for either kind of intersection circle", function () {
        var plane = view.create("plane3d", [[0, 0, 0], [1, 0, 0], [0, 1, 0]]),
            a = view.create("sphere3d", [[0, 0, 0], 2]),
            b = view.create("sphere3d", [[1, 0, 0], 2]);

        expectRemoval("intersectioncircle3d", [plane, a]);
        expectRemoval("intersectioncircle3d", [a, b]);
    });
});
