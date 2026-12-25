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

describe("setAttribute() of a grid", function () {
    beforeEach(function () {
        jasmine.clock().install();
    });
    afterEach(function () {
        jasmine.clock().uninstall();
    });

    it("accepts the sub-objects major and minor", function () {
        var div = document.createElement("div"), board, g;

        div.style.cssText = "width: 300px; height: 300px;";
        document.body.appendChild(div);
        board = JXG.JSXGraph.initBoard(div, {
            renderer: "svg", showCopyright: false, showNavigation: false, resize: {enabled: false}
        });
        g = board.create("grid", [], {major: {strokeColor: "#111111"}, minor: {strokeColor: "#222222"}, minorElements: 3});
        g.setAttribute({major: {strokeColor: "#ff0000"}, minor: {strokeColor: "#0000ff"}});
        jasmine.clock().tick(50);
        expect(g.rendNode.getAttribute("stroke")).toBe("#ff0000");
        expect(g.minorGrid.rendNode.getAttribute("stroke")).toBe("#0000ff");
        JXG.JSXGraph.freeBoard(board);
        div.remove();
    });
});
