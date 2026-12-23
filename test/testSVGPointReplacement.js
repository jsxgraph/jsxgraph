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

describe("SVG point face replacement", function () {
    var board, target;

    beforeEach(function () {
        jasmine.clock().install();
        target = document.createElement("div");
        target.id = "svgfacebox";
        target.style.cssText = "width: 400px; height: 400px;";
        document.body.appendChild(target);
        board = JXG.JSXGraph.initBoard(target.id, {
            renderer: "svg",
            showCopyright: false,
            showNavigation: false,
            registerEvents: false
        });
    });

    afterEach(function () {
        JXG.JSXGraph.freeBoard(board);
        target.remove();
        jasmine.clock().uninstall();
    });

    function expectGradient(point, type) {
        var node = point.rendNode,
            id = point.gradNode.id,
            gradient = document.getElementById(id);

        expect(getComputedStyle(node).fill).toContain("#" + id);
        expect(target.querySelectorAll('[id="' + id + '"]').length).toBe(1);
        expect(gradient).toBe(point.gradNode);
        expect(gradient.localName).toBe(type + "Gradient");
        expect(getComputedStyle(gradient.firstElementChild).stopColor).toBe("rgb(51, 102, 153)");
        expect(+getComputedStyle(gradient.firstElementChild).stopOpacity).toBeCloseTo(128 / 255, 4);
    }

    it("keeps the requested gradient fill after changing the face and RGBA color together", function () {
        var point = board.create("point", [1, 1], {
                gradient: "radial", fillColor: "#123456", fillOpacity: 0.75, withLabel: false
            }),
            old = point.rendNode, node;

        jasmine.clock().tick(10);
        point.setAttribute({face: "square", gradient: "linear", fillColor: "#33669980"});
        node = point.rendNode;
        expect(node).not.toBe(old);
        expect(node.localName).toBe("rect");
        jasmine.clock().tick(10);
        expect(node.getAttribute("fill")).toBe("#336699");
        expect(+node.getAttribute("fill-opacity")).toBeCloseTo(128 / 255, 4);
        expectGradient(point, "linear");
        expect(node.style.transition).toContain("fill");
    });

    it("reattaches an existing gradient and accepts a gradient before the face", function () {
        var point = board.create("point", [1, 1], {
                gradient: "radial", fillColor: "#123456", withLabel: false
            }),
            original = point.gradNode;

        jasmine.clock().tick(10);
        point.setAttribute({face: "square", fillColor: "#33669980"});
        jasmine.clock().tick(10);
        expectGradient(point, "radial");
        expect(point.gradNode).toBe(original);

        point.setAttribute({gradient: "linear", face: "diamond"});
        jasmine.clock().tick(10);
        expectGradient(point, "linear");

        point.setAttribute({gradient: "none", face: "circle"});
        jasmine.clock().tick(10);
        expect(point.rendNode.style.fill).toBe("");
        expect(document.getElementById(original.id)).toBeNull();
    });

    it("paints the new node at once and still defers later changes on the same node", function () {
        var color = "#33669980",
            point = board.create("point", [1, 1], {
                fillColor: function () { return color; },
                fillOpacity: 0.75, strokeColor: "#987654", strokeWidth: 4, withLabel: false
            }),
            node;

        jasmine.clock().tick(10);
        board.suspendUpdate();
        point.setAttribute({face: "square"});
        node = point.rendNode;
        expect(node.getAttribute("fill")).toBe("#336699");
        expect(+node.getAttribute("fill-opacity")).toBeCloseTo(0.75 * 128 / 255, 4);
        expect(node.getAttribute("stroke")).toBe("#987654");
        expect(node.getAttribute("stroke-width")).toBe("4px");
        board.unsuspendUpdate();

        color = "#765432";
        board.update();
        expect(point.rendNode).toBe(node);
        expect(node.getAttribute("fill")).toBe("#336699");
        jasmine.clock().tick(10);
        expect(node.getAttribute("fill")).toBe(color);
        expect(+node.getAttribute("fill-opacity")).toBe(0.75);
    });

    it("keeps a replaced point hidden and ready to show with its original style", function () {
        var point = board.create("point", [0, 0], {
                visible: false, withLabel: false, fillColor: "#812345", strokeWidth: 5
            }),
            node;

        point.setAttribute({face: "diamond"});
        node = point.rendNode;
        expect(node.getAttribute("display")).toBe("none");
        expect(node.getAttribute("fill")).toBe("#812345");
        expect(node.getAttribute("stroke-width")).toBe("5px");
        point.setAttribute({visible: true});
        expect(node.getAttribute("display")).toBe("inline");
        expect(node.getAttribute("fill")).toBe("#812345");
    });
});
