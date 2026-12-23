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

describe("Coordinate update events", function () {
    var board = {
        origin: {scrCoords: [1, 100, 200]},
        unitX: 10,
        unitY: 20
    };

    // During conversion the destination coordinate only needs to be written.
    function watchReads(array) {
        var x = array[1],
            read = jasmine.createSpy("read x").and.callFake(function () { return x; });

        Object.defineProperty(array, 1, {
            get: read,
            set: function (value) { x = value; }
        });
        return read;
    }

    it("does not read the previous screen position of a non-emitting curve sample", function () {
        var sample = new JXG.Coords(JXG.COORDS_BY_USER, [1, 2], board, false),
            read = watchReads(sample.scrCoords);

        sample.setCoordinates(JXG.COORDS_BY_USER, [2, 6, 8]);
        expect(read).not.toHaveBeenCalled();
        expect(sample.usrCoords).toEqual([1, 3, 4]);
        expect(sample.scrCoords).toEqual([1, 130, 120]);
    });

    it("skips the old user position for a silent update and resumes on the next move", function () {
        var coords = new JXG.Coords(JXG.COORDS_BY_USER, [1, 2], board),
            update = jasmine.createSpy("update"),
            read = watchReads(coords.usrCoords);

        coords.on("update", update);
        coords.setCoordinates(JXG.COORDS_BY_SCREEN, [115, 180], false, true);
        expect(read).not.toHaveBeenCalled();
        expect(update).not.toHaveBeenCalled();

        coords.setCoordinates(JXG.COORDS_BY_USER, [3, 4]);
        expect(update.calls.allArgs()).toEqual([[[1, 1.5, 1], [1, 115, 180]]]);
    });

    it("emits independent snapshots only when the screen position changes", function () {
        var coords = new JXG.Coords(JXG.COORDS_BY_USER, [1, 2], board),
            update = jasmine.createSpy("update");

        coords.on("update", update);
        coords.setCoordinates(JXG.COORDS_BY_USER, [1.01, 2], true);
        expect(update).not.toHaveBeenCalled();

        coords.setCoordinates(JXG.COORDS_BY_SCREEN, [110, 180]);
        coords.setCoordinates(JXG.COORDS_BY_USER, [3, 1]);
        expect(update.calls.allArgs()).toEqual([
            [[1, 1.01, 2], [1, 110, 160]],
            [[1, 1, 1], [1, 110, 180]]
        ]);
    });
});
