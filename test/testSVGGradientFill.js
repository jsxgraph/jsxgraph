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

describe("SVG gradient point fills", function () {
    var target, board, renderer, point, cx;

    beforeEach(function () {
        jasmine.clock().install();
        target = document.createElement("div");
        target.id = "svg-gradient-fill";
        target.style.cssText = "width: 400px; height: 400px;";
        document.body.appendChild(target);
        board = JXG.JSXGraph.initBoard(target.id, {
            renderer: "svg",
            boundingbox: [-5, 5, 5, -5],
            showCopyright: false,
            showNavigation: false,
            registerEvents: false
        });
        renderer = board.renderer;
        cx = 0.25;
        point = board.create("point", [1, 1], {
            gradient: "radial",
            gradientCX: () => cx,
            fillColor: "#123456",
            fillOpacity: 0.75,
            highlightFillColor: "#654321",
            highlightFillOpacity: 0.5,
            withLabel: false
        });
        jasmine.clock().tick(10);
    });

    afterEach(function () {
        JXG.JSXGraph.freeBoard(board);
        target.remove();
        jasmine.clock().uninstall();
    });

    it("updates the gradient without scheduling or rewriting a settled point fill", function () {
        var observer = new MutationObserver(function () {});
        observer.observe(point.rendNode, {
            attributeFilter: ["fill", "fill-opacity", "pointer-events"]
        });
        spyOn(renderer, "_setAttribute").and.callThrough();
        cx = 0.5;
        board.update();
        jasmine.clock().tick(10);
        expect(point.gradNode.getAttribute("cx")).toBe("50%");
        expect(renderer._setAttribute).not.toHaveBeenCalled();
        expect(observer.takeRecords()).toEqual([]);
        observer.disconnect();
    });

    it("recognizes the effective RGB and opacity of a linear gradient after replacing a point", function () {
        var old = point.rendNode;
        point.setAttribute({face: "square", gradient: "linear"});
        jasmine.clock().tick(10);
        point.setAttribute({fillColor: () => "#33669980"});
        jasmine.clock().tick(10);
        expect(point.rendNode).not.toBe(old);
        expect(point.rendNode.getAttribute("fill")).toBe("#336699");
        expect(+point.rendNode.getAttribute("fill-opacity")).toBeCloseTo(0.75 * 128 / 255, 3);
        spyOn(renderer, "_setAttribute").and.callThrough();
        board.update();
        expect(renderer._setAttribute).not.toHaveBeenCalled();
    });

    it("still restores outside edits to the current point with the original timing", function () {
        var node = point.rendNode;
        node.setAttribute("fill", "red");
        node.removeAttribute("fill-opacity");
        node.removeAttribute("pointer-events");
        board.update();
        expect(node.getAttribute("pointer-events")).toBe("visiblePainted");
        expect(node.getAttribute("fill")).toBe("red");
        expect(node.hasAttribute("fill-opacity")).toBe(false);
        jasmine.clock().tick(10);
        expect(node.getAttribute("fill")).toBe("#123456");
        expect(node.getAttribute("fill-opacity")).toBe("0.75");
    });

    it("keeps both writes when highlight and restore queue before the first timer runs", function () {
        var node = point.rendNode, observer = new MutationObserver(function () {});
        observer.observe(node, {attributeFilter: ["fill"], attributeOldValue: true});
        renderer.highlight(point);
        renderer.noHighlight(point);
        expect(node.getAttribute("fill")).toBe("#123456");
        jasmine.clock().tick(10);
        expect(observer.takeRecords().map(r => r.oldValue)).toEqual(["#123456", "#654321"]);
        observer.disconnect();
        expect(node.getAttribute("fill")).toBe("#123456");
        expect(node.getAttribute("fill-opacity")).toBe("0.75");
    });

    it("restores the requested fill after a visual cache reset with an older fill pending", function () {
        renderer.setObjectFillColor(point, "red", 0.1);
        JXG.clearVisPropOld(point);
        board.update();
        board.update();
        jasmine.clock().tick(10);
        expect(point.rendNode.getAttribute("fill")).toBe("#123456");
        expect(point.rendNode.getAttribute("fill-opacity")).toBe("0.75");
    });
});
