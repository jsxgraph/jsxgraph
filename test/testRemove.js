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

describe("Test element removal", function () {
    var board;

    function consistent(b) {
        var i;
        for (i = 0; i < b.objectsList.length; i++) {
            if (b.objectsList[i]._pos !== i) {
                return false;
            }
        }
        return true;
    }

    document.getElementsByTagName("body")[0].innerHTML =
        '<div id="jxgbox" style="width: 400px; height: 400px;"></div>';

    beforeEach(function () {
        board = JXG.JSXGraph.initBoard("jxgbox", {
            renderer: "svg",
            axis: false,
            grid: false,
            boundingbox: [-8, 8, 8, -8],
            showCopyright: false,
            showNavigation: false
        });
    });

    afterEach(function () {
        if (board) {
            JXG.JSXGraph.freeBoard(board);
        }
    });

    it("keeps the remaining drawing order when an element removes itself and a sibling", function () {
        var first = board.create("point", [1, 1], {withLabel: false}),
            second = board.create("point", [2, 2], {withLabel: false}),
            last = board.create("point", [3, 3], {withLabel: false});

        spyOn(first, "updateRenderer").and.callFake(function () {
            board.removeObject(first);
            board.removeObject(second);
        });
        spyOn(second, "updateRenderer");
        spyOn(last, "updateRenderer").and.callThrough();
        board.update();

        expect(second.updateRenderer).not.toHaveBeenCalled();
        expect(last.updateRenderer).toHaveBeenCalledTimes(1);
        expect(consistent(board)).toBeTrue();
    });

    it("skips a deferred label removed by a later drawing", function () {
        var point = board.create("point", [0, 0], {label: {autoPosition: true}}),
            label = point.label,
            other = board.create("point", [1, 1], {withLabel: false});

        spyOn(label, "updateRenderer");
        spyOn(other, "updateRenderer").and.callFake(function () {
            board.removeObject(point);
        });
        board.update();

        expect(label.updateRenderer).not.toHaveBeenCalled();
        expect(consistent(board)).toBeTrue();
    });

    it("skips removed elements and stops drawing a freed canvas board", function () {
        var first, removed, release, last;

        JXG.JSXGraph.freeBoard(board);
        board = JXG.JSXGraph.initBoard("jxgbox", {renderer: "canvas"});
        first = board.create("point", [0, 0], {withLabel: false});
        removed = board.create("point", [1, 1], {withLabel: false});
        release = board.create("point", [2, 2], {withLabel: false});
        last = board.create("point", [3, 3], {withLabel: false});

        spyOn(first, "updateRenderer").and.callFake(function () {
            board.removeObject(removed);
        });
        spyOn(removed, "updateRenderer");
        spyOn(release, "updateRenderer").and.callFake(function () {
            JXG.JSXGraph.freeBoard(board);
            board = null;
        });
        spyOn(last, "updateRenderer");
        board.update();
        expect(release.updateRenderer).toHaveBeenCalledTimes(1);
        expect(removed.updateRenderer).not.toHaveBeenCalled();
        expect(last.updateRenderer).not.toHaveBeenCalled();
    });

    ["svg", "canvas"].forEach(function (renderer) {
        it("leaves a replacement " + renderer + " board intact when freeing its predecessor", function () {
            var old = board, root;
            board = JXG.JSXGraph.initBoard("jxgbox", {renderer: renderer});
            board.create("point", [1, 1]);
            root = board.renderer.svgRoot || board.renderer.canvasRoot;
            JXG.JSXGraph.freeBoard(old);

            expect(root.parentNode).toBe(board.containerObj);
            expect(JXG.boards[old.id]).toBeUndefined();
            board.update();
            JXG.JSXGraph.freeBoard(board);
            board = null;
            expect(root.parentNode).toBeNull();
        });

        it("leaves the labels of a replacement " + renderer + " board with reused ids intact", function () {
            var old = board, point, label;
            old.create("point", [0, 0], {id: "P", name: "Old", label: {display: "html"}});
            board = JXG.JSXGraph.initBoard("jxgbox", {renderer: renderer});
            point = board.create("point", [1, 1], {
                id: "P", name: "Replacement", label: {display: "html"}
            });
            label = point.label.rendNode;
            expect(board.containerObj.contains(label)).toBeTrue();

            JXG.JSXGraph.freeBoard(old);
            board.update();

            expect(board.containerObj.contains(label)).toBeTrue();
            expect(label.textContent).toBe("Replacement");
        });
    });

    it("clears the container if the nodes of the freed board have been put back", function () {
        var old = board, box = board.containerObj, nodes = document.createDocumentFragment();

        while (box.firstChild) {
            nodes.appendChild(box.firstChild);
        }
        board = JXG.JSXGraph.initBoard("jxgbox", {renderer: "svg"});
        JXG.JSXGraph.freeBoard(board);
        board = null;
        box.appendChild(nodes);
        JXG.JSXGraph.freeBoard(old);
        expect(box.firstChild).toBeNull();
    });

    it("is not misled by a board which has not been freed", function () {
        var forgotten = board, box = board.containerObj;

        board = JXG.JSXGraph.initBoard("jxgbox", {renderer: "svg"});
        board.renderer.svgRoot.remove();
        JXG.JSXGraph.freeBoard(board);
        board = null;
        expect(box.firstChild).toBeNull();
        JXG.JSXGraph.freeBoard(forgotten);
    });

    // Does throw an error
    // it("clears the container if a second board could not be created there", function () {
    //     var old = board, box = board.containerObj;

    //     spyOn(JXG.Board.prototype, "initInfobox").and.throwError("not created");
    //     expect(function () { JXG.JSXGraph.initBoard("jxgbox", {renderer: "svg"}); }).toThrowError("not created");
    //     expect(box.firstChild).not.toBeNull();
    //     board = null;
    //     JXG.JSXGraph.freeBoard(old);
    //     expect(box.firstChild).toBeNull();
    // });

    describe("while the SVG is taken out for an update", function () {
        var box, root;

        beforeEach(function () {
            box = board.containerObj;
            root = board.renderer.svgRoot;
            board.attr.minimizereflow = "svg";
        });

        it("returns to its place if its next sibling disappears", function () {
            var next = document.createElement("span"),
                last = document.createElement("span");

            box.insertBefore(next, root.nextSibling);
            box.insertBefore(last, next.nextSibling);
            board.on("update", function () { next.remove(); });
            board.update();
            expect(root.nextSibling).toBe(last);
        });

        it("returns to the end if everything behind it disappears", function () {
            var first = document.createElement("span");

            box.insertBefore(first, box.firstChild);
            board.on("update", function () {
                while (first.nextSibling) {
                    first.nextSibling.remove();
                }
            });
            board.update();
            expect(first.nextSibling).toBe(root);
        });

        it("adds no other nodes to the container", function () {
            var expected = Array.prototype.slice.call(box.childNodes).filter(function (node) {
                    return node !== root;
                }),
                nodes;

            board.on("update", function () { nodes = Array.prototype.slice.call(box.childNodes); });
            board.update();
            expect(nodes).toEqual(expected);
        });

        it("stays away from a container which has been cleared", function () {
            board.on("update", function () { box.replaceChildren(); });
            board.update();
            expect(box.firstChild).toBeNull();
        });

        it("stays away if the board is freed", function () {
            board.on("update", function () { JXG.JSXGraph.freeBoard(board); });
            board.update();
            board = null;
            expect(box.firstChild).toBeNull();
        });

        it("stays away from a new board", function () {
            var old = board;

            board.on("update", function () { board = JXG.JSXGraph.initBoard("jxgbox", {renderer: "svg"}); });
            old.update();
            expect(box.querySelectorAll("svg").length).toBe(1);
            expect(board.renderer.svgRoot.parentNode).toBe(box);
            JXG.JSXGraph.freeBoard(old);
            expect(board.renderer.svgRoot.parentNode).toBe(box);
        });
    });

    function expectEachObjectRemovedOnce() {
        var parts = board.objectsList.slice();

        parts.forEach(function (part) {
            spyOn(part, "remove").and.callThrough();
        });

        JXG.JSXGraph.freeBoard(board);
        board = null;

        parts.forEach(function (part) {
            expect(part.remove).withContext(part.id).toHaveBeenCalledTimes(1);
        });
    }

    it("freeing a board removes a slider and each of its parts once", function () {
        board.create("slider", [[0, 0], [1, 0], [0, 5, 10]], {withTicks: true});

        expectEachObjectRemovedOnce();
    });

    it("freeing a board removes a slope triangle and each of its parts once", function () {
        var line = board.create("line", [[0, 0], [1, 1]]),
            point = board.create("glider", [0, 0, line]);

        board.create("slopetriangle", [line, point]);
        expectEachObjectRemovedOnce();
    });

    it("removing a slider while updates are suspended still removes its parts", function () {
        var count = board.objectsList.length,
            slider = board.create("slider", [[0, 0], [1, 0], [0, 5, 10]], {withTicks: true}),
            parts = board.objectsList.slice(count),
            x = 2,
            late = board.create("point", [function () { return x; }, 2]);

        board.suspendUpdate();
        board.removeObject(slider);
        x = 3;
        board.unsuspendUpdate();

        parts.forEach(function (part) {
            expect(board.objects[part.id]).toBeUndefined();
            expect(board.objectsList).not.toContain(part);
        });
        expect(board.objectsList).toContain(late);
        expect(late.X()).toBe(3);
        expect(consistent(board)).toBeTrue();
    });

    it("removing an element twice keeps other elements", function () {
        var p = board.create("point", [0, 0]),
            q = board.create("point", [1, 1]),
            r = board.create("point", [2, 2]);

        board.removeObject(p);
        expect(p._pos).toEqual(-1);
        board.removeObject(p);

        expect(board.objectsList).toContain(q);
        expect(board.objectsList).toContain(r);
        expect(consistent(board)).toBeTrue();
    });

    it("removing a parent after its child keeps later elements", function () {
        var a = board.create("point", [0, 0]),
            b = board.create("point", [1, 0]),
            s = board.create("segment", [a, b]),
            late = board.create("point", [3, 3]);

        board.removeObject(s);
        board.removeObject(b);
        board.removeObject(a);

        expect(board.objectsList).toContain(late);
        expect(consistent(board)).toBeTrue();
    });

    it("removing a polyhedron keeps the view and later elements", function () {
        var view = board.create("view3d", [[-6, -3], [8, 8], [[-5, 5], [-5, 5], [-5, 5]]]),
            sliders = board.objectsList.filter(function (o) {
                return o.elType === "slider";
            }),
            cube = view.create("polyhedron3d", [
                [[0, 0, 0], [1, 0, 0], [1, 1, 0], [0, 1, 0], [0, 0, 1], [1, 0, 1], [1, 1, 1], [0, 1, 1]],
                [[0, 1, 2, 3], [4, 5, 6, 7], [0, 1, 5, 4], [1, 2, 6, 5], [2, 3, 7, 6], [3, 0, 4, 7]]
            ]),
            late = view.create("point3d", [2, 2, 2]);

        view.removeObject(cube);

        expect(board.objectsList).toContain(view);
        expect(board.objectsList).toContain(late);
        expect(board.objectsList).toContain(late.element2D);
        sliders.forEach(function (s) {
            expect(board.objectsList).toContain(s);
        });
        expect(consistent(board)).toBeTrue();
    });
});
