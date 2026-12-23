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

describe("Event handler recovery", function () {
    it("runs the remaining handlers once when a handler removes itself", function () {
        var emitter = {}, calls = [],
            once = function () {
                calls.push("once");
                this.off("update", once);
            };

        JXG.EventEmitter.eventify(emitter);
        emitter.on("update", once);
        emitter.on("update", function () { calls.push("second"); });
        emitter.on("update", function () { calls.push("third"); });

        emitter.trigger(["update"], []);
        expect(calls).toEqual(["once", "second", "third"]);
        emitter.trigger(["update"], []);
        expect(calls).toEqual(["once", "second", "third", "second", "third"]);
    });

    it("applies handler replacements on the next trigger", function () {
        var emitter = {}, calls = [],
            replacement = function () { calls.push("replacement"); },
            first = function () {
                this.off("update", first);
                this.on("update", replacement);
            };

        JXG.EventEmitter.eventify(emitter);
        emitter.on("update", first);
        emitter.on("update", function () { calls.push("second"); });
        emitter.trigger(["update"], []);
        expect(calls).toEqual(["second"]);
        emitter.trigger(["update"], []);
        expect(calls).toEqual(["second", "second", "replacement"]);
    });

    it("releases the recursion guard when a handler throws", function () {
        var emitter = {},
            fail = function () { throw new Error('handler failed'); },
            listener = jasmine.createSpy('listener').and.callFake(function () {
                emitter.trigger(['update'], []);
            });

        JXG.EventEmitter.eventify(emitter);
        emitter.on('update', fail);
        emitter.on('update', listener);
        expect(function () { emitter.trigger(['update'], []); }).toThrowError('handler failed');
        expect(listener).not.toHaveBeenCalled();

        emitter.off('update', fail);
        emitter.trigger(['update'], []);
        expect(listener).toHaveBeenCalledTimes(1);
    });
});
