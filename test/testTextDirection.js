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

describe("Numbers in a page which is written from right to left", function () {
    var page, board;

    beforeEach(function () {
        page = document.createElement("div");
        page.dir = "rtl";
        page.innerHTML = '<div style="width: 400px; height: 400px;"></div>';
        document.body.appendChild(page);
        board = JXG.JSXGraph.initBoard(page.firstChild, {
            renderer: "svg", boundingbox: [-5, 5, 5, -5], axis: true, showCopyright: false, showNavigation: false
        });
    });

    afterEach(function () {
        JXG.JSXGraph.freeBoard(board);
        page.remove();
    });

    // The first character is on the left of the second one
    function isLeftToRight(node) {
        var range = document.createRange(), x;

        // SVG character extents can follow logical order even for a right-to-left run.
        // Compare the actual positions of both ranges in SVG and HTML.
        range.setStart(node.firstChild, 0);
        range.setEnd(node.firstChild, 1);
        x = range.getBoundingClientRect().left;
        range.setStart(node.firstChild, 1);
        range.setEnd(node.firstChild, 2);
        return x < range.getBoundingClientRect().left;
    }

    it("have the minus sign on the left at the axes and stand beside the axis", function () {
        var label = board.defaultAxes.y.defaultTicks.labels.filter(function (l) {
                return l.visPropCalc.visible && l.plaintext === "\u22122";
            })[0],
            box = label.rendNode.getBBox();

        expect(isLeftToRight(label.rendNode)).toBe(true);
        expect(box.x + box.width).toBeLessThan(board.origin.scrCoords[1]);
    });

    it("have the minus sign on the left in HTML labels of ticks, in 2D and 3D", function () {
        var line = board.create("line", [[0, -3], [1, -3]], {point1: {visible: false}}),
            ticks = board.create("ticks", [line, [-2]], {drawLabels: true, label: {display: "html"}}),
            view = board.create("view3d", [[-4, -4], [8, 8], [[-5, 5], [-5, 5], [-5, 5]]]),
            ticks3d = view.create("ticks3d", [[0, 0, 0], [1, 0, 0], 3, [0, 1, 0]]);

        ticks3d.labels[0].element2D.setText("-2");
        [ticks.labels[0], ticks3d.labels[0].element2D].forEach(function (label) {
            expect(label.plaintext.charAt(0)).toMatch(/[-\u2212]/);
            expect(isLeftToRight(label.rendNode)).toBe(true);
        });
    });

    it("do not turn round words in Hebrew or Arabic at an axis", function () {
        var line = board.create("line", [[0, -3], [1, -3]], {point1: {visible: false}}),
            ticks = board.create("ticks", [line, [2]], {
                drawLabels: true, labels: ["5 \u05e7\u05de"], label: {display: "internal"}
            });

        expect(isLeftToRight(ticks.labels[0].rendNode)).toBe(false);
    });

    it("are in the right order in the infobox", function () {
        var point = board.create("point", [-2.5, 1.75]);

        board.displayInfobox(true);
        board.updateInfobox(point);
        expect(board.infobox.rendNode.textContent).toMatch(/^\(-2\.50*, 1\.750*\)$/);
        expect(isLeftToRight(board.infobox.rendNode)).toBe(true);
    });

    it("are left alone in other pages", function () {
        var div = document.createElement("div"), other, labels;

        div.style.cssText = "width: 200px; height: 200px;";
        document.body.appendChild(div);
        other = JXG.JSXGraph.initBoard(div, {renderer: "svg", axis: true, showCopyright: false, showNavigation: false});
        labels = other.defaultAxes.x.defaultTicks.labels;

        expect(labels.length).toBeGreaterThan(0);
        expect(labels[0].rendNode.hasAttribute("direction")).toBe(false);
        expect(other.infobox.rendNode.hasAttribute("dir")).toBe(false);
        JXG.JSXGraph.freeBoard(other);
        div.remove();
    });
});
