describe("Test 3D intersection parents", function () {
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

    function expectRejection(type, parents) {
        var count = board.objectsList.length,
            ids = Object.keys(view.objects);

        expect(function () {
            view.create(type, parents);
        }).toThrowError(/JSXGraph: Can't create/);
        expect(board.objectsList.length).toBe(count);
        expect(Object.keys(view.objects)).toEqual(ids);
        board.fullUpdate();
    }

    it("rejects a sphere before creating the endpoints of an intersection line", function () {
        var plane = view.create("plane3d", [[0, 0, 0], [1, 0, 0], [0, 1, 0]]),
            sphere = view.create("sphere3d", [[0, 0, 0], 2]);

        expectRejection("intersectionline3d", [plane, sphere]);
        expectRejection("intersectionline3d", [sphere, plane]);
        expect(view.create("intersectioncircle3d", [plane, sphere]).Radius()).toBe(2);
    });

    it("rejects two planes before creating the center of an intersection circle", function () {
        var a = view.create("plane3d", [[0, 0, 0], [1, 0, 0], [0, 1, 0]]),
            b = view.create("plane3d", [[0, 0, 0], [1, 0, 0], [0, 0, 1]]);

        expectRejection("intersectioncircle3d", [a, b]);
        expect(view.create("intersectionline3d", [a, b]).elType).toBe("intersectionline3d");
    });
});
