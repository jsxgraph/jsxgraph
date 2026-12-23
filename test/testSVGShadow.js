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
});
