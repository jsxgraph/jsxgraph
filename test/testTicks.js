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
describe("Test ticks", function () {
    var board,
        target,
        pointerId = 0;

    document.getElementsByTagName("body")[0].innerHTML =
        '<div id="jxgbox" style="width: 500px; height: 500px;"></div>';
    target = document.getElementById("jxgbox");

    board = JXG.JSXGraph.initBoard("jxgbox", {
        boundingbox: [-4, 4, 4, -4],
        axis: true,
        resize: {enabled: false},
        defaultAxes: {
            x: {
                ticks: {
                    minorTicks: 7,
                    ticksPerLabel: 4,
                    minorHeight: 20
                }
            },
            y: {
                ticks: {
                    minorTicks: 3,
                    ticksPerLabel: 2,
                    minorHeight: 20
                }
            }
        }
    });

    it("Test ticksPerLabel", function () {
        expect(board.defaultAxes.x.ticks[0].labels[0].plaintext).toEqual("0.5");
        expect(board.defaultAxes.x.ticks[0].labels[1].plaintext).toEqual("1");
    });

    it("keeps grouping separators and trailing zeros in localized tick labels", function () {
        var line = board.create("line", [[0, 0], [1, 0]]),
            ticks = board.create("ticks", [line, [1, 2, 3]], {
                drawLabels: true,
                labels: [1000, 1200, 1250],
                intl: {enabled: true, locale: "de-DE"}
            });

        expect(ticks.labels[0].plaintext).toEqual("1.000");
        expect(ticks.labels[1].plaintext).toEqual("1.200");
        expect(ticks.labels[2].plaintext).toEqual("1.250");
        board.removeObject(line);
    });

    it("preserves Intl precision, exponents and unit names in tick labels", function () {
        var line = board.create("line", [[0, 0], [1, 0]]);

        function label(value, options) {
            var ticks = board.create("ticks", [line, [1]], {
                drawLabels: true,
                labels: [value],
                beautifulScientificTickLabels: true,
                intl: {enabled: true, locale: "en-US", options: options}
            });
            return ticks.labels[0].plaintext;
        }

        expect(label(1.2, {minimumFractionDigits: 2})).toEqual("1.20");
        expect(label(1.2e10, {notation: "scientific"})).toEqual("1.2E10");
        expect(label(2, {style: "unit", unit: "meter", unitDisplay: "long"})).toEqual(
            "2 meters"
        );
        board.removeObject(line);
    });

    it("moves an unchanged tick label without rebuilding its text", function () {
        var value = "First",
            line = board.create("line", [[0, 0], [1, 0]]),
            ticks = board.create("ticks", [line, [1]], {
                drawLabels: true,
                generateLabelText: function () { return value; }
            }),
            label = ticks.labels[0],
            x = label.X();

        board.update();
        spyOn(label, "setText").and.callThrough();
        spyOn(label, "updateSize").and.callThrough();
        line.point1.moveTo([0.5, 0]);
        board.update();
        expect(label.X()).toBeCloseTo(x + 0.5, 8);
        expect(label.setText).not.toHaveBeenCalled();
        expect(label.updateSize).not.toHaveBeenCalled();

        value = "Second";
        board.update();
        expect(label.plaintext).toBe(value);
        expect(label.setText).toHaveBeenCalledTimes(1);
        board.removeObject(line);
    });

    it("refreshes tick text when parsing changes even if the source is unchanged", function () {
        var line = board.create("line", [[0, 0], [1, 0]]),
            ticks = board.create("ticks", [line, [1]], {
                drawLabels: true,
                label: {parse: false},
                generateLabelText: function () { return "x_{1}"; }
            }),
            label = ticks.labels[0];

        board.update();
        expect(label.plaintext).toBe("x_{1}");
        label.setAttribute({parse: true});
        board.update();
        expect(label.plaintext).toContain("<sub>1</sub>");
        label.setAttribute({parse: false});
        board.update();
        expect(label.plaintext).toBe("x_{1}");
        board.removeObject(line);
    });

    it("remeasures unchanged labels after a dynamic font change", function () {
        var size = 10,
            line = board.create("line", [[0, 0], [1, 0]]),
            ticks = board.create("ticks", [line, [1]], {
                drawLabels: true,
                label: {fontSize: function () { return size; }}
            }),
            label = ticks.labels[0];

        board.update();
        spyOn(label, "updateSize").and.callThrough();
        size = 30;
        board.update();
        expect(label.updateSize).toHaveBeenCalled();
        board.removeObject(line);
    });

    it("updates the size of internal Canvas tick labels when the font grows", function () {
        var div = document.createElement("div"),
            size = 10, plot, line, ticks, label;

        div.style.cssText = "width:300px;height:200px";
        document.body.appendChild(div);
        plot = JXG.JSXGraph.initBoard(div, {renderer: "canvas", resize: {enabled: false}});
        try {
            line = plot.create("line", [[0, 0], [1, 0]]);
            ticks = plot.create("ticks", [line, [1]], {
                drawLabels: true,
                label: {display: "internal", fontSize: function () { return size; }},
                generateLabelText: function () { return "XYZ"; }
            });
            label = ticks.labels[0];
            plot.update();
            size = 30;
            plot.update();
            expect(label.size).toEqual(label.crudeSizeEstimate());
        } finally {
            JXG.JSXGraph.freeBoard(plot);
            div.remove();
        }
    });

    it("respects the inset margin at both ends of a diagonal axis and its ticks", function () {
        var axis = board.create("axis", [[0, 0], [1, -1.125]], {
                margin: -50,
                lastArrow: false,
                ticks: {majorHeight: 10, minorHeight: 4, drawLabels: false}
            }),
            centers = axis.defaultTicks.ticks.map(function (tick) {
                return tick[1][1];
            });

        // At x = 50 and 450 the axis is outside the inset rectangle.
        expect(axis.rendNode.y1.baseVal.value).toBeCloseTo(50);
        expect(axis.rendNode.y2.baseVal.value).toBeCloseTo(450);
        expect(centers.length).toBeGreaterThan(1);
        expect(Math.min.apply(null, centers)).toBeGreaterThanOrEqual(50);
        expect(Math.max.apply(null, centers)).toBeLessThanOrEqual(450);
        board.removeObject(axis);
    });

    it("ends a Canvas axis at the same inset as its ticks", function () {
        var div = document.createElement("div"),
            brd, context, scale;

        function alpha(x) {
            return context.getImageData(x * scale, 100 * scale, 1, 1).data[3];
        }

        div.style.cssText = "position:relative;width:200px;height:200px";
        document.body.appendChild(div);
        brd = JXG.JSXGraph.initBoard(div, {
            renderer: "canvas",
            boundingbox: [-10, 10, 10, -10],
            resize: {enabled: false}
        });
        context = brd.renderer.context;
        scale = context.canvas.width / brd.canvasWidth;
        brd.create("axis", [[0, 0], [1, 0]], {margin: -50, strokeWidth: 2});

        expect(alpha(25)).toBe(0);
        expect(alpha(55)).toBeGreaterThan(0);
        expect(alpha(145)).toBeGreaterThan(0);
        expect(alpha(175)).toBe(0);
        JXG.JSXGraph.freeBoard(brd);
        div.remove();
    });

    it("Test minTicksDistance when the minimal distance is a power of ten", function () {
        var brd, ticks, delta, div;

        div = document.createElement("div");
        div.id = "jxgbox_ticks_pow10";
        div.style.width = "500px";
        div.style.height = "500px";
        document.body.appendChild(div);

        // 0.25 px per unit, minTicksDistance 50 px and 4 minor ticks:
        // the major tick distance has to be at least 50 / 0.25 * 5 = 1000 units.
        brd = JXG.JSXGraph.initBoard("jxgbox_ticks_pow10", {
            boundingbox: [-1000, 1000, 1000, -1000],
            axis: true,
            resize: {enabled: false},
            defaultAxes: {
                x: {ticks: {minTicksDistance: 50, minorTicks: 4}}
            }
        });
        ticks = brd.defaultAxes.x.ticks[0];
        delta = ticks.getDistanceMajorTicks();
        expect(delta).toBeGreaterThanOrEqual(1000);
        expect(delta * brd.unitX / (ticks.evalVisProp('minorticks') + 1)).toBeGreaterThanOrEqual(50);
        JXG.JSXGraph.freeBoard(brd);
        document.body.removeChild(div);
    });

    it("keeps axes and labelled ticks visible at high zoom", function () {
        var div = document.createElement("div"),
            brd, x, y;

        div.id = "jxgbox_ticks_zoom";
        div.style.width = "500px";
        div.style.height = "500px";
        document.body.appendChild(div);
        brd = JXG.JSXGraph.initBoard(div.id, {
            boundingbox: [-2, 8, 8, -2],
            axis: true,
            resize: {enabled: false},
            zoom: {max: 9999999}
        });
        x = brd.defaultAxes.x;
        y = brd.defaultAxes.y;

        [20000, 9999999].forEach(function (zoom) {
            brd.setBoundingBox([-2 / zoom, 8 / zoom, 8 / zoom, -2 / zoom]);
            expect(x.rendNode.getTotalLength()).toBeGreaterThan(450);
            expect(x.rendNode.y1.baseVal.value).toBeCloseTo(400);
            expect(y.rendNode.getTotalLength()).toBeGreaterThan(450);
            expect(y.rendNode.x1.baseVal.value).toBeCloseTo(100);
            [x, y].forEach(function (axis) {
                var ticks = axis.defaultTicks,
                    labels = ticks.labelsData.filter(Boolean);

                expect(ticks.ticks.length).toBeGreaterThan(10);
                expect(labels.length).toBeGreaterThan(1);
                expect(labels.map(function (label) { return label.t; })).not.toContain("0");
            });
        });

        JXG.JSXGraph.freeBoard(brd);
        document.body.removeChild(div);
    });

    it("showElement shows ticks hidden by hideElement", function () {
        var brd, ticks, div;

        div = document.createElement("div");
        div.id = "jxgbox_ticks_show";
        div.style.width = "500px";
        div.style.height = "500px";
        document.body.appendChild(div);

        brd = JXG.JSXGraph.initBoard("jxgbox_ticks_show", {
            boundingbox: [-4, 4, 4, -4],
            axis: true,
            resize: {enabled: false},
            defaultAxes: {
                x: {ticks: {drawLabels: false}}
            }
        });
        ticks = brd.defaultAxes.x.ticks[0];

        ticks.hideElement();
        expect(ticks.rendNode.getAttribute("display")).toEqual("none");

        ticks.showElement();
        expect(ticks.visPropCalc.visible).toBe(true);
        expect(ticks.rendNode.getAttribute("display")).toEqual("inline");
        expect(ticks.rendNode.style.visibility).toEqual("inherit");
        JXG.JSXGraph.freeBoard(brd);
        document.body.removeChild(div);
    });

    it("places major ticks every 100 units on a vertical axis", function () {
        var div = document.createElement("div"),
            brd, axis, ticks;

        div.style.cssText = "width: 500px; height: 500px";
        document.body.appendChild(div);
        brd = JXG.JSXGraph.initBoard(div, {
            boundingbox: [-4, 450, 4, -450],
            resize: {enabled: false}
        });
        try {
            axis = brd.create("line", [[0, 0], [0, 1]]);
            ticks = brd.create("ticks", [axis], {
                insertTicks: false, ticksDistance: 100, minorTicks: 0, drawLabels: true
            });
            expect(ticks.ticksDelta).toBe(100);
            expect(ticks.labels.map(function (label) {
                return label.plaintext;
            })).toEqual(jasmine.arrayContaining(["100", "200", "300", "400"]));
        } finally {
            JXG.JSXGraph.freeBoard(brd);
            div.remove();
        }
    });
});
