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

describe("Bar chart labels and borders", function () {
    var board, container;

    beforeEach(function () {
        container = document.createElement("div");
        container.id = "chart-bar-board";
        container.style.cssText = "width: 400px; height: 400px;";
        document.body.appendChild(container);
        board = JXG.JSXGraph.initBoard(container.id, {
            axis: false,
            showCopyright: false,
            showNavigation: false
        });
    });

    afterEach(function () {
        JXG.JSXGraph.freeBoard(board);
        container.remove();
    });

    it("passes polygon border styling to all four sides", function () {
        var bars = board.create("chart", [2], {
            chartStyle: "bar",
            withLines: true,
            borders: { strokeColor: "#123456", strokeWidth: 5 }
        })[0];

        expect(bars[0].borders.length).toBe(4);
        bars[0].borders.forEach(function (border) {
            expect(border.visProp.strokecolor).toBe("#123456");
            expect(border.visProp.strokewidth).toBe(5);
        });
    });

    it("styles explicit labels without drawing another polygon label", function () {
        var bars = board.create("chart", [2, -3], {
            chartStyle: "bar",
            name: "Default",
            withLabel: true,
            labels: ["Custom"],
            label: { fontsize: "12" }
        })[0];

        expect(bars[0].text.plaintext).toBe("Custom");
        expect(window.getComputedStyle(bars[0].text.rendNode).fontSize).toBe("12px");
        expect(bars[0].hasLabel).toBeFalse();
        expect(bars[1].label.plaintext).toBe("Default");
    });

    it("preserves the board's polygon label setting for bars without explicit labels", function () {
        var bars;

        board.options.elements.withLabel = true;
        bars = board.create("chart", [2, -3], {
            chartStyle: "bar",
            name: "Default",
            labels: ["Custom"]
        })[0];

        expect(bars[0].hasLabel).toBeFalse();
        expect(bars[1].label.plaintext).toBe("Default");
    });
});
