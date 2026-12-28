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

describe("moveTo() without time", function () {
    var div, board, p, done;

    beforeEach(function () {
        jasmine.clock().install();
        div = document.createElement("div");
        div.style.cssText = "width: 300px; height: 300px;";
        document.body.appendChild(div);
        board = JXG.JSXGraph.initBoard(div, {
            renderer: "svg", showCopyright: false, showNavigation: false, resize: {enabled: false}
        });
        p = board.create("point", [0, 0]);
        done = jasmine.createSpy("callback");
    });
    afterEach(function () {
        JXG.JSXGraph.freeBoard(board);
        div.remove();
        jasmine.clock().uninstall();
    });

    it("ends a running animation of the point", function () {
        p.animate({size: 12}, 1000);
        p.moveTo([4, 0], 1000, {callback: done});
        jasmine.clock().tick(300);
        expect(p.X()).toBeGreaterThan(0);
        p.moveTo([0, 0]);
        expect(p.X()).toBe(0);
        jasmine.clock().tick(2000);
        expect(p.getAttribute("size")).toBeCloseTo(12, 5);
        expect(p.X()).toBe(0);
        expect(done).toHaveBeenCalledTimes(1);
    });

    it("lets the animation go on if a handler limits the point during an update", function () {
        board.on("update", function () {
            if (p.X() > 1) {
                p.moveTo([1, p.Y()]);
            }
        });
        p.moveTo([4, 4], 600, {callback: done});
        jasmine.clock().tick(2000);
        expect(p.X()).toBeCloseTo(1, 10);
        expect(p.Y()).toBeCloseTo(4, 10);
        expect(done).toHaveBeenCalledTimes(1);
    });
});
