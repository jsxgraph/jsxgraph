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

describe("Board renderer fallback", function () {
    var container, board;

    beforeEach(function () {
        spyOn(JXG, "warn");
        container = document.createElement("div");
        container.style.cssText = "width: 300px; height: 300px;";
        document.body.appendChild(container);
    });

    afterEach(function () {
        if (board) {
            JXG.JSXGraph.freeBoard(board);
            board = null;
        }
        container.remove();
    });

    function createBoard(renderer) {
        var options = { showCopyright: false, showNavigation: false };
        if (renderer !== undefined) {
            options.renderer = renderer;
        }
        board = JXG.JSXGraph.initBoard(container, options);
        board.create("point", [0, 0]);
        board.update();
    }

    ["webgl", "SVG", "vml"].forEach(function (renderer) {
        it("warns once and draws with the detected engine when " + renderer + " is unavailable", function () {
            createBoard(renderer);
            expect(board.renderer.type).toBe(JXG.JSXGraph.rendererType);
            expect(container.querySelector("svg, canvas")).not.toBeNull();
            expect(JXG.warn).toHaveBeenCalledTimes(1);
            expect(JXG.warn).toHaveBeenCalledWith(jasmine.stringContaining("'" + renderer + "'"));
            expect(JXG.warn).toHaveBeenCalledWith(jasmine.stringContaining("'" + board.renderer.type + "'"));
        });
    });

    ["svg", "auto", undefined].forEach(function (renderer) {
        it("does not warn when the renderer is " + (renderer || "omitted"), function () {
            createBoard(renderer);
            expect(board.renderer.type).toBe(renderer === "svg" ? "svg" : JXG.JSXGraph.rendererType);
            expect(JXG.warn).not.toHaveBeenCalled();
        });
    });

    it("honours explicit SVG even when the feature probe fails", function () {
        var detected = JXG.JSXGraph.rendererType;
        spyOn(JXG, "supportsSVG").and.returnValue(false);
        try {
            JXG.JSXGraph.rendererType = "canvas";
            createBoard("svg");
            expect(board.renderer.type).toBe("svg");
            expect(container.querySelector("svg")).not.toBeNull();
            expect(JXG.warn).not.toHaveBeenCalled();
        } finally {
            JXG.JSXGraph.rendererType = detected;
        }
    });

    it("honours an explicit canvas renderer even when its feature probe fails", function () {
        spyOn(JXG, "supportsCanvas").and.returnValue(false);
        createBoard("canvas");
        expect(board.renderer.type).toBe("canvas");
        expect(container.querySelector("canvas")).not.toBeNull();
        expect(JXG.warn).not.toHaveBeenCalled();
    });

    it("keeps rendering disabled when explicitly requested", function () {
        createBoard("no");
        expect(board.renderer.type).toBe("no");
        expect(container.querySelector("svg, canvas")).toBeNull();
        expect(JXG.warn).not.toHaveBeenCalled();
    });
});
