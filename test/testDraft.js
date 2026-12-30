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

describe("Draft elements", function () {
    var board, target,
        on = { draft: { draft: true } },
        off = { draft: { draft: false } },
        image = "data:image/gif;base64,R0lGODlhAQABAAAAACw=";

    beforeEach(function () {
        target = document.createElement("div");
        target.id = "draftbox";
        target.style.cssText = "width: 400px; height: 400px;";
        document.body.appendChild(target);
        board = JXG.JSXGraph.initBoard(target.id, {
            renderer: "svg",
            boundingbox: [-5, 5, 5, -5],
            showCopyright: false,
            showNavigation: false,
            registerEvents: false
        });
    });

    afterEach(function () {
        JXG.JSXGraph.freeBoard(board);
        target.remove();
    });

    function paint(el) {
        return ["stroke", "stroke-opacity", "stroke-width", "fill", "fill-opacity", "opacity", "pointer-events"].map(
            function (name) {
                return el.rendNode.getAttribute(name);
            }
        );
    }

    it("have the stroke of the options if they are lines, curves or circles", function () {
        [
            board.create("segment", [[0, 0], [1, 1]], on),
            board.create("functiongraph", [Math.sin], on),
            board.create("circle", [[0, 0], 2], on)
        ].forEach(function (el) {
            expect(paint(el).slice(0, 3)).toEqual(["#565656", "0.8", "1px"]);
            expect(paint(el)[4]).toEqual("0");
        });
    });

    it("have the color of their stroke at the arrow heads", function (done) {
        var heads = [on, { strokeColor: "#565656", strokeOpacity: 0.8 }].map(function (attr) {
            return board.create("arrow", [[0, 0], [1, 1]], attr).rendNodeTriangleEnd;
        });

        // The color of a new arrow head is delayed
        setTimeout(function () {
            ["fill", "fill-opacity"].forEach(function (name) {
                expect(heads[0].getAttribute(name)).toEqual(heads[1].getAttribute(name));
            });
            done();
        }, 50);
    });

    it("have the fill of the options if they are points or polygons", function () {
        [
            board.create("point", [0, 0], on),
            board.create("polygon", [[0, 0], [1, 0], [0, 1]], on)
        ].forEach(function (el) {
            expect(paint(el).slice(3, 5)).toEqual(["#565656", "0.8"]);
        });
    });

    it("follow the options of the board, also with the short names", function () {
        var draft = board.options.elements.draft;

        draft.strokeColor = "#00ff00";
        draft.strokeOpacity = 0.5;
        draft.fillColor = "#ff0000";
        draft.fillOpacity = 0.4;
        expect(paint(board.create("point", [0, 0], on)).slice(0, 5)).toEqual(["#00ff00", "0.5", "1px", "#ff0000", "0.4"]);

        draft.color = "#0000ff";
        draft.opacity = 0.3;
        expect(paint(board.create("point", [0, 0], on)).slice(0, 5)).toEqual(["#0000ff", "0.3", "1px", "#0000ff", "0.3"]);
    });

    it("look like ordinary elements after the draft is switched off", function (done) {
        var elements = [
            ["point", [0, 0], {}],
            ["segment", [[0, 0], [1, 1]], { strokeWidth: 5, dash: 2 }],
            ["circle", [[0, 0], 2], { fillColor: "red", fillOpacity: 0 }],
            ["polygon", [[0, 0], [1, 0], [0, 1]], {}],
            ["image", [image, [0, 0], [1, 1]], { fillOpacity: 0.5 }],
            ["foreignobject", ["<svg></svg>", [0, 0], [1, 1]], {}]
        ].map(function (args) {
            return [{}, {}, on].map(function (draft) {
                return board.create(args[0], args[1], JXG.merge(args[2], draft));
            });
        });

        // Images and foreignobjects do not change if they are drafts
        elements.slice(4).forEach(function (els) {
            expect(paint(els[2])).toEqual(paint(els[0]));
        });
        elements.forEach(function (els) {
            els[1].setAttribute(on);
            els[1].setAttribute(off);
            els[2].setAttribute(off);
        });
        // Changes of an existing color are delayed
        setTimeout(function () {
            elements.forEach(function (els) {
                expect(els[1].evalVisProp("draft")).toBeFalse();
                expect(paint(els[1])).toEqual(paint(els[0]));
                expect(paint(els[2])).toEqual(paint(els[0]));
            });
            done();
        }, 50);
    });
});
