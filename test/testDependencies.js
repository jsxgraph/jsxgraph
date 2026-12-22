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
describe("Test dependencies", function () {
    var board,
        target,
        pointerId = 0;

    document.getElementsByTagName("body")[0].innerHTML =
        '<div id="jxgbox" style="width: 500px; height: 500px;"></div>';
    target = document.getElementById("jxgbox");

    board = JXG.JSXGraph.initBoard("jxgbox", {
        renderer: "svg",
        axis: false,
        grid: false,
        boundingbox: [-10, 10, 10, -10],
        resize: {enabled: false},
        keyboard: {
            enabled: true,
            dy: 20,
            dx: 20,
            panShift: true,
            panCtrl: false
        },
        showCopyright: false,
        showNavigation: false
    });

    it("removes obsolete paths in both directions through a chain", function () {
        var a = board.create("point", [0, 0]),
            b = board.create("point", [1, 0]),
            c = board.create("point", [2, 0]),
            d = board.create("point", [3, 0]);

        a.addChild(b);
        b.addChild(c);
        c.addChild(d);
        b.removeChild(c);

        expect(b.childElements[c.id]).toBeUndefined();
        expect(a.descendants[c.id]).toBeUndefined();
        expect(a.descendants[d.id]).toBeUndefined();
        expect(c.ancestors[a.id]).toBeUndefined();
        expect(d.ancestors[b.id]).toBeUndefined();
        expect(d.ancestors[a.id]).toBeUndefined();
        expect(a.descendants[b.id]).toBe(b);
        expect(d.ancestors[c.id]).toBe(c);
    });

    it("keeps shared descendants until the last path is removed", function () {
        var root = board.create("point", [0, 0]),
            left = board.create("point", [1, 1]),
            right = board.create("point", [1, -1]),
            join = board.create("point", [2, 0]),
            leaf = board.create("point", [3, 0]);

        root.addChild(left);
        root.addChild(right);
        left.addChild(join);
        right.addChild(join);
        join.addChild(leaf);
        root.removeChild(left);

        expect(root.descendants[join.id]).toBe(join);
        expect(root.descendants[leaf.id]).toBe(leaf);
        expect(leaf.ancestors[root.id]).toBe(root);
        right.removeChild(join);
        expect(root.descendants[join.id]).toBeUndefined();
        expect(root.descendants[leaf.id]).toBeUndefined();
        expect(leaf.ancestors[root.id]).toBeUndefined();
        expect(leaf.ancestors[left.id]).toBe(left);
    });

    it("keeps an indirect dependency after removing a direct link", function () {
        var a = board.create("point", [0, 0]),
            b = board.create("point", [1, 0]),
            c = board.create("point", [2, 0]);

        a.addChild(b);
        b.addChild(c);
        a.addChild(c);
        a.removeChild(c);
        expect(a.childElements[c.id]).toBeUndefined();
        expect(a.descendants[c.id]).toBe(c);
        expect(c.ancestors[a.id]).toBe(a);
    });

    it("stores IDs for parents given by name, ID or reference", function () {
        var p = board.create("point", [0, 0], {name: "Start"}),
            q = board.create("point", [1, 1], {name: "End"}),
            line = board.create("line", [p, q]),
            group = board.create("group", [p, q]);

        [line, group].forEach(function (element) {
            element.setParents(["Start", q.id, q, "missing"]);
            expect(element.parents).toEqual([p.id, q.id]);
            element.setParents("End", "Start");
            expect(element.parents).toEqual([q.id, p.id]);
            element.setParents([]);
            element.addParents("Start", "End", q);
            expect(element.parents).toEqual([p.id, q.id]);
        });
    });

    it("point depends on X(A)", function () {
        var p1 = board.create("point", [0, 0], { face: "+", name: "A" });
        var p2 = board.create("point", ['X(A)', 2], { face: "o", name: "B" });
        board.removeObject(p1);
    });

    it("circle depends on X(A)", function () {
        var p1 = board.create("point", [0, 0], { name: "A" });
        var c = board.create("circle", [[0, 2], 'X(A)'], { name: "B" });
        board.removeObject(p1);
    });

    it("curve depends on X(A)", function () {
        var p1 = board.create("point", [0, 0], { name: "A" });
        var e = board.create("functiongraph", ['X(A)*sin(x)'], {});
        board.removeObject(p1);
    });

});
