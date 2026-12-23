/*
    Copyright 2008-2026
        Matthias Ehmann,
        Carsten Miller,
        Andreas Walter,
        Alfred Wassermann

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
    and <https://opensource.org/licenses/MIT/>.
 */

describe("Board timer cleanup", function () {
    var board, container, resize;

    beforeEach(function () {
        jasmine.clock().install();
        spyOn(window, "ResizeObserver").and.callFake(function (callback) {
            resize = callback;
            return { observe: function () {}, unobserve: function () {} };
        });
        container = document.createElement("div");
        container.style.cssText = "width: 300px; height: 300px;";
        document.body.appendChild(container);
        board = JXG.JSXGraph.initBoard(container, {
            boundingbox: [-4, 4, 4, -4],
            resize: { enabled: true, throttle: 50 },
            showCopyright: false,
            showNavigation: false
        });
    });

    afterEach(function () {
        if (board.renderer) {
            JXG.JSXGraph.freeBoard(board);
        }
        container.remove();
        jasmine.clock().uninstall();
    });

    function movingPoint(path) {
        var p = board.create("point", [0, 0]);
        p.moveAlong(path);
        return p;
    }

    function createView() {
        return board.create("view3d", [
            [-2, -2], [4, 4], [[-1, 1], [-1, 1], [-1, 1]]
        ]);
    }

    ["removeObject", "freeBoard"].forEach(function (action) {
        function remove(el) {
            if (action === "freeBoard") {
                JXG.JSXGraph.freeBoard(board);
            } else {
                board.removeObject(el);
            }
            spyOn(board, "update");
            jasmine.clock().tick(500);
            expect(board.update).not.toHaveBeenCalled();
        }

        it(action + " stops a glider interval", function () {
            var g = board.create("glider", [1, 0, board.create("circle", [[0, 0], 1])]);
            g.startAnimation(1, 10, 50);
            remove(g);
        });

        it(action + " stops an endless path", function () {
            var path = jasmine.createSpy("path").and.returnValue([1, 0]),
                p = movingPoint(path);
            path.calls.reset();
            remove(p);
            expect(path).not.toHaveBeenCalled();
            expect(board.animationIntervalCode).toBeUndefined();
        });

        it(action + " stops azimuth animation", function () {
            var view = createView();
            view.animateAzimuth();
            remove(view);
        });
    });

    it("does not leave an older azimuth timeout running after a restart", function () {
        var view = createView();
        view.animateAzimuth();
        view.animateAzimuth();
        board.removeObject(view);
        spyOn(board, "update");
        jasmine.clock().tick(500);
        expect(board.update).not.toHaveBeenCalled();
    });

    it("keeps other animations running until their last target is removed", function () {
        var first = jasmine.createSpy("first").and.returnValue([1, 0]),
            second = jasmine.createSpy("second").and.returnValue([0, 1]),
            p = movingPoint(first),
            q = movingPoint(second);

        board.removeObject(p);
        first.calls.reset();
        second.calls.reset();
        jasmine.clock().tick(100);
        expect(first).not.toHaveBeenCalled();
        expect(second).toHaveBeenCalled();
        board.removeObject(q);
        expect(board.animationIntervalCode).toBeUndefined();
    });

    it("cancels the pending ResizeObserver callback on freeBoard", function () {
        spyOn(board, "updateContainerDims");
        resize([{ contentRect: { width: 350, height: 300 } }]);
        expect(board._isResizing).toBeTrue();
        JXG.JSXGraph.freeBoard(board);
        jasmine.clock().tick(100);
        expect(board.updateContainerDims).not.toHaveBeenCalled();
    });

    it("cancels the window resize fallback on freeBoard", function () {
        spyOn(board, "updateContainerDims");
        board.resizeListener();
        expect(board._isResizing).toBeTrue();
        JXG.JSXGraph.freeBoard(board);
        jasmine.clock().tick(100);
        expect(board.updateContainerDims).not.toHaveBeenCalled();
    });
});
