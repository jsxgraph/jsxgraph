/*
    Copyright 2008-2026
        Matthias Ehmann,
        Michael Gerhaeuser,
        Carsten Miller,
        Bianca Valentin,
        Alfred Wassermann,
        Peter Wilfahrt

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

/*global JXG: true, define: true, AMprocessNode: true, MathJax: true, document: true */
/*jslint nomen: true, plusplus: true, newcap:true*/

import JXG from "../jxg.js";
import Options from "../options.js";
import AbstractRenderer from "./abstract.js";
import Const from "../base/constants.js";
import Env from "../utils/env.js";
import Type from "../utils/type.js";
import Color from "../utils/color.js";
import Base64 from "../utils/base64.js";
import Numerics from "../math/numerics.js";

/**
 * @class Uses SVG to implement the rendering methods defined in {@link JXG.AbstractRenderer}.
 *
 * @augments JXG.AbstractRenderer
 * @param {Node} container Reference to a DOM node containing the board.
 * @param {Object} dim The dimensions of the board
 * @param {Number} dim.width
 * @param {Number} dim.height
 * @see JXG.CanvasRenderer
 * @see JXG.NoRenderer
 */
JXG.SVGRenderer = function (container, dim) {
    var i, clipContainerId, clipURL, clipCSS;

    // docstring in AbstractRenderer
    this.type = 'svg';

    this.isIE =
        typeof navigator !== 'undefined' &&
        (navigator.appVersion.indexOf('MSIE') !== -1 || navigator.userAgent.match(/Trident\//));

    /**
     * SVG root node
     * @type Node
     */
    this.svgRoot = null;

    /**
     * The SVG Namespace used in JSXGraph.
     * @see http://www.w3.org/TR/SVG2/
     * @type String
     * @default http://www.w3.org/2000/svg
     */
    this.svgNamespace = "http://www.w3.org/2000/svg";

    /**
     * The xlink namespace. This is used for images.
     * @see http://www.w3.org/TR/xlink/
     * @type String
     * @default http://www.w3.org/1999/xlink
     */
    this.xlinkNamespace = "http://www.w3.org/1999/xlink";

    // container is documented in AbstractRenderer.
    // Type node
    this.container = container;

    // prepare the div container and the svg root node for use with JSXGraph
    this.container.style.MozUserSelect = 'none';
    this.container.style.userSelect = 'none';

    this.container.style.overflow = 'hidden';
    if (this.container.style.position === "") {
        this.container.style.position = 'relative';
    }

    this.svgRoot = this.container.ownerDocument.createElementNS(this.svgNamespace, 'svg');
    this.svgRoot.style.overflow = 'hidden';
    this.svgRoot.style.display = 'block';
    this.resize(dim.width, dim.height);

    //this.svgRoot.setAttributeNS(null, 'shape-rendering', 'crispEdge'); //'optimizeQuality'); //geometricPrecision');

    this.container.appendChild(this.svgRoot);

    /**
     * The `defs` element is a container element to reference reusable SVG elements.
     * @type Node
     * @see https://www.w3.org/TR/SVG2/struct.html#DefsElement
     */
    this.defs = this.container.ownerDocument.createElementNS(this.svgNamespace, 'defs');
    this.svgRoot.appendChild(this.defs);

    /**
     * Functions which set changed colors, see {@link JXG.SVGRenderer#_setAttribute}. They are waiting
     * for the timer or for an export.
     * @type Array
     * @private
     */
    this._delayedWrites = [];

    /**
     * Filters are used to apply shadows.
     * @type Node
     * @see https://www.w3.org/TR/SVG2/struct.html#DefsElement
     */
    /**
     * Create an SVG shadow filter. If the object's RGB color is [r,g,b], it's opacity is op, and
     * the parameter color is given as [r', g', b'] with opacity op'
     * the shadow will have RGB color [blend*r + r', blend*g + g', blend*b + b'] and the opacity will be equal to op * op'.
     * Further, blur and offset can be adjusted.
     *
     * The shadow color is [r*ble
     * @param {String} id Node is of the filter.
     * @param {Array|String} rgb RGB value for the blend color or the string 'none' for default values. Default 'black'.
     * @param {Number} opacity Value between 0 and 1, default is 1.
     * @param {Number} blend  Value between 0 and 1, default is 0.1.
     * @param {Number} blur  Default: 3
     * @param {Array} offset [dx, dy]. Default is [5,5].
     * @returns DOM node to be added to this.defs.
     * @private
     */
    this.createShadowFilter = function (id, rgb, opacity, blend, blur, offset) {
        var filter = this.container.ownerDocument.createElementNS(this.svgNamespace, 'filter'),
            feOffset, feColor, feGaussianBlur, feBlend,
            mat;

        filter.setAttributeNS(null, 'id', id);
        filter.setAttributeNS(null, 'width', '300%');
        filter.setAttributeNS(null, 'height', '300%');
        filter.setAttributeNS(null, 'filterUnits', 'userSpaceOnUse');

        feOffset = this.container.ownerDocument.createElementNS(this.svgNamespace, 'feOffset');
        feOffset.setAttributeNS(null, 'in', 'SourceGraphic'); // b/w: SourceAlpha, Color: SourceGraphic
        feOffset.setAttributeNS(null, 'result', 'offOut');
        feOffset.setAttributeNS(null, 'dx', offset[0]);
        feOffset.setAttributeNS(null, 'dy', offset[1]);
        filter.appendChild(feOffset);

        feColor = this.container.ownerDocument.createElementNS(this.svgNamespace, 'feColorMatrix');
        feColor.setAttributeNS(null, 'in', 'offOut');
        feColor.setAttributeNS(null, 'result', 'colorOut');
        feColor.setAttributeNS(null, 'type', 'matrix');
        // See https://developer.mozilla.org/en-US/docs/Web/SVG/Element/feColorMatrix
        if (rgb === 'none' || !Type.isArray(rgb) || rgb.length < 3) {
            feColor.setAttributeNS(null, 'values', '0.1 0 0 0 0  0 0.1 0 0 0  0 0 0.1 0 0  0 0 0 ' + opacity + ' 0');
        } else {
            // Do not change rgb, it may be the array of the attribute
            mat = blend + ' 0 0 0 ' + rgb[0] / 255 +
                '  0 ' + blend + ' 0 0 ' + rgb[1] / 255 +
                '  0 0 ' + blend + ' 0 ' + rgb[2] / 255 +
                '  0 0 0 ' + opacity + ' 0';
            feColor.setAttributeNS(null, 'values', mat);
        }
        filter.appendChild(feColor);

        feGaussianBlur = this.container.ownerDocument.createElementNS(this.svgNamespace, 'feGaussianBlur');
        feGaussianBlur.setAttributeNS(null, 'in', 'colorOut');
        feGaussianBlur.setAttributeNS(null, 'result', 'blurOut');
        feGaussianBlur.setAttributeNS(null, 'stdDeviation', blur);
        filter.appendChild(feGaussianBlur);

        feBlend = this.container.ownerDocument.createElementNS(this.svgNamespace, 'feBlend');
        feBlend.setAttributeNS(null, 'in', 'SourceGraphic');
        feBlend.setAttributeNS(null, 'in2', 'blurOut');
        feBlend.setAttributeNS(null, 'mode', 'normal');
        filter.appendChild(feBlend);

        return filter;
    };

    /**
     * Create a "unique" string id from the arguments of the function.
     * Concatenate all arguments by "_".
     * "Unique" is achieved by simply prepending the container id.
     * Do not escape the string.
     *
     * If the id is used in an "url()" call it must be eascaped.
     *
     * @param {String} one or strings which will be concatenated.
     * @return {String}
     * @private
     */
    this.uniqName = function () {
        return this.container.id + '_' +
            Array.prototype.slice.call(arguments).join('_');
    };

    /**
     * Combine arguments to a string, joined by empty string.
     * The container id needs to be escaped, as it may contain URI-unsafe characters
     *
     * @param {String} str variable number of strings
     * @returns String
     * @see JXG.SVGRenderer#toURL
     * @private
     * @example
     * this.toStr('aaa', '_', 'bbb', 'TriangleEnd')
     * // Output:
     * // xxx_bbbTriangleEnd
     */
    this.toStr = function() {
        // ES6 would be [...arguments].join()
        var str = Array.prototype.slice.call(arguments).join('');
        // Mask special symbols like '/' and '\' in id
        if (Type.exists(encodeURIComponent)) {
            str = encodeURIComponent(str);
        }
        return str;
    };

    /**
     * Combine arguments to an URL string of the form url("#..."))
     * Masks the container id. Calls {@link JXG.SVGRenderer#toStr}.
     *
     * @param {String} str variable number of strings
     * @returns URL string
     * @see JXG.SVGRenderer#toStr
     * @private
     * @example
     * this.toURL('aaa', '_', 'bbb', 'TriangleEnd')
     * // Output:
     * // url("#xxx_bbbTriangleEnd")
     */
    this.toURL = function () {
        return 'url("#' + this.toStr.apply(this, arguments).replace(/(%[89A-F][0-9A-F])+/g, decodeURIComponent) + '")';
    };

    /* Default shadow filter */
    this.defs.appendChild(this.createShadowFilter(this.uniqName('f1'), 'none', 1, 0.1, 3, [5, 5]));

    this.createClip = function() {
        var id = this.uniqName('ClipFull'),
            node1 = this.container.ownerDocument.createElementNS(this.svgNamespace, 'clipPath'),
            node2 = this.container.ownerDocument.createElementNS(this.svgNamespace, 'rect'),
            style, r;
        node1.setAttributeNS(null, 'id', id);

        node2.setAttributeNS(null, 'x', 0);
        node2.setAttributeNS(null, 'y', 0);
        node2.setAttributeNS(null, 'width', dim.width);
        node2.setAttributeNS(null, 'height', dim.height);

        // Inherit border-radius
        style = getComputedStyle(this.container);
        r = (Type.exists(style['border-radius']) && style['border-radius'] !== '') ? parseFloat(style['border-radius']) : 0;
        node2.setAttributeNS(null, 'rx', r);
        node2.setAttributeNS(null, 'ry', r);

        node1.appendChild(node2);
        return node1;
    };
    this.defs.appendChild(this.createClip());

    // Already documented in JXG.AbstractRenderer
    this.setClipPath = function(el, val) {
        var style = el.rendNode.style;

        if (val) {
            if (clipContainerId !== this.container.id) {
                clipContainerId = this.container.id;
                clipURL = this.toURL(this.uniqName('ClipFull'));
                clipCSS = null;
            }
            // CSS may quote the URL. Compare its serialized form with the
            // live style so that outside changes and new nodes are handled.
            if (style.clipPath !== clipCSS || style.getPropertyPriority('clip-path')) {
                style.clipPath = clipURL;
                clipCSS = style.clipPath;
            }
        } else if (style.clipPath) {
            style.removeProperty('clip-path');
        }
        return this;
    };

    /**
     * Update the filter node which does the clipping of elements (beside HTML texts) outside of the SVG.
     * It is called in procedure resize().
     * @param {Number} w
     * @param {Number} h
     * @see JXG.AbstractRenderer#setClipPath
     */
    this.updateClipPathRect = function (w, h) {
        var id = this.uniqName('ClipFull'),
            clipNode, node;

        // if (Type.exists(this.container.ownerDocument.getElementById(id).firstChild)) {
        clipNode = this.container.ownerDocument.getElementById(id);
        if (Type.exists(clipNode) && Type.exists(clipNode.firstChild)) {
            node = clipNode.firstChild;
            if (Type.exists(node)) {
                node.setAttributeNS(null, 'width', w);
                node.setAttributeNS(null, 'height', h);
            }
        }
    };

    /**
     * JSXGraph uses a layer system to sort the elements on the board. This puts certain types of elements in front
     * of other types of elements. For the order used see {@link JXG.Options.layer}. The number of layers is documented
     * there, too. The higher the number, the "more on top" are the elements on this layer.
     * @type Array
     */
    this.layer = [];
    for (i = 0; i < Options.layer.numlayers; i++) {
        this.layer[i] = this.container.ownerDocument.createElementNS(this.svgNamespace, 'g');
        // this.layer[i].style.clipPath = this.toURL(this.uniqName('ClipFull'));
        this.svgRoot.appendChild(this.layer[i]);
    }

    try {
        this.foreignObjLayer = this.container.ownerDocument.createElementNS(
            this.svgNamespace,
            "foreignObject"
        );
        this.foreignObjLayer.setAttribute("display", 'none');
        this.foreignObjLayer.setAttribute("x", 0);
        this.foreignObjLayer.setAttribute("y", 0);
        this.foreignObjLayer.setAttribute("width", "100%");
        this.foreignObjLayer.setAttribute("height", "100%");
        this.foreignObjLayer.setAttribute("id", this.uniqName('foreignObj'));
        this.svgRoot.appendChild(this.foreignObjLayer);
        this.supportsForeignObject = true;
    } catch (e) {
        this.supportsForeignObject = false;
    }
};

JXG.SVGRenderer.prototype = new AbstractRenderer();

JXG.extend(
    JXG.SVGRenderer.prototype,
    /** @lends JXG.SVGRenderer.prototype */ {
        /* ******************************** *
         *  This renderer does not need to
         *  override draw/update* methods
         *  since it provides draw/update*Prim
         *  methods except for some cases like
         *  internal texts or images.
         * ******************************** */

        /**
         * Even writing the same value can invalidate SVG geometry or paint.
         * Compare with the live attribute so outside edits are still repaired.
         * @param {Node} node
         * @param {String} name
         * @param {*} value
         * @private
         */
        setAttributeIfChanged: function (node, name, value) {
            var str = String(value);
            if (node.getAttributeNS(null, name) !== str) {
                node.setAttributeNS(null, name, str);
            }
        },

        /* ********* Arrow head related stuff *********** */

        /**
         * Creates an arrow DOM node. Arrows are displayed in SVG with a <em>marker</em> tag.
         * @private
         * @param {JXG.GeometryElement} el A JSXGraph element, preferably one that can have an arrow attached.
         * @param {String} [idAppendix=''] A string that is added to the node's id.
         * @returns {Node} Reference to the node added to the DOM.
         */
        _createArrowHead: function (el, idAppendix, type) {
            var node2,
                node3,
                id = el.id + "Triangle",
                //type = null,
                v,
                h;

            if (Type.exists(idAppendix)) {
                id += idAppendix;
            }
            if (Type.exists(type)) {
                id += type;
            }
            node2 = this.createPrim('marker', id);

            // 'context-stroke': property is inherited from line or curve
            // All non-Safari browsers support it since 2024
            // supportsCSSFeature is available since 2017
            if (Env.supportsCSSFeature('stroke', 'context-stroke') /*&& !Env.isWebkitApple()*/) {
                node2.setAttributeNS(null, 'fill', 'context-stroke');
                node2.setAttributeNS(null, 'stroke', 'context-stroke');
            } else {
                // 2025: Safari does not support 'context-stroke'
                node2.setAttributeNS(null, 'fill', el.evalVisProp('strokecolor'));
                node2.setAttributeNS(null, 'stroke', el.evalVisProp('strokecolor'));
            }
            node2.setAttributeNS(null, 'stroke-width', 0); // this is the stroke-width of the arrow head.

            // node2.setAttributeNS(null, 'fill-opacity', 'context-stroke'); // Not available
            // node2.setAttributeNS(null, 'stroke-opacity', 'context-stroke');
            node2.setAttributeNS(null, 'stroke-width', 0); // this is the stroke-width of the arrow head.
                                                           // Should be zero to simplify the calculations

            node2.setAttributeNS(null, 'orient', 'auto');
            node2.setAttributeNS(null, 'markerUnits', 'strokeWidth'); // 'strokeWidth' 'userSpaceOnUse');

            /*
               Types 1, 2:
               The arrow head is an isosceles triangle with base length 10 and height 10.

               Type 3:
               A rectangle

               Types 4, 5, 6:
               Defined by Bezier curves from mp_arrowheads.html

               In any case but type 3 the arrow head is 10 units long,
               type 3 is 10 units high.
               These 10 units are scaled to strokeWidth * arrowSize pixels, see
               this._setArrowWidth().

               See also abstractRenderer.updateLine() where the line path is shortened accordingly.

               Changes here are also necessary in setArrowWidth().

               So far, lines with arrow heads are shortenend to avoid overlapping of
               arrow head and line. This is not the case for curves, yet.
               Therefore, the offset refX has to be adapted to the path type.
            */
            node3 = this.container.ownerDocument.createElementNS(this.svgNamespace, 'path');
            h = 5;
            if (idAppendix === 'Start') {
                // First arrow
                v = 0;
                if (type === 2) {
                    node3.setAttributeNS(null, "d", "M 10,0 L 0,5 L 10,10 L 5,5 z");
                } else if (type === 3) {
                    node3.setAttributeNS(null, "d", "M 0,0 L 3.33,0 L 3.33,10 L 0,10 z");
                } else if (type === 4) {
                    // insetRatio:0.8 tipAngle:45 wingCurve:15 tailCurve:0
                    h = 3.31;
                    node3.setAttributeNS(
                        null,
                        "d",
                        "M 0.00,3.31 C 3.53,3.84 7.13,4.50 10.00,6.63 C 9.33,5.52 8.67,4.42 8.00,3.31 C 8.67,2.21 9.33,1.10 10.00,0.00 C 7.13,2.13 3.53,2.79 0.00,3.31"
                    );
                } else if (type === 5) {
                    // insetRatio:0.9 tipAngle:40 wingCurve:5 tailCurve:15
                    h = 3.28;
                    node3.setAttributeNS(
                        null,
                        "d",
                        "M 0.00,3.28 C 3.39,4.19 6.81,5.07 10.00,6.55 C 9.38,5.56 9.00,4.44 9.00,3.28 C 9.00,2.11 9.38,0.99 10.00,0.00 C 6.81,1.49 3.39,2.37 0.00,3.28"
                    );
                } else if (type === 6) {
                    // insetRatio:0.9 tipAngle:35 wingCurve:5 tailCurve:0
                    h = 2.84;
                    node3.setAttributeNS(
                        null,
                        "d",
                        "M 0.00,2.84 C 3.39,3.59 6.79,4.35 10.00,5.68 C 9.67,4.73 9.33,3.78 9.00,2.84 C 9.33,1.89 9.67,0.95 10.00,0.00 C 6.79,1.33 3.39,2.09 0.00,2.84"
                    );
                } else if (type === 7) {
                    // insetRatio:0.9 tipAngle:60 wingCurve:30 tailCurve:0
                    h = 5.2;
                    node3.setAttributeNS(
                        null,
                        "d",
                        "M 0.00,5.20 C 4.04,5.20 7.99,6.92 10.00,10.39 M 10.00,0.00 C 7.99,3.47 4.04,5.20 0.00,5.20"
                    );
                } else {
                    // type == 1 or > 6
                    node3.setAttributeNS(null, "d", "M 10,0 L 0,5 L 10,10 z");
                }
                if (
                    // !Type.exists(el.rendNode.getTotalLength) &&
                    el.elementClass === Const.OBJECT_CLASS_LINE
                ) {
                    if (type === 2) {
                        v = 4.9;
                    } else if (type === 3) {
                        v = 3.3;
                    } else if (type === 4 || type === 5 || type === 6) {
                        v = 6.66;
                    } else if (type === 7) {
                        v = 0.0;
                    } else {
                        v = 10.0;
                    }
                }
            } else {
                // Last arrow
                v = 10.0;
                if (type === 2) {
                    node3.setAttributeNS(null, "d", "M 0,0 L 10,5 L 0,10 L 5,5 z");
                } else if (type === 3) {
                    v = 3.3;
                    node3.setAttributeNS(null, "d", "M 0,0 L 3.33,0 L 3.33,10 L 0,10 z");
                } else if (type === 4) {
                    // insetRatio:0.8 tipAngle:45 wingCurve:15 tailCurve:0
                    h = 3.31;
                    node3.setAttributeNS(
                        null,
                        "d",
                        "M 10.00,3.31 C 6.47,3.84 2.87,4.50 0.00,6.63 C 0.67,5.52 1.33,4.42 2.00,3.31 C 1.33,2.21 0.67,1.10 0.00,0.00 C 2.87,2.13 6.47,2.79 10.00,3.31"
                    );
                } else if (type === 5) {
                    // insetRatio:0.9 tipAngle:40 wingCurve:5 tailCurve:15
                    h = 3.28;
                    node3.setAttributeNS(
                        null,
                        "d",
                        "M 10.00,3.28 C 6.61,4.19 3.19,5.07 0.00,6.55 C 0.62,5.56 1.00,4.44 1.00,3.28 C 1.00,2.11 0.62,0.99 0.00,0.00 C 3.19,1.49 6.61,2.37 10.00,3.28"
                    );
                } else if (type === 6) {
                    // insetRatio:0.9 tipAngle:35 wingCurve:5 tailCurve:0
                    h = 2.84;
                    node3.setAttributeNS(
                        null,
                        "d",
                        "M 10.00,2.84 C 6.61,3.59 3.21,4.35 0.00,5.68 C 0.33,4.73 0.67,3.78 1.00,2.84 C 0.67,1.89 0.33,0.95 0.00,0.00 C 3.21,1.33 6.61,2.09 10.00,2.84"
                    );
                } else if (type === 7) {
                    // insetRatio:0.9 tipAngle:60 wingCurve:30 tailCurve:0
                    h = 5.2;
                    node3.setAttributeNS(
                        null,
                        "d",
                        "M 10.00,5.20 C 5.96,5.20 2.01,6.92 0.00,10.39 M 0.00,0.00 C 2.01,3.47 5.96,5.20 10.00,5.20"
                    );
                } else {
                    // type == 1 or > 6
                    node3.setAttributeNS(null, "d", "M 0,0 L 10,5 L 0,10 z");
                }
                if (
                    // !Type.exists(el.rendNode.getTotalLength) &&
                    el.elementClass === Const.OBJECT_CLASS_LINE
                ) {
                    if (type === 2) {
                        v = 5.1;
                    } else if (type === 3) {
                        v = 0.02;
                    } else if (type === 4 || type === 5 || type === 6) {
                        v = 3.33;
                    } else if (type === 7) {
                        v = 10.0;
                    } else {
                        v = 0.05;
                    }
                }
            }
            if (type === 7) {
                node2.setAttributeNS(null, 'fill', 'none');
                node2.setAttributeNS(null, 'stroke-width', 1); // this is the stroke-width of the arrow head.
            }
            node2.setAttributeNS(null, "refY", h);
            node2.setAttributeNS(null, "refX", v);
            // this.setPropertyPrim(node2, 'class', el.evalVisProp('cssclass'));

            node2.appendChild(node3);

            // Set color and opacity of the line, also if it is a draft
            this._setArrowColor(node2, el.visPropOld.strokecolor, el.visPropOld.strokeopacity, el, type);

            return node2;
        },

        /**
         * Updates color of an arrow DOM node.
         * @param {Node} node The arrow node.
         * @param {String} color Color value in a HTML compatible format, e.g. `#00ff00` or `green` for green.
         * @param {Number} opacity
         * @param {JXG.GeometryElement} el The element the arrows are to be attached to
         */
        _setArrowColor: function (node, color, opacity, el, type) {
            if (node) {
                if (Type.isString(color)) {
                    if (type !== 7) {
                        this._setAttribute(function () {
                            node.setAttributeNS(null, 'fill-opacity', opacity);
                            if (Env.supportsCSSFeature('fill', 'context-stroke') /*|| !Env.isWebkitApple()*/ ) {
                                node.setAttributeNS(null, 'fill', 'context-stroke');
                            } else {
                                // 2025: Safari does not support 'context-stroke'
                                node.setAttributeNS(null, 'fill', color);
                            }
                        }, el.visPropOld.fillcolor);
                    } else {
                        this._setAttribute(function () {
                            node.setAttributeNS(null, 'fill', 'none');
                            node.setAttributeNS(null, 'stroke-opacity', opacity);
                            if (Env.supportsCSSFeature('stroke', 'context-stroke') /*|| !Env.isWebkitApple()*/) {
                                node.setAttributeNS(null, 'stroke', 'context-stroke');
                            } else {
                                // 2025: Safari does not support 'context-stroke'
                                node.setAttributeNS(null, 'stroke', color);
                            }
                        }, el.visPropOld.fillcolor);
                    }
                }

                // Reinsertion refreshes markers in Safari and IE but can clear focus.
                if (this.isIE || JXG.isWebkitApple()) {
                    el.rendNode.parentNode.insertBefore(el.rendNode, el.rendNode);
                }
            }
        },

        // Already documented in JXG.AbstractRenderer
        _setArrowWidth: function (node, width, parentNode, size) {
            var s, d;

            if (node) {
                // if (width === 0) {
                //     // display:none does not work well in webkit
                //     node.setAttributeNS(null, 'display', 'none');
                // } else {
                s = width;
                d = s * size;
                this.setAttributeIfChanged(node, "viewBox", 0 + " " + 0 + " " + s * 10 + " " + s * 10);
                this.setAttributeIfChanged(node, "markerHeight", d);
                this.setAttributeIfChanged(node, "markerWidth", d);
                this.setAttributeIfChanged(node, "display", 'inherit');
                // }

                // Reinsertion refreshes markers in Safari and IE but can clear focus.
                if (this.isIE || JXG.isWebkitApple()) {
                    parentNode.parentNode.insertBefore(parentNode, parentNode);
                }
            }
        },

        /* ********* Line related stuff *********** */

        // documented in AbstractRenderer
        updateTicks: function (ticks) {
            var i,
                j,
                c,
                node,
                x,
                y,
                tickStr = "",
                len = ticks.ticks.length,
                len2,
                str,
                isReal = true;

            for (i = 0; i < len; i++) {
                c = ticks.ticks[i];
                x = c[0];
                y = c[1];

                len2 = x.length;
                str = " M " + x[0] + " " + y[0];
                if (!Type.isNumber(x[0])) {
                    isReal = false;
                }
                for (j = 1; isReal && j < len2; ++j) {
                    if (Type.isNumber(x[j])) {
                        str += " L " + x[j] + " " + y[j];
                    } else {
                        isReal = false;
                    }
                }
                if (isReal) {
                    tickStr += str;
                }
            }

            node = ticks.rendNode;

            if (!Type.exists(node)) {
                node = this.createPrim("path", ticks.id);
                this.appendChildPrim(node, ticks.evalVisProp('layer'));
                ticks.rendNode = node;
            }

            this.setAttributeIfChanged(node, "stroke", ticks.evalVisProp('strokecolor'));
            this.setAttributeIfChanged(node, "fill", 'none');
            // node.setAttributeNS(null, 'fill', ticks.evalVisProp('fillcolor'));
            // node.setAttributeNS(null, 'fill-opacity', ticks.evalVisProp('fillopacity'));
            this.setAttributeIfChanged(node, 'stroke-opacity', ticks.evalVisProp('strokeopacity'));
            this.setAttributeIfChanged(node, "stroke-width", ticks.evalVisProp('strokewidth'));

            this.setClipPath(ticks, ticks.evalVisProp('clip'));
            this.updatePathPrim(node, tickStr, ticks.board);
        },

        /* ********* Text related stuff *********** */

        // Already documented in JXG.AbstractRenderer
        displayCopyright: function (str, fontsize) {
            var node, t,
                x = 4 + 1.8 * fontsize,
                y = 6 + fontsize,
                alpha = 0.2;

            node = this.createPrim("text", 'licenseText');
            node.setAttributeNS(null, 'x', x + 'px');
            node.setAttributeNS(null, 'y', y + 'px');
            node.setAttributeNS(null, 'style', 'font-family:Arial,Helvetica,sans-serif; font-size:' +
                fontsize + 'px; opacity:' + alpha + ';');
                // fill:#356AA0;
            node.setAttributeNS(null, 'aria-hidden', 'true');

            t = this.container.ownerDocument.createTextNode(str);
            node.appendChild(t);
            this.appendChildPrim(node, 0);
        },

        // Already documented in JXG.AbstractRenderer
        displayLogo: function (str, fontsize) {
            var node,
                s = 1.5 * fontsize,
                alpha = 0.2;

            node = this.createPrim("image", 'licenseLogo');

            node.setAttributeNS(null, 'x', '5px');
            node.setAttributeNS(null, 'y', '5px');
            node.setAttributeNS(null, 'width', s + 'px');
            node.setAttributeNS(null, 'height', s + 'px');
            node.setAttributeNS(null, "preserveAspectRatio", 'none');
            node.setAttributeNS(null, 'style', 'opacity:' + alpha + ';');
            node.setAttributeNS(null, 'aria-hidden', 'true');

            node.setAttributeNS(this.xlinkNamespace, 'xlink:href', str); // Deprecated
            node.setAttributeNS(null, 'href', str);

            this.appendChildPrim(node, 0);
        },

        // Already documented in JXG.AbstractRenderer
        drawInternalText: function (el) {
            var node = this.createPrim("text", el.id);

            //node.setAttributeNS(null, "style", "alignment-baseline:middle"); // Not yet supported by Firefox
            // Preserve spaces
            //node.setAttributeNS("http://www.w3.org/XML/1998/namespace", "space", 'preserve');
            node.style.whiteSpace = 'nowrap';

            el.rendNodeText = this.container.ownerDocument.createTextNode("");
            node.appendChild(el.rendNodeText);
            this.appendChildPrim(node, el.evalVisProp('layer'));

            return node;
        },

        /**
         * A coordinate change need not change the anchor, or vice versa.
         * Check potentially unchanged values against the live node.
         *
         * @param {JXG.Text} el
         * @param {String} name
         * @param {String} value
         * @param {Boolean} changed
         * @private
         */
        setTextPosition: function (el, name, value, changed) {
            if (changed || el.rendNode.getAttributeNS(null, name) !== value) {
                el.rendNode.setAttributeNS(null, name, value);
            }
        },

        // Already documented in JXG.AbstractRenderer
        updateInternalText: function (el) {
            var content = el.plaintext,
                old = el.visPropOld,
                v, css,
                ev_ax = el.getAnchorX(),
                ev_ay = el.getAnchorY();

            css = el.evalVisProp('cssclass');
            if (el.rendNode.getAttributeNS(null, 'class') !== css) {
                el.rendNode.setAttributeNS(null, "class", css);
                el.needsSizeUpdate = true;
            }

            if (!isNaN(el.coords.scrCoords[1] + el.coords.scrCoords[2])) {
                // Horizontal
                v = el.coords.scrCoords[1];
                if (old.left !== v || old.anchorx !== ev_ax) {
                    this.setTextPosition(el, "x", v + 'px', old.left !== v);

                    if (ev_ax === 'left') {
                        this.setTextPosition(el, "text-anchor", 'start');
                    } else if (ev_ax === 'right') {
                        this.setTextPosition(el, "text-anchor", 'end');
                    } else if (ev_ax === 'middle') {
                        this.setTextPosition(el, "text-anchor", 'middle');
                    }
                    old.left = v;
                    old.anchorx = ev_ax;
                }

                // Vertical
                v = el.coords.scrCoords[2];
                if (old.top !== v || old.anchory !== ev_ay) {
                    this.setTextPosition(el, "y", v + this.vOffsetText * 0.5 + 'px', old.top !== v);

                    // Not supported by IE, edge
                    // el.rendNode.setAttributeNS(null, "dy", '0');
                    // if (ev_ay === 'bottom') {
                    //     el.rendNode.setAttributeNS(null, 'dominant-baseline', 'text-after-edge');
                    // } else if (ev_ay === 'top') {
                    //     el.rendNode.setAttributeNS(null, 'dominant-baseline', 'text-before-edge');
                    // } else if (ev_ay === 'middle') {
                    //     el.rendNode.setAttributeNS(null, 'dominant-baseline', 'middle');
                    // }

                    if (ev_ay === 'bottom') {
                        this.setTextPosition(el, "dy", '0');
                        this.setTextPosition(el, 'dominant-baseline', 'auto');
                    } else if (ev_ay === 'top') {
                        this.setTextPosition(el, "dy", '1.6ex');
                        this.setTextPosition(el, 'dominant-baseline', 'auto');
                    } else if (ev_ay === 'middle') {
                        this.setTextPosition(el, "dy", '0.6ex');
                        this.setTextPosition(el, 'dominant-baseline', 'auto');
                    }
                    old.top = v;
                    old.anchory = ev_ay;
                }
            }
            if (el.htmlStr !== content) {
                el.rendNodeText.data = content;
                el.htmlStr = content;
            }
            this.transformRect(el, el.transformations);
            this.setClipPath(el, !!el.evalVisProp('clip'));
        },

        /**
         * Set color and opacity of internal texts.
         * @private
         * @see JXG.AbstractRenderer#updateTextStyle
         * @see JXG.AbstractRenderer#updateInternalTextStyle
         */
        updateInternalTextStyle: function (el, strokeColor, strokeOpacity, duration) {
            this.setObjectFillColor(el, strokeColor, strokeOpacity);
        },

        /* ********* Image related stuff *********** */

        // Already documented in JXG.AbstractRenderer
        drawImage: function (el) {
            var node = this.createPrim("image", el.id);

            node.setAttributeNS(null, "preserveAspectRatio", 'none');
            this.appendChildPrim(node, el.evalVisProp('layer'));
            el.rendNode = node;

            this.updateImage(el);
        },

        // Already documented in JXG.AbstractRenderer
        transformRect: function (el, t) {
            var s, m, node,
                str = "",
                cx, cy,
                len = t.length;

            if (len === 0 && el.visPropOld.transformed) {
                el.rendNode.removeAttributeNS(null, "transform");
            }
            el.visPropOld.transformed = len > 0;
            if (len > 0) {
                node = el.rendNode;
                m = this.joinTransforms(el, t);
                s = [m[1][1], m[2][1], m[1][2], m[2][2], m[1][0], m[2][0]].join(",");
                if (s.indexOf('NaN') === -1) {
                    str += " matrix(" + s + ") ";
                    if (el.elementClass === Const.OBJECT_CLASS_TEXT && el.visProp.display === 'html') {
                        node.style.transform = str;
                        cx = -el.coords.scrCoords[1];
                        cy = -el.coords.scrCoords[2];
                        switch (el.evalVisProp('anchorx')) {
                            case 'right': cx += el.size[0]; break;
                            case 'middle': cx += el.size[0] * 0.5; break;
                        }
                        switch (el.evalVisProp('anchory')) {
                            case 'bottom': cy += el.size[1]; break;
                            case 'middle': cy += el.size[1] * 0.5; break;
                        }
                        node.style['transform-origin'] = (cx) + 'px ' + (cy) + 'px';
                    } else {
                        // Images and texts with display:'internal'
                        node.setAttributeNS(null, "transform", str);
                    }
                }
            }
        },

        // Already documented in JXG.AbstractRenderer
        updateImageURL: function (el) {
            var url = el.eval(el.url);

            if (el._src !== url) {
                el.imgIsLoaded = false;
                el.rendNode.setAttributeNS(this.xlinkNamespace, 'xlink:href', url); // Deprecated
                el.rendNode.setAttributeNS(null, 'href', url);
                el._src = url;

                return true;
            }

            return false;
        },

        // Already documented in JXG.AbstractRenderer
        updateImageStyle: function (el, doHighlight) {
            var css = el.evalVisProp(
                doHighlight ? 'highlightcssclass' : 'cssclass'
            );

            el.rendNode.setAttributeNS(null, "class", css);
        },

        // Already documented in JXG.AbstractRenderer
        drawForeignObject: function (el) {
            el.rendNode = this.appendChildPrim(
                this.createPrim("foreignObject", el.id),
                el.evalVisProp('layer')
            );

            this.appendNodesToElement(el, 'foreignObject');
            this.updateForeignObject(el);
        },

        // Already documented in JXG.AbstractRenderer
        updateForeignObject: function (el) {
            if (el._useUserSize) {
                el.rendNode.style.overflow = 'hidden';
            } else {
                el.rendNode.style.overflow = 'visible';
            }

            this.updateRectPrim(
                el.rendNode,
                el.coords.scrCoords[1],
                el.coords.scrCoords[2] - el.size[1],
                el.size[0],
                el.size[1]
            );

            if (el.evalVisProp('evaluateOnlyOnce') !== true || !el.renderedOnce) {
                el.rendNode.innerHTML = el.content;
                el.renderedOnce = true;
            }
            this._updateVisual(el, { stroke: true, dash: true }, true);
        },

        /* ********* Render primitive objects *********** */

        // Already documented in JXG.AbstractRenderer
        appendChildPrim: function (node, level) {
            if (!Type.exists(level)) {
                // trace nodes have level not set
                level = 0;
            } else if (level >= Options.layer.numlayers) {
                level = Options.layer.numlayers - 1;
            }
            this.layer[level].appendChild(node);

            return node;
        },

        // A point face change replaces the shape, but its gradient remains in defs.
        // The copy of a traced element needs a gradient of its own, since the element may change or be removed.
        appendNodesToElement: function (el) {
            if (el.isTrace) {
                this.setGradient(el);
                el.rendNode._jxgTraceGradient = el.gradNode;
            } else if (el.gradNode) {
                el.rendNode.style.fill = this.toURL(el.gradNode.id);
            }
        },

        // Already documented in JXG.AbstractRenderer
        createPrim: function (type, id) {
            var node = this.container.ownerDocument.createElementNS(this.svgNamespace, type);
            node.setAttributeNS(null, "id", this.uniqName(id));
            node.style.position = 'absolute';
            if (type === 'path') {
                node.setAttributeNS(null, "stroke-linecap", 'round');
                node.setAttributeNS(null, "stroke-linejoin", 'round');
                node.setAttributeNS(null, "fill-rule", 'evenodd');
            }

            return node;
        },

        // A custom filter belongs to its SVG shape. The board filter is shared.
        _removeShadowFilter: function (shape) {
            var filter = shape && shape._jxgShadowFilter;

            if (filter) {
                if (filter.parentNode === this.defs) {
                    this.defs.removeChild(filter);
                }
                shape._jxgShadowFilter = null;
            }
        },

        // Evaluate an option of the shadow. If a function returns undefined, null or NaN, or an
        // array with such an entry, use the last value of the element or else the default value.
        _evalShadow: function (el, key) {
            var val = el.evalVisProp('shadow.' + key),
                last = el.visPropCalc.shadow = el.visPropCalc.shadow || {};

            if (Type.isFunction(el.visProp.shadow[key]) &&
                [].concat(val).some(function (v) { return !Type.exists(v) || v !== v; })) {
                return Type.exists(last[key]) ? last[key] : el.board.options.elements.shadow[key];
            }
            last[key] = Type.isArray(val) ? val.slice() : val;
            return val;
        },

        // Already documented in JXG.AbstractRenderer
        remove: function (shape) {
            // Only the shape of a trace copy is stored, see appendNodesToElement.
            if (shape && shape._jxgTraceGradient) {
                this.remove(shape._jxgTraceGradient);
                shape._jxgTraceGradient = null;
            }
            this._removeShadowFilter(shape);
            if (Type.exists(shape) && Type.exists(shape.parentNode)) {
                // A trace retains only its SVG node. Its markers live in defs.
                if (shape._markerStart) {
                    this.remove(shape._markerStart);
                    shape._markerStart = null;
                }
                if (shape._markerEnd) {
                    this.remove(shape._markerEnd);
                    shape._markerEnd = null;
                }
                shape.parentNode.removeChild(shape);
            }
        },

        // Already documented in JXG.AbstractRenderer
        setLayer: function (el, level, before) {
            var node, elNode;
            if (!Type.exists(level)) {
                level = 0;
            } else if (level >= Options.layer.numlayers) {
                level = Options.layer.numlayers - 1;
            }

            if (el.elementClass === Const.OBJECT_CLASS_TEXT && el.evalVisProp('display') === 'html') {
                // HTML controls are siblings of the SVG root and use CSS stacking.
                el.rendNode.style.zIndex = (parseInt(this.container.style.zIndex, 10) || 0) + level;
                return;
            }

            node = this.layer[level];
            elNode = el.rendNode;
            if (Type.exists(node.moveBefore) && elNode.isConnected && node.isConnected &&
                elNode.ownerDocument === node.ownerDocument) {
                node.moveBefore(elNode, before || null);
            } else {
                node.insertBefore(elNode, before || null);
            }
        },

        // Already documented in JXG.AbstractRenderer
        makeArrows: function (el, a) {
            var node2, str,
                ev_fa = a.evFirst,
                ev_la = a.evLast;

            if (this.isIE && el.visPropCalc.visible && (ev_fa || ev_la)) {
                // Necessary, since Safari is the new IE (11.2024)
                el.rendNode.parentNode.insertBefore(el.rendNode, el.rendNode);
                return;
            }

            // We can not compare against visPropOld if there is need for a new arrow head,
            // since here visPropOld and ev_fa / ev_la already have the same value.
            // This has been set in _updateVisual.
            //
            node2 = el.rendNodeTriangleStart;
            if (ev_fa) {
                str = this.uniqName(el.id + 'TriangleStart' + a.typeFirst);

                // If we try to set the same arrow head as is already set, we can bail out now
                if (!Type.exists(node2) || node2.id !== str) {
                    if (node2) {
                        this.remove(node2);
                    }
                    node2 = this.container.ownerDocument.getElementById(str);
                    // Check if the marker already exists.
                    // If not, create a new marker
                    if (node2 === null) {
                        node2 = this._createArrowHead(el, "Start", a.typeFirst);
                        this.defs.appendChild(node2);
                    }
                    el.rendNodeTriangleStart = el.rendNode._markerStart = node2;
                    el.rendNode.setAttributeNS(null, 'marker-start', this.toURL(str));
                }
            } else {
                if (Type.exists(node2)) {
                    this.remove(node2);
                    el.rendNodeTriangleStart = el.rendNode._markerStart = null;
                }
                // el.rendNode.setAttributeNS(null, "marker-start", null);
                el.rendNode.removeAttributeNS(null, 'marker-start');
            }

            node2 = el.rendNodeTriangleEnd;
            if (ev_la) {
                str = this.uniqName(el.id + 'TriangleEnd' + a.typeLast);

                // If we try to set the same arrow head as is already set, we can bail out now
                if (!Type.exists(node2) || node2.id !== str) {
                    if (node2) {
                        this.remove(node2);
                    }
                    node2 = this.container.ownerDocument.getElementById(str);
                    // Check if the marker already exists.
                    // If not, create a new marker
                    if (node2 === null) {
                        node2 = this._createArrowHead(el, "End", a.typeLast);
                        this.defs.appendChild(node2);
                    }
                    el.rendNodeTriangleEnd = el.rendNode._markerEnd = node2;
                    el.rendNode.setAttributeNS(null, "marker-end", this.toURL(str));
                }
            } else {
                if (Type.exists(node2)) {
                    this.remove(node2);
                    el.rendNodeTriangleEnd = el.rendNode._markerEnd = null;
                }
                // el.rendNode.setAttributeNS(null, "marker-end", null);
                el.rendNode.removeAttributeNS(null, "marker-end");
            }
        },

        // Already documented in JXG.AbstractRenderer
        updateEllipsePrim: function (node, x, y, rx, ry) {
            var huge = 1000000;

            huge = 200000; // IE
            // webkit does not like huge values if the object is dashed
            // iE doesn't like huge values above 216000
            x = Math.abs(x) < huge ? x : (huge * x) / Math.abs(x);
            y = Math.abs(y) < huge ? y : (huge * y) / Math.abs(y);
            rx = Math.abs(rx) < huge ? rx : (huge * rx) / Math.abs(rx);
            ry = Math.abs(ry) < huge ? ry : (huge * ry) / Math.abs(ry);

            if (!isNaN(x + y)) {
                this.setAttributeIfChanged(node, "cx", x);
                this.setAttributeIfChanged(node, "cy", y);
            }
            this.setAttributeIfChanged(node, "rx", Math.abs(rx));
            this.setAttributeIfChanged(node, "ry", Math.abs(ry));
        },

        // Already documented in JXG.AbstractRenderer
        updateLinePrim: function (node, p1x, p1y, p2x, p2y) {
            var huge = 1000000;

            huge = 200000; //IE
            if (!isNaN(p1x + p1y + p2x + p2y)) {
                // webkit does not like huge values if the object is dashed
                // IE doesn't like huge values above 216000
                p1x = Math.abs(p1x) < huge ? p1x : (huge * p1x) / Math.abs(p1x);
                p1y = Math.abs(p1y) < huge ? p1y : (huge * p1y) / Math.abs(p1y);
                p2x = Math.abs(p2x) < huge ? p2x : (huge * p2x) / Math.abs(p2x);
                p2y = Math.abs(p2y) < huge ? p2y : (huge * p2y) / Math.abs(p2y);

                this.setAttributeIfChanged(node, "x1", p1x);
                this.setAttributeIfChanged(node, "y1", p1y);
                this.setAttributeIfChanged(node, "x2", p2x);
                this.setAttributeIfChanged(node, "y2", p2y);
            }
        },

        // Already documented in JXG.AbstractRenderer
        updatePathPrim: function (node, str) {
            if (str === "") {
                str = "M 0 0";
            }
            if (node.getAttributeNS(null, "d") !== str) {
                node.setAttributeNS(null, "d", str);
            }
        },

        // Already documented in JXG.AbstractRenderer
        updatePathStringPoint: function (el, size, type) {
            var s = "",
                scr = el.coords.scrCoords,
                sqrt32 = size * Math.sqrt(3) * 0.5,
                s05 = size * 0.5;

            if (type === 'x') {
                s = ' M ' + (scr[1] - size) + ' ' + (scr[2] - size) +
                    ' L ' + (scr[1] + size) + ' ' + (scr[2] + size) +
                    ' M ' + (scr[1] + size) + ' ' + (scr[2] - size) +
                    ' L ' + (scr[1] - size) + ' ' + (scr[2] + size);
            } else if (type === '+') {
                s = ' M ' + (scr[1] - size) + ' ' + scr[2] +
                    ' L ' + (scr[1] + size) + ' ' + scr[2] +
                    ' M ' + scr[1] + ' ' + (scr[2] - size) +
                    ' L ' + scr[1] + ' ' + (scr[2] + size);
            } else if (type === '|') {
                s = ' M ' + scr[1] + ' ' + (scr[2] - size) +
                    ' L ' + scr[1] + ' ' + (scr[2] + size);
            } else if (type === '-') {
                s = ' M ' + (scr[1] - size) + ' ' + scr[2] +
                    ' L ' + (scr[1] + size) + ' ' + scr[2];
            } else if (type === '<>' || type === '<<>>') {
                if (type === '<<>>') {
                    size *= 1.41;
                }
                s = ' M ' + (scr[1] - size) + ' ' + scr[2] +
                    ' L ' + scr[1] + ' ' + (scr[2] + size) +
                    ' L ' + (scr[1] + size) + ' ' + scr[2] +
                    ' L ' + scr[1] + ' ' + (scr[2] - size) +' Z ';
            } else if (type === '^') {
                s = ' M ' + scr[1] + ' ' + (scr[2] - size) +
                    ' L ' + (scr[1] - sqrt32) + ' ' + (scr[2] + s05) +
                    ' L ' + (scr[1] + sqrt32) + ' ' + (scr[2] + s05) +' Z '; // close path
            } else if (type === 'v') {
                s = ' M ' + scr[1] + ' ' + (scr[2] + size) +
                    ' L ' + (scr[1] - sqrt32) + ' ' + (scr[2] - s05) +
                    ' L ' + (scr[1] + sqrt32) + ' ' + (scr[2] - s05) + ' Z ';
            } else if (type === '>') {
                s = ' M ' + (scr[1] + size) + ' ' + scr[2] +
                    ' L ' + (scr[1] - s05) + ' ' + (scr[2] - sqrt32) +
                    ' L ' + (scr[1] - s05) + ' ' + (scr[2] + sqrt32) + ' Z ';
            } else if (type === '<') {
                s = ' M ' + (scr[1] - size) + ' ' + scr[2] +
                    ' L ' + (scr[1] + s05) + ' ' + (scr[2] - sqrt32) +
                    ' L ' + (scr[1] + s05) + ' ' + (scr[2] + sqrt32) + ' Z ';
            }
            return s;
        },

        // Already documented in JXG.AbstractRenderer
        updatePathStringPrim: function (el) {
            var i,
                points = el._getPathPoints ? el._getPathPoints() : el.points,
                scr, scx, scy,
                cache, xy, len,
                symbm = ' M ',
                symbl = ' L ',
                symbc = ' C ',
                nextSymb = symbm,
                M = Env.maxScreenCoord,
                scr2, d,
                // sc1, sc2,
                // sc, scr2,
                // d, z1, scr1, lbda, mu,
                // xt, xb, yt, yb,
                // xl, xr, yl, yr,
                pStr = '';

            len = el.numberPoints <= 0 ? 0 : Math.min(points.length, el.numberPoints);
            if (el.visPropOld && (el.bezierDegree !== 1 || len < 2)) {
                el.visPropOld.svgPath = null;
            }
            if (len <= 0) {
                return '';
            }

            if (el.bezierDegree === 1) {
                // Samples are mutable. Compare screen coordinates, including
                // NaN pen lifts, before converting them to decimal strings.
                if (el.visPropOld && len >= 2 && Number.isInteger(len)) {
                    cache = el.visPropOld.svgPath;
                    if (cache && cache.xy.length === 2 * len && cache.limit === M) {
                        xy = cache.xy;
                        for (i = 0; i < len; i++) {
                            scr = points[i] && points[i].scrCoords;
                            if (!scr || !Object.is(scr[1], xy[2 * i]) || !Object.is(scr[2], xy[2 * i + 1])) {
                                break;
                            }
                        }
                        if (i === len) {
                            return cache.path;
                        }
                    } else {
                        xy = new Float64Array(2 * len);
                    }
                    el.visPropOld.svgPath = null;
                }
                for (i = 0; i < len; i++) {
                    if (points[i] === undefined) {
                        xy = null;
                        continue;
                    }
                    scr = points[i].scrCoords;
                    if (xy) {
                        if (typeof scr[1] === 'number' && typeof scr[2] === 'number') {
                            xy[2 * i] = scr[1];
                            xy[2 * i + 1] = scr[2];
                        } else {
                            xy = null;
                        }
                    }
                    if (isNaN(scr[1]) || isNaN(scr[2])) {
                        // PenUp
                        nextSymb = symbm;
                    } else {
                        // Chrome has problems with values being too far away.
                        // In early implementations it was recommended to restrict numbers to abs value 5000,
                        // see https://oreillymedia.github.io/Using_SVG/extras/ch08-precision.html#:~:text=If%20you%20are%20creating%20a,no%20bigger%20than%20%C2%B15%2C000.
                        // Attention: there may be conflicts with RDP smoothing.
                        //
                        // March 2026: This restriction seems to be obsolete.
                        // Meanwhile all major browsers support 32 floats, see
                        // https://www.w3.org/TR/SVG/types.html, section "4.2.1. Real number precision"
                        //
                        // Change in-place:
                        // scr[1] = Math.max(Math.min(scr[1], M), -M);
                        // scr[2] = Math.max(Math.min(scr[2], M), -M);
                        // Change not in-place (preferred 2026):
                        // sc1 = Math.max(Math.min(scr[1], M), -M);
                        // sc2 = Math.max(Math.min(scr[2], M), -M);
                        scx = scr[1];
                        scy = scr[2];

                        // Some first steps to project coordinates to the virtual
                        // clip box [-M, M, M, -M].
                        if (Math.abs(scx) > M || Math.abs(scy) > M) {
                            // Search for point inside of virtual canvas
                            if (i > 0) {
                                scr2 = points[i - 1].scrCoords;
                            } else if (i < len - 1) {
                                scr2 = points[i + 1].scrCoords;
                            } else {
                                continue;
                            }
                            if (i < len - 1 && (isNaN(scr2[1]) || isNaN(scr2[2]))) {
                                scr2 = points[i + 1].scrCoords;
                            }
                            if ((isNaN(scr2[1]) || isNaN(scr2[2]))) {
                                continue;
                            }

                            // Approximate point
                            if (Math.abs(scy) > M) {
                                d = scy - scr2[2];
                                scy = Math.max(Math.min(scy, M), -M);
                                scx = scr2[1] + (scx - scr2[1]) * (scy - scr2[2]) / d;
                            }
                            if (Math.abs(scx) > M) {
                                d = scx - scr2[1];
                                scx = Math.max(Math.min(scx, M), -M);
                                scy = scr2[2] + (scy - scr2[2]) * (scx - scr2[1]) / d;
                            }
                        }
                        if (isNaN(scx) || isNaN(scy)) {
                            // The point is at infinity. Browsers stop drawing at a NaN in the path.
                            continue;
                        }
                        // scx = (Math.abs(scx) < M) ? scx : Math.max(Math.min(scx, M), -M);
                        // scy = (Math.abs(scy) < M) ? scy : Math.max(Math.min(scy, M), -M);

                        // Intersections with the clip box.
                        // Todo: choose the right one.
                        // if (i > 0) {
                        //     scr1 = points[i - 1].scrCoords;
                        //     d = sc2 - scr1[2];
                        //     if (d !== 0) {
                        //         lbda = (M - scr1[2]) / d;
                        //         xt = scr1[1] + lbda * (sc1 - scr1[1]); yt = M;

                        //         lbda = (-M - scr1[2]) / d;
                        //         xb = scr1[1] + lbda * (sc1 - scr1[1]); yb = -M;
                        //     }
                        //     d = sc1 - scr1[1];
                        //     if (d !== 0) {
                        //         lbda = (M - scr1[2]) / d;
                        //         yr = scr1[2] + lbda * (sc2 - scr1[2]); xr = M;
                        //         lbda = (-M - scr1[2]) / d;
                        //         yl = scr1[2] + lbda * (sc2 - scr1[2]); xl = -M;
                        //     }
                        // }
                        //
                        // Attention: first coordinate may be inaccurate if far way
                        // pStr += [nextSymb, scr[1], ' ', scr[2]].join('');
                        // pStr += nextSymb + scr[1] + ' ' + scr[2]; // '+' seems to be faster than 'join' now (webkit and firefox)
                        pStr += nextSymb + scx + ' ' + scy; // '+' seems to be faster than 'join' now (webkit and firefox)
                        nextSymb = symbl;
                    }
                }
                if (xy) {
                    el.visPropOld.svgPath = {xy: xy, limit: M, path: pStr};
                }
            } else if (el.bezierDegree === 3) {
                i = 0;
                while (i < len) {
                    if (points[i] === undefined) {
                        i++;
                        continue;
                    }
                    scr = points[i].scrCoords;
                    scx = scr[1];
                    scy = scr[2];
                    if (isNaN(scx) || isNaN(scy)) {
                        // PenUp
                        nextSymb = symbm;
                    } else {
                        pStr += nextSymb + scx + ' ' + scy;
                        if (nextSymb === symbc) {
                            i += 1;
                            scr = points[i].scrCoords;
                            pStr += ' ' + scr[1] + ' ' + scr[2];
                            i += 1;
                            scr = points[i].scrCoords;
                            pStr += ' ' + scr[1] + ' ' + scr[2];
                        }
                        nextSymb = symbc;
                    }
                    i += 1;
                }
            }

            return pStr;
        },

        // Already documented in JXG.AbstractRenderer
        updatePathStringBezierPrim: function (el) {
            var i, j, k,
                scr, sc1, sc2,
                lx, ly,
                len,
                symbm = ' M ',
                symbl = ' C ',
                nextSymb = symbm,
                // M = Env.maxScreenCoord,
                pStr = '',
                f = el.evalVisProp('strokewidth'),
                isNoPlot = el.evalVisProp('curvetype') !== 'plot';

            if (el.numberPoints <= 0) {
                return '';
            }

            if (isNoPlot && el.board.options.curve.RDPsmoothing) {
                el.points = Numerics.RamerDouglasPeucker(el.points, 0.5);
            }

            len = Math.min(el.points.length, el.numberPoints);
            for (j = 1; j < 3; j++) {
                nextSymb = symbm;
                for (i = 0; i < len; i++) {
                    scr = el.points[i].scrCoords;

                    if (isNaN(scr[1]) || isNaN(scr[2])) {
                        // PenUp
                        nextSymb = symbm;
                    } else {
                        // Chrome has problems with values being too far away.
                        // scr[1] = Math.max(Math.min(scr[1], M), -M);
                        // scr[2] = Math.max(Math.min(scr[2], M), -M);
                        // sc1 = Math.max(Math.min(scr[1], M), -M);
                        // sc2 = Math.max(Math.min(scr[2], M), -M);
                        sc1 = scr[1];
                        sc2 = scr[2];

                        // Attention: first coordinate may be inaccurate if far way
                        if (nextSymb === symbm) {
                            //pStr += [nextSymb, scr[1], ' ', scr[2]].join('');
                            pStr += nextSymb + sc1 + ' ' + sc2;   // Seems to be faster now (webkit and firefox)
                        } else {
                            k = 2 * j;
                            pStr += [
                                nextSymb,
                                lx + (sc1 - lx) * 0.333 + f * (k * Math.random() - j), ' ',
                                ly + (sc2 - ly) * 0.333 + f * (k * Math.random() - j), ' ',
                                lx + (sc1 - lx) * 0.666 + f * (k * Math.random() - j), ' ',
                                ly + (sc2 - ly) * 0.666 + f * (k * Math.random() - j), ' ',
                                sc1, ' ', sc2
                            ].join('');
                        }

                        nextSymb = symbl;
                        lx = sc1;
                        ly = sc2;
                    }
                }
            }
            return pStr;
        },

        // Already documented in JXG.AbstractRenderer
        updatePolygonPrim: function (node, el) {
            var i,
                pStr = "",
                scrCoords,
                len = el.vertices.length;

            this.setAttributeIfChanged(node, "stroke", 'none');
            this.setAttributeIfChanged(node, "fill-rule", 'evenodd');
            if (el.elType === 'polygonalchain') {
                len++;
            }

            for (i = 0; i < len - 1; i++) {
                if (el.vertices[i].isReal) {
                    scrCoords = el.vertices[i].coords.scrCoords;
                    pStr = pStr + scrCoords[1] + "," + scrCoords[2];
                } else {
                    node.setAttributeNS(null, "points", "");
                    return;
                }

                if (i < len - 2) {
                    pStr += " ";
                }
            }
            if (pStr.indexOf('NaN') === -1) {
                this.setAttributeIfChanged(node, "points", pStr);
            }
        },

        // Already documented in JXG.AbstractRenderer
        updateRectPrim: function (node, x, y, w, h) {
            this.setAttributeIfChanged(node, "x", x);
            this.setAttributeIfChanged(node, "y", y);
            this.setAttributeIfChanged(node, "width", w);
            this.setAttributeIfChanged(node, "height", h);
        },

        /* ********* Set attributes *********** */

        /**
         * Call user-defined function to set visual attributes.
         * If "testAttribute" is the empty string, the function
         * is called immediately, otherwise it is called in a timeOut.
         *
         * This is necessary to realize smooth transitions but avoid transitions
         * when first creating the objects.
         *
         * Usually, the string in testAttribute is the visPropOld attribute
         * of the values which are set.
         *
         * @param {Function} setFunc       Some function which usually sets some attributes
         * @param {String} testAttribute If this string is the empty string  the function is called immediately,
         *                               otherwise it is called in a setTimeout, together with all functions
         *                               which are waiting at that time.
         * @see JXG.SVGRenderer#_doDelayedWrites
         * @see JXG.SVGRenderer#setObjectFillColor
         * @see JXG.SVGRenderer#setObjectStrokeColor
         * @see JXG.SVGRenderer#_setArrowColor
         * @private
         */
        _setAttribute: function (setFunc, testAttribute) {
            if (testAttribute === "") {
                setFunc();
            } else {
                this._delayedWrites.push(setFunc);
                if (this._delayedWrites.length === 1) {
                    window.setTimeout(this._doDelayedWrites.bind(this), 1);
                }
            }
        },

        /**
         * Call all functions which have been delayed by {@link JXG.SVGRenderer#_setAttribute} in their order.
         *
         * @see JXG.SVGRenderer#dumpToDataURI
         * @private
         */
        _doDelayedWrites: function () {
            var i,
                writes = this._delayedWrites;

            this._delayedWrites = [];
            for (i = 0; i < writes.length; i++) {
                writes[i]();
            }
        },

        display: function (el, val) {
            var node;

            if (el && el.rendNode) {
                el.visPropOld.visible = val;
                node = el.rendNode;
                if (val) {
                    node.setAttributeNS(null, "display", 'inline');
                    node.style.visibility = 'inherit';
                } else {
                    node.setAttributeNS(null, "display", 'none');
                    node.style.visibility = 'hidden';
                }
            }
        },

        // documented in JXG.AbstractRenderer
        hide: function (el) {
            JXG.deprecated("Board.renderer.hide()", "Board.renderer.display()");
            this.display(el, false);
        },

        // documented in JXG.AbstractRenderer
        setARIA: function (el) {
            var key, k, v,
                announcer = el.board.attr.announcer && el.board.attr.announcer.enabled,
                enabled = el.evalVisProp('aria.enabled');

            // Run one last time when disabled to remove only attributes set here.
            if (!enabled && !el.visPropOld['aria.enabled']) {
                return;
            }
            el.visPropOld['aria.enabled'] = enabled;
            for (key in el.visProp.aria) {
                if (el.visProp.aria.hasOwnProperty(key) && key !== 'enabled' && key !== 'announce') {
                    k = 'aria.' + key;
                    // With the board announcer, 'live' is the politeness of the message
                    // and not an attribute of the element.
                    v = enabled && !(announcer && key === 'live') ? this.evalARIA(el, key) : null;
                    if (!Type.exists(v)) {
                        if (Type.exists(el.visPropOld[k])) {
                            el.rendNode.removeAttribute('aria-' + key);
                            // Not undefined: evalARIA ignores errors only before the first value.
                            el.visPropOld[k] = null;
                        }
                    } else if (el.visPropOld[k] !== v) {
                        this.setPropertyPrim(el.rendNode, 'aria-' + key, v);
                        el.visPropOld[k] = v;
                    }
                }
            }

            if (announcer && enabled) {
                this.announceARIA(el);
            }
        },

        // documented in JXG.AbstractRenderer
        setBuffering: function (el, type) {
            el.rendNode.setAttribute("buffered-rendering", type);
        },

        // documented in JXG.AbstractRenderer
        setCssClass(el, cssClass) {

            if (el.visPropOld.cssclass !== cssClass) {
                this.setPropertyPrim(el.rendNode, 'class', cssClass);
                el.visPropOld.cssclass = cssClass;
            }
        },

        // documented in JXG.AbstractRenderer
        setDashStyle: function (el) {
            var dashStyle = el.evalVisProp('dash'),
                ds = el.evalVisProp('dashscale'),
                sw = ds ? 0.5 * el.evalVisProp('strokewidth') : 1,
                node = el.rendNode;

            if (dashStyle > 0) {
                this.setAttributeIfChanged(node, "stroke-dasharray",
                    // sw could distinguish highlighting or not.
                    // But it seems to preferable to ignore this.
                    this.dashArray[dashStyle - 1].map(function (x) { return x * sw; }).join(',')
                );
            } else {
                if (node.hasAttributeNS(null, "stroke-dasharray")) {
                    node.removeAttributeNS(null, "stroke-dasharray");
                }
            }
        },

        // documented in JXG.AbstractRenderer
        setGradient: function (el) {
            var fillNode = el.rendNode,
                node, node2, node3,
                ev_g = el.evalVisProp('gradient');

            // A new gradient reuses the same id. Remove the old definition so
            // the shape's fill URL resolves to the current stops.
            if (el.gradNode && el.gradNode.parentNode === this.defs) {
                this.defs.removeChild(el.gradNode);
            }
            if (ev_g === "linear" || ev_g === 'radial') {
                node = this.createPrim(ev_g + "Gradient", el.id + "_gradient");
                node2 = this.createPrim("stop", el.id + "_gradient1");
                node3 = this.createPrim("stop", el.id + "_gradient2");
                node.appendChild(node2);
                node.appendChild(node3);
                this.defs.appendChild(node);
                fillNode.style.fill = this.toURL(node.id);
                el.gradNode1 = node2;
                el.gradNode2 = node3;
                el.gradNode = node;
            } else {
                fillNode.style.removeProperty('fill');
                el.gradNode = el.gradNode1 = el.gradNode2 = null;
            }
        },

        // documented in JXG.AbstractRenderer
        setLineCap: function (el) {
            var capStyle = el.evalVisProp('linecap');

            if (
                capStyle === undefined ||
                capStyle === "" ||
                el.visPropOld.linecap === capStyle ||
                !Type.exists(el.rendNode)
            ) {
                return;
            }

            this.setPropertyPrim(el.rendNode, "stroke-linecap", capStyle);
            el.visPropOld.linecap = capStyle;
        },

        // documented in JXG.AbstractRenderer
        setObjectFillColor: function (el, color, opacity, rendNode) {
            var node, c, rgbo, oo, same, settled, pending,
                rgba = color,
                o = opacity,
                grad = el.evalVisProp('gradient');

            o = o > 0 ? o : 0;

            same = el.visPropOld.fillcolor === rgba && el.visPropOld.fillopacity === o;
            if (same && grad === null) {
                return;
            }
            if (Type.exists(rgba) && rgba !== false) {
                if (rgba.length !== 9) {
                    // RGB, not RGBA
                    c = rgba;
                    oo = o;
                } else {
                    // True RGBA, not RGB
                    rgbo = Color.rgba2rgbo(rgba);
                    c = rgbo[0];
                    oo = o * rgbo[1];
                }

                if (rendNode === undefined) {
                    node = el.rendNode;
                } else {
                    node = rendNode;
                }

                // Gradient stops may change even when the point's base paint is
                // unchanged. Check the live node as well as the requested values.
                settled = same && el.elementClass === Const.OBJECT_CLASS_POINT &&
                    (grad === "linear" || grad === "radial") && !node._pendingSVGFill &&
                    c !== "none" && node.getAttributeNS(null, "fill") === c &&
                    node.getAttributeNS(null, "fill-opacity") === String(oo) &&
                    node.getAttributeNS(null, "pointer-events") === "visiblePainted";

                if (!settled && c !== "none" && c !== "" && c !== false) {
                    this._setAttribute(function () {
                        node.setAttributeNS(null, "fill", c);
                    }, el.visPropOld.fillcolor);
                }

                if (el.type === JXG.OBJECT_TYPE_IMAGE) {
                    this._setAttribute(function () {
                        node.setAttributeNS(null, "opacity", oo);
                    }, el.visPropOld.fillopacity);
                    //node.style['opacity'] = oo;  // This would overwrite values set by CSS class.
                } else if (!settled) {
                    if (c === 'none') {
                        oo = 0;
                    }
                    // Keep an unfilled shape transparent to a foreignObject below it.
                    this.setAttributeIfChanged(node, "pointer-events",
                        c === 'none' ? 'visibleStroke' : 'visiblePainted');

                    // A shaded face changes color as the view rotates, often at
                    // constant opacity. Only trust the live opacity if an older
                    // timer cannot overwrite it. Track pending writes on their
                    // target node, independent of element and visPropOld resets.
                    if (el.elementClass !== Const.OBJECT_CLASS_CURVE || node._pendingSVGFill ||
                        node.getAttributeNS(null, 'fill-opacity') !== String(oo)) {
                        pending = el.visPropOld.fillopacity !== "";
                        if (pending) {
                            node._pendingSVGFill = (node._pendingSVGFill || 0) + 1;
                        }
                        this._setAttribute(function () {
                            if (pending) {
                                node._pendingSVGFill--;
                            }
                            node.setAttributeNS(null, 'fill-opacity', oo);
                        }, el.visPropOld.fillopacity);
                    }
                }

                if (grad === "linear" || grad === 'radial') {
                    this.updateGradient(el);
                }
            }
            el.visPropOld.fillcolor = rgba;
            el.visPropOld.fillopacity = o;
        },

        // documented in JXG.AbstractRenderer
        setObjectStrokeColor: function (el, color, opacity) {
            var rgba = color,
                c, rgbo,
                o = opacity,
                oo, node;

            o = o > 0 ? o : 0;

            if (el.visPropOld.strokecolor === rgba && el.visPropOld.strokeopacity === o) {
                return;
            }

            if (Type.exists(rgba) && rgba !== false) {
                if (rgba.length !== 9) {
                    // RGB, not RGBA
                    c = rgba;
                    oo = o;
                } else {
                    // True RGBA, not RGB
                    rgbo = Color.rgba2rgbo(rgba);
                    c = rgbo[0];
                    oo = o * rgbo[1];
                }

                node = el.rendNode;

                if (el.elementClass === Const.OBJECT_CLASS_TEXT) {
                    if (el.evalVisProp('display') === 'html') {
                        this._setAttribute(function () {
                            node.style.color = c;
                            node.style.opacity = oo;
                        }, el.visPropOld.strokecolor);
                    } else {
                        this._setAttribute(function () {
                            node.setAttributeNS(null, 'fill', c);
                            node.setAttributeNS(null, 'fill-opacity', oo);
                        }, el.visPropOld.strokecolor);
                    }
                } else {
                    this._setAttribute(function () {
                        node.setAttributeNS(null, "stroke", c);
                        node.setAttributeNS(null, 'stroke-opacity', oo);
                    }, el.visPropOld.strokecolor);
                }

                if (
                    el.elementClass === Const.OBJECT_CLASS_CURVE ||
                    el.elementClass === Const.OBJECT_CLASS_LINE
                ) {
                    if (el.evalVisProp('firstarrow')) {
                        this._setArrowColor(
                            el.rendNodeTriangleStart,
                            c, oo, el,
                            el.visPropCalc.typeFirst
                        );
                    }

                    if (el.evalVisProp('lastarrow')) {
                        this._setArrowColor(
                            el.rendNodeTriangleEnd,
                            c, oo, el,
                            el.visPropCalc.typeLast
                        );
                    }
                }
            }

            el.visPropOld.strokecolor = rgba;
            el.visPropOld.strokeopacity = o;
        },

        // documented in JXG.AbstractRenderer
        setObjectStrokeWidth: function (el, width) {
            var node,
                w = width;

            if (isNaN(w) || el.visPropOld.strokewidth === w) {
                return;
            }

            node = el.rendNode;
            this.setPropertyPrim(node, "stroked", 'true');
            if (Type.exists(w)) {
                this.setPropertyPrim(node, "stroke-width", w + 'px');

                // if (el.elementClass === Const.OBJECT_CLASS_CURVE ||
                // el.elementClass === Const.OBJECT_CLASS_LINE) {
                //     if (el.evalVisProp('firstarrow')) {
                //         this._setArrowWidth(el.rendNodeTriangleStart, w, el.rendNode);
                //     }
                //
                //     if (el.evalVisProp('lastarrow')) {
                //         this._setArrowWidth(el.rendNodeTriangleEnd, w, el.rendNode);
                //     }
                // }
            }
            el.visPropOld.strokewidth = w;
        },

        // documented in JXG.AbstractRenderer
        setObjectTransition: function (el, duration) {
            var node, props,
                transitionArr = [],
                transitionStr,
                i,
                len = 0,
                nodes = ["rendNode", "rendNodeTriangleStart", "rendNodeTriangleEnd"];

            if (duration === undefined) {
                duration = el.evalVisProp('transitionduration');
            }

            props = el.evalVisProp('transitionproperties');
            if (duration === el.visPropOld.transitionduration &&
                props === el.visPropOld.transitionproperties) {
                return;
            }

            // if (
            //     el.elementClass === Const.OBJECT_CLASS_TEXT &&
            //     el.evalVisProp('display') === "html"
            // ) {
            //     // transitionStr = " color " + duration + "ms," +
            //     //     " opacity " + duration + 'ms'
            //     transitionStr = " all " + duration + "ms ease";
            // } else {
            //     transitionStr =
            //         " fill " + duration + "ms," +
            //         " fill-opacity " + duration + "ms," +
            //         " stroke " + duration + "ms," +
            //         " stroke-opacity " + duration + "ms," +
            //         " stroke-width " + duration + "ms," +
            //         " width " + duration + "ms," +
            //         " height " + duration + "ms," +
            //         " rx " + duration + "ms," +
            //         " ry " + duration + 'ms'
            // }

            if (Type.exists(props)) {
                len = props.length;
            }
            for (i = 0; i < len; i++) {
                transitionArr.push(props[i] + ' ' + duration + 'ms');
            }
            transitionStr = transitionArr.join(', ');

            len = nodes.length;
            for (i = 0; i < len; ++i) {
                if (el[nodes[i]]) {
                    node = el[nodes[i]];
                    node.style.transition = transitionStr;
                }
            }

            el.visPropOld.transitionduration = duration;
            el.visPropOld.transitionproperties = props;
        },

        // documented in JXG.AbstractRenderer
        setShadow: function (el) {
            var ev_s = el.evalVisProp('shadow'),
                ev_s_json, c, b, bl, o, op, id,
                use_board_filter = true,
                show = false;

            if (typeof ev_s === 'boolean') {
                use_board_filter = true;
                show = ev_s;
                c = 'none';
                b = 3;
                bl = 0.1;
                o = [5, 5];
                op = 1;
            } else {
                if (el.evalVisProp('shadow.enabled')) {
                    use_board_filter = false;
                    show = true;
                    c = JXG.rgbParser(this._evalShadow(el, 'color'));
                    b = this._evalShadow(el, 'blur');
                    bl = this._evalShadow(el, 'blend');
                    o = this._evalShadow(el, 'offset');
                    op = this._evalShadow(el, 'opacity');
                } else {
                    show = false;
                }
            }

            // Compare the evaluated options
            ev_s_json = JSON.stringify(use_board_filter ? show : [c, b, bl, o, op]);
            if (ev_s_json === el.visPropOld.shadow) {
                return;
            }

            if (Type.exists(el.rendNode)) {
                this._removeShadowFilter(el.rendNode);
                if (show) {
                    if (use_board_filter) {
                        el.rendNode.setAttributeNS(null, 'filter', this.toURL(this.container.id + '_' + 'f1'));
                        // 'url(#' + this.container.id + '_' + 'f1)');
                    } else {
                        id = el.rendNode.id + '_' + 'f1';
                        el.rendNode._jxgShadowFilter = this.createShadowFilter(id, c, op, bl, b, o);
                        this.defs.appendChild(el.rendNode._jxgShadowFilter);
                        el.rendNode.setAttributeNS(null, 'filter', this.toURL(id));
                        // 'url(#' + id + ')');
                    }
                } else {
                    el.rendNode.removeAttributeNS(null, 'filter');
                }
            }

            el.visPropOld.shadow = ev_s_json;
        },

        // documented in JXG.AbstractRenderer
        setTabindex: function (el) {
            var val;
            if (el.board.attr.keyboard.enabled && Type.exists(el.rendNode)) {
                val = el.evalVisProp('tabindex');
                if (!el.visPropCalc.visible /* || el.evalVisProp('fixed') */) {
                    val = null;
                }
                if (val !== el.visPropOld.tabindex) {
                    if (Type.exists(val)) {
                        el.rendNode.setAttribute("tabindex", val);
                    } else {
                        el.rendNode.removeAttribute("tabindex");
                    }
                    el.visPropOld.tabindex = val;
                }
            }
        },

        // documented in JXG.AbstractRenderer
        setPropertyPrim: function (node, key, val) {
            if (key === 'stroked') {
                return;
            }
            node.setAttributeNS(null, key, val);
        },

        // documented in JXG.AbstractRenderer
        show: function (el) {
            JXG.deprecated("Board.renderer.show()", "Board.renderer.display()");
            this.display(el, true);
            // var node;
            //
            // if (el && el.rendNode) {
            //     node = el.rendNode;
            //     node.setAttributeNS(null, 'display', 'inline');
            //     node.style.visibility = 'inherit'
            // }
        },

        // documented in JXG.AbstractRenderer
        updateGradient: function (el) {
            var col,
                op,
                node2 = el.gradNode1,
                node3 = el.gradNode2,
                ev_g = el.evalVisProp('gradient');

            if (!Type.exists(node2) || !Type.exists(node3)) {
                return;
            }

            op = el.evalVisProp('fillopacity');
            op = op > 0 ? op : 0;
            col = el.evalVisProp('fillcolor');

            this.setAttributeIfChanged(node2, "style", "stop-color:" + col + ";stop-opacity:" + op);
            this.setAttributeIfChanged(
                node3,
                "style",
                "stop-color:" +
                el.evalVisProp('gradientsecondcolor') +
                ";stop-opacity:" +
                el.evalVisProp('gradientsecondopacity')
            );
            this.setAttributeIfChanged(
                node2,
                "offset",
                el.evalVisProp('gradientstartoffset') * 100 + "%"
            );
            this.setAttributeIfChanged(
                node3,
                "offset",
                el.evalVisProp('gradientendoffset') * 100 + "%"
            );
            if (ev_g === 'linear') {
                this.updateGradientAngle(el.gradNode, el.evalVisProp('gradientangle'));
            } else if (ev_g === 'radial') {
                this.updateGradientCircle(
                    el.gradNode,
                    el.evalVisProp('gradientcx'),
                    el.evalVisProp('gradientcy'),
                    el.evalVisProp('gradientr'),
                    el.evalVisProp('gradientfx'),
                    el.evalVisProp('gradientfy'),
                    el.evalVisProp('gradientfr')
                );
            }
        },

        /**
         * Set the gradient angle for linear color gradients.
         *
         * @private
         * @param {SVGnode} node SVG gradient node of an arbitrary JSXGraph element.
         * @param {Number} radians angle value in radians. 0 is horizontal from left to right, Pi/4 is vertical from top to bottom.
         */
        updateGradientAngle: function (node, radians) {
            // Angles:
            // 0: ->
            // 90: down
            // 180: <-
            // 90: up
            var f = 1.0,
                co = Math.cos(radians),
                si = Math.sin(radians);

            if (Math.abs(co) > Math.abs(si)) {
                f /= Math.abs(co);
            } else {
                f /= Math.abs(si);
            }

            if (co >= 0) {
                this.setAttributeIfChanged(node, "x1", 0);
                this.setAttributeIfChanged(node, "x2", co * f);
            } else {
                this.setAttributeIfChanged(node, "x1", -co * f);
                this.setAttributeIfChanged(node, "x2", 0);
            }
            if (si >= 0) {
                this.setAttributeIfChanged(node, "y1", 0);
                this.setAttributeIfChanged(node, "y2", si * f);
            } else {
                this.setAttributeIfChanged(node, "y1", -si * f);
                this.setAttributeIfChanged(node, "y2", 0);
            }
        },

        /**
         * Set circles for radial color gradients.
         *
         * @private
         * @param {SVGnode} node SVG gradient node
         * @param {Number} cx SVG value cx (value between 0 and 1)
         * @param {Number} cy  SVG value cy (value between 0 and 1)
         * @param {Number} r  SVG value r (value between 0 and 1)
         * @param {Number} fx  SVG value fx (value between 0 and 1)
         * @param {Number} fy  SVG value fy (value between 0 and 1)
         * @param {Number} fr  SVG value fr (value between 0 and 1)
         */
        updateGradientCircle: function (node, cx, cy, r, fx, fy, fr) {
            this.setAttributeIfChanged(node, "cx", cx * 100 + "%"); // Center first color
            this.setAttributeIfChanged(node, "cy", cy * 100 + "%");
            this.setAttributeIfChanged(node, "r", r * 100 + "%");
            this.setAttributeIfChanged(node, "fx", fx * 100 + "%"); // Center second color / focal point
            this.setAttributeIfChanged(node, "fy", fy * 100 + "%");
            this.setAttributeIfChanged(node, "fr", fr * 100 + "%");
        },

        /* ********* Renderer control *********** */

        // documented in JXG.AbstractRenderer
        suspendRedraw: function () {
            // It seems to be important for the Linux version of firefox
            this.suspendHandle = this.svgRoot.suspendRedraw(10000);
        },

        // documented in JXG.AbstractRenderer
        unsuspendRedraw: function () {
            this.svgRoot.unsuspendRedraw(this.suspendHandle);
            // this.svgRoot.unsuspendRedrawAll();
            //this.svgRoot.forceRedraw();
        },

        // documented in AbstractRenderer
        resize: function (w, h) {
            this.svgRoot.setAttribute("width", parseFloat(w));
            this.svgRoot.setAttribute("height", parseFloat(h));
            if (Type.exists(this.updateClipPathRect)) {
                // Update clip-path element of the SVG box
                this.updateClipPathRect(w, h);
            }
        },

        // documented in JXG.AbstractRenderer
        createTouchpoints: function (n) {
            var i, na1, na2, node;
            this.touchpoints = [];
            for (i = 0; i < n; i++) {
                na1 = "touchpoint1_" + i;
                node = this.createPrim("path", na1);
                this.appendChildPrim(node, 19);
                node.setAttributeNS(null, "d", "M 0 0");
                this.touchpoints.push(node);

                this.setPropertyPrim(node, "stroked", 'true');
                this.setPropertyPrim(node, "stroke-width", '1px');
                node.setAttributeNS(null, "stroke", "#000000");
                node.setAttributeNS(null, 'stroke-opacity', 1.0);
                node.setAttributeNS(null, "display", 'none');

                na2 = "touchpoint2_" + i;
                node = this.createPrim("ellipse", na2);
                this.appendChildPrim(node, 19);
                this.updateEllipsePrim(node, 0, 0, 0, 0);
                this.touchpoints.push(node);

                this.setPropertyPrim(node, "stroked", 'true');
                this.setPropertyPrim(node, "stroke-width", '1px');
                node.setAttributeNS(null, "stroke", "#000000");
                node.setAttributeNS(null, "fill", "#ffffff");
                node.setAttributeNS(null, 'stroke-opacity', 1.0);
                node.setAttributeNS(null, 'fill-opacity', 0.0);
                node.setAttributeNS(null, "display", 'none');
            }
        },

        // documented in JXG.AbstractRenderer
        showTouchpoint: function (i) {
            if (this.touchpoints && i >= 0 && 2 * i < this.touchpoints.length) {
                this.touchpoints[2 * i].setAttributeNS(null, "display", 'inline');
                this.touchpoints[2 * i + 1].setAttributeNS(null, "display", 'inline');
            }
        },

        // documented in JXG.AbstractRenderer
        hideTouchpoint: function (i) {
            if (this.touchpoints && i >= 0 && 2 * i < this.touchpoints.length) {
                this.touchpoints[2 * i].setAttributeNS(null, "display", 'none');
                this.touchpoints[2 * i + 1].setAttributeNS(null, "display", 'none');
            }
        },

        // documented in JXG.AbstractRenderer
        updateTouchpoint: function (i, pos) {
            var x,
                y,
                d = 37;

            if (this.touchpoints && i >= 0 && 2 * i < this.touchpoints.length) {
                x = pos[0];
                y = pos[1];

                this.touchpoints[2 * i].setAttributeNS(
                    null,
                    "d",
                    "M " +
                    (x - d) +
                    " " +
                    y +
                    " " +
                    "L " +
                    (x + d) +
                    " " +
                    y +
                    " " +
                    "M " +
                    x +
                    " " +
                    (y - d) +
                    " " +
                    "L " +
                    x +
                    " " +
                    (y + d)
                );
                this.updateEllipsePrim(this.touchpoints[2 * i + 1], pos[0], pos[1], 25, 25);
            }
        },

        /* ********* Dump related stuff *********** */

        // _getDataUri: function (url, callback) {
        //     var image = new Image();
        //     image.onload = function () {
        //         var canvas = document.createElement('canvas');
        //         canvas.width = this.naturalWidth; // or 'width' if you want a special/scaled size
        //         canvas.height = this.naturalHeight; // or 'height' if you want a special/scaled size
        //         canvas.getContext('2d').drawImage(this, 0, 0);
        //         callback(canvas.toDataURL("image/png"));
        //         canvas.remove();
        //     };
        //     image.src = url;
        // },

        _getImgDataURL: function (svgRoot) {
            var images, len, canvas, ctx, ur, i,
                str;

            images = svgRoot.getElementsByTagName('image');
            len = images.length;
            if (len > 0) {
                canvas = document.createElement('canvas');

                for (i = 0; i < len; i++) {
                    if (images[i].attributes.getNamedItem('href') !== null) {
                        str = images[i].attributes.getNamedItem('href').value;
                    } else {
                        // Deprecated approach
                        str = images[i].attributes.getNamedItemNS(this.xlinkNamespace, 'xlink:href').value;
                    }

                    // If the image is already a data-URI we are done
                    if (str.indexOf('data:image') === 0) {
                        continue;
                    }

                    ctx = canvas.getContext('2d');
                    canvas.width = images[i].getAttribute('width');
                    canvas.height = images[i].getAttribute('height');
                    try {
                        // This attribute loads the image again, and an image that is still
                        // loading is drawn empty. Set it only for images of other sites.
                        if (new URL(str, document.baseURI).origin !== window.location.origin) {
                            images[i].setAttribute("crossorigin", 'anonymous');
                        }
                        ctx.drawImage(images[i], 0, 0, canvas.width, canvas.height);

                        // If the image is not png, the format must be specified here
                        ur = canvas.toDataURL();
                        images[i].setAttribute('xlink:href', ur); // Deprecated
                        images[i].setAttribute('href', ur);
                    } catch (err) {
                        console.log("CORS problem! Image can not be used", err);
                    }
                }
                //canvas.remove();
            }
            return true;
        },

        /**
         * Return a data URI of the SVG code representing the construction.
         * The SVG code of the construction is base64 encoded. The return string starts
         * with "data:image/svg+xml;base64,...".
         *
         * @param {Boolean} ignoreTexts If true, the foreignObject tag is set to display=none.
         * This is necessary for older versions of Safari. Default: false
         * @returns {String}  data URI string
         *
         * @example
         * var A = board.create('point', [2, 2]);
         *
         * var txt = board.renderer.dumpToDataURI(false);
         * // txt consists of a string of the form
         * // data:image/svg+xml;base64,PHN2Zy. base64 encoded SVG..+PC9zdmc+
         * // Behind the comma, there is the base64 encoded SVG code
         * // which is decoded with atob().
         * // The call of decodeURIComponent(escape(...)) is necessary
         * // to handle unicode strings correctly.
         * var ar = txt.split(',');
         * document.getElementById('output').value = decodeURIComponent(escape(atob(ar[1])));
         *
         * </pre><div id="JXG1bad4bec-6d08-4ce0-9b7f-d817e8dd762d" class="jxgbox" style="width: 300px; height: 300px;"></div>
         * <textarea id="output2023" rows="5" cols="50"></textarea>
         * <script type="text/javascript">
         *     (function() {
         *         var board = JXG.JSXGraph.initBoard('JXG1bad4bec-6d08-4ce0-9b7f-d817e8dd762d',
         *             {boundingbox: [-8, 8, 8,-8], axis: true, showcopyright: false, shownavigation: false});
         *     var A = board.create('point', [2, 2]);
         *
         *     var txt = board.renderer.dumpToDataURI(false);
         *     // txt consists of a string of the form
         *     // data:image/svg+xml;base64,PHN2Zy. base64 encoded SVG..+PC9zdmc+
         *     // Behind the comma, there is the base64 encoded SVG code
         *     // which is decoded with atob().
         *     // The call of decodeURIComponent(escape(...)) is necessary
         *     // to handle unicode strings correctly.
         *     var ar = txt.split(',');
         *     document.getElementById('output2023').value = decodeURIComponent(escape(atob(ar[1])));
         *
         *     })();
         *
         * </script><pre>
         *
         */
        dumpToDataURI: function (ignoreTexts) {
            // The export has to show the colors of the last update, too.
            this._doDelayedWrites();

            var svgRoot = this.svgRoot,
                btoa = window.btoa || Base64.encode,
                svg, str, node, copy, copies, inert, fields, options, input, i;

            // Only convert board images, before adding inline icons from HTML text.
            this._getImgDataURL(svgRoot);

            // Serialize a copy in a separate document. The live nodes stay as they
            // are, and copied web components, images or radio buttons stay inactive.
            inert = this.container.ownerDocument.implementation.createHTMLDocument("");
            svgRoot.setAttribute("xmlns", "http://www.w3.org/2000/svg");
            copy = inert.importNode(svgRoot, true);
            if (!ignoreTexts && Type.exists(this.foreignObjLayer)) {
                copies = copy.childNodes[Array.prototype.indexOf.call(svgRoot.childNodes, this.foreignObjLayer)];
                copies.setAttribute("display", 'inline');
                options = [].slice.call(this.foreignObjLayer.getElementsByTagName("option"));
                for (node = svgRoot.nextSibling; node; node = node.nextSibling) {
                    copies.appendChild(inert.importNode(node, true));
                    if (node.getElementsByTagName) {
                        options = options.concat([].slice.call(node.getElementsByTagName("option")));
                    }
                }
                fields = copies.getElementsByTagName("input");
                for (i = 0; i < fields.length; i++) {
                    input = fields[i];
                    // Buttons without a value show a text of the browser. Keep it.
                    if (input.value || input.hasAttribute("value")) {
                        input.setAttribute("value", input.value);
                    }
                    if (input.checked) {
                        input.setAttribute("checked", "checked");
                    } else {
                        input.removeAttribute("checked");
                    }
                }
                // A copied text area keeps its value, a copied menu falls back to its default.
                fields = copies.getElementsByTagName("textarea");
                for (i = 0; i < fields.length; i++) {
                    fields[i].textContent = fields[i].value;
                }
                fields = copies.getElementsByTagName("option");
                for (i = 0; i < fields.length; i++) {
                    if (options[i].selected) {
                        fields[i].setAttribute("selected", "selected");
                    } else {
                        fields[i].removeAttribute("selected");
                    }
                }
            }

            // Convert the SVG graphic into a string containing SVG code
            svg = new XMLSerializer().serializeToString(copy);

            // if (false) {
            //     // Debug: use example svg image
            //     svg = '<svg xmlns="http://www.w3.org/2000/svg" version="1.0" width="220" height="220"><rect width="66" height="30" x="21" y="32" stroke="#204a87" stroke-width="2" fill="none" /></svg>';
            // }

            // In IE we have to remove the namespace again.
            // Since 2024 we have to check if the namespace attribute appears twice in one tag, because
            // there might by a svg inside of the svg, e.g. the screenshot icon.
            if (this.isIE &&
                (svg.match(/xmlns="http:\/\/www.w3.org\/2000\/svg"\s+xmlns="http:\/\/www.w3.org\/2000\/svg"/g) || []).length > 1
            ) {
                svg = svg.replace(/xmlns="http:\/\/www.w3.org\/2000\/svg"\s+xmlns="http:\/\/www.w3.org\/2000\/svg"/g, "");
            }

            // Safari fails if the svg string contains a "&nbsp;"
            // Obsolete with Safari 12+
            svg = svg.replace(/&nbsp;/g, " ");
            // Replacing &quot;s might be necessary for older Safari versions
            // svg = svg.replace(/url\(&quot;(.*)&quot;\)/g, "url($1)"); // Bug: does not replace matching &quot;s
            // svg = svg.replace(/&quot;/g, "");

            // Parameter for btoa(): Replace utf-16 chars by their numerical entity
            // In particular, this is necessary for the coyright sign
            // From https://stackoverflow.com/questions/23223718/failed-to-execute-btoa-on-window-the-string-to-be-encoded-contains-characte/26603875#26603875

            // str = btoa(svg.replace(/[\u00A0-\u2666]/g, function(c) { return '&#' + c.charCodeAt(0) + ';'; })); // Fails for MathJax-SVG
            str = btoa(unescape(encodeURIComponent(svg))); // unescape is deprecated and can handle utf-16 chars only partially
            return "data:image/svg+xml;base64," + str;
        },

        /**
         * Convert the SVG construction into an HTML canvas image.
         * This works for all SVG supporting browsers. Implemented as Promise.
         *
         * Might fail if any text element or foreign object element contains SVG. This
         * is the case e.g. for the default fullscreen symbol.
         *
         * For IE, it is realized as function.
         * It works from version 9, with the exception that HTML texts
         * are ignored on IE. The drawing is done with a delay of
         * 200 ms. Otherwise there would be problems with IE.
         *
         * @param {String} canvasId Id of an HTML canvas element
         * @param {Number} w Width in pixel of the dumped image, i.e. of the canvas tag.
         * @param {Number} h Height in pixel of the dumped image, i.e. of the canvas tag.
         * @param {Boolean} ignoreTexts If true, the foreignObject tag is taken out from the SVG root.
         * This is necessary for older versions of Safari. Default: false
         * @returns {Promise}  Promise object
         *
         * @example
         * 	board.renderer.dumpToCanvas('canvas').then(function() { console.log('done'); });
         *
         * @example
         *  // IE 11 example:
         * 	board.renderer.dumpToCanvas('canvas');
         * 	setTimeout(function() { console.log('done'); }, 400);
         */
        dumpToCanvas: function (canvasId, w, h, ignoreTexts) {
            var svg, tmpImg,
                cv, ctx,
                doc = this.container.ownerDocument;

            // Prepare the canvas element
            cv = doc.getElementById(canvasId);

            // Clear the canvas
            /* eslint-disable no-self-assign */
            cv.width = cv.width;
            /* eslint-enable no-self-assign */

            ctx = cv.getContext('2d');
            if (w !== undefined && h !== undefined) {
                cv.style.width = parseFloat(w) + 'px';
                cv.style.height = parseFloat(h) + 'px';
                // Scale twice the CSS size to make the image crisp
                // cv.setAttribute('width', 2 * parseFloat(wOrg));
                // cv.setAttribute('height', 2 * parseFloat(hOrg));
                // ctx.scale(2 * wOrg / w, 2 * hOrg / h);
                cv.setAttribute("width", parseFloat(w));
                cv.setAttribute("height", parseFloat(h));
            }

            // Display the SVG string as data-uri in an HTML img.
            /**
             * @type {Image}
             * @ignore
             */
            tmpImg = new Image();
            svg = this.dumpToDataURI(ignoreTexts);

            // Finally, draw the HTML img in the canvas.
            if (!("Promise" in window)) {
                /**
                 * @function
                 * @ignore
                 */
                tmpImg.onload = function () {
                    // IE needs a pause...
                    // Seems to be broken
                    window.setTimeout(function () {
                        try {
                            ctx.drawImage(tmpImg, 0, 0, w, h);
                        } catch (err) {
                            console.log("screenshots not longer supported on IE");
                        }
                    }, 200);
                };
                tmpImg.src = svg;
                return this;
            }

            return new Promise(function (resolve, reject) {
                tmpImg.onerror = function () {
                    reject(new Error("JSXGraph: could not load SVG for canvas export"));
                };
                tmpImg.onload = function () {
                    try {
                        ctx.drawImage(tmpImg, 0, 0, w, h);
                        resolve();
                    } catch (e) {
                        reject(e);
                    }
                };
                tmpImg.src = svg;
            });
        },

        /**
         * Display SVG image in html img-tag which enables easy download for the user.
         *
         * Support:
         *
         * - IE: No
         * - Edge: full
         * - Firefox: full
         * - Chrome: full
         * - Safari: full (No text support in versions prior to 12).
         *
         * @param {JXG.Board} board Link to the board.
         * @param {String} imgId Optional id of an img object. If given and different from the empty string,
         * the screenshot is copied to this img object. The width and height will be set to the values of the
         * JSXGraph container.
         * @param {Boolean} ignoreTexts If set to true, the foreignObject is taken out of the
         *  SVGRoot and texts are not displayed. This is mandatory for Safari. Default: false
         * @return {Object}       the svg renderer object
         */
        screenshot: function (board, imgId, ignoreTexts) {
            var node,
                doc = this.container.ownerDocument,
                parent = this.container.parentNode,
                // cPos,
                // cssTxt,
                canvas, id, img,
                button, buttonText,
                w, h,
                bas = board.attr.screenshot,
                navbar, navbarDisplay, insert,
                newImg = false,
                _copyCanvasToImg, discard,
                isDebug = false;

            if (this.type === 'no') {
                return this;
            }

            w = bas.scale * this.container.getBoundingClientRect().width;
            h = bas.scale * this.container.getBoundingClientRect().height;

            if (imgId === undefined || imgId === "") {
                newImg = true;
                img = new Image(); //doc.createElement('img');
                img.style.width = w + 'px';
                img.style.height = h + 'px';
            } else {
                newImg = false;
                img = doc.getElementById(imgId);
            }
            // img.crossOrigin = 'anonymous';

            // Create div which contains canvas element and close button
            if (newImg) {
                node = doc.createElement('div');
                node.style.cssText = bas.css;
                node.style.width = w + 'px';
                node.style.height = h + 'px';
                node.style.zIndex = this.container.style.zIndex + 120;

                // Try to position the div exactly over the JSXGraph board
                node.style.position = 'absolute';
                node.style.top = this.container.offsetTop + 'px';
                node.style.left = this.container.offsetLeft + 'px';
            }

            if (!isDebug) {
                // Create canvas element and add it to the DOM
                // It will be removed after the image has been stored.
                canvas = doc.createElement('canvas');
                id = Math.random().toString(36).slice(2, 7);
                canvas.setAttribute("id", id);
                canvas.setAttribute("width", w);
                canvas.setAttribute("height", h);
                canvas.style.width = w + 'px';
                canvas.style.height = w + 'px';
                canvas.style.display = 'none';
                parent.appendChild(canvas);
            } else {
                // Debug: use canvas element 'jxgbox_canvas' from jsxdev/dump.html
                id = "jxgbox_canvas";
                canvas = doc.getElementById(id);
            }

            if (newImg) {
                // Create close button
                button = doc.createElement('span');
                buttonText = doc.createTextNode("\u2716");
                button.style.cssText = bas.cssButton;
                button.appendChild(buttonText);
                button.onclick = function () {
                    node.parentNode.removeChild(node);
                };

                // Add all nodes
                node.appendChild(img);
                node.appendChild(button);
                parent.insertBefore(node, this.container.nextSibling);
            }

            // Hide navigation bar in board
            navbar = doc.getElementById(this.uniqName('navigationbar'));
            if (Type.exists(navbar)) {
                navbarDisplay = navbar.style.display;
                navbar.style.display = 'none';
                insert = this.removeToInsertLater(navbar);
            }

            _copyCanvasToImg = function () {
                // Show image in img tag
                img.src = canvas.toDataURL("image/png");

                // Remove canvas node
                if (!isDebug) {
                    parent.removeChild(canvas);
                }
            };

            // Serialization is synchronous, decoding and reading pixels can also fail later.
            discard = function () {
                if (!isDebug && canvas.parentNode) {
                    canvas.parentNode.removeChild(canvas);
                }
                if (node && node.parentNode) {
                    node.parentNode.removeChild(node);
                }
            };
            try {
                if ("Promise" in window) {
                    this.dumpToCanvas(id, w, h, ignoreTexts).then(_copyCanvasToImg).catch(function (error) {
                        discard();
                        JXG.warn("Screenshot failed: " + error);
                    });
                } else {
                    this.dumpToCanvas(id, w, h, ignoreTexts);
                    window.setTimeout(_copyCanvasToImg, 200);
                }
            } catch (error) {
                discard();
                throw error;
            } finally {
                if (Type.exists(navbar)) {
                    navbar.style.display = navbarDisplay;
                    insert();
                }
            }

            return this;
        }
    }
);

// A custom two-argument setLayer still appends in forward order.
JXG.SVGRenderer.prototype.setLayer._supportsBefore = true;

export default JXG.SVGRenderer;
