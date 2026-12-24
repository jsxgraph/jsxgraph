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

/*global JXG: true, define: true, Float32Array: true */
/*jslint nomen: true, plusplus: true, bitwise: true*/

/**
 * @fileoverview In this file the namespace JXG.Parse3D is defined.
 */
import JXG from "../jxg.js";

// Use a grid to find candidates, then the same distance test and first
// matching vertex as a linear scan. The grid is local to one solid.
function indexSolid(coords, ends) {
    var vertices = [], faces = [], cells = new Map(),
        span = 0, tol, width, i, j, low, high, face;

    for (j = 0; j < 3; j++) {
        low = Infinity;
        high = -Infinity;
        for (i = j; i < coords.length; i += 3) {
            low = Math.min(low, coords[i]);
            high = Math.max(high, coords[i]);
        }
        span = Math.max(span, high - low);
    }
    tol = 1e-6 * Math.min(1, span);
    width = 4 * tol || Number.MIN_VALUE;

    function cell(value) {
        var index = Math.floor(value / width);
        return Number.isFinite(index) ? index : value;
    }

    function key(x, y, z) {
        // Keep large indices distinct when they no longer fit in 32 bits.
        if (Math.max(Math.abs(x), Math.abs(y), Math.abs(z)) > 2147483647) {
            return x + "," + y + "," + z;
        }
        return Math.imul(x, 73856093) ^ Math.imul(y, 19349663) ^ Math.imul(z, 83492791);
    }

    // Insert into every cell within reach. A lookup then visits just one
    // bucket, where candidates are already in order of first appearance.
    function index(x, y, z) {
        var bucket = cells.get(key(cell(x), cell(y), cell(z))), a, b, c, k, p, id;

        if (bucket) {
            for (k of bucket) {
                p = vertices[k];
                if (close(p[0] - x, p[1] - y, p[2] - z)) {
                    return k;
                }
            }
        }
        for (a of neighbours(x)) {
            for (b of neighbours(y)) {
                for (c of neighbours(z)) {
                    id = key(a, b, c);
                    if (!cells.has(id)) {
                        cells.set(id, []);
                    }
                    cells.get(id).push(vertices.length);
                }
            }
        }
        return vertices.push([x, y, z]) - 1;
    }

    function close(x, y, z) {
        // Avoid underflow when squaring distances on microscopic models.
        var distance = tol < 1e-150 ? Math.hypot(x, y, z) : Math.sqrt(x * x + y * y + z * z);
        return distance === 0 || distance < tol;
    }

    // With a cell four tolerances wide the interval spans at most two cells.
    function neighbours(value) {
        var a = cell(value - tol), b = cell(value + tol);
        return a === b ? [a] : [a, b];
    }

    // Text faces end at the supplied offsets. Binary faces always have three corners.
    for (i = 0; i < coords.length; i += 3) {
        if (i === 0 || (ends ? i === ends[faces.length - 1] : i % 9 === 0)) {
            face = [];
            faces.push(face);
        }
        face.push(index(coords[i], coords[i + 1], coords[i + 2]));
    }
    return [vertices, faces];
}

function binarySTL(view, count) {
    var coords = new Float64Array(count * 9), i, j, offset, value, n = 0;

    for (i = 0; i < count; i++) {
        // Skip the twelve normal bytes, including for degenerate triangles.
        offset = 84 + 50 * i + 12;
        for (j = 0; j < 9; j++, offset += 4) {
            value = view.getFloat32(offset, true);
            if (!Number.isFinite(value)) {
                throw new Error("STL byte " + offset + ": non-finite number");
            }
            coords[n++] = value;
        }
    }
    return [indexSolid(coords)];
}

