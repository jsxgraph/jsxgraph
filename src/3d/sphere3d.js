/*
    Copyright 2008-2026
        Matthias Ehmann,
        Aaron Fenyes,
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

import JXG from "../jxg.js";
import Const from "../base/constants.js";
import Type from "../utils/type.js";
import Mat from "../math/math.js";
import Stat from "../math/statistics.js";
import Geometry from "../math/geometry.js";

/**
 * A sphere consists of all points with a given distance from a given point.
 * The given point is called the center, and the given distance is called the radius.
 * A sphere can be constructed by providing a center and a point on the sphere or a center and a radius (given as a number or function).
 * @class Creates a new 3D sphere object. Do not use this constructor to create a 3D sphere. Use {@link JXG.View3D#create} with
 * type {@link Sphere3D} instead.
 * @augments JXG.GeometryElement3D
 * @augments JXG.GeometryElement
 * @param {JXG.View3D} view The 3D view the sphere is drawn on.
 * @param {String} method Can be:
 * - `'twoPoints'` The sphere is defined by its center and a point on the sphere.
 * - `'pointRadius'` The sphere is defined by its center and its radius in user units.
 *
 * The parameters `p1`, `p2` and `radius` must be set according to this method parameter.
 * @param {Point3D} par1 The center of the sphere.
 * @param {Point3D} par2 Can be:
 * - A point on the sphere (if the construction method is `'twoPoints'`)
 * - A number or function (if the construction method is `'pointRadius'`)
 * @param {Object} attributes An object containing visual properties like in {@link JXG.Options#point3d} and
 * {@link JXG.Options#elements}, and optional a name and an id.
 * @see JXG.Board#generateName
 */
JXG.Sphere3D = function (view, method, par1, par2, attributes) {
    this.constructor(view.board, attributes, Const.OBJECT_TYPE_SPHERE3D, Const.OBJECT_CLASS_3D);
    this.constructor3D(view, 'sphere3d');

    this.board.finalizeAdding(this);

    /**
     * The construction method.
     * Can be:
     *
     * - `'twoPoints'` - The sphere is defined by its center and a point on the sphere.
     * - `'pointRadius'` - The sphere is defined by its center and its radius in user units.
     *
     * @type String
     * @see JXG.Sphere3D#center
     * @see JXG.Sphere3D#point2
     */
    this.method = method;

    /**
     * The sphere's center. Do not set this parameter directly, as that will break JSXGraph's update system.
     * @type JXG.Point3D
     */
    this.center = this.board.select(par1);

    /**
     * A point on the sphere; only set if the construction method is 'twoPoints'. Do not set this parameter directly, as that will break JSXGraph's update system.
     * @type JXG.Point3D
     * @see JXG.Sphere3D#method
     */
    this.point2 = null;

    this.points = [];

    /**
     * The 2D representation of the element.
     * @type GeometryElement
     */
    this.element2D = null;

    /**
     * Elements supporting the 2D representation.
     * @type Array
     * @private
     */
    this.aux2D = [];

    /**
     * The type of projection (`'parallel'` or `'central'`) that the sphere is currently drawn in.
     * @type String
     */
    this.projectionType = view.projectionType;

    if (method === 'twoPoints') {
        this.point2 = this.board.select(par2);
        this.radius = this.Radius();
    } else if (method === 'pointRadius') {
        // Converts JessieCode syntax into JavaScript syntax and generally ensures that the radius is a function
        this.updateRadius = Type.createFunction(par2, this.board);
        // First evaluation of the radius function
        this.updateRadius();
        this.addParentsFromJCFunctions([this.updateRadius]);
    }

    if (Type.exists(this.center._is_new)) {
        this.addChild(this.center);
        delete this.center._is_new;
    } else {
        this.center.addChild(this);
    }

    if (method === 'twoPoints') {
        if (Type.exists(this.point2._is_new)) {
            this.addChild(this.point2);
            delete this.point2._is_new;
        } else {
            this.point2.addChild(this);
        }
    }
};

JXG.Sphere3D.prototype = new JXG.GeometryElement();

Type.copyPrototypeMethods(JXG.Sphere3D, JXG.GeometryElement3D, 'constructor3D');
Type.copyMethodMap(JXG.Sphere3D, {
    center: "center",
    point2: "point2",
    Radius: "Radius"
});

