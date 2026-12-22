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
    and <https://opensource.org/licenses/MIT/>.
 */

describe("SVG gradient updates", function () {
    var target, board, observer;

    beforeEach(function () {
        target = document.createElement("div");
        target.id = "svg-gradient";
        target.style.cssText = "width: 400px; height: 400px;";
        document.body.appendChild(target);
        board = JXG.JSXGraph.initBoard(target.id, {
            renderer: "svg",
            boundingbox: [-5, 5, 5, -5],
            showCopyright: false,
            showNavigation: false,
            registerEvents: false
        });
        observer = new MutationObserver(function () {});
    });

    afterEach(function () {
        observer.disconnect();
        JXG.JSXGraph.freeBoard(board);
        target.remove();
    });

    function watch(point) {
        observer.observe(point.gradNode, {attributes: true, subtree: true});
    }

    function update() {
        board.update();
        return observer.takeRecords().map(record => record.attributeName).sort();
    }

    it("moves points without rewriting unchanged linear and radial gradients", function () {
        var x = 0,
            a = board.create("point", [() => x, 1], {gradient: "linear", withLabel: false}),
            b = board.create("point", [() => x, 2], {gradient: "radial", withLabel: false});

        watch(a);
        watch(b);
        x = 3;
        expect(update()).toEqual([]);
        expect(a.X()).toBe(3);
        expect(b.X()).toBe(3);
    });

    it("applies dynamic radial geometry and stop values independently", function () {
        var radius = 0.5, offset = 1, opacity = 0.25,
            point = board.create("point", [1, 1], {
                gradient: "radial",
                gradientR: () => radius,
                gradientEndOffset: () => offset,
                gradientSecondColor: "blue",
                gradientSecondOpacity: () => opacity,
                withLabel: false
            });

        watch(point);
        radius = 0.75;
        expect(update()).toEqual(["r"]);
        expect(point.gradNode.getAttribute("r")).toBe("75%");

        offset = 0.8;
        opacity = 0.5;
        expect(update()).toEqual(["offset", "style"]);
        expect(point.gradNode2.getAttribute("offset")).toBe("80%");
        expect(point.gradNode2.style.stopColor).toBe("blue");
        expect(point.gradNode2.style.stopOpacity).toBe("0.5");
    });

    it("turns a linear gradient without rewriting its stops", function () {
        var angle = 0,
            point = board.create("point", [0, 0], {
                gradient: "linear",
                gradientAngle: () => angle,
                withLabel: false
            });

        watch(point);
        angle = Math.PI;
        expect(update()).not.toContain("style");
        expect(point.gradNode.getAttribute("x1")).toBe("1");
        expect(point.gradNode.getAttribute("x2")).toBe("0");
        expect(update()).toEqual([]);
    });

    it("restores modified stops and missing geometry on the next board update", function () {
        var point = board.create("point", [1, 1], {
            gradient: "radial",
            gradientCX: 0.25,
            gradientStartOffset: 0.1,
            withLabel: false
        });
        point.gradNode1.setAttribute("offset", "90%");
        point.gradNode.removeAttribute("cx");
        board.update();
        expect(point.gradNode1.getAttribute("offset")).toBe("10%");
        expect(point.gradNode.getAttribute("cx")).toBe("25%");
    });
});
