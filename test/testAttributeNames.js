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

    it("accepts names that also occur on an object prototype", function () {
        var get = JXG.GeometryElement.prototype.evalVisProp,
            owner = { visProp: Object.create(null) };

        owner.visProp.constructor = 3;
        owner.visProp.__proto__ = 5;
        expect(get.call(owner, "constructor")).toBe(3);
        expect(get.call(owner, "__proto__")).toBe(5);
        owner.visProp.constructor = 7;
        expect(get.call(owner, "constructor")).toBe(7);
    });
});
