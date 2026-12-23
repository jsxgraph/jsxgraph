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

describe("Test JXG util functions", function () {
    var board;

    document.getElementsByTagName("body")[0].innerHTML =
        '<div id="jxgbox" style="width: 100px; height: 100px;"></div>';
    board = JXG.JSXGraph.initBoard("jxgbox", {
        renderer: "no",
        axis: false,
        grid: false,
        boundingbox: [-5, 5, 5, -5],
        resize: {enabled: false},
        showCopyright: false,
        showNavigation: false
    });

    it("Extend", function () {
        var e = {
                foo: 1,
                bar: "string",
                dr: {
                    foo: 3
                }
            },
            o = {
                old: 3,
                bar: "nostring"
            };

        JXG.extend(o, e);
        expect(o.old).toEqual(3);
        expect(o.bar).toEqual("string");
        expect(o.foo).toEqual(1);
        o.dr.foo = 4;
        expect(e.dr.foo).toEqual(4);
    });

    it("Shortcut", function () {
        var o = {
            justAFunction: function () {
                o.justAFunction.called = true;
                return arguments;
            }
        };

        o.shortcut = JXG.shortcut(o, "justAFunction");
        expect(o.shortcut).toBeInstanceOf(Function);

        o.shortcut();
        expect(o.justAFunction.called).toBeTrue();
        // o.shortcut(10);
        expect(o.shortcut(10).length).toEqual(1);
        expect(o.shortcut(10)[0]).toEqual(10);
    });

    it("isString", function () {
        expect(JXG.isString("string")).toBeTrue();
        expect(JXG.isString(3)).toBeFalse();
        expect(JXG.isString({ f: 1 })).toBeFalse();
        expect(JXG.isString(new String())).toBeFalse();
        expect(JXG.isString(function () {})).toBeFalse();
    });

    it("isNumber", function () {
        expect(JXG.isNumber(4.5)).toBeTrue();
        expect(JXG.isNumber(4)).toBeTrue();
        expect(JXG.isNumber("string")).toBeFalse();
        expect(JXG.isString({ f: 1 })).toBeFalse();
        expect(JXG.isString(new Number())).toBeFalse();
        expect(JXG.isString(function () {})).toBeFalse();
    });

    it("isFunction", function () {
        expect(JXG.isFunction(function () {})).toBeTrue();
        expect(JXG.isFunction(new Function())).toBeTrue();
        expect(JXG.isFunction("string")).toBeFalse();
        expect(JXG.isFunction(3)).toBeFalse();
        expect(JXG.isFunction({ f: 1 })).toBeFalse();
    });

    it("isArray", function () {
        expect(JXG.isArray([1])).toBeTrue();
        expect(JXG.isArray(new Array())).toBeTrue();
        expect(JXG.isArray("string")).toBeFalse();
        expect(JXG.isArray(3)).toBeFalse();
        expect(JXG.isArray({ f: 1 })).toBeFalse();
    });

    it("exists", function () {
        var o,
            b = "1",
            x = { a: 1 };
        expect(JXG.exists(b)).toBeTrue();
        expect(JXG.exists(o)).toBeFalse();
        expect(JXG.exists(x.a)).toBeTrue();
        expect(JXG.exists(x.b)).toBeFalse();
    });

    it("str2Bool", function () {
        expect(JXG.str2Bool("true")).toBeTrue();
        expect(JXG.str2Bool("false")).toBeFalse();
        expect(JXG.str2Bool(true)).toBeTrue();
        expect(JXG.str2Bool(false)).toBeFalse();
    });

    it("deepCopy", function () {
        var o = {
                str: "string",
                num: 123,
                arr: [1, "str", ["inner array"]],
                obj: {
                    subprop: 2
                },
                funCalled: 0,
                fun: function () {
                    this.funCalled += 1;
                },
                name: "test"
            },
            copy;

        copy = JXG.deepCopy(o);

        expect(copy.str).toEqual("string");
        expect(copy.num).toEqual(123);
        expect(copy.arr).toEqual([1, "str", ["inner array"]]);
        expect(copy.obj.subprop).toEqual(2);
        expect(copy.fun).toBeInstanceOf(Function);
        expect(copy.name).toEqual("test");

        copy.fun();
        expect(copy.funCalled).toEqual(1);
    });

    it("deepCopyMerge", function () {
        var o1 = {
                color: "abc",
                arr: [1, 2, 3],
                num: 10,
                subo: {
                    foo: 42
                }
            },
            o2 = {
                color: "def",
                arr: [4, 5, 6],
                o: {
                    subprop: 12
                },
                name: "test",
                subo: {}
            },
            copy;

        copy = JXG.deepCopy(o1, o2);
        expect(copy.color).toEqual("def");
        expect(copy.arr).toEqual([4, 5, 6]);
        expect(copy.o.subprop).toEqual(12);
        expect(copy.num).toEqual(10);
        expect(copy.subo.foo).toEqual(42);
        expect(copy.name).toEqual("test");
    });

    it("copyAttributes", function () {
        var s = board.create('slider', [[-1, -3], [1, -3], [0, 1,1]], {label: {strokeColor: 'red'}});
        expect(s.label.visProp.strokecolor).toEqual('red');
    });

    it("trimNumber", function () {
        expect(JXG.trimNumber('100')).toEqual('100');
        expect(JXG.trimNumber('0')).toEqual('0');
        expect(JXG.trimNumber('0.00')).toEqual('0');
        expect(JXG.trimNumber('0,0')).toEqual('0');
        expect(JXG.trimNumber('00')).toEqual('0');
        expect(JXG.trimNumber('0.50')).toEqual('0.5');
    });

    it("hsv2rgb with zero saturation", function () {
        // Gray for any hue, as for a tiny saturation
        expect(JXG.hsv2rgb(0, 0, 0.5)).toEqual('#808080');
        expect(JXG.hsv2rgb(200, 0, 0.5)).toEqual('#808080');
        expect(JXG.hsv2rgb(200, 0.0001, 0.5)).toEqual('#7f7f80');
        expect(JXG.hsv2rgb(120, 0, 0)).toEqual('#000000');
        expect(JXG.hsv2rgb(359, 0, 1)).toEqual('#ffffff');
    });

    it("rgbParser with rgba alpha of any precision", function () {
        expect(JXG.rgbParser('rgba(255, 0, 0, 0.5)')).toEqual([255, 0, 0]);
        expect(JXG.rgbParser('rgba(255, 0, 0, 0.25)')).toEqual([255, 0, 0]);
        expect(JXG.rgbParser('rgba(10, 20, 30, 0.125)')).toEqual([10, 20, 30]);
        expect(JXG.rgbParser('rgba(10, 20, 30, 50%)')).toEqual([10, 20, 30]);
        expect(JXG.rgb2hex('rgba(10, 20, 30, 0.75)')).toEqual('#0a141e');
        expect(JXG.rgb2bw('rgba(255, 255, 255, 0.25)')).toEqual('#FFFFFF');
    });

    it("rgb2hex with fractional or out of range channels", function () {
        // Computed channels give two hex digits each, not '#7f.84000'
        expect(JXG.rgb2hex(127.5, 64, 0)).toEqual('#804000');
        expect(JXG.rgb2hex([200.4, 10, 2.5])).toEqual('#c80a03');
        // Channels outside 0 to 255 are clamped like CSS rgb() does
        expect(JXG.rgb2hex(256, -1, 0)).toEqual('#ff0000');
        // Whole channels are unchanged
        expect(JXG.rgb2hex(255, 0, 15)).toEqual('#ff000f');
        expect(JXG.rgb2hex([0.5, 0.25, 1])).toEqual('#8040ff');
    });

    it("trunc cuts off the decimals and returns a number", function () {
        expect(JXG.trunc(1.59)).toEqual(1);
        expect(JXG.trunc(2.5)).toEqual(2);
        expect(JXG.trunc(-1.59)).toEqual(-1);
        expect(JXG.trunc(1.59, 1)).toEqual(1.5);
        expect(JXG.trunc(-1.59, 1)).toEqual(-1.5);
        expect(JXG.trunc(0.29, 2)).toEqual(0.29);
        expect(JXG.trunc(1234.5, -2)).toEqual(1200);
        expect(JXG.trunc(-0.5)).toEqual(0);
        expect(Object.is(JXG.trunc(-0.5), 0)).toBe(true);
    });

    it("toFixed rounds negative halves like positive ones", function () {
        expect(JXG.toFixed(2.5, 0)).toEqual('3');
        expect(JXG.toFixed(-2.5, 0)).toEqual('-3');
        expect(JXG.toFixed(0.125, 2)).toEqual('0.13');
        expect(JXG.toFixed(-0.125, 2)).toEqual('-0.13');
        expect(JXG.toFixed(-1.005, 2)).toEqual('-1.01');
        expect(JXG.toFixed(-1.004, 2)).toEqual('-1.00');
        expect(JXG.toFixed(-0.000001, 2)).toEqual('0.00');
        expect(Object.is(JXG._round10(-0.000001, -2), 0)).toBe(true);
    });

});

