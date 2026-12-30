/*global JXG:true, define: true*/

import JXG from "./jxg.js";
import Options from "./options.js";

JXG.extend(Options, {
    // infobox: {
    //     // strokeColor: 'black',
    //     // useKatex: false,
    //     // useMathjax: false
    // },

    axes3d: {
        /**#@+
         * @visprop
         */

        /**
         * Position of the main axes in a View3D element. Possible values are
         * 'center', 'border' or 'none'. This attribute is immutable, i.e.
         * can not be changed during the lifetime of the construction.
         *
         * @type String
         * @name View3D#axesPosition
         * @attribute
         * @default 'center'
         */
        axesPosition: "center", // Possible values: 'center', 'border', 'none'

        // Main axes
        /**
         * Attributes of the centered 3D x-axis.
         * Suppress label with `withLabel: false`.
         *
         * @type Line3D
         * @name View3D#xAxis
         * @attribute
         * @see View3D#axesPosition
         */
        xAxis: {
            name: 'X',
            withlabel: true,
            visible: true,
            layer: 12,
            point2: { name: 'x' }, // Obsolete
            strokeColor: JXG.palette.red
        },

        /**
         * Attributes of the centered 3D y-axis.
         * Suppress label with `withLabel: false`.
         *
         * @type Line3D
         * @name View3D#yAxis
         * @attribute
         * @see View3D#axesPosition
         */
        yAxis: {
            name: 'Y',
            withlabel: true,
            visible: true,
            layer: 12,
            point2: { name: 'y' }, // Obsolete
            strokeColor: JXG.palette.green
        },

        /**
         * Attributes of the centered 3D z-axis.
         * Suppress label with `withLabel: false`.
         *
         * @type Line3D
         * @name View3D#zAxis
         * @attribute
         * @see View3D#axesPosition
         */
        zAxis: {
            name: 'Z',
            visible: true,
            withlabel: true,
            layer: 12,
            point2: { name: '' }, // Obsolete
            strokeColor: JXG.palette.blue
        },

        /**
         * Attributes of the 3D x-axis at the border.
         *
         * @type Line3D
         * @name View3D#xAxisBorder
         * @attribute
         * @see View3D#axesPosition
         * @default {
         *   name: 'x',
         *   withLabel: false,
         *   label: {
         *       position: '50% left',
         *       offset: [30, 0],
         *       fontsize: 15
         *   },
         *   strokeWidth: 1,
         *   lastArrow: false,
         *   ticks3d: {
         *       label: {
         *           anchorX: 'middle',
         *           anchorY: 'middle'
         *       }
         *   }
         * }
         */
        xAxisBorder: {
            name: 'x',
            visible: 'inherit',
            withLabel: false,
            label: {
                position: '50% left',
                offset: [30, 0],
                fontsize: 15
            },
            strokeWidth: 1,
            lastArrow: false,
            ticks3d: {
                visible: 'inherit',
                label: {
                    visible: 'inherit',
                    anchorX: 'middle',
                    anchorY: 'middle'
                }

            }
        },

        /**
         * Attributes of the 3D y-axis at the border.
         *
         * @type Line3D
         * @name View3D#yAxisBorder
         * @attribute
         * @see View3D#axesPosition
         * @default {
         *   name: 'x',
         *   withLabel: false,
         *   label: {
         *       position: '50% right',
         *       offset: [0, -30],
         *       fontsize: 15
         *   },
         *   strokeWidth: 1,
         *   lastArrow: false,
         *   ticks3d: {
         *       label: {
         *           anchorX: 'middle',
         *       }
         *   }
         * }
         */
        yAxisBorder: {
            name: 'y',
            visible: 'inherit',
            withLabel: false,
            label: {
                position: '50% right',
                offset: [0, -30],
                fontsize: 15
            },
            strokeWidth: 1,
            lastArrow: false,
            ticks3d: {
                visible: 'inherit',
                label: {
                    visible: 'inherit',
                    anchorX: 'middle'
                }
            }
        },

        /**
         * Attributes of the 3D z-axis at the border.
         *
         * @type Line3D
         * @name View3D#zAxisBorder
         * @attribute
         * @see View3D#axesPosition
         * @default {
         *   name: 'z',
         *   withLabel: false,
         *   label: {
         *       position: '50% right',
         *       offset: [30, 0],
         *       fontsize: 15
         *   },
         *   strokeWidth: 1,
         *   lastArrow: false,
         *   ticks3d: {
         *       label: {
         *           anchorX: 'middle',
         *           anchorY: 'middle'
         *       }
         *   }
         * }
         *
         */
        zAxisBorder: {
            name: 'z',
            visible: 'inherit',
            withLabel: false,
            label: {
                position: '50% right',
                offset: [30, 0],
                fontsize: 15
            },
            strokeWidth: 1,
            lastArrow: false,
            ticks3d: {
                visible: 'inherit',
                label: {
                    visible: 'inherit',
                    anchorX: 'middle',
                    anchorY: 'middle'
                }
            }
        },

        // Planes
        /**
         * Attributes of the 3D plane orthogonal to the x-axis at the "rear" of the cube.
         * @type Plane3D
         * @name View3D#xPlaneRear
         * @attribute
         */
        xPlaneRear: {
            visible: true,
            layer: 0,
            strokeWidth: 1,
            strokeColor: '#dddddd',
            fillColor: '#dddddd',
            mesh3d: { layer: 1 },

            stepsU: 10,
            stepsV: 10,
            tiling: 'rectangle',
            polyhedron: {
                visible: 'inherit',
                strokeWidth: 0.5,
                strokeOpacity: 0.7,
                strokeColor: '#cccccc',
                fillOpacity: 0.30,
                fillColorArray: ['#e7e7e7'],
                shader: {
                    enabled: true,
                    fixed: true,
                    type: 'zIndex',
                    hue: 0,
                    saturation: 0,
                    minlightness: 65,
                    maxLightness: 98
                }
            }
        },

        /**
         * Attributes of the 3D plane orthogonal to the y-axis at the "rear" of the cube.
         * @type Plane3D
         * @name View3D#yPlaneRear
         * @attribute
         */
        yPlaneRear: {
            visible: true,
            strokeWidth: 1,
            strokeColor: '#dddddd',
            fillColor: '#dddddd',
            layer: 0,
            mesh3d: { layer: 1 },

            stepsU: 10,
            stepsV: 10,
            tiling: 'rectangle',
            polyhedron: {
                visible: 'inherit',
                strokeWidth: 0.5,
                strokeOpacity: 0.7,
                strokeColor: '#cccccc',
                fillOpacity: 0.30,
                fillColorArray: ['#e7e7e7'],
                shader: {
                    enabled: true,
                    fixed: true,
                    type: 'zIndex',
                    hue: 0,
                    saturation: 0,
                    minlightness: 65,
                    maxLightness: 98
                }
            }
        },

        /**
         * Attributes of the 3D plane orthogonal to the z-axis at the "rear" of the cube.
         * @type Plane3D
         * @name View3D#zPlaneRear
         * @attribute
         */
        zPlaneRear: {
            visible: true,
            strokeWidth: 1,
            strokeColor: '#dddddd',
            fillColor: '#dddddd',
            layer: 0,
            mesh3d: { layer: 1 },

            stepsU: 10,
            stepsV: 10,
            tiling: 'rectangle',
            polyhedron: {
                visible: 'inherit',
                strokeWidth: 0.5,
                strokeOpacity: 0.7,
                strokeColor: '#cccccc',
                fillOpacity: 0.30,
                fillColorArray: ['#e7e7e7'],
                shader: {
                    enabled: true,
                    fixed: true,
                    type: 'zIndex',
                    hue: 0,
                    saturation: 0,
                    minlightness: 65,
                    maxLightness: 98
                }
            }
        },

        /**
         * Attributes of the 3D plane orthogonal to the x-axis at the "front" of the cube.
         * @type Plane3D
         * @name View3D#xPlaneFront
         * @attribute
         */
        xPlaneFront: {
            visible: false,
            type: 'wireframe',
            strokeWidth: 1,
            strokeColor: '#dddddd',
            fillColor: 'none',
            layer: 0,
            mesh3d: {
                layer: 1,
                visible: false
            },

            stepsU: 10,
            stepsV: 10,
            tiling: 'rectangle',
            polyhedron: {
                visible: 'inherit',
                strokeWidth: 0.5,
                strokeOpacity: 0.7,
                strokeColor: '#cccccc',
                fillOpacity: 0.30,
                fillColorArray: ['#e7e7e7'],
                shader: {
                    enabled: true,
                    fixed: true,
                    type: 'zIndex',
                    hue: 0,
                    saturation: 0,
                    minlightness: 65,
                    maxLightness: 98
                }
            }
        },
        /**
         * Attributes of the 3D plane orthogonal to the y-axis at the "front" of the cube.
         * @type Plane3D
         * @name View3D#yPlaneFront
         * @attribute
         */
        yPlaneFront: {
            visible: false,
            type: 'wireframe',
            strokeWidth: 1,
            strokeColor: '#dddddd',
            fillColor: 'none',
            layer: 0,
            mesh3d: {
                layer: 1,
                visible: false
            },

            stepsU: 10,
            stepsV: 10,
            tiling: 'rectangle',
            polyhedron: {
                visible: 'inherit',
                strokeWidth: 0.5,
                strokeOpacity: 0.7,
                strokeColor: '#cccccc',
                fillOpacity: 0.30,
                fillColorArray: ['#e7e7e7'],
                shader: {
                    enabled: true,
                    fixed: true,
                    type: 'zIndex',
                    hue: 0,
                    saturation: 0,
                    minlightness: 65,
                    maxLightness: 98
                }
            }
        },
        /**
         * Attributes of the 3D plane orthogonal to the z-axis at the "front" of the cube.
         * @type Plane3D
         * @name View3D#zPlaneFront
         * @attribute
         */
        zPlaneFront: {
            visible: false,
            type: 'wireframe',
            strokeWidth: 1,
            strokeColor: '#dddddd',
            fillColor: 'none',
            layer: 0,
            mesh3d: {
                layer: 1,
                visible: false
            },

            stepsU: 10,
            stepsV: 10,
            tiling: 'rectangle',
            polyhedron: {
                visible: 'inherit',
                strokeWidth: 0.5,
                strokeOpacity: 0.7,
                strokeColor: '#cccccc',
                fillOpacity: 0.30,
                fillColorArray: ['#e7e7e7'],
                shader: {
                    enabled: true,
                    fixed: true,
                    type: 'zIndex',
                    hue: 0,
                    saturation: 0,
                    minlightness: 65,
                    maxLightness: 98
                }
            }
        },

        // Axes on the planes
        /**
         * Attributes of the 3D y-axis on the 3D plane orthogonal to the x-axis at the "rear" of the cube.
         * @type Plane3D
         * @name View3D#xPlaneRearYAxis
         * @attribute
         */
        xPlaneRearYAxis: {
            visible: 'inherit',
            strokeColor: "#aaaaaa",
            strokeWidth: 1.2,
            layer: 12
        },
        /**
         * Attributes of the 3D z-axis on the 3D plane orthogonal to the x-axis at the "rear" of the cube.
         * @type Plane3D
         * @name View3D#xPlaneRearZAxis
         * @attribute
         */
        xPlaneRearZAxis: {
            visible: 'inherit',
            strokeColor: "#888888",
            strokeWidth: 1.2,
            layer: 12
        },
        /**
         * Attributes of the 3D y-axis on the 3D plane orthogonal to the x-axis at the "front" of the cube.
         * @type Plane3D
         * @name View3D#xPlaneFrontYAxis
         * @attribute
         */
        xPlaneFrontYAxis: {
            visible: false,
            strokeColor: "#888888",
            strokeWidth: 1.2,
            layer: 12
        },
        /**
         * Attributes of the 3D z-axis on the 3D plane orthogonal to the x-axis at the "front" of the cube.
         * @type Plane3D
         * @name View3D#xPlaneFrontZAxis
         * @attribute
         */
        xPlaneFrontZAxis: {
            visible: false,
            strokeColor: "#888888",
            strokeWidth: 1.2,
            layer: 12
        },
        /**
         * Attributes of the 3D x-axis on the 3D plane orthogonal to the y-axis at the "rear" of the cube.
         * @type Plane3D
         * @name View3D#yPlaneRearXAxis
         * @attribute
         */
        yPlaneRearXAxis: {
            visible: 'inherit',
            strokeColor: "#888888",
            strokeWidth: 1.2,
            layer: 12
        },
        /**
         * Attributes of the 3D z-axis on the 3D plane orthogonal to the y-axis at the "rear" of the cube.
         * @type Plane3D
         * @name View3D#yPlaneRearZAxis
         * @attribute
         */
        yPlaneRearZAxis: {
            visible: 'inherit',
            strokeColor: "#888888",
            strokeWidth: 1.2,
            layer: 12
        },
        /**
         * Attributes of the 3D x-axis on the 3D plane orthogonal to the y-axis at the "front" of the cube.
         * @type Plane3D
         * @name View3D#yPlaneFrontXAxis
         * @attribute
         */
        yPlaneFrontXAxis: {
            visible: false,
            strokeColor: "#888888",
            strokeWidth: 1.2,
            layer: 12
        },
        /**
         * Attributes of the 3D z-axis on the 3D plane orthogonal to the y-axis at the "front" of the cube.
         * @type Plane3D
         * @name View3D#yPlaneFrontZAxis
         * @attribute
         */
        yPlaneFrontZAxis: {
            visible: false,
            strokeColor: "#888888",
            strokeWidth: 1.2,
            layer: 12
        },

        /**
         * Attributes of the 3D x-axis on the 3D plane orthogonal to the z-axis at the "rear" of the cube.
         * @type Plane3D
         * @name View3D#zPlaneRearXAxis
         * @attribute
         */
        zPlaneRearXAxis: {
            visible: 'inherit',
            strokeColor: "#888888",
            strokeWidth: 1.2,
            layer: 12
        },
        /**
         * Attributes of the 3D y-axis on the 3D plane orthogonal to the z-axis at the "rear" of the cube.
         * @type Plane3D
         * @name View3D#zPlaneRearYAxis
         * @attribute
         */
        zPlaneRearYAxis: {
            visible: 'inherit',
            strokeColor: "#888888",
            strokeWidth: 1.2,
            layer: 12
        },
        /**
         * Attributes of the 3D x-axis on the 3D plane orthogonal to the z-axis at the "front" of the cube.
         * @type Plane3D
         * @name View3D#zPlaneFrontXAxis
         * @attribute
         */
        zPlaneFrontXAxis: {
            visible: false,
            strokeColor: "#888888",
            strokeWidth: 1.2,
            layer: 12
        },
        /**
         * Attributes of the 3D y-axis on the 3D plane orthogonal to the z-axis at the "front" of the cube.
         * @type Plane3D
         * @name View3D#zPlaneFrontYAxis
         * @attribute
         */
        zPlaneFrontYAxis: {
            visible: false,
            strokeColor: "#888888",
            strokeWidth: 1.2,
            layer: 12
        }

        /**#@-*/
    },

    axis3d: {
        highlight: false,
        fixed: true,
        strokeColor: "black",
        strokeWidth: 1,
        lastArrow: true,
        tabindex: null,
        label: {
            position: '103% left',
            offset: [0, 0]
        },

        point1: { visible: false, name: "", withLabel: false },
        point2: { visible: false, name: "", withLabel: false, label: { visible: true } }
    },

    circle3d: {

        layer: 12,
        point: { visible: false, name: "" },
        needsRegularUpdate: true

    },

    curve3d: {
        /**#@+
         * @visprop
         */

        layer: 12,
        highlight: false,
        tabindex: -1,
        strokeWidth: 1,
        numberPointsHigh: 200,
        needsRegularUpdate: true

        /**#@-*/
    },

    face3d: {
        /**#@+
         * @visprop
         */

        transitionProperties: [],
        layer: 12,
        highlight: false,
        tabindex: null,
        strokeWidth: 1,
        fillColor: JXG.palette.yellow,
        fillOpacity: 0.4,
        needsRegularUpdate: true,
        visible: true, // TODO: why not inherited from GeometryElement

        /**
         * Shading of faces. For this, the HSL color scheme is used.
         * Two types are possible: either by 'angle' or by 'zIndex'.
         * By default (i.e. type:'angle'), the angle between the camera axis and the normal of the
         * face determines the lightness value of the HSL color. Otherwise, the
         * zIndex of the face determines the lightness value of the HSL color.
         *
         * With `type:'angle'` and `light.dir` equal to -1 or 1, faces which are turned away from the light
         * are darker than `minLightness`. Which side of a face this is depends on the order of its vertices.
         * With `light.dir:0` both sides are treated equally, and the lightness of
         * all faces is between `minLightness` and `maxLightness`.
         *
         * Note that shading needs a lot of computing resources, in particular for
         * SVG rendering. Setting `renderer:'canvas'` will allow to rotate the viewport
         * much faster.
         *
         * @type Object
         * @name Face3D#shader
         * @attribute
         * @see View3D#depthOrder
         * @default shader: {
         *   enabled: false,
         *   fixed: true,    // If false, update shading during rotation of viewport
         *   type: 'angle',  // 'angle', otherwise zIndex
         *   hue: 60,        // yellow
         *   saturation: 90,
         *   minLightness: 30,
         *   maxLightness: 90,
         *
         *   light: {
         *       type: 1,// 1: lighting==camera,
         *               // 2: Fixed: angle(light, object),
         *               // 3: Fixed: angle(light, camera) (default)
         *       az: -45, // TODO use radians, ignored for type==1
         *       el: 20,  // TODO use radians, ignored for type==1
         *       bank: 0, // TODO use radians, ignored for type==1, type==3
         *       dir: -1  // -1 (reverse), 0 (use abs), 1. Default: -1
         *   }
         * }
         *
         * @example
         *   var view = board.create(
         *       'view3d',
         *       [[-5, -3], [8, 8],
         *       [[-3, 3], [-3, 3], [-3, 3]]],
         *       {
         *           projection: 'central',
         *           trackball: { enabled: true },
         *           depthOrder: {
         *               enabled: true
         *           },
         *           xPlaneRear: { visible: false },
         *           yPlaneRear: { visible: false },
         *           zPlaneRear: { fillOpacity: 0.2, visible: true }
         *       }
         *   );
         *
         *   let rho = 1.6180339887;
         *   let vertexList = [
         *       [0, -1, -rho], [0, +1, -rho], [0, -1, rho], [0, +1, rho],
         *       [1, rho, 0], [-1, rho, 0], [1, -rho, 0], [-1, -rho, 0],
         *       [-rho, 0, 1], [-rho, 0, -1], [rho, 0, 1], [rho, 0, -1]
         *   ];
         *   let faceArray = [
         *       [4, 1, 11],
         *       [11, 1, 0],
         *       [6, 11, 0],
         *       [0, 1, 9],
         *       [11, 10, 4],
         *       [9, 1, 5],
         *       [8, 9, 5],
         *       [5, 3, 8],
         *       [6, 10, 11],
         *       [2, 3, 10],
         *       [2, 10, 6],
         *       [8, 3, 2],
         *       [3, 4, 10],
         *       [7, 8, 2],
         *       [9, 8, 7],
         *       [0, 9, 7],
         *       [4, 3, 5],
         *       [5, 1, 4],
         *       [0, 7, 6],
         *       [7, 2, 6]
         *   ];
         *   var ico = view.create('polyhedron3d', [vertexList, faceArray], {
         *       fillColorArray: [],
         *       fillOpacity: 1,
         *       strokeWidth: 0.1,
         *       layer: 12,
         *       shader: {
         *           enabled: true,
         *           type: 'angle',
         *           hue: 0,
         *           saturation: 90,
         *           minlightness: 60,
         *           maxLightness: 80
         *       }
         *   });
         *
         * </pre><div id="JXGbf32b040-affb-4e03-a05b-abfe953f614d" class="jxgbox" style="width: 300px; height: 300px;"></div>
         * <script type="text/javascript">
         *     (function() {
         *         var board = JXG.JSXGraph.initBoard('JXGbf32b040-affb-4e03-a05b-abfe953f614d',
         *             {boundingbox: [-8, 8, 8,-8], axis: false, showcopyright: false, shownavigation: false,
         *                pan: {enabled: false}, zoom: {enabled: false}});
         *             var view = board.create(
         *                 'view3d',
         *                 [[-5, -3], [8, 8],
         *                 [[-3, 3], [-3, 3], [-3, 3]]],
         *                 {
         *                     projection: 'central',
         *                     trackball: { enabled: true },
         *                     depthOrder: {
         *                         enabled: true
         *                     },
         *                     xPlaneRear: { visible: false },
         *                     yPlaneRear: { visible: false },
         *                     zPlaneRear: { fillOpacity: 0.2, visible: true }
         *                 }
         *             );
         *
         *             let rho = 1.6180339887;
         *             let vertexList = [
         *                 [0, -1, -rho], [0, +1, -rho], [0, -1, rho], [0, +1, rho],
         *                 [1, rho, 0], [-1, rho, 0], [1, -rho, 0], [-1, -rho, 0],
         *                 [-rho, 0, 1], [-rho, 0, -1], [rho, 0, 1], [rho, 0, -1]
         *             ];
         *             let faceArray = [
         *                 [4, 1, 11],
         *                 [11, 1, 0],
         *                 [6, 11, 0],
         *                 [0, 1, 9],
         *                 [11, 10, 4],
         *                 [9, 1, 5],
         *                 [8, 9, 5],
         *                 [5, 3, 8],
         *                 [6, 10, 11],
         *                 [2, 3, 10],
         *                 [2, 10, 6],
         *                 [8, 3, 2],
         *                 [3, 4, 10],
         *                 [7, 8, 2],
         *                 [9, 8, 7],
         *                 [0, 9, 7],
         *                 [4, 3, 5],
         *                 [5, 1, 4],
         *                 [0, 7, 6],
         *                 [7, 2, 6]
         *             ];
         *             var ico = view.create('polyhedron3d', [vertexList, faceArray], {
         *                 fillColorArray: [],
         *                 fillOpacity: 1,
         *                 strokeWidth: 0.1,
         *                 layer: 12,
         *                 shader: {
         *                     enabled: true,
         *                     type: 'angle',
         *                     hue: 0,
         *                     saturation: 90,
         *                     minlightness: 60,
         *                     maxLightness: 80
         *                 }
         *             });
         *
         *     })();
         *
         * </script><pre>
         *
         */
        shader: {
            enabled: false,
            fixed: true,    // If false, update shading during rotation of viewport
            type: 'angle',  // 'angle', otherwise zIndex
            hue: 60,        // yellow
            saturation: 90,
            minLightness: 30,
            maxLightness: 90,

            light: {
                type: 1,// 1: lighting==camera,
                        // 2: Fixed: angle(light, object),
                        // 3: Fixed: angle(light, camera) (default)
                az: -45, // TODO use radians, ignored for type==1
                el: 20,  // TODO use radians, ignored for type==1
                bank: 0, // TODO use radians, ignored for type==1, type==3
                dir: -1  // -1 (reverse), 0 (use abs), 1. Default: -1
            }
        }

        /**#@-*/
    },

    intersectionline3d: {
        point1: { visible: false, name: "" }, // Used in point/point
        point2: { visible: false, name: "" }
    },

    line3d: {
        /**#@+
         * @visprop
         */

        layer: 12,
        strokeWidth: 1,
        strokeColor: "black",
        fixed: true,
        tabindex: null,
        // gradient: "linear",
        // gradientSecondColor: "#ffffff",
        needsRegularUpdate: true,

        /**
         * Attributes of the defining point in case the line is defined by [point, vector, [range]]
         * @type Point3D
         * @name Line3D#point
         * @attribute
         * @default { visible: false, name: ""}
         */
        point: { visible: false, name: "" }, // Used in cases of point/direction/range

        /**
         * Attributes of the first point in case the line is defined by [point, point].
         * @type Point3D
         * @name Line3D#point1
         * @attribute
         * @default {visible: false, name: ""}
         */
        point1: { visible: false, name: "" }, // Used in point/point

        /**
         * Attributes of the second point in case the line is defined by [point, point].
         * @type Point3D
         * @name Line3D#point2
         * @attribute
         * @default {visible: false, name: ""}
         */
        point2: { visible: false, name: "" },

        /**
         * If the 3D line is defined by two points and if this attribute is true,
         * the 3D line stretches infinitely in direction of its first point.
         * Otherwise it ends at point1.
         *
         * @name Line3D#straightFirst
         * @attribute
         * @see Line3D#straightLast
         * @type Boolean
         * @default false
         */
        straightFirst: false,


        /**
         * If the 3D line is defined by two points and if this attribute is true,
         * the 3D line stretches infinitely in direction of its second point.
         * Otherwise it ends at point2.
         *
         * @name Line3D#straightLast
         * @attribute
         * @see Line3D#straightFirst
         * @type Boolean
         * @default false
         */
        straightLast: false

        /**#@-*/
    },

    mesh3d: {
        /**#@+
         * @visprop
         */

        layer: 12,
        strokeWidth: 1,
        strokeColor: "#9a9a9a",
        strokeOpacity: 0.6,
        highlight: false,
        tabindex: null,
        needsRegularUpdate: true,

        /**
         * Step width of the mesh in the direction of the first spanning vector.
         * @type {Number}
         * @name Mesh3D#stepWidthU
         * @attribute
         * @default 1
         *
         */
        stepWidthU: 1,

        /**
         * Step width of the mesh in the direction of the second spanning vector.
         *
         * @type {Number}
         * @name Mesh3D#stepWidthV
         * @attribute
         * @default 1
         *
         */
        stepWidthV: 1

        /**#@-*/
    },

    plane3d: {
        /**#@+
         * @visprop
         */

        layer: 12,
        strokeWidth: 1,
        strokeColor: "black",
        strokeOpacity: 1,
        highlight: false,
        tabindex: null,
        needsRegularUpdate: true,
        visible: true,

        gradient: "linear",
        gradientSecondColor: "#ffffff",
        gradientAngle: Math.PI,
        fillColor: "#bbbbbb",
        fillOpacity: 0.3,

        /**
         * Rendering type of a finite plane, chosen at construction. The supported types
         * are 'wireframe', 'shader', 'colormap', 'colorarray', and 'none'. Choose 'none'
         * to omit the outline, mesh, and faces while keeping the plane's geometry for
         * intersections. This can be used with hidden View3D walls.
         * @type {String}
         * @name Plane3D#type
         * @attribute
         * @default 'shader'
         */
        type: 'shader',
        tiling: 'rectangle', // 'triangle', 'rectangle'

        /**
         * Optional 3D mesh of a finite plane.
         * It is not available if the plane is infinite (at initialization time) in any direction.
         *
         * @type Mesh3D
         * @name Plane3D#mesh3d
         * @attribute
         * @default see {@link Mesh3D}
         */
        mesh3d: {
            visible: 'inherit'
        },

        stepsU: 6,
        stepsV: 6,

        colormap: {
            min: [-5, 190],
            max: [5, 0],
            s: 0.9,
            v: 0.9
        },

        // From surface3d
        polyhedron: {
            layer: 12,
            visible: 'inherit',
            strokeWidth: 0.1,
            fillOpacity: 0.8,
            fillColorArray: ['white', JXG.palette.blue],
            shader: {
                enabled: false,
                fixed: true,
                hue: 60,     // yellow
                saturation: 90,
                minLightness: 55,
                maxLightness: 90,

                light: {
                    dir: -1
                }
            }
        },

        /**
         * If the second parameter and the third parameter are given as arrays or functions and threePoints:true
         * then the second and third parameter are interpreted as point coordinates and not as directions, i.e.
         * the plane is defined by three points.
         *
         * @name Plane3D#threePoints
         * @attribute
         * @type Boolean
         * @default false
         */
        threePoints: false,

        /**
         * Attributes of the defining point in case the plane is defined by [point, direction1, direction2, [range1, [range2]]].
         * @type Point3D
         * @name Plane3D#point
         * @attribute
         * @default {visible: false, name: "", fixed: true}
         */
        point: { visible: false, name: "", fixed: true },

        /**
         * Attributes of the first point in case the plane is defined by [point, point, point].
         * @type Point3D
         * @name Plane3D#point1
         * @attribute
         * @default {visible: false, name: ""}
         */
        point1: { visible: false, name: "" }, // Used in point/point/point

        /**
         * Attributes of the second point in case the plane is defined by [point, point, point].
         * @type Point3D
         * @name Plane3D#point2
         * @attribute
         * @default {visible: false, name: ""}
         */
        point2: { visible: false, name: "" }, // Used in point/point/point

        /**
         * Attributes of the third point in case the plane is defined by [point, point, point].
         * @type Point3D
         * @name Plane3D#point3
         * @attribute
         * @default {visible: false, name: ""}
         */
        point3: { visible: false, name: "" } // Used in point/point/point

        /**#@-*/
    },

    point3d: {
        layer: 13,
        infoboxDigits: "auto",
        strokeWidth: 0,
        gradient: "radial",
        gradientSecondColor: "#555555",
        fillColor: "yellow",
        highlightStrokeColor: "#555555",
        gradientFX: 0.7,
        gradientFY: 0.3,
        needsRegularUpdate: true,

        /**
         * If the point is bound to another  element ("glides" on that element)
         * and if the bound reaches the boundary, the point may start cyclically
         * at the ozher side of the boundary - like one expects from a glider on a sphere.
         * For this, set cyclic to true.
         * @type Boolean
         * @name Point3D#cyclic
         * @attribute
         * @default false
         */
        cyclic: false
    },

    polygon3d: {
        /**#@+
         * @visprop
         */

        layer: 12,
        highlight: false,
        tabindex: -1,
        strokeWidth: 1,
        fillColor: 'none',
        needsRegularUpdate: true


        /**#@-*/
    },

    polyhedron3d: {
        /**#@+
         * @visprop
         */

        /**
         * Color array to define fill colors of faces cyclically.
         * Alternatively, the fill color can be defined for each face individually.
         *
         * @type Array
         * @name Polyhedron3D#fillColorArray
         * @attribute
         * @default ['white', 'black']
         */
        fillColorArray: ['white', 'black'],

        needsRegularUpdate: true

        /**#@-*/
    },

    projectionpoints3d: {

        /**
         * {@link Point3D} attributes of the point projected to the rear x-plane.
         *
         * @type Object
         * @name ProjectionPoints3D#pointXRear
         * @attribute
         * @default {
         *   fillColor: JXG.palette.red,
         *   visible: true,
         *   withLabel: false,
         *   name: ''
         * }
         */
        pointXRear: {
            fillColor: JXG.palette.red,
            visible: true,
            withLabel: false,
            name: ''
        },
        /**
         * {@link Point3D} attributes of the point projected to the rear y-plane.
         *
         * @type Object
         * @name ProjectionPoints3D#pointYRear
         * @attribute
         * @default {
         *   fillColor: JXG.palette.red,
         *   visible: true,
         *   withLabel: false,
         *   name: ''
         * }
         */
        pointYRear: {
            fillColor: JXG.palette.red,
            visible: true,
            withLabel: false,
            name: ''
        },
        /**
         * {@link Point3D} attributes of the point projected to the rear z-plane.
         *
         * @type Object
         * @name ProjectionPoints3D#pointZRear
         * @attribute
         * @default {
         *   fillColor: JXG.palette.red,
         *   visible: true,
         *   withLabel: false,
         *   name: ''
         * }
         */
        pointZRear: {
            fillColor: JXG.palette.red,
            visible: true,
            withLabel: false,
            name: ''
        },
        /**
         * {@link Point3D} attributes of the point projected to the front x-plane.
         *
         * @type Object
         * @name ProjectionPoints3D#pointXFront
         * @attribute
         * @default {
         *   fillColor: JXG.palette.red,
         *   visible: false,
         *   withLabel: false,
         *   name: ''
         * }
         */
        pointXFront: {
            fillColor: JXG.palette.red,
            visible: false,
            withLabel: false,
            name: ''
        },
        /**
         * {@link Point3D} attributes of the point projected to the front y-plane.
         *
         * @type Object
         * @name ProjectionPoints3D#pointYFront
         * @attribute
         * @default {
         *   fillColor: JXG.palette.red,
         *   visible: false,
         *   withLabel: false,
         *   name: ''
         * }
         */
        pointYFront: {
            fillColor: JXG.palette.red,
            visible: false,
            withLabel: false,
            name: ''
        },
        /**
         * {@link Point3D} attributes of the point projected to the front z-plane.
         *
         * @type Object
         * @name ProjectionPoints3D#pointZFront
         * @attribute
         * @default {
         *   fillColor: JXG.palette.red,
         *   visible: false,
         *   withLabel: false,
         *   name: ''
         * }
         */
        pointZFront: {
            fillColor: JXG.palette.red,
            visible: false,
            withLabel: false,
            name: ''
        },


        /**
         * {@link Line3D} attributes of the segment from focus point to the rear x-plane.
         *
         * @type Object
         * @name ProjectionPoints3D#lineXRear
         * @attribute
         * @default {
         *   dash: 1,
         *   strokeColor: JXG.palette.red,
         *   visible: true
         * }
         */
        lineXRear: {
            dash: 1,
            strokeColor: JXG.palette.red,
            visible: true
        },
        /**
         * {@link Line3D} attributes of the segment from focus point to the rear y-plane.
         *
         * @type Object
         * @name ProjectionPoints3D#lineYRear
         * @attribute
         * @default {
         *   dash: 1,
         *   strokeColor: JXG.palette.red,
         *   visible: true
         * }
         */
        lineYRear: {
            dash: 1,
            strokeColor: JXG.palette.red,
            visible: true
        },
        /**
         * {@link Line3D} attributes of the segment from focus point to the rear z-plane.
         *
         * @type Object
         * @name ProjectionPoints3D#lineZRear
         * @attribute
         * @default {
         *   dash: 1,
         *   strokeColor: JXG.palette.red,
         *   visible: true
         * }
         */
        lineZRear: {
            dash: 1,
            strokeColor: JXG.palette.red,
            visible: true
        },
        /**
         * {@link Line3D} attributes of the segment from focus point to the front x-plane.
         *
         * @type Object
         * @name ProjectionPoints3D#lineXFront
         * @attribute
         * @default {
         *   dash: 1,
         *   strokeColor: JXG.palette.red,
         *   visible: false
         * }
         */
        lineXFront: {
            dash: 1,
            strokeColor: JXG.palette.red,
            visible: false
        },
        /**
         * {@link Line3D} attributes of the segment from focus point to the front y-plane.
         *
         * @type Object
         * @name ProjectionPoints3D#lineYFront
         * @attribute
         * @default {
         *   dash: 1,
         *   strokeColor: JXG.palette.red,
         *   visible: false
         * }
         */
        lineYFront: {
            dash: 1,
            strokeColor: JXG.palette.red,
            visible: false
        },
        /**
         * {@link Line3D} attributes of the segment from focus point to the front z-plane.
         *
         * @type Object
         * @name ProjectionPoints3D#lineZFront
         * @attribute
         * @default {
         *   dash: 1,
         *   strokeColor: JXG.palette.red,
         *   visible: false
         * }
         */
        lineZFront: {
            dash: 1,
            strokeColor: JXG.palette.red,
            visible: false
        },

        /**
         * {@link Line3D} attributes of the first guide line at the rear x-plane.
         *
         * @type Object
         * @name ProjectionPoints3D#guideLine1XRear
         * @attribute
         * @default {
         *   dash: 2,
         *   strokeColor: 'grey',
         *   strokeOpacity: 0.4,
         *   strokeWidth: 2,
         *   visible: true
         * }
         */
        guideLine1XRear: { visible: true, strokeColor: 'grey', strokeOpacity: 0.4, dash: 2, strokeWidth: 2 },
        /**
         * {@link Line3D} attributes of the second guide line at the rear x-plane.
         *
         * @type Object
         * @name ProjectionPoints3D#guideLine2XRear
         * @attribute
         * @default {
         *   dash: 2,
         *   strokeColor: 'grey',
         *   strokeOpacity: 0.4,
         *   strokeWidth: 2,
         *   visible: true
         * }
         */
        guideLine2XRear: { visible: true, strokeColor: 'grey', strokeOpacity: 0.4, dash: 2, strokeWidth: 2 },

        /**
         * {@link Line3D} attributes of the first guide line at the rear y-plane.
         *
         * @type Object
         * @name ProjectionPoints3D#guideLine1YRear
         * @attribute
         * @default {
         *   dash: 2,
         *   strokeColor: 'grey',
         *   strokeOpacity: 0.4,
         *   strokeWidth: 2,
         *   visible: true
         * }
         */
        guideLine1YRear: { visible: true, strokeColor: 'grey', strokeOpacity: 0.4, dash: 2, strokeWidth: 2 },
        /**
         * {@link Line3D} attributes of the second guide line at the rear y-plane.
         *
         * @type Object
         * @name ProjectionPoints3D#guideLine2YRear
         * @attribute
         * @default {
         *   dash: 2,
         *   strokeColor: 'grey',
         *   strokeOpacity: 0.4,
         *   strokeWidth: 2,
         *   visible: true
         * }
         */
        guideLine2YRear: { visible: true, strokeColor: 'grey', strokeOpacity: 0.4, dash: 2, strokeWidth: 2 },

        /**
         * {@link Line3D} attributes of the first guide line at the rear z-plane.
         *
         * @type Object
         * @name ProjectionPoints3D#guideLine1ZRear
         * @attribute
         * @default {
         *   dash: 2,
         *   strokeColor: 'grey',
         *   strokeOpacity: 0.4,
         *   strokeWidth: 2,
         *   visible: true
         * }
         */
        guideLine1ZRear: { visible: true, strokeColor: 'grey', strokeOpacity: 0.4, dash: 2, strokeWidth: 2 },
        /**
         * {@link Line3D} attributes of the second guide line at the rear z-plane.
         *
         * @type Object
         * @name ProjectionPoints3D#guideLine2ZRear
         * @attribute
         * @default {
         *   dash: 2,
         *   strokeColor: 'grey',
         *   strokeOpacity: 0.4,
         *   strokeWidth: 2,
         *   visible: true
         * }
         */
        guideLine2ZRear: { visible: true, strokeColor: 'grey', strokeOpacity: 0.4, dash: 2, strokeWidth: 2 },

        /**
         * {@link Line3D} attributes of the first guide line at the front x-plane.
         *
         * @type Object
         * @name ProjectionPoints3D#guideLine1XFront
         * @attribute
         * @default {
         *   dash: 2,
         *   strokeColor: 'grey',
         *   strokeOpacity: 0.4,
         *   strokeWidth: 2,
         *   visible: false
         * }
         */
        guideLine1XFront: { visible: false, strokeColor: 'grey', strokeOpacity: 0.4, dash: 2, strokeWidth: 2 },
        /**
         * {@link Line3D} attributes of the second guide line at the front x-plane.
         *
         * @type Object
         * @name ProjectionPoints3D#guideLine2XFront
         * @attribute
         * @default {
         *   dash: 2,
         *   strokeColor: 'grey',
         *   strokeOpacity: 0.4,
         *   strokeWidth: 2,
         *   visible: false
         * }
         */
        guideLine2XFront: { visible: false, strokeColor: 'grey', strokeOpacity: 0.4, dash: 2, strokeWidth: 2 },

        /**
         * {@link Line3D} attributes of the first guide line at the front y-plane.
         *
         * @type Object
         * @name ProjectionPoints3D#guideLine1YFront
         * @attribute
         * @default {
         *   dash: 2,
         *   strokeColor: 'grey',
         *   strokeOpacity: 0.4,
         *   strokeWidth: 2,
         *   visible: false
         * }
         */
        guideLine1YFront: { visible: false, strokeColor: 'grey', strokeOpacity: 0.4, dash: 2, strokeWidth: 2 },
        /**
         * {@link Line3D} attributes of the second guide line at the front y-plane.
         *
         * @type Object
         * @name ProjectionPoints3D#guideLine2YFront
         * @attribute
         * @default {
         *   dash: 2,
         *   strokeColor: 'grey',
         *   strokeOpacity: 0.4,
         *   strokeWidth: 2,
         *   visible: false
         * }
         */
        guideLine2YFront: { visible: false, strokeColor: 'grey', strokeOpacity: 0.4, dash: 2, strokeWidth: 2 },

        /**
         * {@link Line3D} attributes of the first guide line at the front z-plane.
         *
         * @type Object
         * @name ProjectionPoints3D#guideLine1ZFront
         * @attribute
         * @default {
         *   dash: 2,
         *   strokeColor: 'grey',
         *   strokeOpacity: 0.4,
         *   strokeWidth: 2,
         *   visible: false
         * }
         */
        guideLine1ZFront: { visible: false, strokeColor: 'grey', strokeOpacity: 0.4, dash: 2, strokeWidth: 2 },
        /**
         * {@link Line3D} attributes of the second guide line at the front z-plane.
         *
         * @type Object
         * @name ProjectionPoints3D#guideLine2ZFront
         * @attribute
         * @default {
         *   dash: 2,
         *   strokeColor: 'grey',
         *   strokeOpacity: 0.4,
         *   strokeWidth: 2,
         *   visible: false
         * }
         */
        guideLine2ZFront: { visible: false, strokeColor: 'grey', strokeOpacity: 0.4, dash: 2, strokeWidth: 2 }
    },

    sphere3d: {
        /**#@+
         * @visprop
         */

        layer: 12,
        highlight: false,

        strokeWidth: 1,
        strokeColor: '#00ff80',
        fillColor: 'white',
        gradient: 'radial',
        gradientSecondColor: '#00ff80',
        gradientFX: 0.7,
        gradientFY: 0.3,
        fillOpacity: 0.4,
        needsRegularUpdate: true

        /**#@-*/
    },

    surface3d: {
        /**#@+
         * @visprop
         */

        visible: true,
        layer: 12,
        highlight: false,
        tabindex: -1,

        /**
         * Description of how the mesh is visualized. Possible values are 'wireframe', 'rectangle', 'triangle'.
         * In case of `tiling:'wireframe'`, a rectangular mesh is displayed, the number of steps is determined by
         * the attributes `stepsU` and `stepsV`. Further, the attributes `strokeWidth` and `strokeColor`, ...
         * determine the style of the mesh.
         *
         * In case of `tiling:'triangle'` or `tiling:'rectangle'` a polyhedron3d element is displayed, using the
         * attributes `stepsU` and `stepsV`. In case of `triangle`, equilateral triangles are created if stepsV==0.
         *
         * All other attributes of the polyhedron3d have to be set inside of `polyhedron`, including `strokeWidth`
         * and `strokeColor`. The wireframe settings for these attributes are ignored.
         *
         * At the time being (v1.13+), this attribute is immutable.
         *
         * @type String
         * @name ParametricSurface3D#type
         * @attribute
         * @default 'wireframe'
         * @see ParametricSurface3D#polyhedron
         *
         * @example
         *
         * var view = board.create('view3d',
         *     [
         *         [-6, -3], [8, 8],
         *         [[-5, 5], [-5, 5], [-5, 5]]
         *     ],
         *     {
         *         xPlaneRear: {visible: false},
         *         yPlaneRear: {visible: false},
         *     });
         *
         * // Function F to be plotted
         * var F = (x, y) => Math.cos(x * y / 4);
         *
         * // 3D surface
         * var c = view.create('functiongraph3d', [
         *     F,
         *     [-5, 5],
         *     [-5, 5],
         * ], {
         *     strokeWidth: 0.5,
         *     stepsU: 70,
         *     stepsV: 70,
         *     type: 'wireframe'
         * });
         *
         * </pre><div id="JXG87646dd4-9fe5-4c21-8734-089abc612515" class="jxgbox" style="width: 500px; height: 500px;"></div>
         * <script type="text/javascript">
         *     (function() {
         *         var board = JXG.JSXGraph.initBoard('JXG87646dd4-9fe5-4c21-8734-089abc612515',
         *             {boundingbox: [-8, 8, 8,-8], axis: false, pan: {enabled: false}, showcopyright: false, shownavigation: false});
         *     var box = [-5, 5];
         *     var view = board.create('view3d',
         *         [
         *             [-6, -3], [8, 8],
         *             [box, box, box]
         *         ],
         *         {
         *             xPlaneRear: {visible: false},
         *             yPlaneRear: {visible: false},
         *         });
         *
         *     // Function F to be plotted
         *     var F = (x, y) => Math.cos(x * y / 4);
         *
         *     // 3D surface
         *     var c = view.create('functiongraph3d', [
         *         F,
         *         box,
         *         box
         *     ], {
         *         strokeWidth: 0.5,
         *         stepsU: 50,
         *         stepsV: 50,
         *         type: 'wireframe'
         *     });
         *     })();
         *
         * </script><pre>
         *
         * @example
         *
         * var view = board.create('view3d',
         *     [
         *         [-6, -3], [8, 8],
         *         [[-5, 5], [-5, 5], [-5, 5]]
         *     ],
         *     {
         *         xPlaneRear: {visible: false},
         *         yPlaneRear: {visible: false},
         *     });
         *
         * // Function F to be plotted
         * var F = (x, y) => Math.cos(x * y / 4);
         *
         * // 3D surface
         * var c = view.create('functiongraph3d', [
         *     F,
         *     [-5, 5],
         *     [-5, 5],
         * ], {
         *     stepsU: 15,
         *     stepsV: 15,
         *     type: 'colorarray',
         *     tiling:'triangle'
         * });
         *
         * </pre><div id="JXG6591ae99-1319-4cd7-b035-465484ad27d2" class="jxgbox" style="width: 500px; height: 500px;"></div>
         * <script type="text/javascript">
         *     (function() {
         *         var board = JXG.JSXGraph.initBoard('JXG6591ae99-1319-4cd7-b035-465484ad27d2',
         *             {boundingbox: [-8, 8, 8,-8], axis: false, pan: {enabled: false}, showcopyright: false, shownavigation: false});
         *     var box = [-5, 5];
         *     var view = board.create('view3d',
         *         [
         *             [-6, -3], [8, 8],
         *             [box, box, box]
         *         ],
         *         {
         *             xPlaneRear: {visible: false},
         *             yPlaneRear: {visible: false},
         *         });
         *
         *     // Function F to be plotted
         *     var F = (x, y) => Math.cos(x * y / 4);
         *
         *     // 3D surface
         *     var c = view.create('functiongraph3d', [
         *         F,
         *         box,
         *         box
         *     ], {
         *         stepsU: 15,
         *         stepsV: 15,
         *         type: 'colorarray',
         *         tiling: 'triangle'
         *     });
         *     })();
         *
         * </script><pre>
         *
         * @example
         *
         * var view = board.create('view3d',
         *     [
         *         [-6, -3], [8, 8],
         *         [[-5, 5], [-5, 5], [-5, 5]]
         *     ],
         *     {
         *         xPlaneRear: {visible: false},
         *         yPlaneRear: {visible: false},
         *     });
         *
         * // Function F to be plotted
         * var F = (x, y) => Math.cos(x * y / 4);
         *
         * // 3D surface
         * var c = view.create('functiongraph3d', [
         *     F,
         *     [-5, 5],
         *     [-5, 5],
         * ], {
         *     stepsU: 15,
         *     stepsV: 15,
         *     type: 'shader',
         *     tiling: 'rectangle'
         * });
         *
         * </pre><div id="JXG6bebc69d-95fd-4923-9689-29461bb21471" class="jxgbox" style="width: 500px; height: 500px;"></div>
         * <script type="text/javascript">
         *     (function() {
         *         var board = JXG.JSXGraph.initBoard('JXG6bebc69d-95fd-4923-9689-29461bb21471',
         *             {boundingbox: [-8, 8, 8,-8], axis: false, pan: {enabled: false}, showcopyright: false, shownavigation: false});
         *     var box = [-5, 5];
         *     var view = board.create('view3d',
         *         [
         *             [-6, -3], [8, 8],
         *             [box, box, box]
         *         ],
         *         {
         *             xPlaneRear: {visible: false},
         *             yPlaneRear: {visible: false},
         *         });
         *
         *     // Function F to be plotted
         *     var F = (x, y) => Math.cos(x * y / 4);
         *
         *     // 3D surface
         *     var c = view.create('functiongraph3d', [
         *         F,
         *         box,
         *         box
         *     ], {
         *         stepsU: 15,
         *         stepsV: 15,
         *         type: 'shader',
         *         tiling: 'rectangle'
         *     });
         *     })();
         *
         * </script><pre>
         *
         * @example
         * var view = board.create('view3d',
         *     [
         *         [-6, -3], [8, 8],
         *         [[-5, 5], [-5, 5], [-5, 5]]
         *     ],
         *     {
         *         xPlaneRear: {visible: false},
         *         yPlaneRear: {visible: false},
         *     });
         *
         * // Function F to be plotted
         * var F = (x, y) => 3 * Math.sin(Math.sqrt(x ** 2 + y ** 2));
         *
         * // 3D surface
         * var box = [-5, 5];
         * var c = view.create('functiongraph3d', [F, box, box], {
         *     type: 'colormap',
         *     stepsU: 30,
         *     stepsV: 30,
         *     tiling: 'rectangle',
         *     colormap: {
         *         min: [-3.5, 240],
         *         max: [3.5, 0],
         *         s: 0.5,
         *         v: 0.9
         *     },
         *     polyhedron: {
         *         strokeWidth: 0.3,
         *         fillOpacity: 1
         *     }
         * });
         *
         *
         * </pre><div id="JXGcac984c3-9ed3-441d-8786-a9b0f4d23333" class="jxgbox" style="width: 500px; height: 500px;"></div>
         * <script type="text/javascript">
         *     (function() {
         *  var board = JXG.JSXGraph.initBoard('JXGcac984c3-9ed3-441d-8786-a9b0f4d23333',
         *      {boundingbox: [-8, 8, 8,-8], axis: false, showcopyright: false, shownavigation: false});
         * var view = board.create('view3d',
         *     [
         *         [-6, -3], [8, 8],
         *         [[-5, 5], [-5, 5], [-5, 5]]
         *     ],
         *     {
         *         xPlaneRear: {visible: false},
         *         yPlaneRear: {visible: false},
         *     });
         *
         *   // Function F to be plotted
         *   var F = (x, y) => 3 * Math.sin(Math.sqrt(x ** 2 + y ** 2));
         *   // 3D surface
         *   var box = [-5, 5];
         *   var c = view.create('functiongraph3d', [F, box, box], {
         *       visible: true,
         *       type: 'colormap',
         *       stepsU: 30,
         *       stepsV: 30,
         *       tiling: 'rectangle',
         *       colormap: {
         *           min: [-3.5, 240],
         *           max: [3.5, 0],
         *           s: 0.5,
         *           v: 0.9
         *       },
         *       polyhedron: {
         *           strokeWidth: 0.3,
         *           fillOpacity: 1
         *       }
         *   });
         *     })();
         *
         * </script><pre>
         *
         */
        type: 'wireframe', // 'colormap', 'shader', 'colorarray'
        tiling: 'rectangle', // 'triangle'

        // Wireframe
        strokeWidth: 0.75,
        // --- end wireframe

        /**
         * HSV color range for colormap. Supply lower bound `[z_min, hue_min]` on z-value and corresponding hue value, as well
         * as upper bound `[z_max, hue_max]` on z-value and corresponding hue value. Further, values for
         * `saturation` and `value` of HSV.
         *
         * @type {object}
         * @name ParametricSurface3D#colormap
         * @attribute
         * @default {
         *   min: [-5, 190],
         *   max: [5, 0],
         *   s: 0.9,
         *   v: 0.9
         * }
         */
        colormap: {
            min: [-5, 190],
            max: [5, 0],
            s: 0.9,
            v: 0.9
        },

        /**
         * Attributes for the polyhedron3d in case `style='triangle'` or `style='rectangle'`.
         * Specifications are e.g.
         *
         * - strokewidth: 0
         * - fillColorArray: ['white', JXG.palette.blue]
         *
         * @type {object}
         * @name ParametricSurface3D#polyhedron
         * @attribute
         * @default { strokewidth: 0, fillColorArray: ['white', 'black'] }
         *
         * @example
         * var F = (x, y) => Math.cos(x * y / 4);
         *
         * var view = board.create('view3d', [
         *    [-6, -3], [8, 8],
         *    [[-5, 5], [-5, 5], [-5, 5]]
         *  ], {
         *    xPlaneRear: {visible: false},
         *    yPlaneRear: {visible: false},
         *    depthOrder: {enabled: true}
         *  });
         *
         * // 3D surface
         * var c = view.create('functiongraph3d', [F, [-5, 5], [-5, 5]], {
         *    strokeWidth: 1, // ignored
         *    stepsU: 10,
         *    stepsV: 10,
         *    tiling: 'triangle',
         *    type: 'shader',
         *    polyhedron: {
         *        strokeWidth: 0, // has priority
         *        fillOpacity: 0.9,
         *        shader: {
         *            enabled: true,
         *            hue: 20,
         *            saturation: 90,
         *            minlightness: 50,
         *            maxLightness: 80
         *        }
         *    }
         * });
         *
         * </pre><div id="JXG8123a727-adef-4c10-83e6-d4f5e2203f68" class="jxgbox" style="width: 300px; height: 300px;"></div>
         * <script type="text/javascript">
         *     (function() {
         *         var board = JXG.JSXGraph.initBoard('JXG8123a727-adef-4c10-83e6-d4f5e2203f68',
         *             {boundingbox: [-8, 8, 8,-8], axis: false, pan: {enabled: false}, showcopyright: false, shownavigation: false});
         *
         *     var F = (x, y) => Math.cos(x * y / 4);
         *     var box = [-5, 5];
         *     var view = board.create('view3d',
         *      [
         *      [-6, -3], [8, 8],
         *      [box, box, box]
         *            ],
         *             {
         *               xPlaneRear: {visible: false},
         *               yPlaneRear: {visible: false},
         *               depthOrder: {enabled: true}
         *     });
         *
         *     // 3D surface
         *     var c = view.create('functiongraph3d', [F, box, box], {
         *       strokeWidth: 0.5,
         *       stepsU: 10,
         *       stepsV: 10,
         *       tiling: 'triangle',
         *       type: 'shader',
         *       polyhedron: {
         *           strokeWidth: 0,
         *           fillOpacity: 0.9,
         *           shader: {
         *               enabled: true,
         *               hue: 20,
         *               saturation: 90,
         *               minlightness: 50,
         *               maxLightness: 80
         *           }
         *       }
         *     });
         *
         *     })();
         *
         * </script><pre>
         *
         * @example
         *
         * var view = board.create('view3d',
         *     [
         *         [-6, -3], [8, 8],
         *         [[-5, 5], [-5, 5], [-5, 5]]
         *     ], {
         *         xPlaneRear: {visible: false},
         *         yPlaneRear: {visible: false}
         *     });
         *
         * // Function F to be plotted
         * var F = (x, y) => y - x;
         *
         * // 3D surface
         * var c = view.create('functiongraph3d', [F, [-5, 5], [-5, 5]], {
         *     stepsU: 9,
         *     stepsV: 9,
         *     type: 'colorarray',
         *     tiling: 'rectangle'
         * });
         *
         * </pre><div id="JXG87646dd4-9fe5-4c21-8734-089abc612519" class="jxgbox" style="width: 500px; height: 500px;"></div>
         * <script type="text/javascript">
         *     (function() {
         *         var board = JXG.JSXGraph.initBoard('JXG87646dd4-9fe5-4c21-8734-089abc612519',
         *             {boundingbox: [-8, 8, 8,-8], axis: false, pan: {enabled: false}, showcopyright: false, shownavigation: false});
         *     var box = [-5, 5];
         *     var view = board.create('view3d',
         *         [
         *             [-6, -3], [8, 8],
         *             [box, box, box]
         *         ], {
         *             xPlaneRear: {visible: false},
         *             yPlaneRear: {visible: false}
         *         });
         *
         *     // Function F to be plotted
         *     var F = (x, y) => y - x;
         *
         *     // 3D surface
         *     var c = view.create('functiongraph3d', [F, box, box], {
         *         stepsU: 9,
         *         stepsV: 9,
         *         type: 'colorarray',
         *         tiling: 'rectangle'
         *     });
         *     })();
         * </script><pre>
         */
        polyhedron: {
            visible: 'inherit',
            strokeWidth: 0.1,
            fillOpacity: 0.8,
            fillColorArray: ['white', JXG.palette.blue],
            shader: {
                enabled: false,
                fixed: true,
                hue: 60,     // yellow
                saturation: 90,
                minLightness: 55,
                maxLightness: 90,

                light: {
                    dir: -1
                }
            }
        },

        /**
         * Number of intervals the mesh is divided into in direction of parameter u.
         * If stepsU = 0 and type is 'wireframe' a 3D wireframe plot in one direction is created.
         * @type Number
         * @name ParametricSurface3D#stepsU
         * @attribute
         */
        stepsU: 30,

        /**
         * Number of intervals the mesh is divided into in direction of parameter v.
         * If stepsV = 0 and type is 'wireframe' a 3D wireframe plot in one direction is created.
         * @type Number
         * @name ParametricSurface3D#stepsV
         * @attribute
         */
        stepsV: 30,

        needsRegularUpdate: true

        /**#@-*/
    },

    text3d: {
        /**#@+
         * @visprop
         */

        withLabel: false,
        needsRegularUpdate: true

        /**#@-*/
    },

    ticks3d: {
        /**#@+
         * @visprop
         */

        visible: true,

        ticksDistance: 1,
        majorHeight: 10,
        minorTicks: 0,
        tickEndings: [0, 1],
        drawLabels: true,
        needsRegularUpdate: true,

        label: {
            visible: true,
            withLabel: false
        }

        /**#@-*/
    },

    vectorfield3d: {
        /**#@+
         * @visprop
         */

        /**
         * Scaling factor of the vectors. This in contrast to slope fields, where this attribute sets the vector to the given length.
         * @name scale
         * @attribute
         * @memberOf Vectorfield3D.prototype
         * @type {Number|Function}
         * @see Slopefield#scale
         * @default 1
         */
        scale: 1,

        /**
         * Customize arrow heads of vectors. Be careful! If enabled this will slow down the performance.
         * Fields are:
         *
         * - enabled: Boolean
         * - size: length of the arrow head legs (in pixel)
         * - angle: angle of the arrow head legs In radians.
         *
         * @name arrowhead
         * @attribute
         * @memberOf Vectorfield3D.prototype
         * @type {Object}
         * @default {enabled: true, size: 5, angle: Math.PI * 0.125}
         */
        arrowhead: {
            enabled: true,
            size: 5,
            angle: Math.PI * 0.125
        },
        needsRegularUpdate: true

        /**#@-*/
    },

    view3d: {
        /**#@+
         * @visprop
         */

        needsRegularUpdate: true,

        /**
         * When this attribute is enabled, elements closer to the screen are drawn
         * over elements further from the screen within the 3D layer. This affects
         * all elements which are in one of the layer specified in the sub-attribute 'layers'.
         *
         * For each layer this depth ordering is done independently.
         * Sub-attributes:
         *
         *  - `enabled`: false/true
         *  - `layers`: [12, 13]
         *
         *
         * @name View3D#depthOrder
         * @attribute
         * @type Object
         * @default {
         *   enabled: true,
         *   layers: [12, 13]
         * }
         */
        depthOrder: {
            enabled: true,
            layers: [12, 13]
        },

        /**
         * Choose the projection type to be used: `parallel` or `central`.
         *
         * - `parallel` is parallel projection, also called orthographic projection
         * - `central` is central projection, also called perspective projection
         *
         * @name View3D#projection
         * @attribute
         * @type String
         * @default 'parallel'
         * @example
         *  var bound = [-5, 5];
         *  var view = board.create('view3d',
         *      [[-6, -3], [8, 8],
         *      [bound, bound, bound]],
         *      {
         *          projection: 'parallel'
         *      });
         *
         * </pre><div id="JXG80d81b13-c604-4841-bdf6-62996440088a" class="jxgbox" style="width: 300px; height: 300px;"></div>
         * <script type="text/javascript">
         *     (function() {
         *         var board = JXG.JSXGraph.initBoard('JXG80d81b13-c604-4841-bdf6-62996440088a',
         *             {boundingbox: [-8, 8, 8,-8], axis: false, showcopyright: false, shownavigation: false});
         *             var bound = [-5, 5];
         *             var view = board.create('view3d',
         *                 [[-6, -3], [8, 8],
         *                 [bound, bound, bound]],
         *                 {
         *                     projection: 'parallel'
         *                 });
         *
         *     })();
         *
         * </script><pre>
         *
         * @example
         *  var bound = [-5, 5];
         *  var view = board.create('view3d',
         *      [[-6, -3], [8, 8],
         *      [bound, bound, bound]],
         *      {
         *          projection: 'central'
         *      });
         *
         * </pre><div id="JXGdb7b7c99-631c-41d0-99bf-c0a8d0138218" class="jxgbox" style="width: 300px; height: 300px;"></div>
         * <script type="text/javascript">
         *     (function() {
         *         var board = JXG.JSXGraph.initBoard('JXGdb7b7c99-631c-41d0-99bf-c0a8d0138218',
         *             {boundingbox: [-8, 8, 8,-8], axis: false, showcopyright: false, shownavigation: false});
         *             var bound = [-5, 5];
         *             var view = board.create('view3d',
         *                 [[-6, -3], [8, 8],
         *                 [bound, bound, bound]],
         *                 {
         *                     projection: 'central'
         *                 });
         *     })();
         *
         * </script><pre>
         *
         */
        projection: 'parallel',

        /**
         * Allow vertical dragging of objects, i.e. in direction of the z-axis.
         * Subobjects are
         *
         * - enabled: true
         * - key: 'shift'
         *
         * Possible values for attribute `key`: 'shift' or 'ctrl'.
         *
         * @name View3D#verticalDrag
         * @attribute
         * @type Object
         * @default {enabled: true, key: 'shift'}
         */
        verticalDrag: {
            enabled: true,
            key: 'shift'
        },

        /**
         * Specify the user handling of the azimuth.
         *
         * - `pointer` sub-attributes:
         *   - `enabled`: Boolean that specifies whether pointer navigation is allowed by azimuth.
         *   - `speed`: Number indicating how many passes the range of the az_slider makes when the cursor crosses the entire board once in the horizontal direction.
         *   - `outside`: Boolean that specifies whether the pointer navigation is continued when the cursor leaves the board.
         *   - `button`: Which button of the pointer should be used? (`'-1'` (=no button), `'0'` or `'2'`)
         *   - `key`: Should an additional key be pressed? (`'none'`, `'shift'` or `'ctrl'`)
         * - `keyboard` sub-attributes:
         *   - `enabled`: Boolean that specifies whether the keyboard (left/right arrow keys) can be used to navigate the board.
         *   - `step`: Size of the step per keystroke.
         *   - `key`: Should an additional key be pressed? (`'none'`, `'shift'` or `'ctrl'`)
         * - `continuous`: Boolean that specifies whether the az_slider starts again from the beginning when its end is reached.
         * - `slider` attributes of the az_slider ({@link Slider}) with additional
         *   - `min`: Minimum value.
         *   - `max`: Maximum value.
         *   - `start`: Start value.
         *      'min' and 'max' are used only if trackball is not enabled.
         *     Additionally, the attributes 'slider.point1.pos' and 'slider.point2.pos' control the position of the slider. Possible
         *     values are 'auto' or an array [x, y] of length 2 for the position in user coordinates (or a function returning such an array).
         *
         *
         * @name View3D#az
         * @attribute
         * @type Object
         * @default {
         *      pointer: {enabled: true, speed: 1, outside: true, button: -1, key: 'none'},
         *      keyboard: {enabled: true, step: 10, key: 'ctrl'},
         *      continuous: true,
         *      slider: {
         *          visible: true,
         *          style: 6,
         *          point1: {
         *              pos: 'auto',
         *              frozen: false
         *          },
         *          point2: {
         *              pos: 'auto',
         *              frozen: false
         *          },
         *          min: 0,
         *          max: 2 * Math.PI,
         *          start: 1.0
         *      },
         * }
         *
         * @example
         *  var bound = [-4, 6];
         *  var view = board.create('view3d',
         *      [[-4, -3], [8, 8],
         *      [bound, bound, bound]],
         *      {
         *          projection: 'parallel',
         *          az: {
         *              slider: {visible: true, start: 0.75 * Math.PI}
         *          }
         *      });
         *
         * </pre><div id="JXG4c381f21-f043-4419-941d-75f384c026d0" class="jxgbox" style="width: 300px; height: 300px;"></div>
         * <script type="text/javascript">
         *     (function() {
         *         var board = JXG.JSXGraph.initBoard('JXG4c381f21-f043-4419-941d-75f384c026d0',
         *             {boundingbox: [-8, 8, 8,-8], axis: false, showcopyright: false, shownavigation: false});
         *         var bound = [-4, 6];
         *         var view = board.create('view3d',
         *             [[-4, -3], [8, 8],
         *             [bound, bound, bound]],
         *             {
         *                 projection: 'parallel',
         *                 az: {
         *                     slider: {visible: true, start: 0.75 * Math.PI}
         *                 }
         *             });
         *
         *     })();
         *
         * </script><pre>
         *
         */
        az: {
            pointer: {
                enabled: true,
                speed: 1,
                outside: true,
                button: -1,
                key: 'none'
            },
            keyboard: {
                enabled: true,
                step: 10,
                key: 'ctrl'
            },
            continuous: true,
            slider: {
                visible: 'inherit',
                style: 6,
                point1: {
                    pos: 'auto',
                    frozen: false
                },
                point2: {
                    pos: 'auto',
                    frozen: false
                },
                min: 0,
                max: 2 * Math.PI,
                start: 1.0
            }
        },

        /**
         * Specify the user handling of the elevation.
         *
         *  - `pointer` sub-attributes:
         *    - `enabled`: Boolean that specifies whether pointer navigation is allowed by elevation.
         *    - `speed`: Number indicating how many passes the range of the el_slider makes when the cursor crosses the entire board once in the vertical direction.
         *    - `outside`: Boolean that specifies whether the pointer navigation is continued when the cursor leaves the board.
         *    - `button`: Which button of the pointer should be used? (`'-1'` (=no button), `'0'` or `'2'`)
         *    - `key`: Should an additional key be pressed? (`'none'`, `'shift'` or `'ctrl'`)
         *
         *  - `keyboard` sub-attributes:
         *    - `enabled`: Boolean that specifies whether the keyboard (up/down arrow keys) can be used to navigate the board.
         *    - `step`: Size of the step per keystroke.
         *    - `key`: Should an additional key be pressed? (`'none'`, `'shift'` or `'ctrl'`)
         *  - `continuous`: Boolean that specifies whether the el_slider starts again from the beginning when its end is reached.
         *  - `slider` attributes of the el_slider ({@link Slider}) with additional
         *    - `min`: Minimum value.
         *    - `max`: Maximum value.
         *    - `start`: Start value.
         *     'min' and 'max' are used only if trackball is not enabled.
         *     Additionally, the attributes 'slider.point1.pos' and 'slider.point2.pos' control the position of the slider. Possible
         *     values are 'auto' or an array `[x, y]` of length 2 for the position in user coordinates (or a function returning such an array).
         *
         *
         * @name View3D#el
         * @attribute
         * @type Object
         * @default {
         *      pointer: {enabled: true, speed: 1, outside: true, button: -1, key: 'none'},
         *      keyboard: {enabled: true, step: 10, key: 'ctrl'},
         *      continuous: true,
         *      slider: {
         *          visible: true,
         *          style: 6,
         *          point1: {
         *              pos: 'auto',
         *              frozen: false
         *          },
         *          point2: {
         *              pos: 'auto',
         *              frozen: false
         *          },
         *          min: 0,
         *          max: 2 * Math.PI,
         *          start: 0.3
         *      },
         * }
         *
         * @example
         *  var bound = [-4, 6];
         *  var view = board.create('view3d',
         *      [[-4, -3], [8, 8],
         *      [bound, bound, bound]],
         *      {
         *          projection: 'parallel',
         *          el: {
         *              slider: {visible: true}
         *          }
         *      });
         *
         * </pre><div id="JXG8926f733-c42e-466b-853c-74feb795e879" class="jxgbox" style="width: 300px; height: 300px;"></div>
         * <script type="text/javascript">
         *     (function() {
         *         var board = JXG.JSXGraph.initBoard('JXG8926f733-c42e-466b-853c-74feb795e879',
         *             {boundingbox: [-8, 8, 8,-8], axis: false, showcopyright: false, shownavigation: false});
         *         var bound = [-4, 6];
         *         var view = board.create('view3d',
         *             [[-4, -3], [8, 8],
         *             [bound, bound, bound]],
         *             {
         *                 projection: 'parallel',
         *                 el: {
         *                     slider: {visible: true}
         *                 }
         *             });
         *
         *     })();
         *
         * </script><pre>
         *
         */
        el: {
            pointer: {
                enabled: true,
                speed: 1,
                outside: true,
                button: -1,
                key: 'none'
            },
            keyboard: {
                enabled: true,
                step: 10,
                key: 'ctrl'
            },
            continuous: true,
            slider: {
                visible: 'inherit',
                style: 6,
                point1: {
                    frozen: false,
                    pos: 'auto'
                },
                point2: {
                    frozen: false,
                    pos: 'auto'
                },
                min: 0,
                max: 2 * Math.PI,
                start: 0.3
            }
        },

        /**
         * Specify the user handling of the bank angle.
         *
         *  - `pointer` sub-attributes:
         *    - `enabled`: Boolean that specifies whether pointer navigation is allowed by elevation.
         *    - `speed`: Number indicating how many passes the range of the el_slider makes when the cursor crosses the entire board once in the horizontal direction.
         *    - `outside`: Boolean that specifies whether the pointer navigation is continued when the cursor leaves the board.
         *    - `button`: Which button of the pointer should be used? (`'-1'` (=no button), `'0'` or `'2'`)
         *    - `key`: Should an additional key be pressed? (`'none'`, `'shift'` or `'ctrl'`)
         *  - `keyboard` sub-attributes:
         *    - `enabled`: Boolean that specifies whether the keyboard ('<', '>' keys) can be used to navigate the board.
         *    - `step`: Size of the step per keystroke.
         *    - `key`: Should an additional key be pressed? (`'none'`, `'shift'` or `'ctrl'`)
         *  - `continuous`: Boolean that specifies whether the el_slider starts again from the beginning when its end is reached.
         *  - `slider` attributes of the el_slider ({@link Slider}) with additional
         *    - `min`: Minimum value.
         *    - `max`: Maximum value.
         *    - `start`: Start value.
         *      'min' and 'max' are used only if trackball is not enabled.
         *     Additionally, the attributes 'slider.point1.pos' and 'slider.point2.pos' control the position of the slider. Possible
         *     values are 'auto' or an array [x, y] of length 2 for the position in user coordinates (or a function returning such an array).
         *
         * @name View3D#bank
         * @attribute
         * @type Object
         * @default {
         *      pointer: {enabled: true, speed: 1, outside: true, button: -1, key: 'none'},
         *      keyboard: {enabled: true, step: 10, key: 'ctrl'},
         *      continuous: true,
         *      slider: {
         *          visible: true,
         *          style: 6,
         *          point1: {
         *              pos: 'auto',
         *              frozen: false
         *          },
         *          point2: {
         *              pos: 'auto',
         *              frozen: false
         *          },
         *          min: 0,
         *          max: 2 * Math.PI,
         *          start: 0.3
         *      },
         * }
         *
         * @example
         *  var bound = [-4, 6];
         *  var view = board.create('view3d',
         *      [[-4, -3], [8, 8],
         *      [bound, bound, bound]],
         *      {
         *          projection: 'parallel',
         *          bank: {
         *              slider: {visible: true}
         *          }
         *      });
         *
         * </pre><div id="JXGb67811ea-c1e3-4d1e-b13c-3537b3436f6c" class="jxgbox" style="width: 300px; height: 300px;"></div>
         * <script type="text/javascript">
         *     (function() {
         *         var board = JXG.JSXGraph.initBoard('JXGb67811ea-c1e3-4d1e-b13c-3537b3436f6c',
         *             {boundingbox: [-8, 8, 8,-8], axis: false, showcopyright: false, shownavigation: false});
         *         var bound = [-4, 6];
         *         var view = board.create('view3d',
         *             [[-4, -3], [8, 8],
         *             [bound, bound, bound]],
         *             {
         *                 projection: 'parallel',
         *                 bank: {
         *                     slider: {visible: true}
         *                 }
         *             });
         *
         *     })();
         *
         * </script><pre>
         *
         */
        bank: {
            pointer: {
                enabled: true,
                speed: 0.08,
                outside: true,
                button: -1,
                key: 'none'
            },
            keyboard: {
                enabled: true,
                step: 10,
                key: 'ctrl'
            },
            continuous: true,
            slider: {
                visible: 'inherit',
                style: 6,
                point1: {
                    frozen: false,
                    pos: 'auto'
                },
                point2: {
                    frozen: false,
                    pos: 'auto'
                },
                min: -Math.PI,
                max:  Math.PI,
                start: 0.0
            }
        },

        /**
         * Distance of the camera to the center of the view. Expects values
         * larger than zero. If set to 'auto', `r` will be set to 1.01.
         *
         * After a call of `view.setView(az, el, r)`, `view.nextView()`,
         * `view.previousView()`, or `view.setCurrentView()`
         * with an optional `r`,
         * the camera distance is set to this value of `r` until a call of `view.freeR()`.
         *
         * @type {Number|String}
         * @default 'auto'
         * @see View3D#setView
         * @see View3D#freeR
         * @see View3D#nextView
         * @see View3D#previousView
         * @see View3D#setCurrentView
         */
        r: 'auto',

        /**
         * Enable user handling by a virtual trackball that allows to move the 3D scene
         * with 3 degrees of freedom. If not enabled, direct user dragging (i.e. in the JSXGraph board, not manipulating the sliders) will only have
         * two degrees of freedom. This means, the z-axis will always be projected to a vertical 2D line.
         *
         * Sub-attributes:
         *
         * - `enabled`: Boolean that specifies whether pointer navigation is allowed by elevation.
         * - `outside`: Boolean that specifies whether the pointer navigation is continued when the cursor leaves the board.
         * - `button`: Which button of the pointer should be used? (`'-1'` (=no button), `'0'` or `'2'`)
         * - `key`: Should an additional key be pressed? (`'none'`, `'shift'` or `'ctrl'`)
         *
         * @name View3D#trackball
         * @attribute
         * @type Object
         * @default {
         *   enabled: false,
         *   outside: true,
         *   button: -1,
         *   key: 'none'
         * }
         *
         */
        trackball: {
            enabled: false,
            outside: true,
            button: -1,
            key: 'none'
        },

        /**
         * Field of View defines the angle of view (in radians) of the camera,
         * determining how much of the scene is captured within the frame.
         *
         * @type Number
         * @default 2/5*Math.PI
         */
        fov: 1 / 5 * 2 * Math.PI,

        /**
         * Preset views in the form `[[az0, el0, r0], [az1, el1, r1], ...]`.
         * The radius is optional. Use PageUp and PageDown to cycle through the presets.
         * Set `values: []` to disable these shortcuts without affecting angle navigation.
         * All View3D keyboard shortcuts require keyboard control on the board.
         *
         * @name View3D#values
         * @attribute
         * @type Array
         * @default [[0, 1.57], [0.78, 0.62], [0, 0], [5.49, 0.62], [4.71, 0], [3.93, 0.62], [3.14, 0], [2.36, 0.62], [1.57, 1.57]]
         */
        values: [
            [0, 1.57],
            [0.78, 0.62],
            [0, 0],
            [5.49, 0.62],
            [4.71, 0],
            [3.93, 0.62],
            [3.14, 0],
            [2.36, 0.62],
            [1.57, 1.57]
        ],

        infobox: {
            // strokeColor: '#888888',
            strokeColor: '#000000',
            fontSize: 16,
            useKatex: false,
            useMathjax: false,
            intl: {
                enabled: true,
                options: {
                    minimumFractionDigits: 2,
                    maximumFractionDigits: 3
                }
            }
        },

        /**
         * @class
         * @ignore
         */
        _currentView: -1

        /**#@-*/
    }
});

export default JXG.Options;
