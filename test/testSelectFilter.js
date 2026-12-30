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

describe("Selection filters", function () {
    var container, board;

    beforeEach(function () {
        container = document.createElement("div");
        container.style.cssText = "width: 400px; height: 400px;";
        document.body.appendChild(container);
        board = JXG.JSXGraph.initBoard(container, {
            boundingbox: [-4, 4, 4, -4], showCopyright: false, showNavigation: false
        });
    });

    afterEach(function () {
        JXG.JSXGraph.freeBoard(board);
        container.remove();
    });

    function createView() {
        return board.create("view3d", [
            [-3, -3], [6, 6], [[-2, 2], [-2, 2], [-2, 2]]
        ]);
    }

    it("selects 3D objects by attribute without including their projections", function () {
        var view = createView(),
            p = view.create("point3d", [1, 0, 0], { strokeColor: "red" }),
            selected = view.select({ strokeColor: "red" }).elements;

        expect(selected[p.id]).toBe(p);
        expect(selected[p.element2D.id]).toBeUndefined();
        expect(p.getAttribute("strokeColor")).toBe("red");
    });

    it("reads visibility from the projected point when absent on the 3D point", function () {
        var view = createView(),
            p = view.create("point3d", [1, 0, 0]),
            selected = view.select({ visible: true }).elements;

        expect(selected[p.id]).toBe(p);
        expect(p.element2D.visProp.visible).toBeTrue();
    });

    it("passes only the view's own objects to a predicate", function () {
        var view = createView(),
            p = view.create("point3d", [0, 0, 0]),
            q = board.create("point", [0, 0]),
            selected = view.select(function (el) { return el === p || el === q; });

        expect(Object.keys(selected.elements)).toEqual([p.id]);
    });

    it("filters visible elements without hiding them", function () {
        var p = board.create("point", [1, 0]),
            circle = board.create("circle", [p, 2]),
            selected = board.select({ visible: true }).elements;

        expect(selected[p.id]).toBe(p);
        expect(selected[circle.id]).toBe(circle);
        expect(p.visProp.visible).toBeTrue();
        expect(circle.visProp.visible).toBeTrue();
    });

    it("reads styles without invoking legacy setters on 3D elements", function () {
        var view = createView(),
            p = view.create("point3d", [0, 0, 0], { strokeColor: "red" }),
            setter = spyOn(p, "setAttribute").and.callThrough(),
            selected = board.select({ id: p.id, strokeColor: "red" }).elements;

        expect(selected[p.id]).toBe(p);
        expect(setter).not.toHaveBeenCalled();
        expect(p.getAttribute("strokeColor")).toBe("red");
    });

    it("does not execute an action as a property getter", function () {
        var p = board.create("point", [1, 0]),
            hide = spyOn(p, "hide");

        board.select({ id: p.id, hide: true });
        expect(hide).not.toHaveBeenCalled();
    });

    it("supports method filters on both the board and the view", function () {
        var view = createView(),
            p = view.create("point3d", [1, 0, 0]),
            q = board.create("point", [1, 0]),
            positive = function (x) { return x > 0; };

        expect(board.select({ elType: "point", X: positive }).elements[q.id]).toBe(q);
        expect(view.select({ elType: "point3d", X: positive }).elements[p.id]).toBe(p);
    });
});
