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
import JXG from "../jxg.js";
import Type from "../utils/type.js";
import Env from "../utils/env.js";

/**
 * @class Custom JSXGraph 3D element that attaches X/Y/Z axis rings and a camera ring to a 3D element.
 *
 * Drag a ring to rotate the focused element around that axis; drag the camera ring to
 * orbit (trackball).
 *
 * Escape resets the focused element's rotation.???
 *
 * Click a registered figure to
 * bind the rotation onto it; if another figure was bound, it is unbound first. Click it again,
 * or click empty space, to unbind.
 *
 * @pseudo
 * @constructor Rotation3D
 * @elementclass 3D
 * @type Object
 */
/**
 * @jsxgraphsignature Rotation3D
 * @param {Polyhedron3D|ParametricSurface3D} fig 3D element that has the rings attached initially
 * @param {Array} rotationCenter Coordinates of the rotation center of the rings (array of length 3 or 4)
 * @param {NumberLike} radius Radius of the axis rings. The radius of the camera ring is 20px larger.
 *
 */
JXG.createRotation3D = function (board, parents, attributes) {
    var view = parents[0],
        attr = Type.copyAttributes(attributes, board.options, "rotation3D"),
        /**
         * @name rotationCenter
         * @memberOf Rotation3D
         * @type {Array}
         */
        rotationCenter = parents[2].slice(),

        // /**
        //  * Public joint object containing the interface methods and the rotation's mutable state.
        //  * @name rotation
        //  * @memberOf Rotation3D
        //  * @type {{}}
        //  */
        rotation = {
            /**
             * The focused figure's own transform3d; _applyRotation()/reset() write to this.
             * @name rotation#_transform
             * @type {JXG.Transformation|null}
             */
            _transform: null,
            _ringRadius: parents[3],
            _activeRing: null, // the ring currently being dragged, or null if none
            _dragStartPos: null,
            _dragStartPx: null
        },

        // T/Ti: translate to/from rotationCenter so rotation pivots around it.
        // Rebuilt by recenter().
        T, Ti,

        // i,
        // arr, el, ring,
        rings, _downOnFigure, _figureDownHandled,
        // Pointer position at pointerdown; compared in pointerup to detect trackball drag.
        _downX = 0,
        _downY = 0,
        centerPoint3D, cameraCenter,
        _onPointerMove,
        _onPointerDown,
        _onPointerUp,
        _onKeyDown;


    // -------------------------------------------------------------------------
    // Rings
    // -------------------------------------------------------------------------

    /**
     * Determines the intersection of that ring that intersects the line with direction `axis`
     * through the `rotationCenter`. The distance from `rotationCenter` is the given ring radius.
     *
     * @name _axisPointOf
     * @memberOf Rotation3D
     * @function
     * @param {Array} axis
     * @returns {Array} (Homogeneous) coordinates of that point of length 4
     */
    rotation._axisPointOf = function (axis) {
        var [gx, gy, gz] = rotationCenter,
            [ax, ay, az] = axis;

        return [
            1,
            gx + ax * rotation._ringRadius,
            gy + ay * rotation._ringRadius,
            gz + az * rotation._ringRadius
        ];
    };

    // Each ring lies in the plane of the other two axes.
    rings = [
        {
            name: "X",
            style: attr.x,
            axis: [1, 0, 0],
            axisPoint: rotation._axisPointOf([1, 0, 0]),
            curve: (t) => {
                var p = rotationCenter.slice();
                p[1] += rotation._ringRadius * Math.cos(t);
                p[2] += rotation._ringRadius * Math.sin(t);
                return p;
            },
            split: (e) => Math.atan2(e[2], e[1])
        },
        {
            name: "Y",
            style: attr.y,
            axis: [0, 1, 0],
            axisPoint: rotation._axisPointOf([0, 1, 0]),
            curve: (t) => {
                var p = rotationCenter.slice();
                p[0] += rotation._ringRadius * Math.cos(t);
                p[2] += rotation._ringRadius * Math.sin(t);
                return p;
            },
            split: (e) => Math.atan2(e[2], e[0])
        },
        {
            name: "Z",
            style: attr.z,
            axis: [0, 0, 1],
            axisPoint: rotation._axisPointOf([0, 0, 1]),
            curve: (t) => {
                var p = rotationCenter.slice();
                p[0] += rotation._ringRadius * Math.cos(t);
                p[1] += rotation._ringRadius * Math.sin(t);
                return p;
            },
            split: (e) => Math.atan2(e[1], e[0])
        }
    ];

    rotation._cameraDir = function () {
        return view.matrix3DRot[3].slice(1);
    };

    /**
     * Both halves of a split ring must highlight together.
     * Overriding the methods lets JSXGraph's own cycle drive both via one call.
     *
     * See: `jsxgraph/src/base/element.js [lines 1819-1856]`
     *
     * @name _pairHighlight
     * @memberOf Rotation3D
     * @function
     * @param {JXG.GeometryElement} a
     * @param {JXG.GeometryElement} b
     */
    rotation._pairHighlight = function (a, b) {
        var proto = JXG.GeometryElement.prototype;
        a.highlight = b.highlight = function (force) {
            proto.highlight.call(a, force);
            proto.highlight.call(b, force);
            return a;
        };
        a.noHighlight = b.noHighlight = function () {
            proto.noHighlight.call(a);
            proto.noHighlight.call(b);
            return a;
        };
    };

    /**
     * Create semiring
     *
     * @name _makeHalf
     * @memberOf Rotation3D
     * @function
     * @param {Object} ring
     * @param {Number} offset
     * @private
     */
    rotation._makeHalf = function (ring, offset) {
        return view.create('curve3d', [
                ring.curve,
                [
                    () => ring.split(rotation._cameraDir()) + offset - Math.PI / 2,
                    () => ring.split(rotation._cameraDir()) + offset + Math.PI / 2
                ]
            ], {
                highlight: true, // default: false
                strokeColor: ring.style.color,
                highlightStrokeColor: ring.style.color, // default: blue
                strokeWidth: ring.style.strokewidth,
                strokeOpacity: ring.style.strokeopacity,
                highlightStrokeOpacity: ring.style.highlightstrokeopacity
            }
        );
    };

    /**
     * @name _rebuildPivot
     * @memberOf Rotation3D
     * @function
     * @private
     */
    rotation._rebuildPivot = function () {
        var [ox, oy, oz] = rotationCenter;
        T = [
            [1, 0, 0, 0],
            [ox, 1, 0, 0],
            [oy, 0, 1, 0],
            [oz, 0, 0, 1]
        ];
        Ti = [
            [1, 0, 0, 0],
            [-ox, 1, 0, 0],
            [-oy, 0, 1, 0],
            [-oz, 0, 0, 1]
        ];
    };
    rotation._rebuildPivot();

    /**
     * Compute the rotation matrix  for the rotation about the given axis by the Rodrigues formula.
     *
     * @name _rotationMatrix
     * @memberOf Rotation3D
     * @function
     * @param {Array} axis
     * @param {Number} angle
     * @returns {Array} 4 x 4 matrix
     * @private
     */
    rotation._rotationMatrix = function (axis, angle) {
        var co = Math.cos(angle),
            si = Math.sin(angle),
            t = 1 - co,
            len = Math.sqrt(axis[0] * axis[0] + axis[1] * axis[1] + axis[2] * axis[2]),
            n1 = axis[0] / len,
            n2 = axis[1] / len,
            n3 = axis[2] / len;
        return [
            [1, 0, 0, 0],
            [0, n1 * n1 * t + co, n1 * n2 * t - n3 * si, n1 * n3 * t + n2 * si],
            [0, n2 * n1 * t + n3 * si, n2 * n2 * t + co, n2 * n3 * t - n1 * si],
            [0, n3 * n1 * t - n2 * si, n3 * n2 * t + n1 * si, n3 * n3 * t + co]
        ];
    };

    /**
     * Apply rotation around `axis` by angle `deltaAngle`.
     *
     * Computes `new_transform = T * R * Ti * old_transform`
     *
     * @name _applyRotation
     * @memberOf Rotation3D
     * @function
     * @param {Array} axis
     * @param {Number} deltaAngle
     * @private
     */
    rotation._applyRotation = function (axis, deltaAngle) {
        var R;
        if (!rotation._transform) {
            return;
        }
        R = rotation._rotationMatrix(axis, deltaAngle);

        // New transform = T * R * Ti * old transform
        rotation._transform.matrix = JXG.Math.matMatMult(
            JXG.Math.matMatMult(T, JXG.Math.matMatMult(R, Ti)),
            rotation._transform.matrix
        );
    };

    // True when pointerdown landed on a registered figure
    _downOnFigure = false;

    // True by the first "down" on a registered figure
    // (cube can fire multiple "down" events and we should catch only one)
    _figureDownHandled = 0; // false;

    // for (let i = 0; i < rings.length; i++) {
    rings.forEach((ring) => {
        // ring = rings[i];
        var front2D = rotation._makeHalf(ring, 0).element2D,
            back2D = rotation._makeHalf(ring, Math.PI).element2D;

        rotation._pairHighlight(front2D, back2D);
        rotation["ring" + ring.name + "front"] = front2D;
        rotation["ring" + ring.name + "back"] = back2D;
        [front2D, back2D].forEach((el) => {
            el.on('down', (e) => {
                rotation._activeRing = ring;
                rotation._dragStartPos = board.getUsrCoordsOfMouse(e);
                board.mode = board.BOARD_MODE_DRAG;
                el.highlight();
            });
        });
    });

    // -------------------------------------------------------------------------
    // Camera ring
    // -------------------------------------------------------------------------

    centerPoint3D = view.create("point3d", rotationCenter, {
        withLabel: false,
        fixed: true,
        visible: false
    });
    cameraCenter = centerPoint3D.element2D;

    /**
     * Find the screen radius that encloses all XYZ rings, plus a 20 px margin for the camera ring.
     *
     * @name _cameraRingRadius
     * @memberOf Rotation3D
     * @function
     * @returns {Number}
     * @private
     */
    rotation._cameraRingRadius = function () {
        var cx = cameraCenter.X(),
            cy = cameraCenter.Y(),
            i, p2,
            maxR = 0;

        for (i = 0; i < rings.length; i++) {
            p2 = view.project3DTo2D(rings[i].axisPoint);
            maxR = Math.max(
                maxR,
                Math.hypot((p2[1] - cx) * board.unitX, (p2[2] - cy) * board.unitY)
            );
        };
        return (maxR + 20) / board.unitX;
    };

    rotation._cameraRing = board.create("circle", [cameraCenter, rotation._cameraRingRadius], {
        element3d: centerPoint3D, // opts into needsUpdate=true during trackball
        strokeColor: attr.camera.color,
        highlightStrokeColor: attr.camera.color, // default: blue
        strokeWidth: attr.camera.strokewidth,
        strokeOpacity: attr.camera.strokeopacity,
        highlightStrokeOpacity: attr.camera.highlightstrokeopacity
    });

    rotation._cameraRing.on("down", (e) => {
        rotation._activeRing = rotation._cameraRing;
        rotation._dragStartPx = board.getMousePosition(e);
        board.mode = board.BOARD_MODE_DRAG; // keeps _cameraRing lit through the drag
    });

    // -------------------------------------------------------------------------
    // Interaction
    // -------------------------------------------------------------------------
    _onPointerMove = (e) => {
        var deltaAngle,
            rotAxis, cur, pos, p, dx, dy, len;

        if (!rotation._activeRing) {
            return;
        }

        if (rotation._activeRing === rotation._cameraRing) {
            cur = board.getMousePosition(e);

            // Signed screen angle from dragStartPx to cur around the center dot.
            deltaAngle = JXG.Math.Geometry.rad(cur,
                [cameraCenter.coords.scrCoords[1], cameraCenter.coords.scrCoords[2]],
                rotation._dragStartPx
            );

            rotation._dragStartPx = cur;
            rotAxis = rotation._cameraDir();
        } else {
            pos = board.getUsrCoordsOfMouse(e);
            p = view.project3DTo2D(rotation._activeRing.axisPoint);
            dx = p[1] - cameraCenter.X();
            dy = p[2] - cameraCenter.Y();
            len = Math.hypot(dx, dy) || 1;
            // Dot product of pointer delta with the projected axis direction → rotation angle
            deltaAngle = -(
                (-dy / len) * (pos[0] - rotation._dragStartPos[0]) +
                (dx / len) * (pos[1] - rotation._dragStartPos[1])
            );

            rotation._dragStartPos = pos;
            rotAxis = rotation._activeRing.axis;
        }

        rotation._applyRotation(rotAxis, deltaAngle);
        requestAnimationFrame(() => board.fullUpdate());
    };

    // Save the x, y when the user clicks down,
    // so we can detect a click vs a drag
    _onPointerDown = (e) => {
        _downX = e.clientX;
        _downY = e.clientY;
    };

    _onPointerUp = (e) => {
        var wasDrag;
        if (rotation._activeRing) {
            board.mode = board.BOARD_MODE_NONE;
        }
        rotation._activeRing = rotation._dragStartPos = rotation._dragStartPx = null;
        board.update();

        // Unbind if the user clicked on empty space (not on a figure, not a drag).
        wasDrag = Math.hypot(e.clientX - _downX, e.clientY - _downY) > 5;
        if (!_downOnFigure && !wasDrag) {
            // console.log('unbind on up')
            rotation.unbind();
        }
        _downOnFigure = false;
        //_figureDownHandled = 0; //false;
    };

    _onKeyDown = (e) => {
        if (e.key === "Escape") {
            rotation.reset();
            e.preventDefault();
        }
    };

    // -------------------------------------------------------------------------
    // Positioning
    // -------------------------------------------------------------------------

    /**
     * Moves the rings/camera ring/center dot onto a new pivot, in place so existing closures
     * (ring.curve, ring.axisPoint reads) see the new position without being recreated.
     *
     * @name _recenter
     * @memberOf Rotation3D
     * @function
     * @param {Array} center Coordinates of length 3
     * @private
     */
    rotation._recenter = function (center) {
        var i;
        rotationCenter[0] = center[0];
        rotationCenter[1] = center[1];
        rotationCenter[2] = center[2];

        rotation._rebuildPivot();
        for (i = 0; i < rings.length; i++) {
            rings[i].axisPoint = rotation._axisPointOf(rings[i].axis);
        };
        centerPoint3D.setPosition(center);

        board.update(); // redraw rings
    };

    // -------------------------------------------------------------------------
    // reset/register/unregister/_show/_hide/bind/unbind
    // -------------------------------------------------------------------------

    /**
     * Reset the focused figure's rotation to identity. No-op if nothing is focused.
     *
     * @name reset
     * @memberOf Rotation3D
     * @function
     * @public
     */
    rotation.reset = function () {
        if (!rotation._transform) {
            return;
        }
        rotation._transform.matrix = JXG.Math.identity(4);
        board.fullUpdate();
    };

    /**
     * Make all rings visible again after `_hide()`.
     *
     * @name _show
     * @function
     * @memberOf Rotation3D
     * @public
     */
    rotation._show = function () {
        var i,
            arr = ["X", "Y", "Z"];
        for (i = 0; i < arr.length; i++) {
            rotation["ring" + arr[i] + "front"].setAttribute({ visible: true });
            rotation["ring" + arr[i] + "back"].setAttribute({ visible: true });
        };
        rotation._cameraRing.setAttribute({ visible: true });
    };

    /**
     * Hides all rings.
     *
     * @name _hide
     * @function
     * @memberOf Rotation3D
     * @public
     */
    rotation._hide = function () {
        var i,
            arr = ["X", "Y", "Z"];
        for (i = 0; i < arr.length; i++) {
            rotation["ring" + arr[i] + "front"].setAttribute({ visible: false });
            rotation["ring" + arr[i] + "back"].setAttribute({ visible: false });
        }
        rotation._cameraRing.setAttribute({ visible: false });
    };

    /**
     * Makes fig CLICKABLE: sets up its own transform3d and attaches a "down" handler that
     * calls bind(fig) on click (or unbind() if fig is already bound).
     * Safe to call for MANY different figures; register() only makes fig clickable, it
     * doesn't move the rings there itself; only bind() does that. Each figure keeps its
     * own rotation.
     *
     * @name register
     * @memberOf Rotation3D
     * @function
     * @param {JXG.GeometryElement3D} fig 3D element to make rotatable through this rotation
     * @param {Array} center [x, y, z] where the rings should sit while fig is focused
     * @param {Number} radius how far the rings sit from center
     * @public
     */
    rotation.register = function (fig, center, radius) {
        var el;
        if (fig._rotationTransform) {
            return;
        }
        fig._rotationTransform = view.create("transform3d", [0, [1, 0, 0]], { type: "rotate" });
        fig._rotationTransform.update = function () {
            return this;
        };
        fig.addTransform(fig, fig._rotationTransform);
        fig._rotationCenter = center;
        fig._rotationRadius = radius;

        // polyhedron3d has no element2D of its own: only faces, each with its own.
        // Sometimes figure can fire multiple "down" for one click;
        // _figureDownHandled catches only the first one
        fig._rotationEls = fig.element2D ? [fig.element2D] : fig.faces.map((f) => f.element2D);

        // Run through all element2D elements of a registered element.
        for (let i = 0; i < fig._rotationEls.length; i++) {
            el = fig._rotationEls[i];
            el.visProp.hasinnerpoints = true;
            el._rotationHandler = () => {
                if (_figureDownHandled > 0) {
                    return;
                }
                _figureDownHandled += 1; //true;
                _downOnFigure = true;

                if (rotation._transform === fig._rotationTransform) {
                    // Clicking the already bound figure again toggles it off.
                    rotation.unbind();
                    _downOnFigure = false;
                    // _figureDownHandled = 0; // false;
                    // console.log("off! on down", el.id, _figureDownHandled);
                } else {
                    // bind() unbinds whatever figure was previously bound, if any.
                    rotation.bind(fig);
                    //console.log("on! on down", el.id, _figureDownHandled);
                }
                return false;
            };
            el.on('down', el._rotationHandler); // add the handler so the figure is clickable
        };
    };

    /**
     * Reverses register(): removes the "down" handlers and the rotation transform from fig.
     * If fig was the active figure, hides the rings and clears the active transform.
     * @name unregister
     *
     * @memberOf Rotation3D
     * @function
     * @param {JXG.GeometryElement3D} fig
     * @public
     */
    rotation.unregister = function (fig) {
        var i, el;

        if (!fig._rotationTransform) {
            return;
        }

        for (i = 0; i < fig._rotationEls.length; i++) {
            el = fig._rotationEls[i];
            el.off('down', el._rotationHandler); // remove the handler so the figure is no longer clickable
            el._rotationHandler = null;
            el.visProp.hasinnerpoints = false;
        };

        fig._rotationEls = null;

        // Remove the transform from the figure:
        // Some figures (e.g. cube - polyhedron3d) have multiple faces, each with its own element2D and transformations array.
        // Other figures (e.g. hyperboloid - parametricsurface3d) have a single element2D and transformations array.
        // console.log(fig.element2D ? "fig - cube" : "fig.faces[0]).transformations - hyperboloid");
        // TODO: Use removeTransform() instead of pop()
        (fig.element2D ? fig : fig.faces[0]).transformations.pop();

        if (rotation._transform === fig._rotationTransform) {
            rotation.unbind();
        }

        fig._rotationTransform = null;
        fig._rotationCenter = null;
        fig._rotationRadius = null;
    };

    /**
     * Unbinds the currently bound figure, if any: hides the rings, detaches the rotation
     * transform so ring drags no longer affect it, and removes all listeners bind() attached
     *
     * @name unbind
     * @memberOf Rotation3D
     * @function
     * @public
     */
    rotation.unbind = function () {
        var moveTarget = board.attr.movetarget || board.containerObj;

        if (!rotation._transform) {
            return;
        }
        // console.log("unbind");
        // console.trace()

        // document.removeEventListener("pointerdown", _onPointerDown);
        // document.removeEventListener("pointerup", _onPointerUp);
        // document.removeEventListener("pointermove", _onPointerMove);
        // document.removeEventListener("keydown", _onKeyDown);
        Env.removeEvent(moveTarget, "pointerdown", _onPointerDown, board);
        Env.removeEvent(moveTarget, "pointerup", _onPointerUp, board);
        Env.removeEvent(moveTarget, "pointermove", _onPointerMove, board);
        Env.removeEvent(moveTarget, "keydown", _onKeyDown, board);
        _figureDownHandled = 0;

        rotation._transform = null;
        rotation._hide();
    };

    /**
     * Binds the rotation controls onto fig: shows its rings and attaches the listeners needed
     * while a figure is focused. Unbinds whatever figure was previously bound first, if any.
     *
     * @name bind
     * @memberOf Rotation3D
     * @function
     * @param {JXG.GeometryElement3D} fig A figure previously passed to register()
     * @public
     */
    rotation.bind = function (fig) {
        var moveTarget = board.attr.movetarget || board.containerObj;

        if (!fig || !fig._rotationTransform || rotation._transform === fig._rotationTransform) {
            return;
        }
        if (rotation._transform) {
            // Unbind the previous figure first.
            rotation.unbind();
        }

        // console.log("(un)bind: addEvent");
        // document.addEventListener("pointerdown", _onPointerDown);
        // document.addEventListener("pointerup", _onPointerUp);
        // document.addEventListener("pointermove", _onPointerMove);
        // document.addEventListener("keydown", _onKeyDown);
        Env.addEvent(moveTarget, "pointerdown", _onPointerDown, board);
        Env.addEvent(moveTarget, "pointerup", _onPointerUp, board);
        Env.addEvent(moveTarget, "pointermove", _onPointerMove, board);
        Env.addEvent(moveTarget, "keydown", _onKeyDown, board);
        rotation._transform = fig._rotationTransform;
        rotation._ringRadius = fig._rotationRadius;
        rotation._recenter(fig._rotationCenter);
        rotation._show();
    };

    rotation.register(parents[1], parents[2], parents[3]);

    if (attributes.visible === true) {
        rotation.bind(parents[1]);
    } else {
        rotation._hide();
    }

    return rotation;
};

JXG.registerElement("rotation3d", JXG.createRotation3D);
