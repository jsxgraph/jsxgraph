/*
    JSXGraph unit tests: outline of a sphere3d in views with different scales in x- and y-direction.
*/
describe("Test the outline of a sphere3d", function () {
    var container, board;

    beforeEach(function () {
        container = document.createElement("div");
        container.style.cssText = "width: 500px; height: 500px;";
        document.body.appendChild(container);
        board = JXG.JSXGraph.initBoard(container, {
            renderer: "svg", boundingbox: [-8, 8, 8, -8], showCopyright: false, showNavigation: false
        });
    });

    afterEach(function () {
        JXG.JSXGraph.freeBoard(board);
        container.remove();
    });

    // Largest distance between the tangents of the drawn outline and of the projected points of the sphere
    function deviation(view, sphere) {
        var i, j, res = 0, c = sphere.center, r = sphere.Radius(), p = [], drawn;

        function support(points, phi) {
            return points.reduce(function (max, q) {
                return Math.max(max, q[1] * Math.cos(phi) + q[2] * Math.sin(phi));
            }, -Infinity);
        }

        for (i = 0; i <= 60; i++) {
            for (j = 0; j < 120; j++) {
                p.push(view.project3DTo2D([
                    c.X() + r * Math.sin(i * Math.PI / 60) * Math.cos(j * Math.PI / 60),
                    c.Y() + r * Math.sin(i * Math.PI / 60) * Math.sin(j * Math.PI / 60),
                    c.Z() + r * Math.cos(i * Math.PI / 60)
                ]));
            }
        }
        drawn = sphere.element2D.points.map(function (q) { return q.usrCoords; });
        for (i = 0; i < 16; i++) {
            res = Math.max(res, Math.abs(support(p, i * Math.PI / 8) - support(drawn, i * Math.PI / 8)));
        }
        return res;
    }

    ["parallel", "central"].forEach(function (projection) {
        [
            [[8, 8], [[-3, 3], [-3, 3], [-3, 3]]],
            [[8, 5], [[-3, 3], [-3, 3], [-3, 3]]],
            [[5, 8], [[-3, 3], [-3, 3], [-3, 3]]],
            [[8, 8], [[-3, 3], [-1, 6], [-2, 5]]]
        ].forEach(function (par) {
            it("encloses the sphere, " + projection + ", " + JSON.stringify(par), function () {
                var view = board.create("view3d", [[-4, -4]].concat(par), { projection: projection }),
                    a = view.create("sphere3d", [[0, 0, 0], 2]),
                    b = view.create("sphere3d", [[1.5, 2, -1], 1]);

                [[0.7, 0.4], [2, 1.2], [4.5, 0.1]].forEach(function (angles) {
                    view.setView(angles[0], angles[1]);
                    expect(deviation(view, a)).toBeLessThan(0.02);
                    expect(deviation(view, b)).toBeLessThan(0.02);
                });
            });
        });
    });

    it("does not swap the foci while the view is turned", function () {
        [[8, 8], [8, 6], [6, 8]].forEach(function (size) {
            var i, d, old, swaps = 0,
                view = board.create("view3d", [[-4, -4], size, [[-3, 3], [-3, 3], [-3, 3]]], { projection: "central" }),
                foci = view.create("sphere3d", [[1.5, 1.5, -1], 1]).aux2D;

            for (i = 0; i <= 120; i++) {
                view.setView(i * Math.PI / 60, 0.5);
                d = [foci[1].X() - foci[0].X(), foci[1].Y() - foci[0].Y()];
                if (old && d[0] * old[0] + d[1] * old[1] < 0) {
                    swaps++;
                }
                old = d;
            }
            expect(swaps).toBe(0);
        });
    });
});
