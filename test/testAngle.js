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
describe("Test angles", function () {
    var board,
        target,
        pointerId = 0;

    document.getElementsByTagName("body")[0].innerHTML =
        '<div id="jxgbox" style="width: 500px; height: 500px;"></div>';
    target = document.getElementById("jxgbox");

    board = JXG.JSXGraph.initBoard("jxgbox", {
        renderer: "svg",
        axis: false,
        grid: false,
        boundingbox: [-5, 5, 5, -5],
        resize: {enabled: false},
        keyboard: {
            enabled: true,
            dy: 20,
            dx: 20,
            panShift: true,
            panCtrl: false
        },
        showCopyright: false,
        showNavigation: false
    });

    it("Keeps the dragged endpoint under the pointer for two linked fixed angles", function () {
        var A = board.create("point", [0, 0]),
            B = board.create("point", [3, 0]),
            C = board.create("point", [3, 3]),
            D = board.create("point", [3, -4]),
            alpha = board.create("angle", [C, A, B], {radius: 3}),
            beta = board.create("angle", [A, B, D], {radius: 3}),
            x, y;

        alpha.setAngle(function () { return Math.PI / 4; });
        beta.setAngle(function () { return Math.PI / 2; });
        x = D.X();
        y = D.Y();

        board.pointerDownListener(new PointerEvent("pointerdown", {
            pointerId: 2, clientX: 462, clientY: 38
        }));
        board.pointerMoveListener(new PointerEvent("pointermove", {
            pointerId: 2, clientX: 437, clientY: 63
        }));
        board.pointerUpListener(new PointerEvent("pointerup", {pointerId: 2}));

        expect(D.X()).toBeCloseTo(x - 0.5, 10);
        expect(D.Y()).toBeCloseTo(y - 0.5, 10);
        expect(alpha.Value()).toBeCloseTo(Math.PI / 4, 10);
        expect(beta.Value()).toBeCloseTo(Math.PI / 2, 10);
        expect([C.X(), C.Y()]).toEqual([3, 3]);

        alpha.free();
        D.moveTo([2, 1]);
        expect(D.X()).toBeCloseTo(2, 10);
        expect(D.Y()).toBeCloseTo(1, 10);
        expect(beta.Value()).toBeCloseTo(Math.PI / 2, 10);
    });

    it("Leaves the points in place when two rotations fix the endpoint", function () {
        var A = board.create("point", [0, 0]),
            B = board.create("point", [3, 0]),
            C = board.create("point", [3, 3]),
            D = board.create("point", [3, -4]);

        // For two angles of 60 degrees D coincides with C for every A.
        board.create("angle", [C, A, B]).setAngle(Math.PI / 3);
        board.create("angle", [A, B, D]).setAngle(Math.PI / 3);
        D.moveTo([4, 1]);
        expect(A.X()).toBeCloseTo(0, 10);
        expect(A.Y()).toBeCloseTo(0, 10);
        expect(D.X()).toBeCloseTo(3, 10);
        expect(D.Y()).toBeCloseTo(3, 10);
    });

    it("Keeps the ordinary inverse for an endpoint with another transformation", function () {
        var A = board.create("point", [0, 0]),
            B = board.create("point", [0, 1]),
            C = board.create("point", [2, 0]),
            D = board.create("point", [1, 1]),
            E = board.create("point", [0, 0]),
            beta;

        board.create("angle", [C, A, B]).setAngle(Math.PI / 2);
        D.addTransform(E, board.create("transform", [1, 1], {type: "translate"}));
        beta = board.create("angle", [A, B, D]).setAngle(Math.PI / 2);

        // Only invert the last rotation around B = (0, 2).
        D.coords.setCoordinates(JXG.COORDS_BY_USER, [1, 2]);
        expect(A.X()).toBeCloseTo(0, 10);
        expect(A.Y()).toBeCloseTo(1, 10);
        expect(B.X()).toBeCloseTo(0, 10);
        expect(B.Y()).toBeCloseTo(2, 10);
        beta.free();
    });

    it("Test bidirectional setAngle", function () {
        var A, B, C, angle, phi, evt;

        phi = Math.PI / 2;
        A = board.create("point", [3, 0]);
        B = board.create("point", [0, 0]);
        C = board.create("point", [2, 2]);

        angle = board.create("angle", [A, B, C], { radius: "auto" });
        angle.setAngle(phi);
        expect(C.X()).toBeCloseTo(0, 12);
        expect(C.Y()).toBeCloseTo(3, 12);

        // Move A
        evt = new PointerEvent("pointerdown", {
            pointerId: pointerId,
            clientX: 400,
            clientY: 250
        });
        board.pointerDownListener(evt);

        evt = new PointerEvent("pointermove", {
            pointerId: pointerId,
            clientX: 250,
            clientY: 100
        });
        board.pointerMoveListener(evt);
        board.pointerUpListener(evt);
        expect(C.X()).toBeCloseTo(-3, 12);
        expect(C.Y()).toBeCloseTo(0, 12);

        // Move C
        pointerId++;
        evt = new PointerEvent("pointerdown", {
            pointerId: pointerId,
            clientX: 100,
            clientY: 250
        });
        board.pointerDownListener(evt);

        evt = new PointerEvent("pointermove", {
            pointerId: pointerId,
            clientX: 250,
            clientY: 100
        });
        board.pointerMoveListener(evt);
        board.pointerUpListener(evt);
        expect(A.X()).toBeCloseTo(3, 12);
        expect(A.Y()).toBeCloseTo(0, 12);
    });

    ["angle", "arc", "sector"].forEach(function (type) {
        it("anchors " + type + " labels relative to the vertex away from the origin", function () {
            var a = board.create("point", [2, 1]),
                b = board.create("point", [3, 0]),
                c = board.create("point", [2, -1]),
                el = board.create(type, type === "angle" ? [a, b, c] : [b, a, c], {
                    withLabel: true,
                    name: "Long label"
                });

            // The bisector points left, even though the label is to the right of the origin.
            expect(el.label.getAnchorX()).toBe("right");
            expect(el.label.getAnchorY()).toBe("middle");

            a.moveTo([-1, 2]);
            b.moveTo([0, 3]);
            c.moveTo([1, 2]);
            expect(el.label.getAnchorX()).toBe("middle");
            expect(el.label.getAnchorY()).toBe("top");
        });
    });

    it("Test arc.Value()", function () {
        var A, B, C, arc;

        A = board.create("point", [3, 0]);
        B = board.create("point", [0, 0]);
        C = board.create("point", [2, 2]);

        arc = board.create("arc", [B, A, C], {});
        expect(arc.Value()).toBeCloseTo(3 * Math.PI * 0.25, 12);
        expect(arc.Value('length')).toBeCloseTo(3 * Math.PI * 0.25, 12);
        expect(arc.Value('radians')).toBeCloseTo(Math.PI * 0.25, 12);
        expect(arc.Value('degree')).toBeCloseTo(45, 12);
        expect(arc.Value('semicircle')).toBeCloseTo(0.25, 12);
        expect(arc.Value('circle')).toBeCloseTo(0.125, 12);
        expect(arc.L()).toBeCloseTo(3 * Math.PI * 0.25, 12);
    });

    it("Test sector.Value()", function () {
        var A, B, C, sec;

        A = board.create("point", [3, 0]);
        B = board.create("point", [0, 0]);
        C = board.create("point", [2, 2]);

        sec = board.create("sector", [B, A, C], {});
        expect(sec.Value()).toBeCloseTo(3 * Math.PI * 0.25, 12);
        expect(sec.Value('length')).toBeCloseTo(3 * Math.PI * 0.25, 12);
        expect(sec.Value('radians')).toBeCloseTo(Math.PI * 0.25, 12);
        expect(sec.Value('degree')).toBeCloseTo(45, 12);
        expect(sec.Value('semicircle')).toBeCloseTo(0.25, 12);
        expect(sec.Value('circle')).toBeCloseTo(0.125, 12);
        expect(sec.L()).toBeCloseTo(3 * Math.PI * 0.25, 12);
    });

    it("Test angle.Value()", function () {
        var A, B, C, ang,
            r = 0.5;

        A = board.create("point", [3, 0]);
        B = board.create("point", [0, 0]);
        C = board.create("point", [2, 2]);

        ang = board.create("angle", [A, B, C], {radius: r});
        expect(ang.Value()).toBeCloseTo(Math.PI * 0.25, 12);
        expect(ang.Value('length')).toBeCloseTo(r * Math.PI * 0.25, 12);
        expect(ang.L()).toBeCloseTo(r * Math.PI * 0.25, 12);
        expect(ang.Value('radians')).toBeCloseTo(Math.PI * 0.25, 12);
        expect(ang.Value('degree')).toBeCloseTo(45, 12);
        expect(ang.Value('semicircle')).toBeCloseTo(0.25, 12);
        expect(ang.Value('circle')).toBeCloseTo(0.125, 12);
    });

    it("Test reflex angle", function () {
        var A, B, C, ang,
            r = 0.5;

        A = board.create("point", [3, 0]);
        B = board.create("point", [0, 0]);
        C = board.create("point", [2, 2]);

        ang = board.create("reflexangle", [A, B, C], {radius: r});
        expect(ang.Value()).toBeCloseTo(Math.PI * (2 - 0.25), 12);
    });

    it("Test nonreflex angle", function () {
        var A, B, C, ang,
            r = 0.5;

        A = board.create("point", [3, 0]);
        B = board.create("point", [0, 0]);
        C = board.create("point", [2, 2]);

        ang = board.create("nonreflexangle", [A, B, C], {radius: r});
        expect(ang.Value()).toBeCloseTo(Math.PI * 0.25, 12);
    });
    
});
