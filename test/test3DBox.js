/*
    Copyright 2008-2025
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
describe("Test 3D box and axes", function () {
    var board;

    document.getElementsByTagName("body")[0].innerHTML =
        '<div id="jxgbox" style="width: 500px; height: 500px;"></div>';

    board = JXG.JSXGraph.initBoard("jxgbox", {
        renderer: "svg",
        axis: false,
        grid: false,
        boundingbox: [-8, 8, 8, -8],
        showCopyright: false,
        showNavigation: false
    });

    it("bbox3D stores asymmetric bounds per axis", function () {
        var view = board.create('view3d',
            [[-6, -3], [8, 8], [[-1, 2], [-3, 4], [-5, 6]]],
            { projection: 'parallel' });

        expect(view.bbox3D[0]).toEqual([-1, 2]);
        expect(view.bbox3D[1]).toEqual([-3, 4]);
        expect(view.bbox3D[2]).toEqual([-5, 6]);
    });

    it("border axes follow the view and their ticks follow the axes", function () {
        var view = board.create("view3d", [[-3, -3], [6, 6], [[-1, 1], [-1, 1], [-1, 1]]], {
                axesPosition: "border"
            }),
            axes = view.defaultAxes;

        function checkDisplay(name, display) {
            var ticks = axes[name + "Ticks"];

            expect(axes[name].element2D.rendNode.getAttribute("display")).toBe(display);
            expect(ticks.rendNode.getAttribute("display")).toBe(display);
            expect(ticks.labels[0].element2D.rendNode.getAttribute("display")).toBe(display);
        }

        ["xAxisBorder", "yAxisBorder", "zAxisBorder"].forEach(function (name) {
            expect(axes[name].getAttribute("visible")).toBe("inherit");
            expect(axes[name + "Ticks"].getAttribute("visible")).toBe("inherit");
            checkDisplay(name, "inline");
        });

        view.hide();
        checkDisplay("xAxisBorder", "none");
        view.show();
        checkDisplay("xAxisBorder", "inline");

        axes.yAxisBorder.hide();
        checkDisplay("yAxisBorder", "none");
        checkDisplay("zAxisBorder", "inline");
        axes.yAxisBorder.show();
        checkDisplay("yAxisBorder", "inline");
    });

    it("keeps explicit visibility settings when a hidden view is shown", function () {
        var view = board.create("view3d", [[-3, -3], [6, 6], [[-1, 1], [-1, 1], [-1, 1]]], {
                axesPosition: "border",
                visible: false,
                xAxisBorder: { visible: false },
                yAxisBorder: { ticks3d: { visible: false } },
                zAxisBorder: { ticks3d: { label: { visible: false } } }
            }),
            axes = view.defaultAxes;

        expect(axes.zAxisBorder.element2D.visPropCalc.visible).toBeFalse();
        view.show();
        expect(axes.xAxisBorder.element2D.visPropCalc.visible).toBeFalse();
        expect(axes.xAxisBorderTicks.visPropCalc.visible).toBeFalse();
        expect(axes.yAxisBorder.element2D.visPropCalc.visible).toBeTrue();
        expect(axes.yAxisBorderTicks.visPropCalc.visible).toBeFalse();
        expect(axes.zAxisBorderTicks.visPropCalc.visible).toBeTrue();
        expect(axes.zAxisBorderTicks.labels[0].element2D.visPropCalc.visible).toBeFalse();
    });
});
