/* global describe, it, expect */
describe("Parse3D.STL", function () {
    var parse = JXG.Parse3D.STL,
        facet = "facet normal 0 0 1\nouter loop\nvertex 0 0 0\nvertex 1 0 0\nvertex 0 1 0\nendloop\nendfacet\n",
        solid = "solid STL Solid 1\n" + facet + "endsolid STL Solid 1\n",
        expected = [[[0, 0, 0], [1, 0, 0], [0, 1, 0]], [[0, 1, 2]]];

    function binary() {
        var data = new DataView(new ArrayBuffer(134));
        new Uint8Array(data.buffer).set(new TextEncoder().encode("solid"));
        data.setUint32(80, 1, true);
        data.setFloat32(108, 1, true);
        data.setFloat32(124, 1, true);
        return data;
    }

    it("preserves first appearances, winding and solid boundaries", function () {
        expect(parse(solid + solid)).toEqual([expected, expected]);
        expect(parse("solid\n" + facet + facet.replace("0 1 0", "1 1 0") + "endsolid")[0][1])
            .toEqual([[0, 1, 2], [0, 1, 3]]);
    });

    it("accepts arbitrary spacing, exponents and a final omitted endsolid", function () {
        var text = ("solid\r\n" + facet.replace("1 0 0", "+1.0E+00 .0 -0.0"))
            .toUpperCase().replace(/ /g, "  \t");
        expect(parse(text)[0][0][1][0]).toBe(1);
        expect(parse(new TextEncoder().encode(solid).buffer)).toEqual([expected]);
    });

    it("reads facets on the header line without losing the first one", function () {
        var text = ("solid one " + facet + facet + "endsolid one").replace(/\n/g, "\f");
        expect(parse(text)[0][1]).toEqual([[0, 1, 2], [0, 1, 2]]);
    });

    it("does not swallow another inline solid or a malformed first facet", function () {
        var line = solid.replace(/\n/g, " ");
        expect(parse(line + line)).toEqual([expected, expected]);
        expect(parse(line + solid)).toEqual([expected, expected]);
        expect(function () {
            parse("solid one " + facet.replace("normal 0", "normal NaN") + facet);
        }).toThrowError(/line 1/);
    });

    it("keeps small solids separate and welds nearby corners at their own scale", function () {
        var tiny = facet.replace(/1/g, "1e-7");
        expect(parse("solid\n" + tiny + tiny.replace("vertex 0", "vertex -1e-19"))[0][1])
            .toEqual([[0, 1, 2], [0, 1, 2]]);
    });

    it("checks both cells at a rounded tolerance boundary", function () {
        var a = facet.replace("vertex 0", "vertex 3.9999990207384595e-10")
                .replace("vertex 1", "vertex -0.55").replace("0 1 0", "0.44999999999999996 1 0"),
            b = facet.replace("vertex 0", "vertex 4.999999020738459e-10").replace("1 0 0", "0 0 1");
        expect(parse("solid\n" + a + b)[0][1][1][0]).toBe(0);
    });

    it("reads little-endian facets with a solid header and respects byte offsets", function () {
        var bytes = new Uint8Array(142);
        bytes.set(new Uint8Array(binary().buffer), 5);
        expect(parse(binary().buffer)).toEqual([expected]);
        expect(parse(bytes.subarray(5, 139))).toEqual([expected]);
    });

    it("reports corrupt binary counts and non-finite fields by offset", function () {
        var data = binary();
        data.setUint32(80, 0xffffffff, true);
        expect(function () { parse(data.buffer); }).toThrowError(/byte 80/);
        data.setUint32(80, 1, true);
        data.setFloat32(96, Infinity, true);
        expect(function () { parse(data.buffer); }).toThrowError(/byte 96/);
    });

    it("never returns just the valid prefix", function () {
        ["", "solid\nendsolid", solid + "bad", solid + "solid\n" + facet.slice(0, -3),
            solid.replace("1 0 0", "1x 0 0"), solid.replace("1 0 0", "NaN 0 0"),
            solid.replace("1 0 0", "1e500 0 0"),
            solid.replace("1 0 0", "1e-500 0 0"),
            solid.replace("1 0 0", "9".repeat(16000) + "x 0 0")].forEach(function (text) {
            expect(function () { parse(text); }).toThrowError(/line [0-9]+/);
        });
    });
});
