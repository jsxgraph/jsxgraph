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
describe("Test JessieCode", function () {
    var board, target,
        pointerId = 0;

    document.getElementsByTagName('body')[0].innerHTML = '<div id="jxgbox" style="width: 500px; height: 500px;"></div>';
    target = document.getElementById('jxgbox');

    board = JXG.JSXGraph.initBoard('jxgbox', {
        renderer: 'svg',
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

    it("JessieCode snippet", function() {
        var fn = board.jc.snippet('x^2', true, 'x', false);
        expect(fn(2)).toEqual(4);
    });

    it("Jessiecode function graph", function() {
        var f = board.create('functiongraph', ['x^2']);
        expect(f.Y(2)).toEqual(4);
        expect(f.evalVisProp('curvetype')).toBe('functiongraph');
    });

    it("projects gliders using the parameter of a JessieCode curve", function () {
        var curve = board.create("curve", ["cos(x)", "sin(x)", 0, 2 * Math.PI]),
            glider = board.create("glider", [-1, 0, curve]);

        expect(glider.position).toBeCloseTo(Math.PI, 5);
        expect(glider.X()).toBeCloseTo(-1, 5);
        expect(glider.Y()).toBeCloseTo(0, 5);
    });

    it("Jessiecode trunc", function() {
        board.jc.parse(
            'a = trunc(1.59);' +
            'b = trunc(-1.59, 1);'
        );
        expect(board.jc.scope.locals.a).toEqual(1);
        expect(board.jc.scope.locals.b).toEqual(-1.5);
    });

    it("Jessiecode arithmetic 1", function() {
        board.jc.parse(
            'a = +1;'+
            'b = 1+1;'+

            'c = [1, 2] + [3, 4];'+
            's = \'hello\';' +
            'r = s + \' world\';' +
            't = s + b;'
        );
        expect(board.jc.scope.locals.a).toEqual(1);
        expect(board.jc.scope.locals.b).toEqual(2);
        expect(board.jc.scope.locals.c.length).toEqual(2);
        expect(board.jc.scope.locals.c[0]).toEqual(4);
        expect(board.jc.scope.locals.c[1]).toEqual(6);
        expect(board.jc.scope.locals.r).toEqual('hello world');
        expect(board.jc.scope.locals.t).toEqual('hello2');
    });

    it("Jessiecode unary minus", function() {
        board.jc.parse('y = -2^4;');
        expect(board.jc.scope.locals.y).toEqual(-16);
    });

    it("Jessiecode log with base", function() {
        board.jc.parse('a = log(1000, 10); b = log(10, 1);');
        expect(board.jc.scope.locals.a).toBe(3);
        expect(board.jc.scope.locals.b).toBeNaN();
    });

    it("Jessiecode snippet with x", function() {
        board.create('point', [1,1], {name: 'x'});
        var f = board.create( 'functiongraph', ['x*x']);
        expect(f.Y(2)).toEqual(4);
    });

    it("Jessiecode snippet with id", function() {
        board.create('point', [1,1], {name: 'x'});
        var f = board.create( 'functiongraph', ['x']);
        expect(f.Y(2)).toEqual(2);
    });

    it("Jessiecode curve", function() {
        board.create('point', [1,1], {name: 'x'});
        var f = board.create('curve', ['x*x', 'x']);
        expect(f.X(2)).toEqual(4);
    });

    it("Jessiecode slider 1", function() {
        board.create('slider', [[1,1], [1,3], [-10, 3, 10]], {name: 'a1'});
        var f = board.jc.snippet('a1', true, '', false, true);
        expect(f()).toBeCloseTo(3, 7);
    });

    it("Jessiecode slider 2", function() {
        board.create('slider', [[1,1], [1,3], [0, 0, 10]], {name: 'a2'});
        var f = board.jc.snippet('exp(a2)', true, '', false, true);
        expect(f()).toBeCloseTo(1, 9);
    });

    it("Jessiecode slider 3", function() {
        board.create('slider', [[1,1], [1,3], [0, 0, 10]], {name: 'a3'});
        var f = board.jc.snippet('exp(V(a3))', true, '', false, true);
        expect(f()).toBeCloseTo(1, 9);
    });

    it("Jessiecode slider 4", function() {
        board.create('slider', [[1,1], [1,3], [0, 0, 10]], {name: 'a4'});
        var f = board.jc.snippet('a4', true, '', false, false);
        var obj = f();
        expect(JXG.exists(obj.elType)).toEqual(true);
    });

    it("Jessiecode parse function 1", function() {
        var f = 'function (x) { return ((((x + 3)^2) - 4.5) - 1.5); }';
        var parsed = board.jc.parse(f + ';');
        parsed = parsed.toString().replaceAll('\n', '').trim();
        expect(parsed).toEqual(f);
    });

    it("Jessiecode parse function 2", function() {
        var f = 'function (x) { return (sin((2^(x - 1))) + PI); }';
        var parsed = board.jc.parse(f + ';');
        parsed = parsed.toString().replaceAll('\n', '').trim() ;
        expect(parsed).toEqual(f);
    });

    it("Jessiecode parse function 3", function() {
        var f = 'function (x) { if ((x < 0)){ return (-1); } else { return 1; } }';
        var parsed = board.jc.parse(f + ';');
        parsed = parsed.toString().replaceAll('\n', '').trim();
        expect(parsed).toEqual(f);
    });

    it("Jessiecode parse function 4", function() {
        var f = 'function (x) { if (((x < 0) && (2 > 1))){ return (-1); } else { return 1; } }';
        var parsed = board.jc.parse(f + ';');
        parsed = parsed.toString().replaceAll('\n', '').trim();
        expect(parsed).toEqual(f);
    });

    it("Jessiecode op_block 1", function() {
        var $jc$ = board.jc;
        var txt = "for (i = 0; i < 1; i = i + 1) { point(map (x) -> 1, map (x) -> 2); } ";

        var ast = board.jc.getAST(txt);
        var out = board.jc.compile(ast, true);
        eval(out);

        var p = board.objectsList[board.objectsList.length - 2]; // -2: ignore label

        expect(p.X()).toEqual(1);
        expect(p.Y()).toEqual(2);
    });

    it("Jessiecode op_block 2", function() {
        var $jc$ = board.jc;
        var txt = "for (i = 0; i < 5; i = i + 1) { point(map (x) -> 1, map (x) -> 2); } ";
        board.jc.parse(txt);

        var p = board.objectsList[board.objectsList.length - 2]; // -2: ignore label

        expect(p.X()).toEqual(1);
        expect(p.Y()).toEqual(2);
    });

    it("Jessiecode randint gives every value the same chance", function() {
        var counts = {1: 0, 2: 0, 3: 0, 4: 0, 5: 0, 6: 0},
            i, r;

        // Math.random() swept evenly over [0, 1): each value of a die should get 1/6 of it.
        spyOn(Math, 'random');
        for (i = 0; i < 600; i++) {
            r = (i + 0.5) / 600;
            Math.random.and.returnValue(r);
            counts[board.jc.randint(1, 6)]++;
        }
        expect(counts).toEqual({1: 100, 2: 100, 3: 100, 4: 100, 5: 100, 6: 100});
    });

    it("Jessiecode randint keeps the steps inside the range", function() {
        spyOn(Math, 'random').and.returnValue(0.999);
        expect(board.jc.randint(0, 0.3, 0.1)).toBeCloseTo(0.3, 12);
        expect(board.jc.randint(0, 10, 4)).toEqual(8);
        Math.random.and.returnValue(0);
        expect(board.jc.randint(-3, 3)).toEqual(-3);
    });

    it("Jessiecode texts in functions are the same as outside of functions", function() {
        // The JessieCode source of each text and the text itself
        var texts = [
                ["'\\\\alpha'", "\\alpha"],
                ["'Euler\\'s \\\\(e^{\\\\pi i}\\\\)'", "Euler's \\(e^{\\pi i}\\)"],
                ["\"say \\\"x\\\"\"", "say \"x\""],
                ["'say \"x\"'", "say \"x\""],
                ["\"it's\"", "it's"],
                ["'two\nlines'", "two\nlines"]
            ];

        texts.forEach(function (t) {
            board.jc.parse("s = " + t[0] + "; f = function() { return " + t[0] + "; };");
            expect(board.jc.scope.locals.s).toEqual(t[1]);
            expect(board.jc.scope.locals.f()).toEqual(t[1]);

            // The source code of the function is JessieCode again
            board.jc.parse("g = " + board.jc.scope.locals.f.toString() + ";");
            expect(board.jc.scope.locals.g()).toEqual(t[1]);
        });
    });

    it("Jessiecode texts can not leave their quotes", function() {
        var bad = ["a' + (window.jcBroken = 1) + 'b", "a\\\\\" + (window.jcBroken = 1) + \"b", "\\"];

        bad.forEach(function (t) {
            // As in names and ids, which are not checked by the parser
            var f = board.jc.compile(board.jc.createNode('node_str', t), true);
            expect(typeof (new Function("return " + f + ";"))()).toEqual("string");
        });
        expect(window.jcBroken).not.toBeDefined();
    });

    it("Jessiecode powers of powers keep their sign", function() {
        var g = board.create('functiongraph', ['(x^2)^0.5']);

        expect(g.Y(3)).toBeCloseTo(3, 12);
        expect(g.Y(-3)).toBeCloseTo(3, 12);
        expect(board.jc.snippet('((x - 1)^2)^(1/2)', true, 'x')(-3)).toBeCloseTo(4, 12);
        expect(board.jc.snippet('(x^2)^1.5', true, 'x')(-2)).toBeCloseTo(8, 12);
        expect(board.jc.snippet('(x^4)^a', true, 'x, a')(-2, 0.25)).toBeCloseTo(2, 12);

        // Integer exponents can still be multiplied
        expect(board.jc.manipulate('(x^2)^3;')).toEqual('(x^(2 * 3))');
        expect(board.jc.snippet('(x^3)^(-1)', true, 'x')(-2)).toBeCloseTo(-0.125, 12);
    });

    it("Jessiecode derivative of logarithms uses the base", function() {
        expect(board.jc.snippet('D(log(x, 2), x)', true, 'x')(4)).toBeCloseTo(1 / (4 * Math.log(2)), 12);
        expect(board.jc.snippet('D(log(x^2, 10), x)', true, 'x')(3)).toBeCloseTo(2 / (3 * Math.log(10)), 12);
        expect(board.jc.snippet('D(log(x), x)', true, 'x')(4)).toBeCloseTo(0.25, 12);

        // log(2, x) = log(2) / log(x)
        expect(board.jc.snippet('D(log(2, x), x)', true, 'x')(3)).toBeCloseTo(
            -Math.log(2) / (3 * Math.log(3) * Math.log(3)), 12);
    });

    it("Jessiecode derivative of powers exists where the base is zero", function() {
        expect(board.jc.snippet('D(pow(x, 3), x)', true, 'x')(0)).toEqual(0);
        expect(board.jc.snippet('D(pow(x, 2), x, 2)', true, 'x')(0)).toEqual(2);
        expect(board.jc.snippet('D(sin(x)^2, x)', true, 'x')(0)).toEqual(0);
        expect(board.jc.snippet('D((x^2 - 1)^3, x)', true, 'x')(1)).toEqual(0);
        expect(board.jc.snippet('D((2 * x - 4)^1, x)', true, 'x')(2)).toEqual(2);
        expect(board.jc.snippet('D((x - 2)^n, x)', true, 'x, n')(2, 3)).toEqual(0);
    });

    it("Jessiecode derivative of powers", function() {
        var x = 1.3;

        expect(board.jc.snippet('D(x^(-2), x)', true, 'x')(x)).toBeCloseTo(-2 / Math.pow(x, 3), 12);
        expect(board.jc.snippet('D(x^0.5, x)', true, 'x')(x)).toBeCloseTo(0.5 / Math.sqrt(x), 12);
        expect(board.jc.snippet('D(2^x, x)', true, 'x')(x)).toBeCloseTo(Math.pow(2, x) * Math.log(2), 12);
        expect(board.jc.snippet('D(x^x, x)', true, 'x')(x)).toBeCloseTo(Math.pow(x, x) * (1 + Math.log(x)), 12);
        expect(board.jc.snippet('D(pow(x, x), x)', true, 'x')(x)).toBeCloseTo(Math.pow(x, x) * (1 + Math.log(x)), 12);
    });

});
