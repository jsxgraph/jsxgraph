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
describe("Test JXG.Mat.Statistics", function () {
    it("weightedMean normalizes by the sum of the weights", function () {
        var stats = JXG.Math.Statistics,
            data = [10, 20];

        expect(stats.weightedMean(data, [1, 3])).toEqual(17.5);
        expect(stats.weightedMean(data, [0.25, 0.75])).toEqual(17.5);
        expect(stats.weightedMean(data, [0, 1])).toEqual(20);
        expect(stats.weightedMean(data, [0, 0])).toBeNaN();
        expect(stats.weightedMean(data, [1, -1])).toBeNaN();
        expect(stats.weightedMean([], [])).toEqual(0);
    });

    it("Percentiles", function () {
        var data = [
            57, 57, 57, 58, 63, 66, 66, 67, 67, 68, 69, 70, 70, 70, 70, 72, 73, 75, 75, 76, 76,
            78, 79, 81
        ];
        expect(JXG.Math.Statistics.min(data)).toEqual(57);
        expect(JXG.Math.Statistics.max(data)).toEqual(81);
        expect(JXG.Math.Statistics.percentile(data, [25, 50, 75])).toEqual([66, 70, 75]);
    });

    it("Percentiles at the ends of the range", function () {
        expect(JXG.Math.Statistics.percentile([1, 2, 3, 4], 100)).toEqual(4);
        expect(JXG.Math.Statistics.percentile([3, 1, 2], 100)).toEqual(3);
        expect(JXG.Math.Statistics.percentile([5, 1, 3, 2], [50, 100])).toEqual([2.5, 5]);
        expect(JXG.Math.Statistics.percentile([4, 2, 3], 0)).toEqual(2);
    });

    it("Percentiles and boxplot ignore NaN entries", function () {
        var data = [10, NaN, 9, 8, 7, 6, 5, 4, 3, 2, 1];

        expect(JXG.Math.Statistics.percentile(data, [25, 50, 75])).toEqual([3, 5.5, 8]);
        expect(JXG.Math.Statistics.percentile([3, NaN, 1, 2, 5, 4], 50)).toEqual(3);
        expect(JXG.Math.Statistics.boxplot(data)).toEqual([1, 3, 5.5, 8, 10, []]);
        expect(JXG.Math.Statistics.boxplot(new Float64Array(data))).toEqual([1, 3, 5.5, 8, 10, []]);
    });

    it("Median ignores NaN entries", function () {
        expect(JXG.Math.Statistics.median([3, 1, NaN, 2, 5])).toEqual(2.5);
        expect(JXG.Math.Statistics.median([5, NaN, 1, 4])).toEqual(4);
        expect(JXG.Math.Statistics.median([NaN, 1, 2, 3])).toEqual(2);
        expect(JXG.Math.Statistics.median(new Float64Array([3, NaN, 1]))).toEqual(2);
        expect(JXG.Math.Statistics.median([4, 1, 3, 2])).toEqual(2.5);
        expect(JXG.Math.Statistics.median([NaN, NaN])).toBeNaN();
        expect(JXG.Math.Statistics.median([])).toEqual(0);
    });

    it("TheilSenRegression", function () {
        var coords = function (x, y) {
            return x.map(function (v, i) {
                return { usrCoords: [1, v, y[i]] };
            });
        };

        expect(
            JXG.Math.Statistics.TheilSenRegression(coords([0, 1, 2, 3], [0, 1, 4, 9]))
        ).toEqual([-2, 3, -1]);
        expect(JXG.Math.Statistics.TheilSenRegression(coords([0, 3, 0], [0, 0, 3]))).toEqual([
            1.5, -0.5, -1
        ]);
    });

    it("randomBinomial counts a success on the last trial", function () {
        // Math.random() = 0.4 puts every success at trial 2, 4, 6, ... for p = 0.5
        spyOn(Math, "random").and.returnValue(0.4);
        expect(JXG.Math.Statistics.randomBinomial(2, 0.5)).toEqual(1);
        expect(JXG.Math.Statistics.randomBinomial(4, 0.5)).toEqual(2);
        expect(JXG.Math.Statistics.randomBinomial(5, 0.5)).toEqual(2);
    });

    it("randomGeometric handles p = 1 and p = 0", function () {
        // With p = 1 the first trial always succeeds
        expect(JXG.Math.Statistics.randomGeometric(1)).toBe(1);
        expect(Object.is(JXG.Math.Statistics.randomGeometric(1), -0)).toBe(false);
        // With p = 0 no trial ever succeeds
        expect(JXG.Math.Statistics.randomGeometric(0)).toBe(Infinity);
        // Math.random() = 0 must not give Infinity for 0 < p < 1
        var calls = 0;
        spyOn(Math, "random").and.callFake(function () {
            calls += 1;
            return calls === 1 ? 0 : 0.5;
        });
        expect(JXG.Math.Statistics.randomGeometric(0.5)).toEqual(1);
    });

    it("randomHypergeometric accepts urns without good or bad items", function () {
        expect(JXG.Math.Statistics.randomHypergeometric(0, 5, 3)).toEqual(0);
        expect(JXG.Math.Statistics.randomHypergeometric(5, 0, 3)).toEqual(3);
        expect(JXG.Math.Statistics.randomHypergeometric(0, 5, 0)).toEqual(0);
        expect(JXG.Math.Statistics.randomHypergeometric(5, 5, 11)).toBeNaN();
        expect(JXG.Math.Statistics.randomHypergeometric(5, 5, -1)).toBeNaN();
        expect(JXG.Math.Statistics.randomHypergeometric(-1, 5, 2)).toBeNaN();
    });

    it("histogram splits the range into bins of equal width", function () {
        var data = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10];

        expect(JXG.Math.Statistics.histogram(data, { bins: 5 })).toEqual([
            [2, 2, 2, 2, 3],
            [0, 2, 4, 6, 8]
        ]);
        // Values outside the range are ignored
        expect(JXG.Math.Statistics.histogram([-1, 0, 10, 11], { bins: 5, range: [0, 10] })).toEqual([
            [1, 0, 0, 0, 1],
            [0, 2, 4, 6, 8]
        ]);
        // Densities integrate to 1
        expect(JXG.Math.Statistics.histogram(data, { bins: 5, density: true })[0]).toEqual([
            1 / 11, 1 / 11, 1 / 11, 1 / 11, 1.5 / 11
        ]);
    });

    it("histogram counts a value on a bin edge in the bin it starts", function () {
        var data = [0, 0.1, 0.2, 0.3, 0.4, 0.5, 0.6, 0.7, 0.8, 0.9, 1];

        // 0.3 / 0.1 is 2.9999999999999996, which used to put 0.3 in bin 2
        expect(JXG.Math.Statistics.histogram(data, { bins: 10, range: [0, 1] })[0]).toEqual([
            1, 1, 1, 1, 1, 1, 1, 1, 1, 2
        ]);
        expect(JXG.Math.Statistics.histogram([1.1, 2.2, 3.3, 4.4], { bins: 3 })[0]).toEqual([
            1, 1, 2
        ]);
    });

    it("histogram counts bin edges the same way far from zero", function () {
        [1000000, -1000000, 123456.789, 1e12, -1e12].forEach(function (mi) {
            var i, data = [];
            for (i = 0; i <= 10; i++) {
                data.push(mi + i * 0.1);
            }
            expect(JXG.Math.Statistics.histogram(data, { bins: 10 })[0]).toEqual([
                1, 1, 1, 1, 1, 1, 1, 1, 1, 2
            ]);
        });
    });

    it("histogram keeps every value in narrow bins at large offsets", function () {
        [Math.pow(2, 52), 1700000000000000, -1700000000000000].forEach(function (mi) {
            var data = [mi, mi + 1, mi + 2];
            expect(JXG.Math.Statistics.histogram(data, { bins: 2 })).toEqual([
                [1, 2],
                [mi, mi + 1]
            ]);
        });
    });

    it("histogram does not shift values or count tails at large offsets", function () {
        var mi = 1000000000000000;
        var data = [mi, mi + 0.125, mi + 0.25, mi + 0.875, mi + 1, mi + 1.5, mi + 2];
        expect(JXG.Math.Statistics.histogram(data, { bins: 2 })[0]).toEqual([4, 3]);

        mi = 1700000000000000;
        expect(
            JXG.Math.Statistics.histogram([mi - 1], { bins: 2, range: [mi, mi + 2] })[0]
        ).toEqual([0, 0]);
    });

    it("histogram keeps values just inside the range and ignores values just outside", function () {
        expect(
            JXG.Math.Statistics.histogram([0, 0.99999999999, 1], { bins: 2, range: [0, 1] })[0]
        ).toEqual([1, 2]);
        expect(JXG.Math.Statistics.histogram([-1e-12], { bins: 2, range: [0, 1] })[0]).toEqual([
            0, 0
        ]);
    });

    it("histogram retains counts when rounded bin edges coincide", function () {
        var mi = Math.pow(2, 52);
        expect(JXG.Math.Statistics.histogram([mi, mi + 1, mi + 2], { bins: 5 })).toEqual([
            [1, 0, 1, 0, 1],
            [mi, mi, mi + 1, mi + 1, mi + 2]
        ]);
        expect(JXG.Math.Statistics.histogram([6, 6, 6], { bins: 3, range: [6, 6] })).toEqual([
            [0, 0, 3],
            [6, 6, 6]
        ]);
    });

    it("divide returns the result of div", function () {
        expect(JXG.Math.Statistics.divide([4, 6], 2)).toEqual([2, 3]);
        expect(JXG.Math.Statistics.divide(6, 3)).toEqual(2);
    });
});