JXG.extend(
    JXG.Sphere3D.prototype,
    /** @lends JXG.Sphere3D.prototype */ {

        /**
         * Returns the x-coordinate of the sphere given as parametric surface for parameters `u` and `v`.
         * @param {Number} u
         * @param {Number} v
         * @returns {Number} x-coordinate
         */
        X: function(u, v) {
            var r = this.Radius();
            return this.center.X() + r * Math.sin(u) * Math.cos(v);
        },

        /**
         * Returns the y-coordinate of the sphere given as parametric surface for parameters `u` and `v`.
         * @param {Number} u
         * @param {Number} v
         * @returns {Number} y-coordinate
         */
        Y: function(u, v) {
            var r = this.Radius();
            return this.center.Y() + r * Math.sin(u) * Math.sin(v);
        },

        /**
         * Returns the z-coordinate of the sphere given as parametric surface for parameters `u` and `v`.
         * @param {Number} u
         * @param {Number} v
         * @returns {Number} z-coordinate
         */
        Z: function(u, v) {
            var r = this.Radius();
            return this.center.Z() + r * Math.cos(u);
        },

        /**
         * The parameter range of `u`
         * @type {Array}
         */
        range_u: [0, 2 * Math.PI],

        /**
         * The parameter range of `v`
         * @type {Array}
         */
        range_v: [0, Math.PI],

        update: function () {
            this.projectionType = this.view.projectionType;
            return this;
        },

        updateRenderer: function () {
            this.needsUpdate = false;
            return this;
        },

        /**
         * Set a new radius, then update the board.
         * @param {String|Number|function} r A string, function or number describing the new radius
         * @returns {JXG.Sphere3D} Reference to this sphere
         */
        setRadius: function (r) {
            this.updateRadius = Type.createFunction(r, this.board);
            this.addParentsFromJCFunctions([this.updateRadius]);
            this.board.update();

            return this;
        },

        /**
         * Calculates the radius of the circle.
         * @param {String|Number|function} [value] Set new radius
         * @returns {Number} The radius of the circle
         */
        Radius: function (value) {
            if (Type.exists(value)) {
                this.setRadius(value);
                return this.Radius();
            }

            if (this.method === 'twoPoints') {
                if (!this.center.testIfFinite() || !this.point2.testIfFinite()) {
                    return NaN;
                }

                return this.center.distance(this.point2);
            }

            if (this.method === 'pointRadius') {
                return Math.abs(this.updateRadius());
            }

            return NaN;
        },

        /**
         * The central projection of a sphere is an ellipse. The front and back
         * points of the sphere -- that is, the points closest to and furthest
         * from the screen -- project to the foci of the ellipse.
         *
         * To see this, look at the cone tangent to the sphere whose tip is at
         * the camera. The image of the sphere is the ellipse where this cone
         * intersects the screen. By acting on the sphere with scalings centered
         * on the camera, you can send it to either of the Dandelin spheres that
         * touch the screen at the foci of the image ellipse.
         *
         * This factory method produces two functions, `focusFn(-1)` and
         * `focusFn(1)`, that evaluate to the projections of the front and back
         * points of the sphere, respectively.
         *
         * The parallel projection of a sphere is a cicle. We use an ellipse curve
         * for this projection, too. The two focii now coincide with the center of
         * the sphere. The 2D radius point is defined by the projection of the center
         * and the projected radius.
         *
         * If the scales of the view in x- and y-direction differ, the ellipse is stretched and the images
         * p and q of the front and back points are not its foci. Multiplying y by the ratio k of the scales
         * undoes this. Let a and b be the semi-axes there and m = (p + q) / 2. Then, the foci are m - f and
         * m + f, where f^2 = (q - m)^2 + b^2 * (1 - 1 / k^2) if the vectors are read as complex numbers.
         * @param {Number} sgn Expecst -1 or 1 for the two focus points
         * @returns {Array} 2D coordinates of the projected focus point
         *
         */
        focusFn: function (sgn) {
            var that = this,
                vertex = this.innerVertexFn(),
                // Image of the center, shifted by s along the axis of the camera
                image = function (s) {
                    return that.view.project3DTo2D(
                        Mat.axpy(s, that.view.matrix3DRot[3], [1, that.center.X(), that.center.Y(), that.center.Z()])
                    );
                };

            return function () {
                var view = that.view,
                    box = view.bbox3D,
                    isCentral = view.projectionType === 'central',
                    // Parallel projection: r === 0, both images coincide with the image of the center
                    r = isCentral ? that.Radius() : 0,
                    p = image(-r),
                    q = image(r),
                    v = vertex(),
                    x = (q[1] - p[1]) * 0.5,
                    y = (q[2] - p[2]) * 0.5,
                    k = view.size[0] / view.size[1] *
                        (isCentral ? 1 : (box[1][1] - box[1][0]) / (box[0][1] - box[0][0])),
                    a = (Mat.hypot(v[1] - p[1], k * (v[2] - p[2])) + Mat.hypot(v[1] - q[1], k * (v[2] - q[2]))) * 0.5,
                    e = (a * a - x * x - k * k * y * y) * (1 - 1 / (k * k)),
                    re = x * x - y * y + e,
                    im = 2 * x * y,
                    phi = Math.atan2(im, re) * 0.5,
                    // f is one of two square roots. It points from m to q in round views and if p and q are far apart.
                    // Otherwise, that would swap the foci while the view is turned. So, f points to the right (k > 1)
                    // or upwards (k < 1), along the long axis.
                    swap = x * x + y * y > Math.abs(e) ? x < 0 : k < 1 && phi < 0,
                    f = (swap ? -sgn : sgn) * Math.sqrt(Mat.hypot(re, im));

                return [p[1] + x + f * Math.cos(phi), p[2] + y + f * Math.sin(phi)];
            };
        },

        /**
         * Compute the ellipse vertex for the current projection.
         * @returns {Array} 2D coordinates of the projected 3rd point that is on the ellipse.
         */
        innerVertexFn: function () {
            var that = this;

            return function () {
                var view = that.view,
                    p = view.worldToFocal(that.center.coords, false),
                    distOffAxis = Mat.hypot(p[0], p[1]),
                    cam = view.boxToCam,
                    r = that.Radius(),
                    c, bs,
                    angleOffAxis = Math.atan(-distOffAxis / p[2]),
                    steepness = Math.acos(r / Mat.norm(p)),
                    lean = angleOffAxis + steepness,
                    cos_lean = Math.cos(lean),
                    sin_lean = Math.sin(lean),
                    inward;

                // Do parallel projection
                if (that.view.projectionType !== 'central') {
                    bs = view.bbox3D[0][1] - view.bbox3D[0][0];
                    // Point projection also multiplies by getCameraDistance().
                    // Size over the box alone left this circle behind when setView grew the solid.
                    r *= view.size[0] / bs * view.getCameraDistance();

                    c = view.project3DTo2D([
                            that.center.X(),
                            that.center.Y(),
                            that.center.Z()
                        ]);
                    c[1] += r;

                    return c;
                }

                // Do central projection
                if (distOffAxis > 1e-8) {
                    // if the center of the sphere isn't too close to the camera
                    // axis, find the direction in plane of the screen that
                    // points from the center of the sphere toward the camera
                    // axis
                    inward = [
                        -(p[0] * cam[1][1] + p[1] * cam[2][1]) / distOffAxis,
                        -(p[0] * cam[1][2] + p[1] * cam[2][2]) / distOffAxis,
                        -(p[0] * cam[1][3] + p[1] * cam[2][3]) / distOffAxis
                    ];
                } else {
                    // if the center of the sphere is very close to the camera
                    // axis, choose an arbitrary unit vector in the plane of the
                    // screen
                    inward = [cam[1][1], cam[1][2], cam[1][3]];
                }
                return view.project3DTo2D([
                    that.center.X() + r * (sin_lean * inward[0] + cos_lean * cam[3][1]),
                    that.center.Y() + r * (sin_lean * inward[1] + cos_lean * cam[3][2]),
                    that.center.Z() + r * (sin_lean * inward[2] + cos_lean * cam[3][3])
                ]);
            };
        },

        /**
         * Create 2D helper points and an ellipse to visualize the `sphere3d`.
         * Handles central and parallel projection simultaneously.
         *
         * This is done only once at creation time.
         *
         * @param {object} attr Attributes for the sphere objects
         */
        buildProjection: function (attr) {
            var view = this.view,
                auxStyle = { visible: false, withLabel: false },
                frontFocus = view.create('point', this.focusFn(-1), auxStyle),
                backFocus = view.create('point', this.focusFn(1), auxStyle),
                innerVertex = view.create('point', this.innerVertexFn(view), auxStyle);

            this.aux2D = [frontFocus, backFocus, innerVertex];
            this.addChild(frontFocus);
            this.addChild(backFocus);
            this.addChild(innerVertex);
            this.element2D = view.create('ellipse', this.aux2D, attr === undefined ? this.visProp : attr);

            // attach the new 2D representation to the scene tree
            this.addChild(this.element2D);
            this.inherits.push(this.element2D);
            this.element2D.view = this.view;
            this.element2D.dump = false;
        },

        // Already documented in element3d.js
        projectCoords: function(p, params) {
            var r = this.Radius(),
                c = this.center.coords,
                d = Geometry.distance(c, p, 4),
                v = Stat.subtract(p, c),
                sign;

            if (d === 0) {
                // p is at the center, take an arbitrary point on sphere
                params[0] = Math.PI / 2;
                params[1] = 0;
                return [1, c[1] + r, c[2], c[3]];
            }
            if (r === 0) {
                params[0] = 0;
                params[1] = 0;
                return this.center.coords;
            }

            d = r / d;
            v[1] *= d;
            v[2] *= d;
            v[3] *= d;

            // Keep the azimuth in [0, pi) by giving the xy radius a sign.
            sign = (v[2] < 0 || (v[2] === 0 && v[1] < 0)) ? -1 : 1;
            params[1] = Math.atan2(sign * v[2], sign * v[1]);
            params[0] = Math.atan2(sign * Mat.hypot(v[1], v[2]), v[3]);
            params[0] += (params[0] < 0) ? 2 * Math.PI : 0;

            return [1, c[1] + v[1], c[2] + v[2], c[3] + v[3]];
        },

        // Already documented in element3d.js
        projectScreenCoords: function (pScr, params, cyclic) {
            var m = this.view.matrix3D,
                c = this.center.coords,
                r = this.Radius(),
                x, y, dir, depth, foot, offset, h2, t, previous;

            // The two screen coordinates define planes whose intersection is the viewing ray.
            if (this.view.projectionType === 'central') {
                m = Mat.matMatMult(this.view.viewPortTransform, m.slice(0, 3));
            }
            x = Mat.axpy(-pScr[0], m[0], m[1]);
            y = Mat.axpy(-pScr[1], m[0], m[2]);
            dir = Mat.crossProduct(x.slice(1), y.slice(1));
            dir.unshift(0);

            // Intersect the ray with the perpendicular plane through the sphere center.
            depth = Mat.innerProduct(dir, c);
            foot = Geometry.meet3Planes(x, -x[0], y, -y[0], dir, depth);
            offset = Stat.subtract(foot, c);
            h2 = r * r - Mat.innerProduct(offset, offset);
            if (!(h2 >= 0)) {
                // Outside the silhouette, minimize the distance on screen as before.
                return Geometry.projectScreenCoordsToParametric(pScr, this, params, cyclic);
            }

            // Pick the intersection closest to the previous glider position.
            previous = [1, this.X.apply(this, params), this.Y.apply(this, params), this.Z.apply(this, params)];
            t = Math.sqrt(h2 / Mat.innerProduct(dir, dir));
            if (Mat.innerProduct(dir, previous) < depth) {
                t = -t;
            }
            return this.projectCoords(Mat.axpy(t, dir, foot), params);
        }
    }
);

