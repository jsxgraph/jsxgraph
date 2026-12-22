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

describe("SVG point geometry", function () {
    var board, target;

    beforeEach(function () {
        target = document.createElement("div");
        target.id = "svgpointbox";
        target.style.cssText = "width: 400px; height: 400px;";
        document.body.appendChild(target);
        board = JXG.JSXGraph.initBoard(target.id, {
            renderer: "svg",
            boundingbox: [-5, 5, 5, -5],
            showCopyright: false,
            showNavigation: false,
            registerEvents: false
        });
    });

    afterEach(function () {
        JXG.JSXGraph.freeBoard(board);
        target.remove();
    });

    function geometryChanges(node) {
        var observer = new MutationObserver(function () {}),
            records;

        observer.observe(node, {
            attributeFilter: ["cx", "cy", "rx", "ry", "x", "y", "width", "height"]
        });
        board.update();
        records = observer.takeRecords();
        observer.disconnect();
        return records.map(function (record) {
            return record.attributeName;
        }).sort();
    }

    it("writes only changed coordinates and radii of a round point", function () {
        var x = 1, size = 3,
            point = board.create("point", [function () { return x; }, 0], {
                face: "circle", size: function () { return size; }, withLabel: false
            }),
            node = point.rendNode;

        expect(geometryChanges(node)).toEqual([]);
        x = 1.5;
        expect(geometryChanges(node)).toEqual(["cx"]);
        expect(node.getAttribute("cx")).toBe(String(point.coords.scrCoords[1]));
        size = 0;
        expect(geometryChanges(node)).toEqual(["rx", "ry"]);
        expect(node.getAttribute("rx")).toBe("0");
        expect(node.getAttribute("ry")).toBe("0");

        node.removeAttribute("rx");
        node.setAttribute("cy", "12");
        expect(geometryChanges(node)).toEqual(["cy", "rx"]);
        expect(node.getAttribute("cy")).toBe(String(point.coords.scrCoords[2]));
        expect(node.getAttribute("rx")).toBe("0");
    });

    it("initializes a replacement square and repairs edits to its geometry", function () {
        var y = 1,
            point = board.create("point", [0, function () { return y; }], {
                face: "circle", size: 3, withLabel: false
            }),
            node;

        point.setAttribute({face: "square"});
        node = point.rendNode;
        expect(node.localName).toBe("rect");
        expect(node.getAttribute("width")).toBe("6");
        expect(node.getAttribute("x")).toBe(String(point.coords.scrCoords[1] - 3));
        expect(geometryChanges(node)).toEqual([]);
        y = -1.25;
        expect(geometryChanges(node)).toEqual(["y"]);
        expect(node.getAttribute("y")).toBe(String(point.coords.scrCoords[2] - 3));

        node.setAttribute("width", "7");
        node.removeAttribute("height");
        expect(geometryChanges(node)).toEqual(["height", "width"]);
        expect(node.getAttribute("height")).toBe("6");
        expect(node.getAttribute("width")).toBe("6");
    });
});
