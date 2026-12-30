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

describe("Test JXG.Math", function () {
    it("Matrices, vectors", function () {
        var A = [
                [2, 1],
                [1, 3]
            ],
            b = [4, 5];

        expect(JXG.Math.matVecMult(A, b)).toEqual([13, 19]);
        // JXG.Math.vecMatMult, non-square matrices
        expect(JXG.Math.vecMatMult([1, 1], [[1, 2, 3], [4, 5, 6]])).toEqual([5, 7, 9]);
        expect(JXG.Math.vecMatMult([1, 1, 1], [[1, 2], [3, 4], [5, 6]])).toEqual([9, 12]);
        expect(JXG.Math.vector(3)).toEqual([0, 0, 0]);
        expect(JXG.Math.vector(2, 1)).toEqual([1, 1]);
        expect(JXG.Math.matrix(2)).toEqual([
            [0, 0],
            [0, 0]
        ]);
        expect(JXG.Math.matrix(3, 3)).toEqual([
            [0, 0, 0],
            [0, 0, 0],
            [0, 0, 0]
        ]);
        expect(JXG.Math.matrix(2, 3, 1)).toEqual([
            [1, 1, 1],
            [1, 1, 1]
        ]);

        // JXG.Math.identity, square matrix case
        expect(JXG.Math.identity(3)).toEqual([
            [1, 0, 0],
            [0, 1, 0],
            [0, 0, 1]
        ]);
        // JXG.Math.identity, non-square matrix case
        expect(JXG.Math.identity(2, 3)).toEqual([
            [1, 0, 0],
            [0, 1, 0]
        ]);
        // JXG.Math.identity, m is not a number
        expect(JXG.Math.identity(3, null)).toEqual([
            [1, 0, 0],
            [0, 1, 0],
            [0, 0, 1]
        ]);
    });

    it("MatMatMult", function () {
        var A = [
            [1, 2, 3],
            [4, 5, 6],
            [7, 8, 9]
        ];

        expect(JXG.Math.matMatMult(A, A)).toEqual([
            [30, 36, 42],
            [66, 81, 96],
            [102, 126, 150]
        ]);
    });

    it("Matrix-matrix multiplication, non-square factors", function () {
        var A = [
                [1, 2, 3, 4],
                [5, 6, 7, 8],
                [9, 10, 11, 12]
            ],
            AT = JXG.Math.transpose(A);

        // 3x4 * 4x3
        expect(JXG.Math.matMatMult(A, AT)).toEqual([
            [30, 70, 110],
            [70, 174, 278],
            [110, 278, 446]
        ]);
        // 4x3 * 3x4
        expect(JXG.Math.matMatMult(AT, A)).toEqual([
            [107, 122, 137, 152],
            [122, 140, 158, 176],
            [137, 158, 179, 200],
            [152, 176, 200, 224]
        ]);
    });

    it("Transpose", function () {
        var A = [
            [1, 2, 3],
            [4, 5, 6],
            [7, 8, 9]
        ];

        expect(JXG.Math.transpose(JXG.Math.transpose(A))).toEqual(A);
        // JXG.Math.transpose, non-square matrix
        A.splice(2, 1);
        expect(JXG.Math.transpose(JXG.Math.transpose(A))).toEqual(A);
    });

    it("Inner product", function () {
        var b = [2, 1, 1],
            c = [1, 2, 1];

        expect(JXG.Math.innerProduct(b, c)).toEqual(5);
        // JXG.Math.innerProduct length parameter n",
        expect(JXG.Math.innerProduct(b, c, 2)).toEqual(4);
    });

    it("Cross product", function () {
        var b = [2, 1, 1],
            c = [1, 2, 1];

        expect(JXG.Math.crossProduct(b, c)).toEqual([-1, -1, 3]);
    });

    it("keeps gamma finite up to the largest representable integer factorial", function () {
        expect(JXG.Math.gamma(150) / JXG.Math.factorial(149)).toBeCloseTo(1, 11);
        expect(JXG.Math.gamma(171) / JXG.Math.factorial(170)).toBeCloseTo(1, 11);
        expect(JXG.Math.gamma(172)).toBe(Infinity);
    });

    it("Factorial", function () {
        expect(JXG.Math.factorial(4)).toEqual(24);
        expect(JXG.Math.factorial(4.312)).toEqual(24);
        expect(JXG.Math.factorial(5)).toEqual(120);
        expect(JXG.Math.factorial(-2)).toBeNaN();
        expect(JXG.Math.factorial(NaN)).toBeNaN();
        expect(JXG.Math.factorial(170)).toEqual(7.257415615307994e306);
        expect(JXG.Math.factorial(171)).toBe(Infinity);
        expect(JXG.Math.factorial(1e6)).toBe(Infinity);
        expect(JXG.Math.factorial(Infinity)).toBe(Infinity);
    });

    it("Plots factorials and binomials of undefined values", function () {
        var container = document.createElement("div"),
            board, f, g;

        container.style.width = container.style.height = "100px";
        document.body.appendChild(container);
        board = JXG.JSXGraph.initBoard(container, {boundingbox: [-5, 5, 5, -5]});
        f = board.create("functiongraph", ["factorial(sqrt(x))"]);
        g = board.create("functiongraph", ["binomial(5, sqrt(x))"]);

        expect(f.Y(4)).toBe(2);
        expect(f.Y(-1)).toBeNaN();
        expect(g.Y(4)).toBe(10);
        expect(g.Y(-1)).toBeNaN();

        JXG.JSXGraph.freeBoard(board);
        container.remove();
    });

    it("Binomial", function () {
        expect(JXG.Math.binomial(5, 3)).toEqual(10);
        expect(JXG.Math.binomial(5.1, 3.14152)).toEqual(10);
        expect(JXG.Math.binomial(2, -2)).toBeNaN();
        expect(JXG.Math.binomial(5, NaN)).toBeNaN();
        expect(JXG.Math.binomial(NaN, 2)).toBeNaN();
    });

    it("Pow", function () {
        expect(JXG.Math.pow(4, 2.5)).toEqual(32);
        expect(JXG.Math.pow(4, 2)).toEqual(16);
        expect(JXG.Math.pow(0, 2)).toEqual(0);
        expect(JXG.Math.pow(0, 0)).toEqual(1);
        expect(JXG.Math.pow(0, -1)).toBePositiveInfinity();
        expect(JXG.Math.pow(0, -0.5)).toBePositiveInfinity();
    });

    beforeEach(function () {
        jasmine.addCustomEqualityTester(function floatEquality(a, b) {
            if (a === +a && b === +b && (a !== (a | 0) || b !== (b | 0))) {
                // if float
                return Math.abs(a - b) < 5e-10;
            }
        });
    });

    it("Normalize", function () {
        var i,
            res = [0, 0.5, 0, 0.5, 0.5, 0.5, -0.5, 0];
        for (i = 0; i < res.length; i++) {
            expect(JXG.Math.normalize([1, 1, 0, 1, 1, 0, 1, 1])[i]).toBeCloseTo(res[i], 15);
        }
    });

    it("Matrix inverse", function () {
        var A = [
                [2, 0, 0],
                [0, 4, 0],
                [0, 0, 8]
            ],
            i,
            j;

        for (i = 0; i < 3; i++) {
            for (j = 0; j < 3; j++) {
                expect(JXG.Math.inverse(A)[i][j]).toBeCloseTo(
                    [
                        [0.5, 0, 0],
                        [0, 0.25, 0],
                        [0, 0, 0.125]
                    ][i][j],
                    15
                );
            }
        }
    });

    it("cot", function () {
        expect(JXG.Math.cot(Math.PI / 4)).toBeCloseTo(1, 15);
        // cot(0): tan(0) = 0, returns NaN
        expect(JXG.Math.cot(0)).toBeNaN();
    });

    it("nthroot", function () {
        expect(JXG.Math.nthroot(16, 4)).toEqual(2);
        expect(JXG.Math.nthroot(-27, 3)).toEqual(-3);
        expect(JXG.Math.nthroot(-4, 2)).toBeNaN();
        expect(JXG.Math.nthroot(0, 3)).toEqual(0);
        // n = 0: guard check comes after 1/n, but still returns NaN
        expect(JXG.Math.nthroot(8, 0)).toBeNaN();
        // n negative or non-integer
        expect(JXG.Math.nthroot(8, -1)).toBeNaN();
        expect(JXG.Math.nthroot(8, 1.5)).toBeNaN();
    });

    it("nthroot of a perfect power is exact", function () {
        var k, n;

        // toBe: the float tolerance of toEqual in this suite would hide a one ulp error
        expect(JXG.Math.nthroot(64, 2)).toBe(8);
        expect(JXG.Math.nthroot(64, 3)).toBe(4);
        expect(JXG.Math.nthroot(8, 3)).toBe(2);
        expect(JXG.Math.nthroot(-125, 3)).toBe(-5);
        expect(JXG.Math.ratpow(-8, 1, 3)).toBe(-2);
        expect(JXG.Math.ratpow(27, 2, 3)).toBe(9);

        for (n = 2; n <= 6; n++) {
            for (k = 1; k <= 200; k++) {
                expect(JXG.Math.nthroot(Math.pow(k, n), n)).toBe(k);
            }
        }
        expect(JXG.Math.nthroot(NaN, 3)).toBeNaN();
    });

    it("log", function () {
        expect(JXG.Math.log(Math.E)).toBeCloseTo(1, 15);
        expect(JXG.Math.log(100, 10)).toBeCloseTo(2, 15);
        expect(JXG.Math.log(8, 2)).toBeCloseTo(3, 15);
        // log base 1 is undefined, returns NaN
        expect(JXG.Math.log(10, 1)).toBeNaN();
        // log base <= 0 is undefined, returns NaN
        expect(JXG.Math.log(10, 0)).toBeNaN();
        expect(JXG.Math.log(10, -2)).toBeNaN();
    });

    it("log exact powers", function () {
        // log(x) / log(b) alone gives 2.9999999999999996 for log(1000, 10)
        expect(JXG.Math.log(1000, 10)).toBe(3);
        expect(JXG.Math.log(1e15, 10)).toBe(15);
        expect(JXG.Math.log(0.001, 10)).toBe(-3);
        expect(JXG.Math.log(125, 5)).toBe(3);
        expect(JXG.Math.log(Math.pow(2, 50), 2)).toBe(50);
        expect(Math.floor(JXG.Math.log(1000, 10))).toBe(3);
        expect(JXG.Math.log(30, 3)).toBeCloseTo(Math.log(30) / Math.log(3), 15);
    });

    it("log10", function () {
        var k;

        expect(JXG.Math.log10(1000)).toBeCloseTo(3, 15);
        // Exact for powers of ten, so that Math.floor(log10(x)) gives the exponent
        for (k = -20; k <= 20; k++) {
            expect(Math.floor(JXG.Math.log10(Number("1e" + k)))).toEqual(k);
        }
    });

    it("log2", function () {
        var k;

        expect(JXG.Math.log2(8)).toBeCloseTo(3, 15);
        for (k = -100; k <= 100; k++) {
            expect(Math.floor(JXG.Math.log2(Math.pow(2, k)))).toEqual(k);
        }
    });

    it("gcd", function () {
        var a = NaN, b = 7;

        expect(JXG.Math.gcd(a, b)).toEqual(NaN);
        expect(JXG.Math.gcd(0, b)).toEqual(NaN);
        expect(JXG.Math.gcd(0, 0)).toEqual(NaN);
        expect(JXG.Math.gcd(12, 8)).toEqual(4);
        expect(JXG.Math.gcd(5, 0)).toEqual(NaN);
        expect(JXG.Math.gcd(0, 0)).toEqual(NaN);
        expect(JXG.Math.gcd(NaN, 3)).toEqual(NaN);
        expect(JXG.Math.gcd(Infinity, 3)).toEqual(NaN);
        expect(JXG.Math.gcd(0.3, 0.1)).toEqual(NaN);
    });

    it("lcm", function () {
        expect(JXG.Math.lcm(NaN, 3)).toEqual(NaN);
        expect(JXG.Math.lcm(4, 6)).toEqual(12);
        expect(JXG.Math.lcm(-4, 6)).toEqual(12);
        expect(JXG.Math.lcm(4, -6)).toEqual(12);
        expect(JXG.Math.lcm(-4, -6)).toEqual(12);
        expect(JXG.Math.lcm(0, 5)).toEqual(0);
        // a * b is past 2^53, so dividing the product by the gcd gave 8070246676799.999
        expect(JXG.Math.lcm(7591953600, 335589100)).toEqual(8070246676800);
        expect(JXG.Math.lcm(15175886075, 661511375)).toEqual(16010559809125);
        expect(JXG.Math.lcm(Math.pow(2, 40), Math.pow(2, 41))).toEqual(Math.pow(2, 41));
    });

    it("decToFraction carries a fraction that rounds to 1", function () {
        expect(JXG.Math.decToFraction(2.9995)).toEqual([1, 3, 0, 1]);
        expect(JXG.toFraction(2.9995)).toBe('3');
        expect(JXG.toFraction(0.9995)).toBe('1');
        expect(JXG.toFraction(-2.9996)).toBe('-3');
        expect(JXG.toFraction(1.99999, true)).toBe('2');
        expect(JXG.toFraction(2.5)).toBe('2 1/2');
        expect(JXG.toFraction(1 / 3, true)).toBe('\\frac{1}{3}');
    });

});

