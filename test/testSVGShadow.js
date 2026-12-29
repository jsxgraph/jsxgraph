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

describe("SVG shadows", function () {
    var board, target;

    beforeEach(function () {
        target = document.createElement("div");
        target.id = "svgshadowbox";
        target.style.cssText = "width: 400px; height: 400px;";
        document.body.appendChild(target);
        board = JXG.JSXGraph.initBoard(target.id, {
            renderer: "svg",
            showCopyright: false,
            showNavigation: false,
            registerEvents: false
        });
    });

    afterEach(function () {
        JXG.JSXGraph.freeBoard(board);
        target.remove();
    });

    it("evaluates the shadow once per point update", function () {
        var enabled = true,
            calls = 0,
            point = board.create("point", [0, 0], {
                withLabel: false,
                shadow: function () { calls++; return enabled; }
            });

        calls = 0;
        enabled = false;
        board.update();
        expect(calls).toBe(1);
        expect(point.rendNode.hasAttribute("filter")).toBeFalse();

        board.renderer.enhancedRendering = false;
        calls = 0;
        enabled = true;
        board.update();
        expect(calls).toBe(1);
        expect(point.rendNode.hasAttribute("filter")).toBeTrue();
    });

    it("refreshes the shadow of a point in draft mode", function () {
        var point = board.create("point", [0, 0], {withLabel: false, draft: true});

        point.visProp.shadow = true;
        board.update();
        expect(point.rendNode.hasAttribute("filter")).toBeTrue();
        point.visProp.shadow = false;
        board.update();
        expect(point.rendNode.hasAttribute("filter")).toBeFalse();
    });

    it("skips disabled shadow options but uses them when the same object is enabled", function () {
        var point = board.create("point", [0, 0], {withLabel: false}),
            shadow = point.visProp.shadow,
            reads = 0, blur = 3, filter;

        Object.defineProperty(shadow, "blur", {
            enumerable: true,
            get: function () { reads++; return blur; }
        });
        board.update();
        blur = 7;
        board.update();
        expect(reads).toBe(0);
        expect(point.rendNode.hasAttribute("filter")).toBeFalse();

        shadow.enabled = true;
        board.update();
        filter = document.getElementById(point.rendNode.id + "_f1");
        expect(point.rendNode.getAttribute("filter")).toBe(board.renderer.toURL(filter.id));
        expect(filter.querySelector("feGaussianBlur").getAttribute("stdDeviation")).toBe("7");

        shadow.enabled = false;
        reads = 0;
        board.update();
        expect(point.rendNode.hasAttribute("filter")).toBeFalse();
        expect(reads).toBe(0);
    });

    it("continues to evaluate a callback and remove the board filter when it turns off", function () {
        var enabled = false,
            point = board.create("point", [0, 0], {
                withLabel: false, shadow: function () { return enabled; }
            });

        expect(point.rendNode.hasAttribute("filter")).toBeFalse();
        enabled = true;
        board.update();
        expect(point.rendNode.getAttribute("filter")).toBe(board.renderer.toURL(target.id + "_f1"));
        enabled = false;
        board.update();
        expect(point.rendNode.hasAttribute("filter")).toBeFalse();
    });

    describe("with functions as options", function () {
        var val, point;

        // The options as written to the filter: color, opacity, blend, blur, offset
        function written() {
            var filter = point.rendNode._jxgShadowFilter,
                get = function (name, attr) { return filter.querySelector(name).getAttribute(attr); },
                mat = get("feColorMatrix", "values").trim().split(/\s+/).map(Number);

            return [
                [mat[4], mat[9], mat[14]], mat[18], mat[0], get("feGaussianBlur", "stdDeviation"),
                [get("feOffset", "dx"), get("feOffset", "dy")]
            ];
        }

        beforeEach(function () {
            val = {enabled: true, color: "#ff0000", opacity: 1, blend: 0.2, blur: 4, offset: [6, 7]};
            point = board.create("point", [0, 0], {
                withLabel: false,
                shadow: {
                    enabled: function () { return val.enabled; },
                    color: function () { return val.color; },
                    opacity: function () { return val.opacity; },
                    blend: function () { return val.blend; },
                    blur: function () { return val.blur; },
                    offset: function () { return val.offset; }
                }
            });
        });

        it("follows each function and keeps the filter if no result changed", function () {
            var filter = point.rendNode._jxgShadowFilter;

            expect(written()).toEqual([[1, 0, 0], 1, 0.2, "4", ["6", "7"]]);
            board.update();
            expect(point.rendNode._jxgShadowFilter).toBe(filter);

            val.color = "#0000ff";
            board.update();
            expect(written()[0]).toEqual([0, 0, 1]);
            val.opacity = 0.5;
            board.update();
            expect(written()[1]).toBe(0.5);
            val.blend = 0.7;
            board.update();
            expect(written()[2]).toBe(0.7);
            val.blur = 9;
            board.update();
            expect(written()[3]).toBe("9");
            val.offset[1] = -8;
            board.update();
            expect(written()[4]).toEqual(["6", "-8"]);

            val.enabled = undefined;
            board.update();
            expect(point.rendNode.hasAttribute("filter")).toBeFalse();
            val.enabled = true;
            board.update();
            expect(written()).toEqual([[0, 0, 1], 0.5, 0.7, "9", ["6", "-8"]]);
        });

        it("uses the last value if a function has no usable result", function () {
            val.blur = 9;
            board.update();
            val.offset[0] = NaN;
            val.color = [255, null, 0];
            val.opacity = null;
            val.blend = undefined;
            val.blur = NaN;
            board.update();
            expect(written()).toEqual([[1, 0, 0], 1, 0.2, "9", ["6", "7"]]);
        });

        it("uses the default value if there was no usable result before", function () {
            var none = function () {};

            point = board.create("point", [0, 0], {
                withLabel: false,
                shadow: {enabled: true, color: none, opacity: none, blend: none, blur: none, offset: none}
            });
            expect(written()).toEqual([[0, 0, 0], 1, 0.1, "3", ["5", "5"]]);
        });

        it("does not change an array with a color", function () {
            val.color = [255, 51, 0];
            board.update();
            board.update();
            expect(val.color).toEqual([255, 51, 0]);
            expect(written()[0]).toEqual([1, 0.2, 0]);

            point.setAttribute({shadow: {color: [0, 255, 0]}});
            board.update();
            board.update();
            expect(written()[0]).toEqual([0, 1, 0]);
        });
    });
});
