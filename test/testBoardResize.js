/*
    Copyright 2008-2026
        Matthias Ehmann,
        Michael Gerhaeuser,
        Carsten Miller,
        Bianca Valentin,
        Alfred Wassermann,
        Peter Wilfahrt

    This file is part of JSXGraph.

    JSXGraph is free software dual licensed under the GNU LGPL or MIT License.

    You can redistribute it and/or modify it under the terms of the

      * GNU Lesser General Public License as published by
        the Free Software Foundation, either version 3 of the License, or
        (at your option) any later version
      OR
      * MIT License: https://github.com/jsxgraph/jsxgraph/blob/master/LICENSE.MIT

    JSXGraph is distributed in the hope that it will be useful,
    but WITHOUT ANY WARRANTY; without even the implied warranty of
    MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE.  See the
    GNU Lesser General Public License for more details.

    You should have received a copy of the GNU Lesser General Public License and
    the MIT License along with JSXGraph. If not, see <https://www.gnu.org/licenses/>

/**
 * Board size and bounding box handling for boards in invisible containers
 * and for containers that change their size. These specs need the real
 * ResizeObserver and real timers, therefore the mock clock of testBoard.js
 * is not used here.
 */
describe("Test board resize handling", function () {
    var containers = [],
        boards = [],
        baseAttr = {
            renderer: "svg",
            axis: false,
            grid: false,
            showCopyright: false,
            showNavigation: false
        };

    // The container div fills a wrapper div of the given size. Hiding the
    // wrapper (like an inactive tab does) gives the container a size of 0 x 0.
    function createContainer(width, height, hidden) {
        var wrapper = document.createElement("div"),
            div = document.createElement("div");

        wrapper.style.width = width + "px";
        wrapper.style.height = height + "px";
        if (hidden) {
            wrapper.style.display = "none";
        }
        div.style.width = "100%";
        div.style.height = "100%";
        wrapper.appendChild(div);
        document.body.appendChild(wrapper);
        containers.push(wrapper);

        return div;
    }

    function show(div) {
        div.parentNode.style.display = "";
    }

    function createBoard(div, attr) {
        var board = JXG.JSXGraph.initBoard(div, attr);

        boards.push(board);

        return board;
    }

    // Poll until fn() returns true. Resolves to the last value of fn().
    function waitFor(fn, timeout) {
        var start = Date.now();

        return new Promise(function (resolve) {
            function check() {
                var ok = fn();

                if (ok || Date.now() - start > (timeout || 2000)) {
                    resolve(ok);
                } else {
                    setTimeout(check, 20);
                }
            }
            check();
        });
    }

    function sleep(ms) {
        return new Promise(function (resolve) {
            setTimeout(resolve, ms);
        });
    }

    function attrs(more) {
        var key,
            res = {};

        for (key in baseAttr) {
            res[key] = baseAttr[key];
        }
        for (key in more) {
            res[key] = more[key];
        }

        return res;
    }

    afterEach(function () {
        var i;

        for (i = 0; i < boards.length; i++) {
            JXG.JSXGraph.freeBoard(boards[i]);
        }
        for (i = 0; i < containers.length; i++) {
            if (containers[i].parentNode) {
                containers[i].parentNode.removeChild(containers[i]);
            }
        }
        boards = [];
        containers = [];
    });

    it("keeps a focus box through successive changes of shape", function () {
        var board = createBoard(createContainer(600, 300), attrs({
            boundingbox: [-1, 3, 14, -3], keepaspectratio: false
        }));
        board.updateContainerDims(600, 300);
        board.setBoundingBox([2, 1, 6, -1], false);
        board.updateContainerDims(300, 500);
        board.updateContainerDims(800, 400);
        expect(board.getBoundingBox()).toEqual([2, 1, 6, -1]);
        board.zoom100();
        expect(board.getBoundingBox()).toEqual([-1, 3, 14, -3]);
    });

    it("keeps the view chosen while hidden after a second resize", function () {
        var div = createContainer(400, 200, true),
            board = createBoard(div, attrs({ boundingbox: [-5, 5, 5, -5] }));
        board.setBoundingBox([2, 1, 6, -1], false);
        show(div);
        board.updateContainerDims(400, 200);
        board.updateContainerDims(200, 300);
        expect(board.getBoundingBox()).toEqual([2, 1, 6, -1]);
    });

    it("keeps linked views independent within their limits and respects a new bounding box", function () {
        var options = { boundingbox: [-4, 4, 4, -4], maxboundingbox: [-6, 6, 6, -6] },
            board = createBoard(createContainer(400, 200), attrs(options)),
            child = createBoard(createContainer(400, 200), attrs(options));
        board.addChild(child);
        board.updateContainerDims(400, 200);
        child.updateContainerDims(400, 200);
        board.zoomIn();
        child.setBoundingBox([-2, 2, 2, -2], false);
        child.setBoundingBox([-8, 8, 8, -8], false);
        board.updateContainerDims(200, 400);
        child.updateContainerDims(500, 250);
        expect(board.getBoundingBox()[0]).toBeCloseTo(-3.2, 8);
        expect(child.getBoundingBox()).toEqual([-2, 2, 2, -2]);
        board.setAttribute({ boundingbox: [-1, 4, 3, 0] });
        board.updateContainerDims(300, 300);
        expect(board.getBoundingBox()).toEqual([-1, 4, 3, 0]);
    });

    it("board in hidden container gets its size and is drawn when shown", async function () {
        var div = createContainer(300, 200, true),
            board = createBoard(
                div,
                attrs({ boundingbox: [-5, 5, 5, -5], resize: { enabled: true, throttle: 200 } })
            ),
            p = board.create("point", [0, 0], { name: "" }),
            ok;

        // Let the resize observer report the invisible container, then show it
        // while the throttle time of the first report is still running.
        await sleep(50);
        show(div);
        ok = await waitFor(function () {
            return board.canvasWidth === 300 && board.canvasHeight === 200;
        });

        expect(ok).toBe(true);
        expect(board.canvasWidth).toBe(300);
        expect(board.canvasHeight).toBe(200);
        expect(board.unitX).toBeCloseTo(30, 6);
        expect(board.unitY).toBeCloseTo(20, 6);
        expect(parseFloat(board.renderer.svgRoot.getAttribute("width"))).toBe(300);
        expect(parseFloat(board.renderer.svgRoot.getAttribute("height"))).toBe(200);
        expect(p.coords.scrCoords[1]).toBeCloseTo(150, 6);
        expect(p.coords.scrCoords[2]).toBeCloseTo(100, 6);
        expect(parseFloat(p.rendNode.getAttribute("cx"))).toBeCloseTo(150, 6);
        expect(parseFloat(p.rendNode.getAttribute("cy"))).toBeCloseTo(100, 6);
    });

    it("setBoundingBox() on a hidden board is applied when the board is shown", async function () {
        var div = createContainer(300, 200, true),
            board = createBoard(div, attrs({ boundingbox: [-5, 5, 5, -5] })),
            bb;

        board.setBoundingBox([0, 10, 20, 0]);

        show(div);
        await waitFor(function () {
            return board.canvasWidth === 300 && board.canvasHeight === 200;
        });
        await sleep(100);

        bb = board.getBoundingBox();
        expect(board.canvasWidth).toBe(300);
        expect(board.canvasHeight).toBe(200);
        expect(bb[0]).toBeCloseTo(0, 6);
        expect(bb[1]).toBeCloseTo(10, 6);
        expect(bb[2]).toBeCloseTo(20, 6);
        expect(bb[3]).toBeCloseTo(0, 6);
        expect(board.unitX).toBeCloseTo(15, 6);
        expect(board.unitY).toBeCloseTo(20, 6);
    });

    it("unitX/unitY/originX/originY on a hidden board are used when the board is shown", async function () {
        var div = createContainer(300, 200, true),
            board = createBoard(
                div,
                attrs({ unitX: 25, unitY: 40, originX: 50, originY: 150 })
            ),
            bb;

        show(div);
        await waitFor(function () {
            return board.canvasWidth === 300 && board.canvasHeight === 200;
        });
        await sleep(100);

        bb = board.getBoundingBox();
        expect(board.unitX).toBeCloseTo(25, 6);
        expect(board.unitY).toBeCloseTo(40, 6);
        expect(board.origin.scrCoords[1]).toBeCloseTo(50, 6);
        expect(board.origin.scrCoords[2]).toBeCloseTo(150, 6);
        expect(bb[0]).toBeCloseTo(-2, 6);
        expect(bb[1]).toBeCloseTo(3.75, 6);
        expect(bb[2]).toBeCloseTo(10, 6);
        expect(bb[3]).toBeCloseTo(-1.25, 6);
    });

    it("keeps explicit units and default origins on the first resize", function () {
        var div = createContainer(600, 200, false),
            board = createBoard(div, attrs({ unitX: 25, unitY: 40 }));

        div.parentNode.style.width = "273px";
        board.updateContainerDims(273, 200);
        expect(board.unitX).toBeCloseTo(25, 6);
        expect(board.unitY).toBeCloseTo(40, 6);
        expect(board.getBoundingBox()[0]).toBeCloseTo(-6, 6);
        expect(board.getBoundingBox()[1]).toBeCloseTo(3.75, 6);
    });

    it("keeps the default second unit when only unitX was supplied", function () {
        var div = createContainer(600, 200, false),
            board = createBoard(div, attrs({ unitX: 25 }));

        div.parentNode.style.width = "273px";
        board.updateContainerDims(273, 200);
        expect(board.unitX).toBeCloseTo(25, 6);
        expect(board.unitY).toBeCloseTo(50, 6);
    });

    it("uses the default origin for unit-based boards on subsequent resizes", function () {
        var div = createContainer(600, 200, false),
            board = createBoard(div, attrs({ unitX: 25, unitY: 40 }));

        board.updateContainerDims(600, 200);
        div.parentNode.style.width = "273px";
        board.updateContainerDims(273, 200);
        expect(board.getBoundingBox()[0]).toBeCloseTo(-6, 6);
        expect(board.getBoundingBox()[1]).toBeCloseTo(3.75, 6);
    });

    it("uses the default second unit on a board created hidden", function () {
        var div = createContainer(600, 200, true),
            board = createBoard(div, attrs({ unitX: 25 }));

        show(div);
        board.updateContainerDims(600, 200);
        expect(board.unitX).toBeCloseTo(25, 6);
        expect(board.unitY).toBeCloseTo(50, 6);
    });

    describe("keepAspectRatio", function () {
        // The bounding box [0, 6, 14, 0] has to be completely visible.
        // If the container is too narrow, the additional space has to be vertical.
        function expectWholeBox(board, w, h) {
            var bb = board.getBoundingBox(),
                unit = Math.min(w / 14, h / 6);

            expect(board.canvasWidth).toBe(w);
            expect(board.canvasHeight).toBe(h);
            expect(board.unitX).toBeCloseTo(unit, 3);
            expect(board.unitY).toBeCloseTo(unit, 3);
            // x range 0...14 is fully visible
            expect(bb[0]).toBeLessThan(0.01);
            expect(bb[2]).toBeGreaterThan(13.99);
            // y range 0...6 is fully visible
            expect(bb[1]).toBeGreaterThan(5.99);
            expect(bb[3]).toBeLessThan(0.01);
        }

        it("keeps a pan on a fractional first measurement of the same width", function () {
            var div = createContainer(600.25, 200, false),
                board = createBoard(div, attrs({ boundingbox: [0, 6, 14, 0], keepAspectRatio: true }));

            board.moveOrigin(board.origin.scrCoords[1] + 100, board.origin.scrCoords[2] + 50);
            board.updateContainerDims(600.25, 200);
            expect(board.getBoundingBox()[0]).toBeCloseTo(-5, 1);
            expect(board.getBoundingBox()[1]).toBeCloseTo(7.5, 1);
        });

        it("fits the requested box when the first measurement is already narrower", function () {
            var div = createContainer(600, 200, false),
                board = createBoard(div, attrs({ boundingbox: [0, 6, 14, 0], keepAspectRatio: true }));

            // Resize synchronously, before the first ResizeObserver callback.
            div.parentNode.style.width = "273px";
            board.updateContainerDims(273, 200);
            expectWholeBox(board, 273, 200);
            div.parentNode.style.width = "600px";
            board.updateContainerDims(600, 200);
            expectWholeBox(board, 600, 200);
            expect(board.getBoundingBox()[0]).toBeCloseTo(-2, 6);
        });

        it("does not undo a pan on a repeated measurement of a rectangular board", function () {
            var div = createContainer(600, 200, false),
                board = createBoard(div, attrs({ boundingbox: [0, 6, 14, 0], keepAspectRatio: true })),
                panned;

            board.updateContainerDims(600, 200);
            board.moveOrigin(board.origin.scrCoords[1] + 100, board.origin.scrCoords[2] + 50);
            panned = board.getBoundingBox();
            expect(panned[0]).toBeCloseTo(-5, 6);
            board.updateContainerDims(600, 200);
            expect(board.getBoundingBox()).toEqual(panned);
        });

        it("refits a height change even when the new height equals the old width", function () {
            var div = createContainer(600, 200, false),
                board = createBoard(div, attrs({ boundingbox: [0, 6, 14, 0], keepAspectRatio: true }));

            board.updateContainerDims(600, 200);
            div.parentNode.style.height = "600px";
            board.updateContainerDims(600, 600);
            expectWholeBox(board, 600, 600);
            expect(board.getBoundingBox()[1]).toBeCloseTo(10, 6);
        });

        it("board created hidden shows the whole bounding box when shown", async function () {
            var div = createContainer(273, 150, true),
                board = createBoard(
                    div,
                    attrs({ boundingbox: [0, 6, 14, 0], keepAspectRatio: true })
                );

            show(div);
            await waitFor(function () {
                return board.canvasWidth === 273 && board.canvasHeight === 150;
            });
            await sleep(100);

            expectWholeBox(board, 273, 150);
        });

        it("zoom100 keeps unequal initial zoom factors", function () {
            var div = createContainer(350, 150, false),
                board = createBoard(div, attrs({
                    boundingbox: [-7, 3, 7, -3], keepAspectRatio: true, zoomX: 2, zoomY: 1
                }));

            board.zoomIn();
            board.zoom100();
            expect(board.unitX).toBeCloseTo(50, 6);
            expect(board.unitY).toBeCloseTo(25, 6);
            expect(board.zoomX).toBe(2);
            expect(board.zoomY).toBe(1);
        });

        it("zoom100 keeps explicitly configured unequal units", function () {
            var div = createContainer(300, 150, false),
                board = createBoard(div, attrs({
                    keepAspectRatio: true, unitX: 30, unitY: 15, originX: 150, originY: 75
                }));

            board.zoomIn();
            board.zoom100();
            expect(board.unitX).toBeCloseTo(30, 6);
            expect(board.unitY).toBeCloseTo(15, 6);
        });

        it("zoom100 restores the full box on a narrowed board", function () {
            var div = createContainer(600, 150, false),
                board = createBoard(div, attrs({ boundingbox: [0, 6, 14, 0], keepAspectRatio: true }));

            board.updateContainerDims(600, 150);
            div.parentNode.style.width = "273px";
            board.updateContainerDims(273, 150);
            expectWholeBox(board, 273, 150);
            board.zoomIn();
            board.zoom100();
            expectWholeBox(board, 273, 150);
            expect(board.zoomX).toBe(1);
            expect(board.zoomY).toBe(1);
        });

        it("zoom100 restores a tall bounding box on a portrait board", function () {
            var div = createContainer(200, 300, false),
                board = createBoard(div, attrs({ boundingbox: [0, 14, 6, 0], keepAspectRatio: true })),
                start = board.getBoundingBox();

            board.zoomIn();
            board.zoom100();
            board.getBoundingBox().forEach(function (value, i) {
                expect(value).toBeCloseTo(start[i], 6);
            });
        });

        it("resets a box with reversed axes without changing its orientation", function () {
            var div = createContainer(300, 200, false),
                board = createBoard(div, attrs({ boundingbox: [0, 6, 14, 0], keepAspectRatio: true })),
                bb;

            board.setBoundingBox([14, 0, 0, 6], true);
            bb = board.getBoundingBox();
            expect(board.unitX).toBeCloseTo(-300 / 14, 6);
            expect(board.unitY).toBeCloseTo(-300 / 14, 6);
            expect(bb[0]).toBeCloseTo(14, 6);
            expect(bb[2]).toBeCloseTo(0, 6);
            expect(bb[1] + bb[3]).toBeCloseTo(6, 6);
        });

        it("visible board keeps the whole bounding box if it gets narrower", async function () {
            var div = createContainer(600, 150, false),
                board = createBoard(
                    div,
                    attrs({ boundingbox: [0, 6, 14, 0], keepAspectRatio: true })
                );

            expectWholeBox(board, 600, 150);

            // Wait for the initial notification of the resize observer
            await sleep(100);
            div.parentNode.style.width = "273px";
            await waitFor(function () {
                return board.canvasWidth === 273;
            });
            await sleep(100);

            expectWholeBox(board, 273, 150);
        });
    });
});
