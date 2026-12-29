/*
    Copyright 2008-2026
        Matthias Ehmann,
        Carsten Miller,
        Andreas Walter,
        Alfred Wassermann

    This file is part of JSXGraph.

    JSXGraph is free software dual licensed under the GNU LGPL or MIT License.

    You can redistribute it and/or modify it under the terms of the GNU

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

describe("SVG curve updates", function () {
    var board, box, renderer;

    beforeEach(function () {
        box = document.createElement("div");
        box.id = "svg-curve-updates";
        box.style.cssText = "width: 600px; height: 400px;";
        document.body.appendChild(box);
        board = JXG.JSXGraph.initBoard(box.id, {
            axis: false, grid: false, renderer: "svg", showNavigation: false,
            showCopyright: false, registerEvents: false, boundingbox: [-3, 2, 3, -2]
        });
        renderer = board.renderer;
    });

    afterEach(function () {
        JXG.JSXGraph.freeBoard(board);
        box.remove();
    });

    it("draws nothing for a single sample that is far away, until it comes back", function () {
        var curve = board.create("curve", [[1e6], [0]]),
            node = curve.rendNode;

        expect(node.getAttribute("d")).toBe("M 0 0");
        curve.dataX = [1];
        board.update();
        expect(node.getAttribute("d")).toBe(" M 400 200");
        curve.dataX = [-1e6];
        board.update();
        expect(node.getAttribute("d")).toBe("M 0 0");
    });

    it("creates arcs and sectors on boards that are far away from the origin", function () {
        function paths(center, unit) {
            board.setBoundingBox([center - 3 * unit, center + 2 * unit, center + 3 * unit, center - 2 * unit]);
            return ["arc", "sector", "angle", "semicircle"].map(function (type) {
                var points = [[0, 0], [1, 0], [0, 1]].map(function (c) {
                        return [center + c[0] * unit, center + c[1] * unit];
                    }),
                    el = board.create(type, type === "semicircle" ? points.slice(1) : points);

                return el.rendNode.getAttribute("d").match(/-?[0-9.]+(e-?[0-9]+)?/g).map(Number);
            });
        }

        var expected = paths(0, 1);

        [[1e6, 1], [1, 1e-6]].forEach(function (b) {
            paths(b[0], b[1]).forEach(function (path, k) {
                expect(path.length).toBe(expected[k].length);
                path.forEach(function (x, i) {
                    expect(x).toBeCloseTo(expected[k][i], 2);
                });
            });
        });
    });

    it("leaves a sampled path alone while another point moves but still runs its data callback", function () {
        var x = 0,
            calls = 0,
            curve = board.create("curve", [[-2, -1, NaN, 1, 2], [0, 1, NaN, -1, 0]]),
            node = curve.rendNode,
            initial = node.getAttribute("d"),
            observer = new MutationObserver(function () {});

        board.create("point", [function () { return x; }, 0], {withLabel: false});
        curve.updateDataArray = function () { calls++; };
        observer.observe(node, {attributes: true, attributeFilter: ["d"]});
        x = 1;
        board.update();
        expect(calls).toBeGreaterThan(0);
        expect(observer.takeRecords().length).toBe(0);
        expect(node.getAttribute("d")).toBe(initial);

        curve.dataY[3] = 0.125;
        board.update();
        expect(observer.takeRecords().length).toBe(1);
        expect(node.getAttribute("d")).not.toBe(initial);
        observer.disconnect();
    });

    it("uses current positions after gaps, resizes, and external path edits", function () {
        var curve = board.create("curve", [[-2, -1, 0, 1, 2], [0, 1, 0, -1, 0]]),
            node = curve.rendNode,
            original = node.getAttribute("d"), changed;

        board.update();
        node.setAttribute("d", "M 10 20");
        board.update();
        expect(node.getAttribute("d")).toBe(original);
        curve.dataY[2] = NaN;
        board.update();
        expect(node.getAttribute("d").match(/M/g).length).toBe(2);
        curve.dataY[2] = 0;
        board.update();
        expect(node.getAttribute("d")).toBe(original);
        board.setBoundingBox([-6, 4, 6, -4], false);
        changed = node.getAttribute("d");
        expect(changed).not.toBe(original);
        curve.dataX.pop();
        curve.dataY.pop();
        board.update();
        expect(node.getAttribute("d").match(/L/g).length).toBe(3);
        curve.dataX.push(2);
        curve.dataY.push(0);
        board.update();
        expect(node.getAttribute("d")).toBe(changed);
    });

    it("reads custom samples on every call and switches between linear and cubic paths", function () {
        var calls = 0,
            points = [0, 1, 2, 3].map(function (x) { return {scrCoords: [1, x, 1]}; }),
            el = {
                numberPoints: 4, bezierDegree: 1, visPropOld: {},
                _getPathPoints: function () {
                    calls++;
                    return points;
                }
            },
            linear = renderer.updatePathStringPrim(el);

        expect(renderer.updatePathStringPrim(el)).toBe(linear);
        expect(calls).toBe(2);
        el.bezierDegree = 3;
        expect(renderer.updatePathStringPrim(el)).toBe(" M 0 1 C 1 1 2 1 3 1");
        el.bezierDegree = 1;
        expect(renderer.updatePathStringPrim(el)).toBe(linear);
        points[1] = undefined;
        expect(renderer.updatePathStringPrim(el)).toBe(" M 0 1 L 2 1 L 3 1");
        points[1] = {scrCoords: [1, 1 + Number.EPSILON, 1]};
        expect(renderer.updatePathStringPrim(el)).not.toBe(linear);
        points[3].scrCoords[1] = 2 * JXG.maxScreenCoord;
        expect(renderer.updatePathStringPrim(el)).toContain(" L " + JXG.maxScreenCoord + " 1");
        el.numberPoints = 0;
        points = undefined;
        expect(renderer.updatePathStringPrim(el)).toBe("");
    });

    it("does not rewrite the empty placeholder, and restores it after removal", function () {
        var node = board.containerObj.ownerDocument.createElementNS("http://www.w3.org/2000/svg", "path"),
            observer = new MutationObserver(function () {});
        renderer.updatePathPrim(node, "");
        observer.observe(node, {attributes: true, attributeFilter: ["d"]});
        renderer.updatePathPrim(node, "");
        expect(observer.takeRecords().length).toBe(0);
        node.removeAttribute("d");
        renderer.updatePathPrim(node, "");
        expect(node.getAttribute("d")).toBe("M 0 0");
        observer.disconnect();
    });

    it("draws both halves of a parabola in each direction", function () {
        // [focus, [first and second point of the directrix]]
        [
            [[1, 0], [[0, -1], [0, 1]]],
            [[-1, 0], [[0, -1], [0, 1]]],
            [[0, 1], [[1, 0], [-1, 0]]],
            [[0, -1], [[1, 0], [-1, 0]]]
        ].forEach(function (parents) {
            var focus = parents[0],
                curve = board.create("parabola", parents),
                rect;

            expect(curve.rendNode.getAttribute("d")).not.toContain("NaN");

            // The parabola is symmetric to the axis through its focus.
            rect = curve.rendNode.getBBox();
            if (focus[1] === 0) {
                expect(rect.y + rect.height * 0.5).toBeCloseTo(200, 0);
            } else {
                expect(rect.x + rect.width * 0.5).toBeCloseTo(300, 0);
            }
            board.removeObject(curve);
        });
    });
});
