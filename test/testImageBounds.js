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

describe("Bounds of an image", function () {
    var div, board, url = "data:image/gif;base64,R0lGODlhAQABAAAAACH5BAEKAAEALAAAAAABAAEAAAICTAEAOw==";

    beforeEach(function () {
        div = document.createElement("div");
        div.style.cssText = "width: 300px; height: 300px;";
        document.body.appendChild(div);
        board = JXG.JSXGraph.initBoard(div, {
            renderer: "svg", boundingbox: [15, 25, 25, 15], showCopyright: false, showNavigation: false
        });
    });

    afterEach(function () {
        JXG.JSXGraph.freeBoard(board);
        div.remove();
    });

    function expectBox(actual, expected) {
        expected.forEach(function (value, i) {
            expect(actual[i]).toBeCloseTo(value, 8);
        });
    }

    it("are the rectangle of the image, also if it is transformed", function () {
        var image = board.create("image", [url, [20, 20], [4, 2]]);

        expectBox(image.bounds(), [20, 22, 24, 20]);
        image.addTransform(board.create("transform", [Math.PI / 2, 20, 20], {type: "rotate"}));
        board.update();
        expectBox(image.bounds(), [18, 24, 20, 20]);
    });

    it("are used by zoomElements()", function () {
        var image = board.create("image", [url, [20, 20], [4, 2]]);

        board.zoomElements([image]);
        expectBox(board.getBoundingBox(), [19, 24, 25, 18]);
        board.zoomElements([image, board.create("point", [28, 24])]);
        expectBox(board.getBoundingBox(), [18, 28, 30, 16]);
    });
});
