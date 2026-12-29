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

describe("Traces of elements with a gradient", function () {
    var target, board, x;

    beforeEach(function () {
        x = 0;
        target = document.createElement("div");
        target.id = "svg-trace-gradient";
        target.style.cssText = "width: 400px; height: 400px;";
        document.body.appendChild(target);
        board = JXG.JSXGraph.initBoard(target.id, {
            renderer: "svg",
            boundingbox: [-5, 5, 5, -5],
            showCopyright: false,
            showNavigation: false
        });
    });

    afterEach(function () {
        JXG.JSXGraph.freeBoard(board);
        target.remove();
    });

    function create(type, attributes) {
        var a = [function () { return x; }, 0],
            b = [function () { return x + 2; }, 0],
            c = [function () { return x; }, 2],
            parents = {
                point: a,
                circle: [a, 1],
                polygon: [a, b, c],
                sector: [a, b, c]
            };

        return board.create(type, parents[type], JXG.merge({
            trace: true, fillColor: "red", gradient: "linear", gradientSecondColor: "blue", withLabel: false
        }, attributes));
    }

    function move() {
        x += 1;
        board.update();
    }

    function gradients() {
        return target.querySelectorAll("defs linearGradient, defs radialGradient");
    }

    // The gradient which is used by a node
    function gradientOf(node) {
        return document.getElementById(node.style.fill.match(/#([^"')]+)/)[1]);
    }

    it("show the colors which the element had at that time", function () {
        ["point", "circle", "polygon", "sector"].forEach(function (type) {
            var color = "blue",
                el = create(type, {gradientSecondColor: function () { return color; }}),
                before = Object.keys(el.traces).length,
                copies;

            move();
            color = "green";
            move();
            copies = Object.keys(el.traces).slice(before).map(function (id) { return gradientOf(el.traces[id]); });
            expect(copies.length).toBe(2);
            expect(copies[0].firstChild.style.stopColor).withContext(type).toBe("red");
            expect(copies[0].lastChild.style.stopColor).withContext(type).toBe("blue");
            expect(copies[1].lastChild.style.stopColor).withContext(type).toBe("green");
            expect(gradientOf(el.rendNode)).toBe(el.gradNode);
            board.removeObject(el);
        });
    });

    it("respect traceAttributes", function () {
        var el = create("circle", {traceAttributes: {gradient: "radial", gradientSecondColor: "green"}}),
            plain = create("circle", {traceAttributes: {gradient: "none"}});

        move();
        expect(gradientOf(el.traces[Object.keys(el.traces)[0]]).nodeName).toBe("radialGradient");
        expect(gradientOf(el.traces[Object.keys(el.traces)[0]]).lastChild.style.stopColor).toBe("green");
        expect(plain.traces[Object.keys(plain.traces)[0]].style.fill).toBe("");
    });

    it("leave no gradients behind when they are cleared or the element is removed", function () {
        var el = create("circle", {}),
            point = create("point", {});

        expect(gradients().length).toBeGreaterThanOrEqual(2);
        move();
        move();
        el.clearTrace();
        board.clearTraces();
        expect(gradients().length).toBe(2);
        move();
        el.setAttribute({trace: false});
        board.clearTraces();
        expect(gradients().length).toBe(2);
        el.setAttribute({trace: true});
        move();
        move();
        expect(gradients().length).toBeGreaterThan(2);
        board.removeObject(el);
        board.removeObject(point);
        expect(gradients().length).toBe(0);
    });
});
