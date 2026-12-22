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

describe("SVG board clipping", function () {
    var boards;

    function createBoard(id) {
        var board, target = document.createElement("div");

        target.id = id;
        target.style.cssText = "width: 400px; height: 400px;";
        document.body.appendChild(target);
        board = JXG.JSXGraph.initBoard(target, {
            renderer: "svg",
            showCopyright: false,
            showNavigation: false,
            resize: {enabled: false},
            registerEvents: false
        });
        boards.push(board);
        return board;
    }

    beforeEach(function () {
        boards = [];
    });

    afterEach(function () {
        boards.forEach(function (board) {
            var target = board.containerObj;
            JXG.JSXGraph.freeBoard(board);
            target.remove();
        });
    });

    it("skips repeated clip URL construction and writes even when CSS quotes the URL", function () {
        var board = createBoard("clip/one"),
            renderer = board.renderer,
            point = board.create("point", [0, 0], {clip: true, withLabel: false}),
            style = point.rendNode.style,
            url = style.clipPath, writes = 0;

        expect(url).toContain("#clip%2Fone_ClipFull");
        spyOn(renderer, "toURL").and.callThrough();
        // Browsers need not emit a mutation record for repeated CSS writes.
        Object.defineProperty(style, "clipPath", {
            configurable: true,
            get: function () { return style.getPropertyValue("clip-path"); },
            set: function (value) {
                writes++;
                style.setProperty("clip-path", value);
            }
        });
        renderer.setClipPath(point, true);
        expect(renderer.toURL).not.toHaveBeenCalled();
        expect(writes).toBe(0);

        style.setProperty("clip-path", url, "important");
        board.update();
        expect(style.getPropertyPriority("clip-path")).toBe("");
        expect(style.clipPath).toBe(url);
        style.removeProperty("clip-path");
        board.update();
        expect(style.clipPath).toBe(url);
    });

    it("tracks a dynamic clip across face changes and leaves absent styles alone", function () {
        var board = createBoard("clipdynamic"),
            enabled = false,
            point = board.create("point", [0, 0], {
                clip: function () { return enabled; }, withLabel: false
            }),
            style = point.rendNode.style, url;

        spyOn(style, "removeProperty").and.callThrough();
        board.update();
        expect(style.removeProperty).not.toHaveBeenCalledWith("clip-path");
        enabled = true;
        board.update();
        url = style.clipPath;
        expect(url).toContain("#clipdynamic_ClipFull");

        point.setAttribute({face: "square"});
        expect(point.rendNode.style).not.toBe(style);
        style = point.rendNode.style;
        expect(style.clipPath).toBe(url);
        style.clipPath = "none";
        board.update();
        expect(style.clipPath).toBe(url);
        enabled = false;
        board.update();
        expect(style.clipPath).toBe("");
    });

    it("restores the correct board's clip on a clone after resize", function () {
        var first = createBoard("clipfirst"),
            second = createBoard("clip/second"),
            point = first.create("point", [0, 0], {clip: true, withLabel: false}),
            copy = {rendNode: point.rendNode.cloneNode()},
            rect;

        second.resizeContainer(240, 320);
        rect = second.containerObj.querySelector("clipPath rect");
        expect(rect.getAttribute("width")).toBe("240");
        expect(rect.getAttribute("height")).toBe("320");
        second.renderer.setClipPath(copy, true);
        expect(copy.rendNode.style.clipPath).toContain("#clip%2Fsecond_ClipFull");
        expect(point.rendNode.style.clipPath).toContain("#clipfirst_ClipFull");
        spyOn(second.renderer, "toURL").and.callThrough();
        second.renderer.setClipPath(copy, true);
        expect(second.renderer.toURL).not.toHaveBeenCalled();
    });
});
