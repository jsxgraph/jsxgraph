/*
    Copyright 2008-2026
        Matthias Ehmann,
        Michael Gerhaeuser,
        Carsten Miller,
        Bianca Valentin,
        Alfred Wassermann,
        Peter Wilfahrt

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

describe("Board initialization failure", function () {
    it("stops the failed board's handlers before its replacement resizes", async function () {
        var box = document.createElement("div"),
            infobox = spyOn(JXG.Board.prototype, "initInfobox").and.callThrough(),
            failed, resize, replacement;
        box.id = "failed-board";
        box.style.cssText = "width: 260px; height: 240px";
        document.body.appendChild(box);

        try {
            expect(function () {
                JXG.JSXGraph.initBoard(box, {
                    resize: {throttle: 0},
                    infobox: {
                        display: function () { throw new Error("Infobox display callback failed"); }
                    }
                });
            }).toThrowError("Infobox display callback failed");

            failed = infobox.calls.mostRecent().object;
            resize = spyOn(failed, "updateContainerDims");
            replacement = JXG.JSXGraph.initBoard(box, {resize: {throttle: 0}});
            box.style.width = "340px";

            await new Promise(function (done) {
                requestAnimationFrame(function () {
                    requestAnimationFrame(function () { setTimeout(done, 60); });
                });
            });

            expect(replacement.canvasWidth).toBe(340);
            expect(resize).not.toHaveBeenCalled();
            expect(failed.resizeHandlers).toEqual([]);
            expect(failed.hasKeyboardHandlers).toBeFalse();
            expect(failed.hasFullscreenEventHandlers).toBeFalse();
            expect(failed.hasPointerHandlers || failed.hasMouseHandlers || failed.hasTouchHandlers).toBeFalse();
        } finally {
            if (failed) {
                failed.removeEventHandlers();
            }
            if (replacement) {
                JXG.JSXGraph.freeBoard(replacement);
            }
            box.remove();
        }
    });

    [
        ["axis", {axis: {strokeColor: function () { throw new Error("Setup callback failed"); }}}],
        ["grid", {grid: {strokeColor: function () { throw new Error("Setup callback failed"); }}}],
        ["sketch", {sketches: [{strokeColor: function () { throw new Error("Setup callback failed"); }}, {}]}]
    ].forEach(function (setup) {
        it("leaves nothing active when the " + setup[0] + " cannot be created", function () {
            var box = document.createElement("div"),
                boards = Object.keys(JXG.boards),
                infobox = spyOn(JXG.Board.prototype, "initInfobox").and.callThrough(),
                wheel = new WheelEvent("wheel", {deltaY: 100, bubbles: true, cancelable: true}),
                failed;
            box.id = "failed-" + setup[0];
            box.style.cssText = "width: 260px; height: 240px";
            document.body.appendChild(box);

            try {
                expect(function () {
                    JXG.JSXGraph.initBoard(box, Object.assign({zoom: {wheel: true, needShift: false}}, setup[1]));
                }).toThrowError(/Setup callback failed|Can't create axis/);

                failed = infobox.calls.mostRecent().object;
                expect(Object.keys(JXG.boards)).toEqual(boards);
                expect(failed.resizeHandlers).toEqual([]);
                expect(failed.hasKeyboardHandlers).toBeFalse();
                expect(failed.hasFullscreenEventHandlers).toBeFalse();
                expect(failed.hasPointerHandlers || failed.hasMouseHandlers || failed.hasTouchHandlers).toBeFalse();
                box.dispatchEvent(wheel);
                expect(wheel.defaultPrevented).toBeFalse();
            } finally {
                if (failed) {
                    failed.removeEventHandlers();
                    delete JXG.boards[failed.id];
                }
                box.remove();
            }
        });
    });
});
