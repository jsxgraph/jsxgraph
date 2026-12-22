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

describe("Custom SVG shadow filters", function () {
    var board, target, point;

    beforeEach(function () {
        target = document.createElement("div");
        target.id = "shadow-filter-box";
        target.style.cssText = "width: 400px; height: 400px;";
        document.body.appendChild(target);
        board = JXG.JSXGraph.initBoard(target.id, {
            renderer: "svg",
            showCopyright: false,
            showNavigation: false,
            registerEvents: false
        });
        point = board.create("point", [0, 0], {
            withLabel: false,
            shadow: {enabled: true, blur: 3}
        });
    });

    afterEach(function () {
        JXG.JSXGraph.freeBoard(board);
        target.remove();
    });

    function filters() {
        var id = point.rendNode.id + "_f1";
        return Array.from(board.renderer.defs.querySelectorAll("filter")).filter(function (node) {
            return node.id === id;
        });
    }

    it("updates shadow options by setAttribute and forwards label options to the label", function () {
        point.setAttribute({withLabel: true});
        point.setAttribute({shadow: {blur: 5}});
        expect(filters()[0].querySelector("feGaussianBlur").getAttribute("stdDeviation")).toBe("5");

        point.setAttribute({shadow: {blur: 8}, label: {fontSize: 18}});
        expect(filters().length).toBe(1);
        expect(filters()[0].querySelector("feGaussianBlur").getAttribute("stdDeviation")).toBe("8");
        expect(point.label.evalVisProp("fontsize")).toBe(18);
    });

    it("keeps one filter with the current blur when a shadow changes", function () {
        var id = filters()[0].id;

        point.visProp.shadow.blur = 4;
        board.update();
        point.visProp.shadow.blur = 7;
        board.update();

        expect(filters().length).toBe(1);
        expect(point.rendNode.getAttribute("filter")).toBe(board.renderer.toURL(id));
        expect(filters()[0].querySelector("feGaussianBlur").getAttribute("stdDeviation")).toBe("7");
    });

    it("releases the custom filter when switching off or using the shared shadow", function () {
        var shared = document.getElementById(target.id + "_f1");

        point.visProp.shadow.enabled = false;
        board.update();
        expect(point.rendNode.hasAttribute("filter")).toBeFalse();
        expect(filters().length).toBe(0);

        point.visProp.shadow.enabled = true;
        board.update();
        expect(filters().length).toBe(1);

        point.setAttribute({shadow: true});
        expect(filters().length).toBe(0);
        expect(shared.parentNode).toBe(board.renderer.defs);
        expect(point.rendNode.getAttribute("filter")).toBe(board.renderer.toURL(shared.id));
    });

    it("uses board defaults for partial shadow options after a boolean", function () {
        var options = board.options.elements.shadow,
            offset;

        options.offset = [7, 4];
        point.setAttribute({shadow: true});
        point.setAttribute({shadow: {enabled: true, blur: 2}});
        offset = filters()[0].querySelector("feOffset");
        expect(offset.getAttribute("dx")).toBe("7");
        expect(offset.getAttribute("dy")).toBe("4");
        expect(filters()[0].querySelector("feGaussianBlur").getAttribute("stdDeviation")).toBe("2");
        expect(options.enabled).toBeFalse();
        expect(options.blur).toBe(3);

        point.setAttribute({shadow: false});
        point.setAttribute({shadow: {enabled: true}});
        expect(filters().length).toBe(1);
        expect(filters()[0].querySelector("feGaussianBlur").getAttribute("stdDeviation")).toBe("3");
    });

    it("can enable a custom filter with boolean board and global defaults", function () {
        var saved = JXG.Options.elements.shadow;

        try {
            JXG.Options.elements.shadow = false;
            board.options.elements.shadow = false;
            point.setAttribute({shadow: false});
            point.setAttribute({shadow: {enabled: true, blur: 6}});
            expect(filters().length).toBe(1);
            expect(filters()[0].querySelector("feOffset").getAttribute("dx")).toBe("5");
        } finally {
            JXG.Options.elements.shadow = saved;
        }
    });

    it("removes the owned filter before an element id is reused", function () {
        var id = point.id;

        board.removeObject(point);
        expect(filters().length).toBe(0);
        point = board.create("point", [1, 1], {
            id: id,
            withLabel: false,
            shadow: {enabled: true, blur: 6}
        });
        expect(point.id).toBe(id);
        expect(filters().length).toBe(1);
        expect(filters()[0].querySelector("feGaussianBlur").getAttribute("stdDeviation")).toBe("6");
    });

    it("leaves filters moved out of the renderer's definitions alone", function () {
        var moved = filters()[0],
            other = document.createElementNS(board.renderer.svgNamespace, "defs");

        board.renderer.svgRoot.appendChild(other);
        other.appendChild(moved);
        // A document lookup with an uninitialized id used to find this node.
        moved.id = "undefined";
        point.visProp.shadow.blur = 6;
        board.update();

        expect(moved.parentNode).toBe(other);
        expect(filters().length).toBe(1);
        expect(filters()[0].querySelector("feGaussianBlur").getAttribute("stdDeviation")).toBe("6");
    });
});
