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

describe("View3D trackball changes", function () {
    var box, board;

    beforeEach(function () {
        box = document.createElement("div");
        box.style.cssText = "width: 500px; height: 500px;";
        document.body.appendChild(box);
        board = JXG.JSXGraph.initBoard(box, {boundingbox: [-5, 5, 5, -5]});
    });

    afterEach(function () {
        JXG.JSXGraph.freeBoard(board);
        box.remove();
    });

    function createView(enabled) {
        var view = board.create("view3d", [[-3, -3], [6, 6], [[-1, 1], [-1, 1], [-1, 1]]],
            {trackball: {enabled: enabled}});

        view.setView(0.5, 0.3);
        board.suspendUpdate();
        return view;
    }

    function checkView(view, elevation) {
        board.unsuspendUpdate();
        expect(view.az_slide.Value()).toBeCloseTo(2, 10);
        expect(view.el_slide.Value()).toBeCloseTo(elevation, 10);
        expect(view.angles.az).toBeCloseTo(2, 10);
        expect(view.angles.el).toBeCloseTo(elevation, 10);
        view.getRotationFromAngles().forEach(function (row, i) {
            row.forEach(function (value, j) {
                expect(view.matrix3DRot[i][j]).toBeCloseTo(value, 10);
            });
        });
    }

    it("uses the new elevation limits for setView while suspended", function () {
        var view = createView(false);
        view.setAttribute({trackball: {enabled: true}});
        view.setView(2, -0.4);
        checkView(view, -0.4);
    });

    it("keeps a pending setView when disabling the trackball", function () {
        var view = createView(true);
        view.setView(2, 0.7);
        view.setAttribute({trackball: {enabled: false}});
        checkView(view, 0.7);
    });

    it("keeps a pending slider movement when enabling the trackball", function () {
        var view = createView(false);
        view.az_slide.setValue(2);
        view.setAttribute({trackball: {enabled: true}});
        checkView(view, 0.3);
    });
});