/*
TestCase("JXG", {
    div: null,

    setUp: function () {
        document.getElementsByTagName('body')[0].innerHTML = '<div id="jxgbox" style="width: 100px; height: 100px;"></div>';
        this.div = document.getElementById('jxgbox');
    },

    testAddEvent: function() {
        expectAsserts(1);

        var mousedown = sinon.stub();

        JXG.addEvent(this.div, 'mousedown', mousedown, this);
        fire.event(this.div, 'mousedown');

        assertTrue(mousedown.calledOnce);
    },

    testRemoveEvent: function () {
        expectAsserts(3);

        var mousedown1 = sinon.stub(),
            mousedown2 = sinon.stub(),
            mousedown3 = sinon.stub();

        JXG.addEvent(this.div, 'mousedown', mousedown1, this);
        JXG.addEvent(this.div, 'mousedown', mousedown2, this);
        JXG.addEvent(this.div, 'mousedown', mousedown3, this);

        JXG.removeEvent(this.div, 'mousedown', mousedown2, this);

        fire.event(this.div, 'mousedown');

        assertTrue(mousedown1.calledOnce);
        assertFalse(mousedown2.calledOnce);
        assertTrue(mousedown3.calledOnce);
    },

    testRemoveAllEvents: function () {
        expectAsserts(3);

        var mousedown1 = sinon.stub(),
            mousedown2 = sinon.stub(),
            mousedown3 = sinon.stub();

        JXG.addEvent(this.div, 'mousedown', mousedown1, this);
        JXG.addEvent(this.div, 'mousedown', mousedown2, this);

        JXG.removeAllEvents(this.div, 'mousedown', this);

        JXG.addEvent(this.div, 'mousedown', mousedown3, this);

        fire.event(this.div, 'mousedown');

        assertFalse(mousedown1.calledOnce);
        assertFalse(mousedown2.calledOnce);
        assertTrue(mousedown3.calledOnce);    }
});
*/
