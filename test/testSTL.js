/* global describe, it, expect */
describe("Parse3D.STL", function () {
    var parse = JXG.Parse3D.STL.bind(JXG.Parse3D),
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

    // These text examples must also pass with the original reader.
    describe("existing text files", function () {
        it("ignores absent or non-finite normals, including on a zero-area face", function () {
            ["", " normal -nan(ind) -nan(ind) -nan(ind)", " normal 1.#QNAN 1.#QNAN 1.#QNAN",
                " normal inf 0 0"].forEach(function (normal) {
                expect(parse(solid.replace(" normal 0 0 1", normal))).toEqual([expected]);
            });
            var flat = facet.replace("0 0 1", "nan nan nan").replace("0 1 0", "1 0 0");
            expect(parse("solid a\n" + facet + flat + "endsolid a"))
                .toEqual([[expected[0], [[0, 1, 2], [0, 1, 1]]]]);
        });

        it("keeps polygon corners in one face", function () {
            var quad = facet.replace("endloop", "vertex 0 0 1\nendloop");
            expect(parse("solid a\n" + quad + facet + "endsolid a"))
                .toEqual([[expected[0].concat([[0, 0, 1]]), [[0, 1, 2, 3], [0, 1, 2]]]]);
        });

        it("skips comments, colours and unrelated lines before and after solids", function () {
            var text = "STL file\n# made by hand\n" +
                solid.replace("facet normal", "color 1 0 0\nfacet normal") + "end of file\n";
            expect(parse(text)).toEqual([expected]);
            expect(parse(solid.replace("vertex 1", "note about vertex colours\nvertex 1"))).toEqual([expected]);
            expect(parse(text.replace(/\n/g, "\r\n"))).toEqual([expected]);
            expect(parse(solid.replace("STL Solid 1", "part solid 7"))).toEqual([expected]);
        });

        it("preserves empty solids and empty input", function () {
            var empty = "solid x\nendsolid x\n";
            expect(parse("")).toEqual([]);
            expect(parse(" \n")).toEqual([]);
            expect(parse(empty)).toEqual([[[], []]]);
            expect(parse(empty + solid)).toEqual([[[], []], expected]);
        });

        it("accepts trailing commas, a zero D exponent and underflow to zero", function () {
            expect(parse(solid.replace("vertex 1 0 0", "vertex 1.0d0, 0, 1e-400,"))).toEqual([expected]);
        });

        it("joins close corners at unit and larger scales", function () {
            var a = facet.replace("1 0 0", "1.0000001 0 0").replace("0 1 0", "0 1.0000001 0")
                    .replace("vertex 0 0 0", "vertex 1 1 0"),
                b = facet.replace("1 0 0", "100 0 0").replace("0 1 0", "0 100 0"),
                c = b.replace("100 0 0", "100.0000005 0 0").replace("vertex 0 0 0", "vertex 100 100 0");
            expect(parse("solid\n" + facet + a + "endsolid"))
                .toEqual([[expected[0].concat([[1, 1, 0]]), [[0, 1, 2], [3, 1, 2]]]]);
            expect(parse("solid\n" + b + c + "endsolid"))
                .toEqual([[[[0, 0, 0], [100, 0, 0], [0, 100, 0], [100, 100, 0]], [[0, 1, 2], [3, 1, 2]]]]);
        });

        it("uses strict Euclidean distance and the first match in input order", function () {
            var text = "solid\n" + facet.replace("vertex 1 0 0", "vertex 0.000001 0 0")
                .replace("endloop", "vertex 5e-7 0 0\nvertex -8e-7 8e-7 0\nendloop") + "endsolid";
            expect(parse(text)[0][1]).toEqual([[0, 1, 2, 0, 3]]);
        });

        it("treats facet normal and endsolid in solid names as text", function () {
            ["no facet normal", "part endsolid 1"].forEach(function (name) {
                expect(parse(solid.replace(/STL Solid 1/g, name))).toEqual([expected]);
            });
        });

        it("ignores comments after normals and capitalized descriptions in a lowercase file", function () {
            var header = "Solid of revolution\nVertex count 3\n";
            expect(parse(header + solid.replace("0 0 1\n", "0 0 1 # facet 1\n"))).toEqual([expected]);
            expect(parse(solid.replace("outer loop", "! facet normal up\nouter loop"))).toEqual([expected]);
        });

        it("recognizes repeated headers, numbered solids and missing endfacet lines", function () {
            var two = "solid_1\n" + facet + facet + "endsolid_1\nsolid_2\n" + facet + "endsolid_2";
            expect(parse("solid header\n" + two.replace(/endfacet\n/g, "")))
                .toEqual([[expected[0], [[0, 1, 2], [0, 1, 2]]], expected]);
            expect(parse(solid.replace("endfacet", "end facet"))).toEqual([expected]);
        });

        it("accepts a NUL in a name or after a model", function () {
            expect(parse(solid.replace("STL", "STL\0") + "\0")).toEqual([expected]);
        });

        it("keeps numeric suffixes and additional fields compatible with text exports", function () {
            expect(parse(solid.replace("1 0 0", "1.0f 0; 0,"))).toEqual([expected]);
            expect(parse(solid.replace("1 0 0", "1 0 0 255 0 0"))[0][0][1]).toEqual([1, 0, 0, 255, 0, 0]);
        });

        it("round trips a polygon, edge and point through Polyhedron3D.toSTL", function () {
            var div = document.createElement("div"),
                box = [-2, 2],
                data = [expected[0], [[0, 1, 2], [0, 2], [1]]],
                board, view, poly;
            div.id = "stl-roundtrip";
            div.style.cssText = "width:400px;height:400px";
            document.body.appendChild(div);
            board = JXG.JSXGraph.initBoard(div.id, {boundingbox: [-8, 8, 8, -8]});
            try {
                view = board.create("view3d", [[-5, -3], [8, 8], [box, box, box]], {});
                poly = view.create("polyhedron3d", data, {});
                expect(parse(poly.toSTL("part"))).toEqual([data]);
            } finally {
                JXG.JSXGraph.freeBoard(board);
                div.remove();
            }
        });
    });

    it("preserves first appearances, winding and solid boundaries", function () {
        expect(parse(solid + solid)).toEqual([expected, expected]);
        expect(parse("solid\n" + facet + facet.replace("0 1 0", "1 1 0") + "endsolid")[0][1])
            .toEqual([[0, 1, 2], [0, 1, 3]]);
    });

    it("accepts arbitrary spacing, exponents and a final omitted endsolid", function () {
        var text = ("solid\r\n" + facet.replace("1 0 0", "+1.0E+00 .0 -0.0"))
            .toUpperCase().replace(/ /g, "  \t");
        expect(parse(text)[0][0][1][0]).toBe(1);
        expect(parse(solid.replace(/\n/g, "\r"))).toEqual([expected]);
        expect(parse(new TextEncoder().encode(solid).buffer)).toEqual([expected]);
    });

    it("gives a byte input hint for a NUL string without a model", function () {
        expect(function () { parse("unrecognized\0data"); }).toThrowError(/bytes/);
    });

    it("rejects numbers that would silently lose an exponent or a non-finite marker", function () {
        ["1.0-101", "1.#INF", "-1.#QNAN"].forEach(function (word) {
            expect(function () { parse(solid.replace("1 0 0", word + " 0 0")); }).toThrowError(/line 5/);
        });
    });

    it("reads nonzero D exponents and rejects decimal commas", function () {
        expect(parse(solid.replace("1 0 0", "1.0d2 -2D-1 0"))[0][0][1]).toEqual([100, -0.2, 0]);
        expect(function () { parse(solid.replace("1 0 0", "0,5 0 0")); }).toThrowError(/line 5/);
    });

    it("keeps small solids separate and welds nearby corners at their own scale", function () {
        var tiny = facet.replace(/1/g, "1e-7");
        expect(parse("solid\n" + tiny + tiny.replace("vertex 0", "vertex -1e-19"))[0][1])
            .toEqual([[0, 1, 2], [0, 1, 2]]);
    });

    it("joins across a grid boundary without losing the first matching vertex", function () {
        var text = "solid\n" + facet.replace("vertex 0", "vertex 3.9e-6") +
            facet.replace("vertex 0", "vertex 4.1e-6") + "endsolid";
        expect(parse(text)[0][1]).toEqual([[0, 1, 2], [0, 1, 2]]);
    });

    it("handles extreme finite coordinates and zero extent", function () {
        var text = solid.replace("1 0 0", "1e308 0 0").replace("0 1 0", "-1e308 0 0");
        expect(parse(text)[0][1]).toEqual([[0, 1, 2]]);
        expect(parse(solid.replace(/1/g, "0"))[0][1]).toEqual([[0, 0, 0]]);
        expect(parse(solid.replace(/1/g, "1e-250"))[0][1]).toEqual([[0, 1, 2]]);
    });

    it("reads little-endian facets with a solid header and respects byte offsets", function () {
        var bytes = new Uint8Array(142);
        bytes.set(new Uint8Array(binary().buffer), 5);
        expect(parse(binary().buffer)).toEqual([expected]);
        expect(parse(bytes.subarray(5, 139))).toEqual([expected]);
    });

    it("ignores binary normals and padding and accepts a zero count", function () {
        var data = binary(), padded = new Uint8Array(136);
        data.setFloat32(84, NaN, true);
        data.setFloat32(88, Infinity, true);
        expect(parse(data.buffer)).toEqual([expected]);
        padded.set(new Uint8Array(data.buffer));
        padded.set([42, 43], 134);
        expect(parse(padded)).toEqual([expected]);
        expect(parse(new ArrayBuffer(84))).toEqual([[[], []]]);
    });

    it("rejects a zero count when a complete binary record follows it", function () {
        var data = binary();
        data.setUint32(80, 0, true);
        expect(function () { parse(data.buffer); }).toThrowError(/byte 80/);
        expect(parse(data.buffer.slice(0, 133))).toEqual([[[], []]]);
    });

    it("reports corrupt binary counts and non-finite fields by offset", function () {
        var data = binary();
        expect(function () { parse(data.buffer.slice(0, 133)); }).toThrowError(/byte 80/);
        data.setUint32(80, 0xffffffff, true);
        expect(function () { parse(data.buffer); }).toThrowError(/byte 80/);
        data.setUint32(80, 1, true);
        data.setFloat32(96, NaN, true);
        expect(function () { parse(data.buffer); }).toThrowError(/byte 96/);
        data.setFloat32(96, Infinity, true);
        expect(function () { parse(data.buffer); }).toThrowError(/byte 96/);
    });

    it("never returns just the valid prefix", function () {
        [solid + "solid\n" + facet.slice(0, -3), solid + "solid x\nfacet\nvertex 0 0 0",
            solid.replace("1 0 0", "1 0"), solid.replace("1 0 0", "Infinity 0 0"),
            solid.replace("1 0 0", "NaN 0 0"),
            solid.replace("1 0 0", "1e500 0 0"),
            solid.replace("1 0 0", "9".repeat(16000) + "x 0 0")].forEach(function (text) {
            expect(function () { parse(text); }).toThrowError(/line [0-9]+/);
        });
    });
});
