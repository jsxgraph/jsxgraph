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

describe("View3D SVG depth order", function () {
    var board, target, view;

    beforeEach(function () {
        target = document.createElement("div");
        target.id = "depth-order-box";
        target.style.cssText = "width: 400px; height: 400px;";
        document.body.appendChild(target);
        board = JXG.JSXGraph.initBoard(target.id, {
            renderer: "svg",
            boundingbox: [-5, 5, 5, -5],
            showCopyright: false,
            showNavigation: false,
            registerEvents: false
        });
        view = board.create("view3d", [
            [-3, -3], [6, 6], [[-1, 1], [-1, 1], [-1, 1]]
        ], {
            depthOrder: { enabled: true, layers: [14, 15] }
        });
        view.setView(1, 0.5);
    });

    afterEach(function () {
        JXG.JSXGraph.freeBoard(board);
        target.remove();
    });

    it("uses the current depth range on the first update after a rotation", function () {
        var surface = view.create("functiongraph3d", [
                function (x) { return x; }, [-1, 1], [-1, 1]
            ], {
                type: "shader", stepsU: 3, stepsV: 3,
                polyhedron: { shader: { enabled: true, type: "zIndex", fixed: false } }
            }),
            colors;

        function pose() {
            view.setView(0.3, 0.4);
            return surface.polyhedron.faces.map(function (face) {
                return face.element2D.visProp.fillcolor;
            });
        }

        colors = pose();
        view.setView(2, 1.4);
        expect(pose()).toEqual(colors);
    });

    it("ignores undefined samples when shading the valid part of a graph", function () {
        var surface = view.create("functiongraph3d", [
                function (x) { return Math.sqrt(x); }, [-1, 1], [-1, 1]
            ], {
                type: "shader", stepsU: 4, stepsV: 4,
                polyhedron: { shader: { enabled: true, type: "zIndex", fixed: false } }
            }),
            last = surface.polyhedron.faces[surface.polyhedron.faces.length - 1];

        view.setView(0.3, 0.4);
        expect(isFinite(last.zIndex)).toBeTrue();
        expect(last.element2D.visProp.fillcolor).not.toContain("NaN");
    });

    it("uses the midpoint lightness for a single shaded face", function () {
        var hidden = { visible: false },
            isolated = board.create("view3d", [
                [-3, -3], [6, 6], [[-1, 1], [-1, 1], [-1, 1]]
            ], { xPlaneRear: hidden, yPlaneRear: hidden, zPlaneRear: hidden }),
            shape = isolated.create("polyhedron3d", [
                [[0, 0, 0], [1, 0, 0], [0, 1, 0]], [[0, 1, 2]]
            ], {
                shader: { enabled: true, type: "zIndex", fixed: false, minLightness: 20, maxLightness: 80 }
            }),
            face = shape.faces[0];

        isolated.setView(0.3, 0.4);
        expect(isolated.zIndexMin).toBe(face.zIndex);
        expect(isolated.zIndexMax).toBe(face.zIndex);
        expect(face.element2D.visProp.fillcolor).toMatch(/,50%\)$/);
    });

    function point(z, layer) {
        return view.create("point3d", [0, 0, z], { layer: layer, withLabel: false });
    }

    function updateAndCountMoves(layer) {
        var observer = new MutationObserver(function () {}),
            changes;
        observer.observe(layer, { childList: true });
        board.update();
        changes = observer.takeRecords();
        observer.disconnect();
        return changes.length;
    }

    it("does not inspect the SVG layer after its last depth-ordered point leaves", function () {
        var index = 14,
            a = point(0, function () { return index; }),
            layer = board.renderer.layer[14],
            tail;

        board.update();
        expect(view.depthOrdered[14]).toEqual([a]);
        index = 15;
        board.update();
        board.renderer.layer[15].appendChild(
            board.create("point", [1, 1], { layer: 15, withLabel: false }).rendNode
        );
        tail = spyOnProperty(layer, "lastChild", "get").and.callThrough();
        view.setView(1.2, 0.6);
        expect(view.depthOrdered[14]).toEqual([]);
        expect(view.depthOrdered[15]).toEqual([a]);
        expect(board.renderer.layer[15].lastChild).toBe(a.element2D.rendNode);
        expect(tail).not.toHaveBeenCalled();
    });

    it("updates coordinates without moving nodes already in depth order", function () {
        var z = -0.5,
            a = point(function () { return z; }, 14),
            b = point(0, 14),
            layer = board.renderer.layer[14];

        board.update();
        z = -0.25;
        expect(updateAndCountMoves(layer)).toBe(0);
        expect(a.Z()).toBe(z);
        expect(layer.lastChild).toBe(b.element2D.rendNode);

        z = 0.5;
        board.update();
        expect(layer.lastChild).toBe(a.element2D.rendNode);
        expect(view.depthOrdered[14]).toEqual([b, a]);
        expect(updateAndCountMoves(layer)).toBe(0);

        view.setView(1, 2 * Math.PI - 0.5);
        expect(layer.lastChild).toBe(b.element2D.rendNode);
        expect(view.depthOrdered[14]).toEqual([a, b]);
    });

    it("moves only the departing point out of an already ordered layer", function () {
        var index = 14,
            a = point(-0.5, function () { return index; }),
            b = point(0.5, 15),
            c = point(0, 14);

        board.update();
        index = 15;
        expect(updateAndCountMoves(board.renderer.layer[14])).toBe(1);
        expect(view.depthOrdered[14]).toEqual([c]);
        expect(view.depthOrdered[15]).toEqual([a, b]);
        expect(b.element2D.rendNode.previousSibling).toBe(a.element2D.rendNode);
        expect(updateAndCountMoves(board.renderer.layer[15])).toBe(0);
    });

    it("restores the layer tail when another object is placed between sorted points", function () {
        var a = point(-0.5, 14),
            b = point(0.5, 14),
            other = board.create("point", [1, 1], { layer: 14, withLabel: false }),
            layer = board.renderer.layer[14];

        board.update();
        layer.insertBefore(other.rendNode, b.element2D.rendNode);
        board.update();
        expect(layer.lastChild).toBe(b.element2D.rendNode);
        expect(layer.lastChild.previousSibling).toBe(a.element2D.rendNode);
        expect(a.element2D.rendNode.previousSibling).toBe(other.rendNode);
        expect(updateAndCountMoves(layer)).toBe(0);
    });

    it("moves just one node when two points cross inside a layer", function () {
        var z = -0.25,
            a = point(-0.5, 14),
            b = point(function () { return z; }, 14),
            c = point(0, 14),
            d = point(0.5, 14),
            layer = board.renderer.layer[14],
            observer = new MutationObserver(function () {}),
            added = [];

        board.update();
        observer.observe(layer, { childList: true });
        z = 0.25;
        board.update();
        observer.takeRecords().forEach(function (change) {
            added.push.apply(added, change.addedNodes);
        });
        observer.disconnect();
        expect(added.length).toBe(1);
        expect(view.depthOrdered[14]).toEqual([a, c, b, d]);
        expect(layer.lastChild).toBe(d.element2D.rendNode);
        expect(layer.lastChild.previousSibling).toBe(b.element2D.rendNode);
        expect(b.element2D.rendNode.previousSibling).toBe(c.element2D.rendNode);
        expect(c.element2D.rendNode.previousSibling).toBe(a.element2D.rendNode);
    });

    it("inserts detached nodes in place without moveBefore", function () {
        var a = point(-0.5, 14),
            b = point(0.5, 14),
            layer = board.renderer.layer[14],
            insert;

        board.update();
        layer.moveBefore = undefined;
        a.element2D.rendNode.remove();
        insert = spyOn(layer, "insertBefore").and.callThrough();
        board.update();
        expect(insert).toHaveBeenCalledWith(a.element2D.rendNode, b.element2D.rendNode);
        expect(layer.lastChild).toBe(b.element2D.rendNode);
        expect(b.element2D.rendNode.previousSibling).toBe(a.element2D.rendNode);
    });

    it("keeps the forward append order for a two-argument setLayer override", function () {
        var a = point(-0.5, 14),
            b = point(0.5, 14),
            layer = board.renderer.layer[14],
            original = board.renderer.setLayer,
            moved = [];

        board.update();
        layer.appendChild(a.element2D.rendNode);
        board.renderer.setLayer = function (element, level) {
            moved.push(element);
            original.call(this, element, level);
        };
        board.update();
        expect(moved).toEqual([a.element2D, b.element2D]);
        expect(layer.lastChild).toBe(b.element2D.rendNode);
        expect(b.element2D.rendNode.previousSibling).toBe(a.element2D.rendNode);
    });
});
