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

describe("Chart color palettes", function () {
    var board,
        container,
        palette = ["#123456", "#abcdef"],
        expected = ["#123456", "#abcdef", "#123456"];

    beforeEach(function () {
        container = document.createElement("div");
        container.id = "chart-board";
        container.style.cssText = "width: 400px; height: 400px;";
        document.body.appendChild(container);
        board = JXG.JSXGraph.initBoard("chart-board", {
            axis: false,
            showCopyright: false,
            showNavigation: false
        });
    });

    afterEach(function () {
        JXG.JSXGraph.freeBoard(board);
        container.remove();
    });

    function fillColors(elements) {
        return elements.map(function (element) {
            return element.visProp.fillcolor;
        });
    }

    ["colors", "colorArray"].forEach(function (attribute) {
        it("cycles a bar palette set with " + attribute, function () {
            var chart = board.create("chart", [1, 2, 3], {
                chartStyle: "bar",
                [attribute]: palette
            });

            expect(fillColors(chart[0])).toEqual(expected);
        });

        it("cycles a pie palette set with " + attribute, function () {
            var chart = board.create("chart", [1, 2, 3], {
                chartStyle: "pie",
                [attribute]: palette
            });

            expect(fillColors(chart[0].sectors)).toEqual(expected);
        });

        it("cycles a radar palette set with " + attribute, function () {
            var chart = board.create("chart", [[1, 2, 3], [3, 1, 2], [2, 3, 1]], {
                chartStyle: "radar",
                paramArray: ["A", "B", "C"],
                [attribute]: palette
            });

            expect(fillColors(chart[0].polygons)).toEqual(expected);
            expect(chart[0].polygons.map(function (polygon) {
                return polygon.borders[0].visProp.strokecolor;
            })).toEqual(expected);
        });
    });

    it("uses explicit colors in preference to colorArray when both are given", function () {
        var chart = board.create("chart", [1, 2, 3], {
            chartStyle: "bar",
            colorArray: ["#654321"],
            colors: palette
        });

        expect(fillColors(chart[0])).toEqual(expected);
    });

    it("accepts colorArray as a chart default", function () {
        var chart;

        board.options.chart.colorArray = palette;
        chart = board.create("chart", [1, 2, 3], { chartStyle: "bar" });

        expect(fillColors(chart[0])).toEqual(expected);
    });

    it("accepts colorArray for charts created from a table", function () {
        var table = document.createElement("table"), chart;

        table.id = "chart-data";
        table.innerHTML = "<tbody><tr><td>1</td><td>2</td><td>3</td></tr></tbody>";
        container.appendChild(table);
        chart = board.create("chart", [table.id], { chartStyle: "bar", colorArray: palette });

        expect(fillColors(chart[0][0])).toEqual(expected);
    });
});
