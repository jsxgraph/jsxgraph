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

describe("SVG internal text positioning", function () {
    var target, board, text, node, observer, x, y, ax, ay;

    beforeEach(function () {
        target = document.createElement("div");
        target.id = "svg-text-position";
        target.style.cssText = "width: 400px; height: 400px;";
        document.body.appendChild(target);
        board = JXG.JSXGraph.initBoard(target.id, {
            renderer: "svg",
            boundingbox: [-5, 5, 5, -5],
            showCopyright: false,
            showNavigation: false,
            registerEvents: false
        });
        x = y = 0;
        ax = "left";
        ay = "bottom";
        text = board.create("text", [() => x, () => y, "A"], {
            display: "internal",
            anchorX: () => ax,
            anchorY: () => ay
        });
        node = text.rendNode;
        observer = new MutationObserver(function () {});
        observer.observe(node, {
            attributes: true,
            attributeFilter: ["x", "y", "text-anchor", "dy", "dominant-baseline"]
        });
    });

    afterEach(function () {
        observer.disconnect();
        JXG.JSXGraph.freeBoard(board);
        target.remove();
    });

    function update() {
        board.update();
        return observer.takeRecords().map(record => record.attributeName).sort();
    }

    it("only writes the coordinates when moving text with the same anchors", function () {
        x = 1;
        y = -2;
        expect(update()).toEqual(["x", "y"]);
        expect(node.getAttribute("x")).toBe(text.coords.scrCoords[1] + "px");
        expect(node.getAttribute("y")).toBe(text.coords.scrCoords[2] + "px");
        expect(node.getAttribute("text-anchor")).toBe("start");
        expect(node.getAttribute("dy")).toBe("0");
        expect(update()).toEqual([]);
    });

    it("changes dynamic anchors independently of the text position", function () {
        ax = ay = "middle";
        expect(update()).toEqual(["dy", "text-anchor"]);
        expect(node.getAttribute("text-anchor")).toBe("middle");
        expect(node.getAttribute("dy")).toBe("0.6ex");

        ax = "right";
        ay = "top";
        expect(update()).toEqual(["dy", "text-anchor"]);
        expect(node.getAttribute("text-anchor")).toBe("end");
        expect(node.getAttribute("dy")).toBe("1.6ex");
        expect(node.getAttribute("dominant-baseline")).toBe("auto");
    });

    it("restores missing and modified anchor attributes on the next move", function () {
        node.removeAttribute("text-anchor");
        node.setAttribute("dy", "2ex");
        node.removeAttribute("dominant-baseline");
        x = y = 1;
        board.update();
        expect(node.getAttribute("text-anchor")).toBe("start");
        expect(node.getAttribute("dy")).toBe("0");
        expect(node.getAttribute("dominant-baseline")).toBe("auto");
    });
});
