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
// Preserve the first occurrence, even when two neighbouring cells contain a
// match. Compute the tolerance per solid in its own units. A bucket chain
// stores vertex indices (one-based so that zero denotes an empty bucket).
function indexSolid(coords) {
    var vertices = [], faces = [],
        low = [Infinity, Infinity, Infinity], high = [-Infinity, -Infinity, -Infinity],
        count = coords.length / 3, size = 1, span = 0,
        // A quarter-cell plus rounding at up to 2.5 billion cells.
        // The coordinate comparison below still uses the exact tolerance.
        radius = 0.25001,
        i, j, k, x, y, z, ix, iy, iz, h, next, heads, tol, cell, best, p, face;

    for (i = 0; i < coords.length; i++) {
        j = i % 3;
        low[j] = Math.min(low[j], coords[i]);
        high[j] = Math.max(high[j], coords[i]);
    }
    for (j = 0; j < 3; j++) {
        span = Math.max(span, high[j] - low[j]);
    }
    if (!Number.isFinite(span)) {
        throw new Error("STL: coordinate range overflows at vertex " + count);
    }
    tol = span * 1e-10;
    cell = tol * 4 || Number.MIN_VALUE;
    while (size < count) {
        size *= 2;
    }
    heads = new Uint32Array(size);
    next = new Uint32Array(count);
    for (i = 0; i < coords.length; i += 3) {
        x = (coords[i] - low[0]) / cell;
        y = (coords[i + 1] - low[1]) / cell;
        z = (coords[i + 2] - low[2]) / cell;
        best = vertices.length;
        for (ix = Math.floor(x - radius); ix <= Math.floor(x + radius); ix++) {
            for (iy = Math.floor(y - radius); iy <= Math.floor(y + radius); iy++) {
                for (iz = Math.floor(z - radius); iz <= Math.floor(z + radius); iz++) {
                    h = hash(ix, iy, iz);
                    for (k = heads[h] - 1; k >= 0; k = next[k] - 1) {
                        p = vertices[k];
                        if (k < best && Math.abs(p[0] - coords[i]) <= tol &&
                            Math.abs(p[1] - coords[i + 1]) <= tol &&
                            Math.abs(p[2] - coords[i + 2]) <= tol) {
                            best = k;
                        }
                    }
                }
            }
        }
        if (best === vertices.length) {
            h = hash(Math.floor(x), Math.floor(y), Math.floor(z));
            next[best] = heads[h];
            heads[h] = best + 1;
            vertices.push([coords[i], coords[i + 1], coords[i + 2]]);
        }
        if (i % 9 === 0) {
            face = [];
            faces.push(face);
        }
        face.push(best);
    }
    return [vertices, faces];

    function hash(a, b, c) {
        var value = Math.imul(a, 73856093) ^ Math.imul(b, 19349663) ^ Math.imul(c, 83492791);
        return (value ^ (value >>> 16)) & (size - 1);
    }
}

function binarySTL(view, count) {
    var coords = new Float64Array(count * 9), i, j, offset, value, n = 0;

    if (!count) {
        throw new Error("STL byte 80: empty solid");
    }
    for (i = 0; i < count; i++) {
        offset = 84 + 50 * i;
        for (j = 0; j < 12; j++, offset += 4) {
            value = view.getFloat32(offset, true);
            if (!Number.isFinite(value)) {
                throw new Error("STL byte " + offset + ": non-finite number");
            }
            // Check but discard the supplied normal. Keep the original winding.
            if (j >= 3) {
                coords[n++] = value;
            }
        }
    }
    return [indexSolid(coords)];
}

function textSTL(text) {
    var result = [], coords, i, pos = 0, start, trailer, boundary,
        space = /\s*/y,
        number = /[+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:e[+-]?\d+)?(?=\s|$)/iy,
        // Solid names are normally line-delimited. Also recognise a facet or
        // its normal on the same line, without swallowing a complete facet.
        name = /[^\r\n\u2028\u2029]*?(?=\r|\n|\u2028|\u2029|$|\sfacet\s+normal(?=\s|$))/iy;

    function fail(message) {
        var line = text.slice(0, pos).split(/\r\n?|[\n\u2028\u2029]/).length;
        throw new Error("STL line " + line + " (offset " + pos + "): " + message);
    }

    function take(pattern) {
        pattern.lastIndex = pos;
        if (!pattern.test(text)) {
            return false;
        }
        pos = pattern.lastIndex;
        return true;
    }

    function expectWord(pattern, word) {
        take(space);
        if (!take(pattern)) {
            fail("expected " + word);
        }
    }

    function vector(store) {
        var j, start, value;
        for (j = 0; j < 3; j++) {
            take(space);
            start = pos;
            if (!take(number)) {
                fail("expected number");
            }
            value = Number(text.slice(start, pos));
            if (!Number.isFinite(value) ||
                (value === 0 && /[1-9]/.test(text.slice(start, pos).split(/e/i)[0]))) {
                fail("number outside the finite range");
            }
            if (store) {
                coords.push(value);
            }
        }
    }

    do {
        expectWord(/solid(?=\s|$)/iy, "solid");
        take(name);
        coords = [];
        take(space);
        while (take(/facet(?=\s)/iy)) {
            expectWord(/normal(?=\s)/iy, "normal");
            vector(false);
            expectWord(/outer\s+loop(?=\s)/iy, "outer loop");
            for (i = 0; i < 3; i++) {
                expectWord(/vertex(?=\s)/iy, "vertex");
                vector(true);
            }
            expectWord(/endloop(?=\s)/iy, "endloop");
            expectWord(/endfacet(?=\s|$)/iy, "endfacet");
            take(space);
        }
        if (coords.length === 0) {
            fail("expected a facet");
        }
        if (take(/endsolid(?=\s|$)/iy)) {
            start = pos;
            take(name);
            // When two solids share a line, the next facet marks the end
            // of the names. "solid" can itself be part of a name.
            take(space);
            if (take(/(?=facet\s)/iy)) {
                trailer = text.slice(start, pos);
                boundary = trailer.search(/\ssolid(?=\s|$)/i);
                if (boundary < 0) {
                    fail("facet after endsolid");
                }
                pos = start + boundary;
            }
            take(space);
        } else if (pos < text.length && !take(/(?=solid\s)/iy)) {
            fail("expected facet or endsolid");
        }
        result.push(indexSolid(coords));
    } while (pos < text.length);
    return result;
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
     * @param {String|ArrayBuffer|Uint8Array} input Text or file bytes. Equal corners within
     * 1e-10 of the longest bounding box side on each axis share the first vertex.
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
        var view, count, bytes;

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
            if (84 + 50 * count === bytes.length) {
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
