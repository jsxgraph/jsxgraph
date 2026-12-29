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

/* global JXG, describe, beforeEach, afterEach, it, expect, spyOn */
describe("Test 3D removal of meshes and ticks", function () {
    var board, view, box;

    beforeEach(function () {
        box = document.createElement('div');
        box.id = 'jxgbox-remove';
        box.style.cssText = 'width: 500px; height: 500px;';
        document.body.appendChild(box);
        board = JXG.JSXGraph.initBoard(box.id, { renderer: 'svg', axis: false, boundingbox: [-8, 8, 8, -8], showCopyright: false, showNavigation: false });
        view = board.create('view3d', [[-6, -3], [8, 8], [[-3, 3], [-3, 3], [-3, 3]]]);
    });

    afterEach(function () {
        try { JXG.JSXGraph.freeBoard(board); } catch (e) { /* the board may be unusable after a failure */ }
        box.remove();
    });

    [
        ['mesh3d', [[0, 0, 0], [1, 0, 0], [0, 1, 0], [-2, 2], [-2, 2]]],
        ['ticks3d', [[0, 0, 0], [1, 0, 0], 3, [0, 1, 0]]]
    ].forEach(function (c) {
        it("removes " + c[0], function () {
            var count = board.objectsList.length,
                el = view.create(c[0], c[1], { drawLabels: true });

            view.removeObject(el);
            expect(board.objectsList.length).toBe(count);
            el = view.create(c[0], c[1], { drawLabels: true });
            view.removeObject([el.id]);
            expect(board.objectsList.length).toBe(count);
            expect(board.objectsList.indexOf(el)).toBe(-1);
        });
    });

    [
        ['mesh3d', [[0, 0, 0], [1, 0, 0], [0, 1, 0], [-2, 2], [-2, 2]]],
        ['ticks3d', [[0, 0, 0], [1, 0, 0], 3, [0, 1, 0]]]
    ].forEach(function (c) {
        it("removes " + c[0] + " together with its view (#959)", function () {
            var ids = Object.keys(board.objects),
                nodes = box.querySelectorAll('*').length,
                v = board.create('view3d', [[-6, -3], [8, 8], [[-3, 3], [-3, 3], [-3, 3]]]),
                el = v.create(c[0], c[1], { drawLabels: true, name: 'result' });

            board.removeObject(v);
            expect(board.objects[el.id]).toBeUndefined();
            expect(board.elementsByName.result).toBeUndefined();
            expect(Object.keys(board.objects)).toEqual(ids);
            expect(box.querySelectorAll('*').length).toBe(nodes);
        });

        it("releases " + c[0] + " from a parent it does not know if saveMethod is true (#959)", function () {
            var parent = board.create('point', [1, 1]),
                el = view.create(c[0], c[1]);

            parent.addChild(el);
            // Without this entry only the search through all elements finds the parent.
            delete el.ancestors[parent.id];

            board.removeObject(view, true);
            expect(board.objects[el.id]).toBeUndefined();
            expect(parent.childElements[el.id]).toBeUndefined();
            expect(parent.descendants[el.id]).toBeUndefined();
        });
    });

    it("removes the ticks of axes at the border together with their view (#959)", function () {
        var ids = Object.keys(board.objects),
            nodes = box.querySelectorAll('*').length,
            v = board.create('view3d', [[-6, -3], [8, 8], [[-3, 3], [-3, 3], [-3, 3]]], { axesPosition: 'border' });

        board.removeObject(v);
        expect(Object.keys(board.objects)).toEqual(ids);
        expect(box.querySelectorAll('*').length).toBe(nodes);
    });
});

describe("Test removal of a 3D view with all its elements (#959)", function () {
    var board, box,
        tetrahedron = [
            [[0, 0, 0], [1, 0, 0], [0, 1, 0], [0, 0, 1]],
            [[0, 1, 2], [0, 1, 3], [1, 2, 3], [0, 2, 3]]
        ],
        calls = {
            "by reference": function (v) { board.removeObject(v); },
            "by id": function (v) { board.removeObject(v.id); },
            "in an array": function (v) { board.removeObject([v]); },
            "with saveMethod": function (v) { board.removeObject(v, true); }
        };

    afterEach(function () {
        JXG.JSXGraph.freeBoard(board);
        box.remove();
    });

    function init(renderer) {
        box = document.createElement('div');
        box.style.cssText = 'width: 500px; height: 500px;';
        document.body.appendChild(box);
        board = JXG.JSXGraph.initBoard(box, { renderer: renderer, axis: false, boundingbox: [-8, 8, 8, -8], showCopyright: false, showNavigation: false });
    }

    function createScene() {
        var v = board.create('view3d', [[-6, -3], [8, 8], [[-3, 3], [-3, 3], [-3, 3]]], { axesPosition: 'border' }),
            p = v.create('point3d', [1, 1, 1]),
            sphere = v.create('sphere3d', [[0, 0, 0], 2]),
            plane = v.create('plane3d', [[0, 0, 0], [1, 0, 0], [0, 1, 0]]);

        v.create('line3d', [p, [0, 0, 1]]);
        v.create('polygon3d', [p, [1, 0, 0], [0, 1, 0]]);
        v.create('polyhedron3d', tetrahedron);
        v.create('functiongraph3d', [function (x, y) { return x * y / 3; }, [-3, 3], [-3, 3]]);
        v.create('curve3d', [Math.cos, Math.sin, function (t) { return t / 3; }, [-3, 3]]);
        v.create('circle3d', [[0, 0, 0], [0, 0, 1], 1]);
        v.create('intersectioncircle3d', [plane, sphere]);
        v.create('text3d', [1, 1, 1, 'text']);
        v.create('mesh3d', [p, [1, 0, 0], [0, 1, 0], [-2, 2], [-2, 2]]);
        v.create('ticks3d', [p, [1, 0, 0], 3, [0, 1, 0]], { drawLabels: true });
        return v;
    }

    ['svg', 'canvas'].forEach(function (renderer) {
        Object.keys(calls).forEach(function (call) {
            it("leaves other elements and views alone, " + call + ", " + renderer, function () {
                var a, line, other, others, ids, left, nodes, v;

                init(renderer);
                a = board.create('point', [1, 1]);
                line = board.create('line', [a, [2, 3]]);
                other = createScene();
                others = Object.keys(other.objects);
                ids = board.objectsList.map(function (el) { return el.id; });
                nodes = box.querySelectorAll('*').length;
                spyOn(JXG, 'warn');
                spyOn(JXG, 'debug');

                v = createScene();
                calls[call](v);
                board.fullUpdate();

                expect(JXG.warn).not.toHaveBeenCalled();
                expect(JXG.debug).not.toHaveBeenCalled();
                expect(Object.keys(v.objects)).toEqual([]);
                // Nothing of the view is left, and nothing else is lost.
                left = board.objectsList.map(function (el) { return el.id; });
                expect(left.filter(function (id) { return ids.indexOf(id) < 0; })).toEqual([]);
                expect(ids.filter(function (id) { return left.indexOf(id) < 0; })).toEqual([]);
                expect(Object.keys(board.objects).length).toBe(ids.length);
                expect(box.querySelectorAll('*').length).toBe(nodes);
                expect(Object.keys(other.objects)).toEqual(others);

                a.setPosition(JXG.COORDS_BY_USER, [0, 3]);
                board.update();
                expect(line.getSlope()).toBeCloseTo(0, 10);
            });
        });
    });
});