/**
 * @class A sphere in a 3D view.
 * A sphere consists of all points with a given distance from a given point.
 * The given point is called the center, and the given distance is called the radius.
 * A sphere can be constructed by providing a center and a point on the sphere or a center and a radius (given as a number or function).
 * If the radius is a negative value, its absolute value is taken.
 *
 * @pseudo
 * @name Sphere3D
 * @elementclass 3D
 * @augments JXG.Sphere3D
 * @constructor
 * @type JXG.Sphere3D
 * @throws {Exception} If the element cannot be constructed with the given parent objects an exception is thrown.
 */
/**
 * @jsxgraphsignature Sphere3D
 * @param {Point3DLike} center
 * @param {NumberLike} radius If the radius is supplied as number or the output of a function, its absolute value is taken.
 *
 */
/**
 * @jsxgraphsignature Sphere3D
 * @param {Point3DLike} center
 * @param {NumberLike} point Point on sphere defining the radius.
 *
 * @example
 * var view = board.create(
 *     'view3d',
 *     [[-6, -3], [8, 8],
 *     [[0, 3], [0, 3], [0, 3]]],
 *     {
 *         xPlaneRear: {fillOpacity: 0.2, gradient: null},
 *         yPlaneRear: {fillOpacity: 0.2, gradient: null},
 *         zPlaneRear: {fillOpacity: 0.2, gradient: null}
 *     }
 * );
 *
 * // Two points
 * var center = view.create(
 *     'point3d',
 *     [1.5, 1.5, 1.5],
 *     {
 *         withLabel: false,
 *         size: 5,
 *    }
 * );
 * var point = view.create(
 *     'point3d',
 *     [2, 1.5, 1.5],
 *     {
 *         withLabel: false,
 *         size: 5
 *    }
 * );
 *
 * // Sphere
 * var sphere = view.create(
 *     'sphere3d',
 *     [center, point],
 *     {}
 * );
 *
 * </pre><div id="JXG5969b83c-db67-4e62-9702-d0440e5fe2c1" class="jxgbox" style="width: 300px; height: 300px;"></div>
 * <script type="text/javascript">
 *     (function() {
 *         var board = JXG.JSXGraph.initBoard('JXG5969b83c-db67-4e62-9702-d0440e5fe2c1',
 *             {boundingbox: [-8, 8, 8,-8], axis: false, pan: {enabled: false}, showcopyright: false, shownavigation: false});
 *         var view = board.create(
 *             'view3d',
 *             [[-6, -3], [8, 8],
 *             [[0, 3], [0, 3], [0, 3]]],
 *             {
 *                 xPlaneRear: {fillOpacity: 0.2, gradient: null},
 *                 yPlaneRear: {fillOpacity: 0.2, gradient: null},
 *                 zPlaneRear: {fillOpacity: 0.2, gradient: null}
 *             }
 *         );
 *
 *         // Two points
 *         var center = view.create(
 *             'point3d',
 *             [1.5, 1.5, 1.5],
 *             {
 *                 withLabel: false,
 *                 size: 5,
 *            }
 *         );
 *         var point = view.create(
 *             'point3d',
 *             [2, 1.5, 1.5],
 *             {
 *                 withLabel: false,
 *                 size: 5
 *            }
 *         );
 *
 *         // Sphere
 *         var sphere = view.create(
 *             'sphere3d',
 *             [center, point],
 *             {}
 *         );
 *
 *     })();
 *
 * </script><pre>
 *
 * @example <caption>Glider on sphere</caption>
 *  var view = board.create(
 *      'view3d',
 *      [[-6, -3], [8, 8],
 *      [[-3, 3], [-3, 3], [-3, 3]]],
 *      {
 *          depthOrder: {
 *              enabled: true
 *          },
 *          projection: 'central',
 *          xPlaneRear: {fillOpacity: 0.2, gradient: null},
 *          yPlaneRear: {fillOpacity: 0.2, gradient: null},
 *          zPlaneRear: {fillOpacity: 0.2, gradient: null}
 *      }
 *  );
 *
 *  // Two points
 *  var center = view.create('point3d', [0, 0, 0], {withLabel: false, size: 2});
 *  var point = view.create('point3d', [2, 0, 0], {withLabel: false, size: 2});
 *
 *  // Sphere
 *  var sphere = view.create('sphere3d', [center, point], {fillOpacity: 0.8});
 *
 *  // Glider on sphere
 *  var glide = view.create('point3d', [2, 2, 0, sphere], {withLabel: false, color: 'red', size: 4});
 *  var l1 = view.create('line3d', [glide, center], { strokeWidth: 2, dash: 2 });
 *
 * </pre><div id="JXG672fe3c7-e6fd-48e0-9a24-22f51f2dfa71" class="jxgbox" style="width: 300px; height: 300px;"></div>
 * <script type="text/javascript">
 *     (function() {
 *         var board = JXG.JSXGraph.initBoard('JXG672fe3c7-e6fd-48e0-9a24-22f51f2dfa71',
 *             {boundingbox: [-8, 8, 8,-8], axis: false, showcopyright: false, shownavigation: false});
 *         var view = board.create(
 *             'view3d',
 *             [[-6, -3], [8, 8],
 *             [[-3, 3], [-3, 3], [-3, 3]]],
 *             {
 *                 depthOrder: {
 *                     enabled: true
 *                 },
 *                 projection: 'central',
 *                 xPlaneRear: {fillOpacity: 0.2, gradient: null},
 *                 yPlaneRear: {fillOpacity: 0.2, gradient: null},
 *                 zPlaneRear: {fillOpacity: 0.2, gradient: null}
 *             }
 *         );
 *
 *         // Two points
 *         var center = view.create('point3d', [0, 0, 0], {withLabel: false, size: 2});
 *         var point = view.create('point3d', [2, 0, 0], {withLabel: false, size: 2});
 *
 *         // Sphere
 *         var sphere = view.create('sphere3d', [center, point], {fillOpacity: 0.8});
 *
 *         // Glider on sphere
 *         var glide = view.create('point3d', [2, 2, 0, sphere], {withLabel: false, color: 'red', size: 4});
 *         var l1 = view.create('line3d', [glide, center], { strokeWidth: 2, dash: 2 });
 *
 *     })();
 *
 * </script><pre>
 *
 */