// TestCase("Math", {
//     testMatMatMult: function () {
//         expectAsserts(1);

//         var A = [[1, 2, 3],
//         [4, 5, 6],
//         [7, 8, 9]];

//         try {
//             JXG.Math.matMatMult(A, [[30, 36, 42], [66, 81, 96]]);
//         } catch (e) {
//             fail("JXG.Math.matMatMult should not throw an exception on mismatching dimensions");
//         }
//     },

// });

describe("Interval evaluation of error functions", function () {
    var ia = JXG.Math.IntervalArithmetic;

    it("Encloses the endpoints and interior of monotone error functions", function () {
        var x = ia.Interval(-0.5, 0.75);

        ["erf", "erfc", "erfi"].forEach(function (name) {
            var range = ia[name](x),
                a = JXG.Math[name](x.lo),
                b = JXG.Math[name](x.hi);

            expect(range.lo).toBeLessThanOrEqual(Math.min(a, b));
            expect(range.hi).toBeGreaterThanOrEqual(Math.max(a, b));
            expect(range.lo).toBeCloseTo(Math.min(a, b), 12);
            expect(range.hi).toBeCloseTo(Math.max(a, b), 12);
            expect(ia.isEmpty(ia[name](ia.EMPTY))).toBeTrue();
            expect(ia[name](0).lo).toBeCloseTo(JXG.Math[name](0), 12);
        });
    });

    it("Keeps the last representable argument below 1 finite", function () {
        var x = 0.9999999999999999,
            v = JXG.Math.erfi(x);

        expect(v).toBeCloseTo(5.863584748755169, 12);
        expect(v).toBe(-JXG.Math.erfi(-x));
        expect(ia.erfi(x).hi).toBeCloseTo(v, 12);
        expect(JXG.Math.erfi(1)).toBe(Infinity);
    });

    it("Intersects the argument of the inverse error function with its domain", function () {
        var range = ia.erfi(ia.Interval(-2, 0.5));

        expect(range.lo).toBe(-Infinity);
        expect(range.hi).toBeCloseTo(0.4769362762044699, 12);
        expect(ia.erfi(ia.Interval(0, 1)).hi).toBe(Infinity);
        expect(ia.isEmpty(ia.erfi(ia.Interval(1.1, 1.2)))).toBeTrue();
        expect(ia.isEmpty(ia.erfi(ia.Interval(-2, -1.1)))).toBeTrue();
    });
});

