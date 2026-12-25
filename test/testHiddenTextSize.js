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

describe("Size of a text whose content is changed while it is hidden", function () {
    var div, board, name, visible;

    beforeEach(function () {
        jasmine.clock().install();
        name = "A";
        visible = false;
        div = document.createElement("div");
        div.style.cssText = "width: 400px; height: 400px;";
        document.body.appendChild(div);
        board = JXG.JSXGraph.initBoard(div, {
            renderer: "svg", boundingbox: [-5, 5, 5, -5], showCopyright: false, showNavigation: false
        });
    });

    afterEach(function () {
        jasmine.clock().uninstall();
        JXG.JSXGraph.freeBoard(board);
        div.remove();
    });

    // Horizontal distance of the center of the text to x = 0
    function offCenter(text) {
        var r = text.rendNode.getBoundingClientRect(),
            b = div.getBoundingClientRect();

        return r.left + r.width / 2 - b.left - 200;
    }

    function changeHidden() {
        jasmine.clock().tick(10);
        name = "A MUCH LONGER TEXT";
        board.update();
        jasmine.clock().tick(10);
    }

    it("is determined again when a function makes the text visible", function () {
        ["html", "internal"].forEach(function (display) {
            var text, width;

            name = "A";
            visible = false;
            text = board.create("text", [0, 0, function () { return name; }], {
                display: display, anchorX: "middle", visible: function () { return visible; }
            });
            changeHidden();
            visible = true;
            board.update();
            jasmine.clock().tick(10);
            // The SVG client rectangle can include ink beyond the text advance.
            width = display === "internal" ? text.rendNode.getComputedTextLength() :
                text.rendNode.getBoundingClientRect().width;
            expect(width).toBeGreaterThan(50);
            expect(Math.abs(text.size[0] - width)).toBeLessThan(2);
            expect(Math.abs(offCenter(text))).toBeLessThan(2);
        });
    });

    it("is determined again when a point is shown together with its label", function () {
        var point = board.create("point", [0, 0], {
                name: function () { return name; }, visible: false, label: {anchorX: "middle", offset: [0, 20]}
            });

        changeHidden();
        point.setAttribute({visible: true});
        jasmine.clock().tick(10);
        expect(Math.abs(offCenter(point.label))).toBeLessThan(2);
    });

    it("is not determined twice for a visible text", function () {
        var text = board.create("text", [0, 0, function () { return name; }]);

        jasmine.clock().tick(10);
        spyOn(text, "updateSize").and.callThrough();
        name = "B";
        board.update();
        jasmine.clock().tick(10);
        board.update();
        jasmine.clock().tick(10);
        expect(text.updateSize).toHaveBeenCalledTimes(1);
    });
});