JXG.createSphere3D = function (board, parents, attributes) {
    //   parents[0]: view
    //   parents[1]: point,
    //   parents[2]: point or radius

    var view = parents[0],
        attr, p, point_style, provided,
        el, i;

    attr = Type.copyAttributes(attributes, board.options, 'sphere3d');
    p = [];
    for (i = 1; i < parents.length; i++) {
        if (Type.isPointType3D(board, parents[i])) {
            if (p.length === 0) {
                point_style = 'center';
            } else {
                point_style = 'point';
            }
            provided = Type.providePoints3D(view, [parents[i]], attributes, 'sphere3d', [point_style])[0];
            if (provided === false) {
                throw new Error(
                    "JSXGraph: Can't create sphere3d from this type. Please provide a point type."
                );
            }
            p.push(provided);
        } else {
            p.push(parents[i]);
        }
    }

    if (Type.isPoint3D(p[0]) && Type.isPoint3D(p[1])) {
        // Point/Point
        el = new JXG.Sphere3D(view, "twoPoints", p[0], p[1], attr);

        /////////////// nothing in docs suggest you can use [number, pointType]
        // } else if (
        //     (Type.isNumber(p[0]) || Type.isFunction(p[0]) || Type.isString(p[0])) &&
        //     Type.isPoint3D(p[1])
        // ) {
        //     // Number/Point
        //     el = new JXG.Sphere3D(view, "pointRadius", p[1], p[0], attr);

    } else if (
        Type.isPoint3D(p[0]) &&
        (Type.isNumber(p[1]) || Type.isFunction(p[1]) || Type.isString(p[1]))
    ) {
        // Point/Number
        el = new JXG.Sphere3D(view, "pointRadius", p[0], p[1], attr);
    } else {
        throw new Error(
            "JSXGraph: Can't create sphere3d with parent types '" +
            typeof parents[1] +
            "' and '" +
            typeof parents[2] +
            "'." +
            "\nPossible parent types: [point,point], [point,number], [point,function]"
        );
    }

    // Build a 2D representation, and attach it to the scene tree, and update it
    // to the correct initial state
    // Here, element2D is created.
    attr = el.setAttr2D(attr);
    el.buildProjection(attr);

    el.element2D.prepareUpdate().update();
    if (!board.isSuspendedUpdate) {
        el.element2D.updateVisibility().updateRenderer();
    }

    return el;
};

JXG.registerElement("sphere3d", JXG.createSphere3D);
