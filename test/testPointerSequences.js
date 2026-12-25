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

describe("Board pointer event sequences", function () {
    var div, board, p, q, log;

    beforeEach(function () {
        div = document.createElement("div");
        div.style.cssText = "width: 300px; height: 300px;";
        document.body.appendChild(div);
        board = JXG.JSXGraph.initBoard(div, {
            boundingbox: [-5, 5, 5, -5], showNavigation: false, showCopyright: false
        });
        p = board.create("point", [-3, 0], {withLabel: false});
        q = board.create("point", [3, 0], {withLabel: false, snapToGrid: true});
        log = [];
    });

    afterEach(function () {
        JXG.JSXGraph.freeBoard(board);
        div.remove();
    });

    function fire(type, x, id, held, shift) {
        var rect = div.getBoundingClientRect();
        board.touchMoveLast = 0;
        div.dispatchEvent(new PointerEvent(type, {
            bubbles: true, cancelable: true, pointerType: id ? "touch" : "mouse",
            pointerId: id || 1, button: 0, buttons: type === "pointerdown" || held ? 1 : 0,
            shiftKey: !!shift, clientX: rect.left + x, clientY: rect.top + 150
        }));
    }

    function click(x, id) {
        fire("pointerdown", x, id);
        fire("pointerup", x, id);
        fire("click", x, id);
    }

    it("keeps successive clicks and double clicks on their own targets", function () {
        p.on("click", function () { log.push("P"); });
        q.on("click", function () { log.push("Q"); });
        q.on("dblclick", function () { log.push("double"); });
        click(60);
        click(240);
        click(240);
        fire("dblclick", 240);
        expect(log).toEqual(["P", "Q", "Q", "double"]);
    });

    it("does not click a previously dragged point on the next tap", function () {
        p.on("click", function () { log.push("P"); });
        fire("pointerdown", 60, 11);
        fire("pointermove", 90, 11, true);
        fire("pointerup", 90, 11);
        click(150, 12);
        expect(log).toEqual([]);
    });

    [false, true].forEach(function (shift) {
        it("allows empty-space panning with takeFirst and needShift " + shift, function () {
            board.attr.takefirst = true;
            board.attr.pan.needshift = shift;
            fire("pointerdown", 150, 0, true, shift);
            fire("pointermove", 180, 0, true, shift);
            fire("pointerup", 180, 0, false, shift);
            expect(board.getBoundingBox()[0]).toBeCloseTo(-6, 6);
        });
    });

    it("fires out once and over again on re-entry", function () {
        p.on("over", function () { log.push("over"); });
        p.on("mouseout", function () { log.push("out"); });
        fire("pointermove", 60);
        fire("pointerleave", -5);
        fire("pointermove", 60);
        expect(log).toEqual(["over", "out", "over"]);
    });

    it("delays out until the drag outside ends", function () {
        p.on("over", function () { log.push("over"); });
        p.on("up", function () { log.push("up"); });
        p.on("out", function () { log.push("out"); });
        fire("pointermove", 60);
        fire("pointerdown", 60);
        fire("pointermove", 30, 0, true);
        fire("pointerleave", -5, 0, true);
        expect(log).toEqual(["over"]);
        fire("pointerup", -5);
        expect(log).toEqual(["over", "up", "out"]);
    });

    it("delivers out after up if the last move before leaving was throttled", function () {
        p.on("over", function () { log.push("over"); });
        p.on("up", function () { log.push("up"); });
        p.on("out", function () { log.push("out"); });
        fire("pointermove", 60);
        fire("pointerdown", 60);
        spyOn(board, "checkFrameRate").and.returnValue(false);
        fire("pointermove", 30, 0, true);
        fire("pointerleave", -5, 0, true);
        expect(log).toEqual(["over"]);
        fire("pointerup", -5);
        expect(p.X()).toBeCloseTo(-4, 6);
        expect(log).toEqual(["over", "up", "out"]);
    });

    it("cancels a pending out on re-entry even if the move is throttled", function () {
        p.on("out", function () { log.push("out"); });
        fire("pointermove", 60);
        fire("pointerdown", 60);
        fire("pointerleave", -5, 0, true);
        spyOn(board, "checkFrameRate").and.returnValue(false);
        fire("pointermove", 30, 0, true);
        fire("pointerup", 30);
        expect(log).toEqual([]);
    });

    ["down", "over"].forEach(function (name) {
        it("allows to remove elements during " + name, function () {
            var last = board.create("point", [-3, 0]);
            q.moveTo([-3, 0]);
            p.on(name, function () {
                board.removeObject(q);
                board.removeObject(p);
            });
            q.on(name, function () { log.push("removed"); });
            last.on(name, function () { log.push("last"); });
            fire(name === "down" ? "pointerdown" : "pointermove", 60);
            expect(log).not.toContain("removed");
            fire("pointerup", 60);
            fire("pointermove", 200);
            fire(name === "down" ? "pointerdown" : "pointermove", 60);
            expect(log).toContain("last");
            fire("pointerup", 60);
        });
    });

    it("fires up on an element that draws itself again when it is pressed", function () {
        var draw = function () {
            var cell = board.create("point", [-3, 0], {id: "cell"});
            cell.on("down", function () {
                board.removeObject(cell);
                draw();
            });
            cell.on("up", function () { log.push("up"); });
        };

        board.removeObject(p);
        draw();
        fire("pointerdown", 60);
        fire("pointerup", 60);
        fire("pointerdown", 60);
        fire("pointerup", 60);
        expect(log).toEqual(["up", "up"]);
    });
});
