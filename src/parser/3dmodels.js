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

// // Use a grid to find candidates, then the same distance test and first
// // matching vertex as a linear scan. The grid is local to one solid.
// function indexSolid(coords, starts, extra) {
//     var vertices = [], faces = [], cells = new Map(),
//         span = 0, tol, width, i, j, low, high, face, end,
//         count = starts ? starts.length : coords.length / 9;

//     for (j = 0; j < 3; j++) {
//         low = Infinity;
//         high = -Infinity;
//         for (i = j; i < coords.length; i += 3) {
//             low = Math.min(low, coords[i]);
//             high = Math.max(high, coords[i]);
//         }
//         span = Math.max(span, high - low);
//     }
//     tol = 1e-6 * Math.min(1, span);
//     width = 4 * tol || Number.MIN_VALUE;

//     function cell(value) {
//         var index = Math.floor(value / width);
//         return Number.isFinite(index) ? index : value;
//     }

//     function key(x, y, z) {
//         // Collisions only add candidates. The distance still decides.
//         return Math.imul(x, 73856093) ^ Math.imul(y, 19349663) ^ Math.imul(z, 83492791);
//     }

//     // Insert into every cell within reach. A lookup then visits just one
//     // bucket, where candidates are already in order of first appearance.
//     function index(offset) {
//         var x = coords[offset], y = coords[offset + 1], z = coords[offset + 2],
//             bucket = cells.get(key(cell(x), cell(y), cell(z))), a, b, c, k, p, id;

//         if (bucket) {
//             for (k of bucket) {
//                 p = vertices[k];
//                 if (close(p[0] - x, p[1] - y, p[2] - z)) {
//                     return k;
//                 }
//             }
//         }
//         for (a of neighbours(x)) {
//             for (b of neighbours(y)) {
//                 for (c of neighbours(z)) {
//                     id = key(a, b, c);
//                     if (!cells.has(id)) {
//                         cells.set(id, []);
//                     }
//                     cells.get(id).push(vertices.length);
//                 }
//             }
//         }
//         return vertices.push((extra && extra.get(offset)) || [x, y, z]) - 1;
//     }

//     function close(x, y, z) {
//         // Avoid underflow when squaring distances on microscopic models.
//         var distance = tol < 1e-150 ? Math.hypot(x, y, z) : Math.sqrt(x * x + y * y + z * z);
//         return distance === 0 || distance < tol;
//     }

//     // With a cell four tolerances wide the interval spans at most two cells.
//     function neighbours(value) {
//         var a = cell(value - tol), b = cell(value + tol);
//         return a === b ? [a] : [a, b];
//     }

//     // Repeated offsets preserve empty faces. Binary facets always have three vertices.
//     for (i = 0; i < count; i++) {
//         face = [];
//         end = starts ? (i + 1 < count ? starts[i + 1] : coords.length) : (i + 1) * 9;
//         for (j = starts ? starts[i] : i * 9; j < end; j += 3) {
//             face.push(index(j));
//         }
//         faces.push(face);
//     }
//     return [vertices, faces];
// }


// function textSTL(text) {
//     var result = [], coords = [], starts = [], extra = new Map(),
//         pending = false, inFacet = false,
//         line, fields, values, word, value, i, j, end, lineNo = 0;

//     function fail(message) {
//         throw new Error("STL line " + lineNo + " (offset " + i + "): " + message);
//     }

//     // In a lower-case file, "Solid of revolution" and "Vertex count" can
//     // be descriptions. Only fold case when there are no lower-case vertices.
//     if (!text.includes("\n")) {
//         text = text.replace(/\r/g, "\n");
//     }
//     if (!/(?:^|\n)[^\S\n]*vertex/.test(text)) {
//         text = text.toLowerCase();
//     }

