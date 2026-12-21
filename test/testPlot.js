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
describe("Test plotting of curves", function () {
    var board;

    document.getElementsByTagName("body")[0].innerHTML =
        '<div id="jxgbox" style="width: 100px; height: 100px;"></div>';
    board = JXG.JSXGraph.initBoard("jxgbox", {
        renderer: "svg",
        axis: true,
        grid: false,
        // boundingbox: [-8, 8, 8, -8],
        boundingbox: [-10, 10, 10, -10],
        resize: {enabled: false},
        showCopyright: false,
        showNavigation: false
    });

    it("Plot tangens", function () {
        var c, l;
        
        c = board.create('curve', [a => a, a => -Math.tan(a), 0, 2 * Math.PI], {
            strokeWidth: 2
        });

        l = c.rendNode.getAttribute('d').match(new RegExp("L", "g") || []).length;

        expect(l).toBeGreaterThan(400);
    });

    it("Drops removed data points before computing curve bounds and visibility", function () {
        var c = board.create("curve", [[0, 1, 4], [0, 1, -3]]),
            observer = new MutationObserver(function () {}),
            path, i;

        c.dataX.pop();
        c.dataY.pop();
        board.update();
        expect(c.bounds()).toEqual([0, 1, 1, 0]);
        path = c.rendNode.getAttribute("d");

        c.dataX = [];
        c.dataY = [];
        board.update();
        expect(c.isReal).toBeFalse();
        expect(c.visPropCalc.visible).toBeFalse();

        observer.observe(c.rendNode, {attributeFilter: ["d"]});
        for (i = 0; i < 5; i++) {
            board.update();
        }
        expect(observer.takeRecords().length).toBe(0);
        observer.disconnect();

        c.dataX = [2, 3];
        c.dataY = [1, 0];
        board.update();
        expect(c.isReal).toBeTrue();
        expect(c.visPropCalc.visible).toBeTrue();
        expect(c.bounds()).toEqual([2, 1, 3, 0]);
        expect(c.rendNode.getAttribute("d")).toContain("L");
        expect(c.rendNode.getAttribute("d")).not.toEqual(path);
    });

    it("Does not restore removed data points when smoothing a curve", function () {
        var c = board.create("curve", [[0, 1, 2], [0, 1, 0]], {rdpSmoothing: true});

        c.dataX = [0, 1];
        c.dataY = [0, 1];
        board.update();
        expect(c.numberPoints).toBe(2);
        expect(c.bounds()).toEqual([0, 1, 1, 0]);
    });

});
