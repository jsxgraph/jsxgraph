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

describe("Clip path of HTML texts", function () {
    var board, target, reads;

    beforeEach(function () {
        target = document.createElement("div");
        target.id = "text-clip-size";
        target.style.cssText = "width: 400px; height: 400px;";
        document.body.appendChild(target);
        board = JXG.JSXGraph.initBoard(target.id, {
            boundingbox: [-4, 4, 4, -4],
            showCopyright: false,
            showNavigation: false
        });
        reads = [];
    });

    afterEach(function () {
        JXG.JSXGraph.freeBoard(board);
        target.remove();
    });

    // Every read of the size makes the browser compute the layout of the page.
    function countReads(el) {
        ["offsetWidth", "offsetHeight"].forEach(function (key) {
            Object.defineProperty(el.rendNode, key, {
                get: function () {
                    reads.push(key);
                    return Object.getOwnPropertyDescriptor(HTMLElement.prototype, key).get.call(this);
                }
            });
        });
    }

    // Sides of the clip path relative to the board
    function clip(el) {
        var sides = el.rendNode.style.clipPath.match(/-?[\d.]+px/g).map(parseFloat),
            left = el.rendNode.offsetLeft, top = el.rendNode.offsetTop;

        return [top + sides[0], left + sides[1], top + sides[2], left + sides[3]];
    }

    it("is updated without reading the size of the text if the size is not needed", function () {
        var x = 0,
            left = board.create("text", [function () { return x; }, 1, "left"], {clip: true}),
            middle = board.create("text", [function () { return x; }, 2, "middle"], {
                clip: true, anchorX: "middle", anchorY: "middle"
            }),
            label = board.create("point", [function () { return x; }, 0], {name: "A"}).label,
            off = board.create("text", [function () { return x; }, 1, "off"], {
                clip: false, anchorX: "right", anchorY: "bottom"
            });

        [left, middle, label, off].forEach(countReads);
        x = 1;
        board.update();
        expect(left.rendNode.style.left).toBe("250px");
        expect(reads).toEqual([]);
        expect(left.rendNode.style.clipPath).not.toBe("");
        expect(off.rendNode.style.clipPath).toBe("");
    });

    it("is the board for every anchor, also after clip, content and font size are changed", function () {
        ["left", "middle", "right"].forEach(function (anchorX) {
            ["top", "middle", "bottom"].forEach(function (anchorY) {
                var text = board.create("text", [1, 1, "ab"], {clip: true, anchorX: anchorX, anchorY: anchorY});

                function check() {
                    clip(text).forEach(function (side, i) {
                        // offsetLeft and offsetTop are rounded
                        expect(Math.abs(side - [0, 400, 400, 0][i])).toBeLessThan(1.5);
                    });
                }

                check();
                text.setAttribute({clip: false});
                expect(text.rendNode.style.clipPath).toBe("");
                text.setAttribute({clip: true});
                check();
                text.setText("a much longer text");
                board.update();
                check();
                text.setAttribute({fontSize: 40});
                board.update();
                check();
                board.removeObject(text);
            });
        });
    });
});