function textSTL(text) {
    var result = [], coords, ends = [], start = -1,
        words = /\S+/g,
        // Allow a compact facet after a name or a normal on the same line.
        name = /.*?(?=$|\s(?:facet\s+(?:normal|outer|vertex)|endsolid)\b)/imy,
        normal = /.*?(?=$|\s(?:vertex|endfacet|facet|endsolid)\b)/imy,
        number = /^[+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:[ed][+-]?\d+)?,?$/i,
        word, pos, j, value;

    function next() {
        var token = words.exec(text);
        pos = token ? token.index : text.length;
        return token ? token[0] : "";
    }

    function fail(message) {
        var line = text.slice(0, pos).split(/\r\n?|[\n\u2028\u2029]/).length;
        throw new Error("STL line " + line + " (offset " + pos + "): " + message);
    }

    function skip(pattern) {
        pattern.lastIndex = words.lastIndex;
        pattern.test(text);
        words.lastIndex = pattern.lastIndex;
    }

    // An omitted endsolid is allowed only between complete facets.
    while (true) {
        word = next().toLowerCase();
        if (start >= 0 && (!word || word === "solid" || word === "endsolid" || word === "facet")) {
            fail("expected endfacet");
        }
        if (!word || word === "solid" || word === "endsolid") {
            if (coords || word === "endsolid") {
                result.push(indexSolid(coords || [], ends));
            }
            if (!word) {
                return result;
            }
            coords = word === "solid" ? [] : null;
            ends = [];
            skip(name);
        } else if (word === "facet") {
            coords = coords || [];
            start = coords.length;
            skip(normal);
        } else if (word === "vertex") {
            if (start < 0) {
                fail("vertex outside facet");
            }
            for (j = 0; j < 3; j++) {
                value = next();
                if (!number.test(value)) {
                    fail("expected number");
                }
                value = parseFloat(value.replace(/d/i, "e"));
                if (!Number.isFinite(value)) {
                    fail("number outside the finite range");
                }
                coords.push(value);
            }
        } else if (word === "endfacet") {
            if (start < 0 || coords.length - start < 9) {
                fail("expected at least three vertices in facet");
            }
            ends.push(coords.length);
            start = -1;
        } else if (word !== "outer" && word !== "loop" && word !== "endloop") {
            // A name or a normal may continue after a line break.
            if (!coords || (start >= 0 && coords.length > start) || /^(?:#|\/\/|;|colou?r)/.test(word)) {
                skip(/.*/y);
            } else {
                skip(start < 0 ? name : normal);
            }
        }
    }
}

/**
 * Namespace JXG.Parse3D. Contains parsers for 3D models like STL.
 * @namespace
 */
JXG.Parse3D = {

    /**
     * Parser for ASCII and binary STL, see https://en.wikipedia.org/wiki/STL_(file_format).
     * STL stands for stereo-lithography.
     *
     * A corner shares the first vertex in its solid at Euclidean distance strictly
     * below 1e-6 times the smaller of 1 and the longest bounding box side of the
     * solid. Exact duplicates always share a vertex. Normals are ignored.
     * Text facets retain all their corners in order, including polygons.
     *
     * @param {String|ArrayBuffer|Uint8Array} input Text or file bytes.
     * @returns {Array} [[vertices, faces], ...] as list of polyhedra. Each entry is the input for a polyhedron3d.
     * @example
     *         const board = JXG.JSXGraph.initBoard(
     *             'jxgbox',
     *             {
     *                 boundingbox: [-8, 8, 8, -8],
     *                 minimizeReflow: 'svg',
     *                 axis: false,
     *                 showNavigation: false,
     *                 zoom: {
     *                     enabled: false
     *                 },
     *                 pan: {
     *                     enabled: false
     *                 }
     *             }
     *         );
     *
     *         var bound = [-1, 2];
     *         var view = board.create(
     *             'view3d',
     *             [[-5, -3], [8, 8],
     *             [bound, bound, bound]],
     *             {
     * 	            axesPosition: 'none',
     *                 projection: 'central',
     *                 trackball: { enabled: true },
     *                 depthOrder: { enabled: true },
     *                 xPlaneRear: { visible: false },
     *                 yPlaneRear: { visible: false },
     *                 zPlaneRear: { fillOpacity: 0.2, visible: true },
     *                 az: {
     *                     slider: {
     *                         visible: true,
     *                         start: 1.54
     *                     }
     *                 }
     *
     *             }
     *         );
     *
     *  // Tetrahedron
     *  var model = `solid m
     *  facet normal 0 0 0
     *    outer loop
     *      vertex 0 0 0
     *      vertex 1 0 0
     *      vertex 1 1 0
     *    endloop
     *   endfacet
     *  facet normal 0 0 0
     *    outer loop
     *      vertex 0 0 0
     *      vertex 1 0 0
     *      vertex 0.5 0.5 1
     *    endloop
     *   endfacet
     *  facet normal 0 0 0
     *    outer loop
     *      vertex 0 0 0
     *      vertex 1 1 0
     *      vertex 0.5 0.5 1
     *    endloop
     *   endfacet
     *  facet normal 0 0 0
     *    outer loop
     *      vertex 1 0 0
     *      vertex 1 1 0
     *      vertex 0.5 0.5 1
     *    endloop
     *   endfacet
     * endsolid m`;
     *
     * var m = JXG.Parse3D.STL(model);
     *
     *  for (let i = 0; i < m.length; i++) {
     *      view.create('polyhedron3d', m[i], {
     *           fillColorArray: [], // ['yellow', 'red', 'green', 'blue'],
     *           layer: 12,
     *           strokeWidth: 0,
     *           shader: {
     *               enabled: true,
     *               type: 'angle',
     *               hue: 0 + 60 * i,
     *               saturation: 90,
     *               minlightness: 60,
     *               maxLightness: 80
     *           },
     *           fillOpacity: 0.8
     *       });
     *   }
     *
     * </pre><div id="JXG8fa8ce22-3613-452f-9775-69588a1c1e34" class="jxgbox" style="width: 300px; height: 300px;"></div>
     * <script type="text/javascript">
     *     (function() {
     *         var board = JXG.JSXGraph.initBoard('JXG8fa8ce22-3613-452f-9775-69588a1c1e34', {
     *                     showcopyright: false, shownavigation: false,
     *                     boundingbox: [-8, 8, 8, -8],
     *                     minimizeReflow: 'svg',
     *                     axis: false,
     *                     showNavigation: false,
     *                     zoom: {
     *                         enabled: false
     *                     },
     *                     pan: {
     *                         enabled: false
     *                     }
     *                 }
     *             );
     *
     *             var bound = [-1, 2]; // Tetrahedron
     *             var view = board.create(
     *                 'view3d',
     *                 [[-5, -3], [8, 8],
     *                 [bound, bound, bound]],
     *                 {
     *     	               axesPosition: 'none',
     *                     projection: 'central',
     *                     trackball: { enabled: true },
     *                     depthOrder: { enabled: true },
     *                     xPlaneRear: { visible: false },
     *                     yPlaneRear: { visible: false },
     *                     zPlaneRear: { fillOpacity: 0.2, visible: true },
     *                     az: {
     *                         slider: {
     *                             visible: true,
     *                             start: 1.54
     *                         }
     *                     }
     *
     *                 }
     *             );
     *
     *   // Tetrahedron
     *   var model = `solid m
     *      facet normal 0 0 0
     *        outer loop
     *          vertex 0 0 0
     *          vertex 1 0 0
     *          vertex 1 1 0
     *        endloop
     *       endfacet
     *      facet normal 0 0 0
     *        outer loop
     *          vertex 0 0 0
     *          vertex 1 0 0
     *          vertex 0.5 0.5 1
     *        endloop
     *       endfacet
     *      facet normal 0 0 0
     *        outer loop
     *          vertex 0 0 0
     *          vertex 1 1 0
     *          vertex 0.5 0.5 1
     *        endloop
     *       endfacet
     *      facet normal 0 0 0
     *        outer loop
     *          vertex 1 0 0
     *          vertex 1 1 0
     *          vertex 0.5 0.5 1
     *        endloop
     *       endfacet
     *     endsolid m`;
     *
     *             var m = JXG.Parse3D.STL(model);
     *
     *  for (let i = 0; i < m.length; i++) {
     *      view.create('polyhedron3d', m[i], {
     *           fillColorArray: [], // ['yellow', 'red', 'green', 'blue'],
     *           layer: 12,
     *           strokeWidth: 0,
     *           shader: {
     *               enabled: true,
     *               type: 'angle',
     *               hue: 0 + 60 * i,
     *               saturation: 90,
     *               minlightness: 60,
     *               maxLightness: 80
     *           },
     *           fillOpacity: 0.8
     *       });
     *   }
     *     })();
     *
     * </script><pre>
     *
     */
    STL: function (input) {
        var view, count, bytes, length;

        if (typeof input === "string") {
            if (input.includes("\0")) {
                throw new Error("STL: NUL at offset " + input.indexOf("\0") + ". Supply binary data as bytes.");
            }
            return textSTL(input);
        }
        if (Object.prototype.toString.call(input) === "[object ArrayBuffer]") {
            bytes = new Uint8Array(input);
        } else if (ArrayBuffer.isView(input) && Object.prototype.toString.call(input) === "[object Uint8Array]") {
            bytes = input;
        } else {
            throw new TypeError("STL: expected a string, ArrayBuffer or Uint8Array");
        }
        if (bytes.length >= 84) {
            view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
            count = view.getUint32(80, true);
            // A binary header can start with "solid". For padded records
            // distinguish binary data from ASCII by the presence of a NUL.
            length = 84 + 50 * count;
            if (length === bytes.length || (length < bytes.length && bytes.includes(0))) {
                return binarySTL(view, count);
            }
        }
        if (bytes.includes(0)) {
            throw new Error("STL byte 80: missing or inconsistent triangle count (" +
                bytes.length + " bytes)");
        }
        return textSTL(new TextDecoder().decode(bytes));
    }
};

export default JXG.Parse3D;