//     for (i = 0; i < text.length; i = end + 1) {
//         end = text.indexOf("\n", i);
//         if (end < 0) {
//             end = text.length;
//         }
//         line = text.slice(i, end).trim();
//         lineNo++;
//         if (line.startsWith("solid")) {
//             if (pending) {
//                 result.push(indexSolid(coords, starts, extra));
//             }
//             coords = [];
//             starts = [];
//             extra = new Map();
//             pending = inFacet = false;
//         } else if (line.startsWith("endsolid")) {
//             result.push(indexSolid(coords, starts, extra));
//             pending = inFacet = false;
//         } else if (line.startsWith("facet")) {
//             starts.push(coords.length);
//             pending = inFacet = true;
//         } else if (line.startsWith("endfacet")) {
//             inFacet = false;
//         } else if (line.startsWith("vertex")) {
//             if (!starts.length) {
//                 fail("vertex outside facet");
//             }
//             fields = line.split(/\s+/);
//             for (j = 1; j <= 3; j++) {
//                 word = fields[j] || "";
//                 value = parseFloat(word.replace(/d/i, "e"));
//                 // Allow unit suffixes and punctuation, but do not silently
//                 // truncate a decimal comma, a non-finite value or a missing E.
//                 if (!Number.isFinite(value) || /,\d|\.#(?:inf|ind|[qs]?nan)|[\d.][+-]\d/i.test(word)) {
//                     fail("expected three finite coordinates");
//                 }
//                 coords.push(value);
//             }
//             // Preserve extra numeric fields of the first occurrence as on
//             // older files. Only xyz participates in the distance test.
//             if (fields.length > 4) {
//                 values = fields.slice(4).map(parseFloat);
//                 if (values.every(Number.isFinite)) {
//                     extra.set(coords.length - 3, coords.slice(-3).concat(values));
//                 }
//             }
//         }
//     }
//     if (inFacet) {
//         i = text.length;
//         fail("incomplete facet");
//     }
//     if (pending) {
//         result.push(indexSolid(coords, starts, extra));
//     }
//     if (!result.length && text.includes("\0")) {
//         throw new Error("STL: no solid found. Supply binary data as bytes.");
//     }
//     return result;
// }

/**
 * Namespace JXG.Parse3D. Contains parsers for 3D models like STL.
 * @namespace
 */