describe("Test JXG.Math.Nlp", function () {
    it("Finds a minimum next to an undefined part of the objective function", function () {
        var nlp = JXG.Math.Nlp,
            dot = nlp.DOT_PRODUCT_ROW_COL,
            calls = 0,
            x = [0.402],
            // Minimum at 0.1. The first trial step leads to -0.198.
            f = function (n, m, v) {
                return v[0] < 0 ? NaN : (v[0] - 0.1) * (v[0] - 0.1);
            };

        // Fail instead of hanging the test suite if the trust region step does not end.
        spyOn(nlp, "DOT_PRODUCT_ROW_COL").and.callFake(function () {
            if (++calls > 1000) {
                throw new Error("The trust region step does not end");
            }
            return dot.apply(nlp, arguments);
        });

        expect(nlp.FindMinimum(f, 1, 0, x, 0.6, 1e-7, 0, 200)).toBe(nlp.Normal);
        expect(x[0]).toBeCloseTo(0.1, 6);
    });
});

describe("Interval evaluation of functions in JessieCode terms", function () {
    var ia = JXG.Math.IntervalArithmetic,
        intervals = [[-2.7, -1.2], [-0.8, -0.3], [-0.4, 0.6], [0.2, 0.7], [0, 1], [1.4, 1.8], [1.2, 3.6], [-3, 4]],
        functions = {
            tanh: Math.tanh,
            atanh: Math.atanh,
            floor: Math.floor,
            ceil: Math.ceil,
            round: Math.round
        };

    ["cot", "acot", "asinh", "acosh", "cbrt", "ndtr", "ndtri", "sign", "factorial"].forEach(function (name) {
        functions[name] = function (x) {
            return JXG.Math[name](x);
        };
    });

    Object.keys(functions).forEach(function (name) {
        it("Encloses all values of " + name, function () {
            intervals.forEach(function (bounds) {
                var range = ia[name](ia.Interval(bounds[0], bounds[1])),
                    i, x, y;

                for (i = 0; i <= 50; i++) {
                    x = bounds[0] + ((bounds[1] - bounds[0]) * i) / 50;
                    y = functions[name](x);
                    if (isFinite(y)) {
                        expect(range.lo).withContext(name + "(" + x + ")").toBeLessThanOrEqual(y + 1e-12);
                        expect(range.hi).withContext(name + "(" + x + ")").toBeGreaterThanOrEqual(y - 1e-12);
                    }
                }
            });
        });
    });

    it("Returns tight bounds", function () {
        expect(ia.tanh(ia.Interval(-1, 2)).lo).toBeCloseTo(Math.tanh(-1), 12);
        expect(ia.tanh(ia.Interval(-1, 2)).hi).toBeCloseTo(Math.tanh(2), 12);
        expect(ia.acot(ia.Interval(1, 2)).lo).toBeCloseTo(Math.atan(0.5), 12);
        expect(ia.acot(ia.Interval(1, 2)).hi).toBeCloseTo(Math.PI / 4, 12);
        expect(ia.cot(ia.Interval(1, 2)).lo).toBeCloseTo(1 / Math.tan(2), 12);
        expect(ia.cot(ia.Interval(1, 2)).hi).toBeCloseTo(1 / Math.tan(1), 12);
        expect(ia.nthroot(ia.Interval(-8, 27), 3).lo).toBeCloseTo(-2, 12);
        expect(ia.nthroot(ia.Interval(-8, 27), 3).hi).toBeCloseTo(3, 12);
        expect(ia.isEmpty(ia.acosh(ia.Interval(-1, 0.5)))).toBeTrue();
        expect(ia.isEmpty(ia.atanh(ia.Interval(2, 3)))).toBeTrue();
    });

    it("Plots terms with these functions with plotVersion 4", function () {
        var container = document.createElement("div"),
            board;

        container.style.width = container.style.height = "100px";
        document.body.appendChild(container);
        board = JXG.JSXGraph.initBoard(container, {boundingbox: [-5, 5, 5, -5]});

        spyOn(console, "log");
        Object.keys(functions).forEach(function (name) {
            // JXG.Math.factorial(NaN) exceeds the call stack
            var term = name + (name === "factorial" ? "(x)" : "(sqrt(x))");

            expect(function () {
                board.create("functiongraph", [term], {plotVersion: 4});
            }).withContext(term).not.toThrow();
        });

        JXG.JSXGraph.freeBoard(board);
        container.remove();
    });
});
