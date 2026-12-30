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

/* global JXG, describe, beforeEach, afterEach, it, expect */
describe("Test view slider visibility", function () {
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

    it("preserves the initial slider settings on hide and show", function () {
        view.hide();
        view.show();
        board.update();
        [view.az_slide, view.el_slide, view.bank_slide].forEach(function (slider) {
            expect(slider.visPropCalc.visible).toBeFalsy();
        });
        view = board.create('view3d', [[-6, -3], [8, 8], [[-3, 3], [-3, 3], [-3, 3]]], { visible: true });
        expect(view.az_slide.visPropCalc.visible).toBeTruthy();
    });

    it("temporarily hides explicitly enabled sliders with their view", function () {
        view = board.create('view3d', [[-6, -3], [8, 8], [[-3, 3], [-3, 3], [-3, 3]]],
            { az: { slider: { visible: true } }, el: { slider: { visible: true } } });
        view.hide();
        board.update();
        expect(view.az_slide.visPropCalc.visible).toBeFalsy();
        expect(view.el_slide.visPropCalc.visible).toBeFalsy();
        view.show();
        board.update();
        expect(view.az_slide.visPropCalc.visible).toBeTruthy();
        expect(view.el_slide.visPropCalc.visible).toBeTruthy();
        expect(view.bank_slide.visPropCalc.visible).toBeFalsy();
    });
});