JXG.Parse3D = {

    /**
     * Use a grid to find candidates, then the same distance test and first
     * matching vertex as a linear scan. The grid is local to one solid.
     *
     * @param {Array} coords
     * @param {Array} starts
     * @param {Map} extra
     * @returns {Array} [vertices, faces] array consisting of lists of vertices and faces
     * @private
     */
    indexSolid: function (coords, starts, extra) {
        var vertices = [],
            faces = [],
            cells = new Map(),
            span = 0,
            tol, width, i, j, low, high, face, end,
            count = starts ? starts.length : coords.length / 9,

            /**
             * @ignore
             */
            cell = function (value) {
                var index = Math.floor(value / width);
                return Number.isFinite(index) ? index : value;
            },
            /**
             * @ignore
             */
            key = function(x, y, z) {
                // Collisions only add candidates. The distance still decides.
                return Math.imul(x, 73856093) ^ Math.imul(y, 19349663) ^ Math.imul(z, 83492791);
            },

            /**
             * Insert into every cell within reach. A lookup then visits just one
             * bucket, where candidates are already in order of first appearance.
             * @ignore
             */
            index = function(offset) {
                var x = coords[offset],
                    y = coords[offset + 1],
                    z = coords[offset + 2],
                    bucket = cells.get(key(cell(x), cell(y), cell(z))),
                    a, b, c, k, p, id;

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
                return vertices.push((extra && extra.get(offset)) || [x, y, z]) - 1;
            },
            /**
             * @ignore
             */
            close = function(x, y, z) {
                // Avoid underflow when squaring distances on microscopic models.
                var distance = tol < 1e-150 ? Math.hypot(x, y, z) : Math.sqrt(x * x + y * y + z * z);
                return distance === 0 || distance < tol;
            },
            /**
             * With a cell four tolerances wide the interval spans at most two cells.
             * @ignore
             */
            neighbours = function (value) {
                var a = cell(value - tol), b = cell(value + tol);
                return a === b ? [a] : [a, b];
            };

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

        // Repeated offsets preserve empty faces. Binary facets always have three vertices.
        for (i = 0; i < count; i++) {
            face = [];
            end = starts ? (i + 1 < count ? starts[i + 1] : coords.length) : (i + 1) * 9;
            for (j = starts ? starts[i] : i * 9; j < end; j += 3) {
                face.push(index(j));
            }
            faces.push(face);
        }
        return [vertices, faces];
    },

    /**
     * Parser for binary STL.
     *
     * @param {DataView} view
     * @param {Number} count Integer number determined by `view.getUint32(80, true)`
     * @returns {Array} [[vertices, faces], ...] as list of polyhedra. Each entry is the input for a polyhedron3d.
     * @see JXG.Parse3D.STL
     * @private
     */
    binarySTL: function (view, count) {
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
        return [this.indexSolid(coords)];
    },

    /**
     * Parser for ASCII STL.
     * @param {String} text String containing STL data
     * @returns {Array} [[vertices, faces], ...] as list of polyhedra. Each entry is the input for a polyhedron3d.
     * @see JXG.Parse3D.STL
     * @private
     */
    textSTL: function (text) {
        var result = [],
            coords = [],
            starts = [],
            extra = new Map(),
            pending = false,
            inFacet = false,
            line, fields, values, word, value, i, j, end,
            lineNo = 0;

        function fail(message) {
            throw new Error("STL line " + lineNo + " (offset " + i + "): " + message);
        }

        // In a lower-case file, "Solid of revolution" and "Vertex count" can
        // be descriptions. Only fold case when there are no lower-case vertices.
        if (!text.includes("\n")) {
            text = text.replace(/\r/g, "\n");
        }
        if (!/(?:^|\n)[^\S\n]*vertex/.test(text)) {
            text = text.toLowerCase();
        }

        for (i = 0; i < text.length; i = end + 1) {
            end = text.indexOf("\n", i);
            if (end < 0) {
                end = text.length;
            }
            line = text.slice(i, end).trim();
            lineNo++;
            if (line.startsWith("solid")) {
                if (pending) {
                    result.push(this.indexSolid(coords, starts, extra));
                }
                coords = [];
                starts = [];
                extra = new Map();
                pending = inFacet = false;
            } else if (line.startsWith("endsolid")) {
                result.push(this.indexSolid(coords, starts, extra));
                pending = inFacet = false;
            } else if (line.startsWith("facet")) {
                starts.push(coords.length);
                pending = inFacet = true;
            } else if (line.startsWith("endfacet")) {
                inFacet = false;
            } else if (line.startsWith("vertex")) {
                if (!starts.length) {
                    fail("vertex outside facet");
                }
                fields = line.split(/\s+/);
                for (j = 1; j <= 3; j++) {
                    word = fields[j] || "";
                    value = parseFloat(word.replace(/d/i, "e"));
                    // Allow unit suffixes and punctuation, but do not silently
                    // truncate a decimal comma, a non-finite value or a missing E.
                    if (!Number.isFinite(value) || /,\d|\.#(?:inf|ind|[qs]?nan)|[\d.][+-]\d/i.test(word)) {
                        fail("expected three finite coordinates");
                    }
                    coords.push(value);
                }
                // Preserve extra numeric fields of the first occurrence as on
                // older files. Only xyz participates in the distance test.
                if (fields.length > 4) {
                    values = fields.slice(4).map(parseFloat);
                    if (values.every(Number.isFinite)) {
                        extra.set(coords.length - 3, coords.slice(-3).concat(values));
                    }
                }
            }
        }
        if (inFacet) {
            i = text.length;
            fail("incomplete facet");
        }
        if (pending) {
            result.push(this.indexSolid(coords, starts, extra));
        }
        if (!result.length && text.includes("\0")) {
            throw new Error("STL: no solid found. Supply binary data as bytes.");
        }
        return result;
    },

    /**
     * Parser for ASCII and binary STL, see https://en.wikipedia.org/wiki/STL_(file_format).
     * STL stands for stereo-lithography.
     *
     * A corner shares the first vertex in its solid at Euclidean distance strictly
     * below 1e-6 times the smaller of 1 and the longest bounding box side of the
     * solid. Exact duplicates always share a vertex. Normals are ignored.
     * Text records start on separate lines. Solid names and comments may contain
     * keywords. Each facet keeps its corners in order, including the point
     * and edge faces written by Polyhedron3D.toSTL.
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
            return this.textSTL(input);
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
            if (count === 0 && bytes.length >= 134) {
                throw new Error("STL byte 80: zero count followed by triangle data");
            }
            if (length === bytes.length || (length < bytes.length && bytes.includes(0))) {
                return this.binarySTL(view, count);
            }
        }
        if (bytes.includes(0)) {
            throw new Error("STL byte 80: missing or inconsistent triangle count (" +
                bytes.length + " bytes)");
        }
        return this.textSTL(new TextDecoder().decode(bytes));
    }
};

export default JXG.Parse3D;
