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
/*global JXG:true, define: true*/

/**
 * Create axes and rear and front walls of the
 * view3d bounding box bbox3D.
 */
import JXG from "../jxg.js";
import Type from "../utils/type.js";
import Mat from "../math/math.js";

/**
 * @class Ticks are used as distance markers on a line in a 3D view.
 * Create 3D ticks for another 3D element.
 *
 * At the time being, the ticks are not connected to the line or axis. The connecting element is simply the
 * parameter point.
 *
 * @pseudo
 * @name Ticks3D
 * @elementclass 3D
 * @augments JXG.Curve
 * @constructor
 * @type Object
 * @throws {Exception} If the element cannot be constructed with the given parent objects an exception is thrown.
 */
/**
 * @jsxgraphsignature Ticks3D
 * `point` is an array of length 3
 * determining the starting point of the grid. `direction1` and `direction2` are arrays of length 3. Here, `direction1` is the direction
 * of the 3D line, `direction2` is the direction of the ticks. `length` is the length of the line.
 *
 * All parameters can be supplied as functions returning an appropriate data type. The ticks follow these functions,
 * but their labels are placed only once, when the element is created.
 *
 * The step width of the ticks is determined by the attribute `ticksDistance`.
 * @param {Point3DLike} point
 * @param {Array|Function} direction1
 * @param {NumberLike} length
 * @param {Array|Function} direction2
 *
 */
JXG.createTicks3D = function (board, parents, attributes) {
    var view = parents[0],
        point = parents[1],
        dir1 = parents[2],
        length = parents[3],
        dir2 = parents[4],
        el, attr;

    attr = Type.copyAttributes(attributes, board.options, 'ticks3d');
    el = view.create("curve", [[], []], attr);
    el.view = view;

    el.point = point;
    el.direction1 = dir1;
    el.len = length;
    el.direction2 = dir2;

    // Evaluate a point or a direction and return its coordinates [x, y, z].
    function evalCoords(val) {
        var i, offset,
            coords = [];

        val = Type.evaluate(val) || [];
        if (Type.isPoint3D(val)) {
            val = val.coords;
        }
        offset = (val.length === 4) ? 1 : 0;    // Homogeneous coordinates
        for (i = 0; i < 3; i++) {
            coords[i] = val[i + offset];
        }

        return coords;
    }

    el.drawLabels = function(attr) {
        var s1 = 0,
            e1 = Type.evaluate(this.len),
            step = this.evalVisProp('ticksdistance'),
            range2 = this.evalVisProp('tickendings'),
            mh =  this.evalVisProp('majorheight'),
            e2,
            l1, l2,
            i,
            u, val, p,
            v1 = evalCoords(this.direction1),
            v2 = evalCoords(this.direction2),
            q = evalCoords(this.point),
            labels = [];

        mh /= Math.sqrt(board.unitX * board.unitY); // Very crude estimation of tick length
        e2 = mh * range2[1] * 2;

        this.dataX = [];
        this.dataY = [];

        l1 = JXG.Math.norm(v1, 3);
        l2 = JXG.Math.norm(v2, 3);
        for (i = 0; i < 3; i++) {
            v1[i] /= l1;
            v2[i] /= l2;
        }

        if (Math.abs(step) < Mat.eps) {
            return;
        }
        // The last tick must not get lost by rounding errors
        for (u = s1; u - step * Mat.eps <= e1; u += step) {
            // Label
            p = [
                q[0] + u * v1[0] + e2 * v2[0],
                q[1] + u * v1[1] + e2 * v2[1],
                q[2] + u * v1[2] + e2 * v2[2]
            ];
            for (i = 0; i < 3; i++) {
                if (v1[i] !== 0) {
                    val = q[i] + u * v1[i];
                }
            }
            labels.push(view.create('text3d', [p, val], attr));
            el.addChild(labels[labels.length - 1]);
        }
        return labels;
    };

    if (el.evalVisProp('drawlabels')) {
        el.labels = el.drawLabels(attr.label);
        if (Type.exists(el.labels)) {
            el.inherits.push(el.labels);
        }
    }

    /**
     * @ignore
     */
    el.updateDataArray = function () {
        var s1 = 0,
            e1 = Type.evaluate(this.len),
            step = this.evalVisProp('ticksdistance'),
            range2 = this.evalVisProp('tickendings'),
            mh =  this.evalVisProp('majorheight'),
            s2, e2,
            l1, l2,
            i,
            u, c2d, p,
            v1 = evalCoords(this.direction1),
            v2 = evalCoords(this.direction2),
            q = evalCoords(this.point);

        mh /= Math.sqrt(board.unitX * board.unitY); // Very crude estimation of tick length
        s2 = mh * (-range2[0]);
        e2 = mh * range2[1];

        this.dataX = [];
        this.dataY = [];

        l1 = JXG.Math.norm(v1, 3);
        l2 = JXG.Math.norm(v2, 3);
        for (i = 0; i < 3; i++) {
            v1[i] /= l1;
            v2[i] /= l2;
        }

        if (Math.abs(step) < Mat.eps) {
            return;
        }
        // The last tick must not get lost by rounding errors
        for (u = s1; u - step * Mat.eps <= e1; u += step) {
            p = [
                q[0] + u * v1[0] + s2 * v2[0],
                q[1] + u * v1[1] + s2 * v2[1],
                q[2] + u * v1[2] + s2 * v2[2]
            ];
            c2d = view.project3DTo2D(p);
            this.dataX.push(c2d[1]);
            this.dataY.push(c2d[2]);
            p = [
                q[0] + u * v1[0] + e2 * v2[0],
                q[1] + u * v1[1] + e2 * v2[1],
                q[2] + u * v1[2] + e2 * v2[2]
            ];
            c2d = view.project3DTo2D(p);
            this.dataX.push(c2d[1]);
            this.dataY.push(c2d[2]);
            this.dataX.push(NaN);
            this.dataY.push(NaN);
        }
    };

    return el;
};

JXG.registerElement("ticks3d", JXG.createTicks3D);
