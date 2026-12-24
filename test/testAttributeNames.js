describe("Repeated attribute names", function () {
    it("reuses a dotted name but reads each value from its current owner", function () {
        var get = JXG.GeometryElement.prototype.evalVisProp,
            a = { visProp: { label: { fontsize: 11 } } },
            b = { visProp: { label: { fontsize: 12 } } },
            key = "Label.fontSize",
            split = String.prototype.split,
            count = 0,
            values;

        String.prototype.split = function (separator) {
            if (separator === "." && String(this) === "label.fontsize") {
                count++;
            }
            return split.apply(this, arguments);
        };
        try {
            values = [get.call(a, key), get.call(b, key)];
            a.visProp.label = { fontsize: function (owner) {
                return owner === a ? 17 : 0;
            } };
            values.push(get.call(a, key));
            delete a.visProp.label;
            values.push(get.call(a, key));
        } finally {
            String.prototype.split = split;
        }
        expect(values).toEqual([11, 12, 17, undefined]);
        expect(count).toBeLessThan(2);
    });
});
