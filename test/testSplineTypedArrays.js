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


describe("SplineTypedArrays", function () {

    [false, true].forEach(function (repeat) {
        it("handles fixed-length coordinates with repeated knots " + repeat, function () {
            var x = new Float64Array(repeat ? [0, 1, 1, 2] : [0, 1, 2]),
                y = new Float64Array(repeat ? [1, 3, 3, 2] : [1, 3, 2]),
                N = JXG.Math.Numerics, F = N.splineDef(x, y);
            expect(F.length).toBe(3);
            expect(N.splineEval(0.5, x, y, F)).toBeCloseTo(2.28125, 10);
            expect(N.splineEval(2, x, y, F)).toBeCloseTo(2, 10);
        });
    });

    it("removes only repeated points from the caller's arrays", function () {
        var N = JXG.Math.Numerics, x = [0, 1, 2, 3];

        N.splineDef(x, [0, 1, 4]);
        expect(x).toEqual([0, 1, 2, 3]);
        x = [0, 1, 1, 2, 3];
        N.splineDef(x, [1, 3, 3, 2]);
        expect(x).toEqual([0, 1, 2, 3]);
    });
});
