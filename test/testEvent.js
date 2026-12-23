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
describe("Test board events", function () {
    var board,
        target,
        pointerId = 0;

    // 1 user unit = 100px
    document.getElementsByTagName("body")[0].innerHTML =
        '<div id="jxgbox" style="width: 500px; height: 500px;"></div>';
    target = document.getElementById("jxgbox");

    board = JXG.JSXGraph.initBoard("jxgbox", {
        renderer: "svg",
        axis: false,
        grid: false,
        boundingbox: [0, 5, 5, 0],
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

    it("Test custom event", function () {
        var spy, event;
        spy = jasmine.createSpy("xyzevent");

        document.addEventListener("xyzevent", function () {
            spy();
        });
        event = new CustomEvent("xyzevent", {
            bubbles: true,
            cancelable: true,
            view: window
        });
        document.dispatchEvent(event);

        expect(spy).toHaveBeenCalled();
    });

    it("Test board position", function () {
        var board_pos = board.getCoordsTopLeftCorner();
        expect(board_pos).toEqual([0, 0]);
    });

    it("Test pointer handlers", function () {
        expect(JXG.supportsPointerEvents()).toBeTrue();
        expect(board.hasPointerHandlers).toBeTrue();
    });

    it("Test dragging by pointer handlers", function () {
        var p, evt;

        pointerId++;

        p = board.create("point", [0, 0]);

        evt = new PointerEvent("pointerdown", {
            pointerId: pointerId,
            clientX: 1,
            clientY: 495
        });
        board.pointerDownListener(evt);

        evt = new PointerEvent("pointermove", {
            pointerId: pointerId,
            clientX: 201,
            clientY: 495
        });
        board.pointerMoveListener(evt);
        board.pointerUpListener(evt);

        expect([p.X(), p.Y()]).toEqual([2, 0]);
    });

    it("Shows coordinates set by a drag handler before pointerup", function () {
        var p = board.create("point", [3, 3]);

        p.on("drag", function () {
            p.moveTo([Math.round(p.X()), Math.round(p.Y())]);
        });
        pointerId++;
        board.pointerDownListener(new PointerEvent("pointerdown", {
            pointerId: pointerId, clientX: 300, clientY: 200
        }));
        board.pointerMoveListener(new PointerEvent("pointermove", {
            pointerId: pointerId, clientX: 406, clientY: 94
        }));
        expect([p.X(), p.Y()]).toEqual([4, 4]);
        expect(board.infobox.plaintext).toBe("(4.00, 4.00)");
        board.pointerUpListener(new PointerEvent("pointerup", {pointerId: pointerId}));
    });

    it("Shows coordinates set by a keyboard drag handler", function () {
        var p = board.create("point", [2, 2]);

        p.on("drag", function () {
            p.moveTo([p.X(), Math.ceil(p.Y())]);
        });
        board.keyDownListener({target: p.rendNode, keyCode: 38, key: "ArrowUp"});
        expect(p.Y()).toBe(3);
        expect(board.infobox.plaintext).toBe("(2.00, 3.00)");
    });

    it("Test snapToGrid", function () {
        var p, evt;

        pointerId++;
        p = board.create("point", [0, 0], { snapToGrid: true });

        evt = new PointerEvent("pointerdown", {
            pointerId: pointerId,
            clientX: 1,
            clientY: 499
        });
        board.pointerDownListener(evt);

        evt = new PointerEvent("pointermove", {
            pointerId: pointerId,
            clientX: 131,
            clientY: 280
        });
        board.pointerMoveListener(evt);
        board.pointerUpListener(evt);

        expect([p.X(), p.Y()]).toEqual([1, 2]);
    });

    // if (evt.keyCode === 38) {           // up
    // } else if (evt.keyCode === 40) {    // down
    // } else if (evt.keyCode === 37) {    // left
    // } else if (evt.keyCode === 39) {    // right
    // // } else if (evt.keyCode === 9) {  // tab
    // } else if (doZoom && evt.key === '+') {   // +
    // } else if (doZoom && evt.key === '-') {   // -
    // } else if (doZoom && evt.key === 'o') {    // o
    // }
    it("Test keyboard events", function () {
        var p, evt;

        expect(board.hasKeyboardHandlers).toBeTrue();

        p = board.create("point", [0, 0], { id: "p1" });
        evt = {
            target: {
                id: p.rendNode.id
            },
            keyCode: 38,
            key: ""
        };
        board.keyDownListener(evt);
        board.keyDownListener(evt);
        expect(p.Y()).toBeCloseTo(0.4, 15);

        p.setAttribute({ snapToGrid: true });
        board.keyDownListener(evt);
        expect(p.Y()).toBeCloseTo(1, 15);
    });

    it("Hides round-off near zero only in the automatic infobox display", function () {
        var p = board.create("point", [1e-16, -1e-16]);

        board.updateInfobox(p);
        expect(board.infobox.plaintext).toBe("(0, 0)");
        expect([p.X(), p.Y()]).toEqual([1e-16, -1e-16]);

        p.setAttribute({infoboxDigits: "none"});
        board.updateInfobox(p);
        expect(board.infobox.plaintext).toBe("(1e-16, -1e-16)");

        p.setAttribute({infoboxDigits: "auto"});
        p.moveTo([1e-12, -1e-12]);
        board.updateInfobox(p);
        expect(board.infobox.plaintext).toBe("(1e-12, -1e-12)");
    });

    it("Preserves tiny coordinates that are visible at high zoom", function () {
        var container = document.createElement("div"),
            zoomed, p;

        container.style.cssText = "width:500px;height:500px";
        document.body.appendChild(container);
        zoomed = JXG.JSXGraph.initBoard(container, {
            boundingbox: [-5e-16, 5, 5e-16, -5],
            resize: {enabled: false},
            showCopyright: false,
            showNavigation: false
        });
        p = zoomed.create("point", [1e-16, -1e-16]);
        zoomed.updateInfobox(p);
        expect(zoomed.infobox.plaintext).toBe("(1e-16, 0)");
        JXG.JSXGraph.freeBoard(zoomed);
        container.remove();
    });

    it("Test keyboard / snapToGrid", function () {
        var p, evt;

        expect(board.hasKeyboardHandlers).toBeTrue();

        p = board.create("point", [0, 0], { id: "p1" });
        evt = {
            target: {
                id: p.rendNode.id
            },
            keyCode: 38,
            key: ""
        };

        board.keyDownListener(evt);
        board.keyDownListener(evt);
        expect(p.Y()).toBeCloseTo(0.4, 15);

        p.setAttribute({ snapToGrid: true, snapSizeX: 1, snapSizeX: 1 });
        board.keyDownListener(evt);
        expect(p.Y()).toBeCloseTo(1, 15);

        p.setAttribute({
            snapToGrid: false,
            attractToGrid: true,
            attractorDistance: 0.27,
            attractorunit: "user"
        });
        board.keyDownListener(evt);
        board.keyDownListener(evt);
        board.keyDownListener(evt);

        expect(p.Y()).toBeCloseTo(2, 15);
    });
});

describe("HTML text drags", function () {
    function dragText(options) {
        var container = document.createElement("div"),
            board, text, rect, x;

        container.style.cssText = "position:relative;width:200px;height:200px";
        document.body.appendChild(container);
        board = JXG.JSXGraph.initBoard(container, options);
        text = board.create("text", [0, 0, "Move me"], {display: "html"});
        rect = container.getBoundingClientRect();

        function pointer(type, x) {
            return new PointerEvent(type, {
                bubbles: true,
                pointerId: 3,
                pointerType: "touch",
                clientX: rect.left + x,
                clientY: rect.top + 100
            });
        }

        text.rendNode.dispatchEvent(pointer("pointerdown", 100));
        expect(board.mode).toBe(board.BOARD_MODE_DRAG);
        board.pointerMoveListener(pointer("pointermove", 250));
        board.pointerUpListener(pointer("pointerup", 250));
        x = text.coords.scrCoords[1];
        JXG.JSXGraph.freeBoard(board);
        container.remove();
        return x;
    }

    it("ignores touch moves outside the board by default", function () {
        expect(dragText({})).toBeCloseTo(100);
    });

    it("allows dragging outside when moveTarget is document", function () {
        expect(dragText({moveTarget: document})).toBeCloseTo(250);
    });
});

describe("Canvas point drags", function () {
    var board, container, context;

    beforeEach(function () {
        container = document.createElement("div");
        container.style.cssText = "position:relative;width:200px;height:200px";
        document.body.appendChild(container);
        board = JXG.JSXGraph.initBoard(container, {
            renderer: "canvas",
            boundingbox: [-2, 2, 2, -2],
            axis: false,
            grid: false,
            resize: {enabled: false},
            showCopyright: false,
            showNavigation: false,
            showInfobox: false
        });
        context = board.renderer.context;
    });

    afterEach(function () {
        JXG.JSXGraph.freeBoard(board);
        container.remove();
    });

    function pointer(type, x) {
        var rect = container.getBoundingClientRect();

        return new PointerEvent(type, {
            pointerId: 3,
            pointerType: "mouse",
            clientX: rect.left + x,
            clientY: rect.top + 100,
            buttons: type === "pointerup" ? 0 : 1
        });
    }

    function pixel(x, y) {
        var scale = context.canvas.width / board.canvasWidth;

        return Array.from(context.getImageData(x * scale, y * scale, 1, 1).data);
    }

    it("Paints the highlighted point once and preserves drawing from the update event", function () {
        var point = board.create("point", [0, 0], {
                withLabel: false, highlightFillColor: "#00ff00", highlightFillOpacity: 1
            }),
            events = [];

        board.pointerDownListener(pointer("pointerdown", 100));
        spyOn(context, "clearRect").and.callThrough();
        spyOn(board.renderer, "updatePoint").and.callThrough();
        point.on("drag", function () {
            events.push(["drag", point.X()]);
        });
        board.on("update", function () {
            events.push(["update", point.X()]);
            context.fillStyle = "#ff0000";
            context.fillRect(10, 10, 10, 10);
        });
        board.on("hit", function () {
            events.push(["hit", point.X()]);
        });

        board.pointerMoveListener(pointer("pointermove", 150));
        expect(events).toEqual([["drag", 1], ["update", 1], ["hit", 1]]);
        expect(context.clearRect).toHaveBeenCalledTimes(1);
        expect(board.renderer.updatePoint).toHaveBeenCalledTimes(1);
        expect(pixel(100, 100)[3]).toBe(0);
        expect(pixel(150, 100)).toEqual([0, 255, 0, 255]);
        expect(pixel(15, 15)).toEqual([255, 0, 0, 255]);
        board.pointerUpListener(pointer("pointerup", 150));
    });

    it("Does not darken a translucent point when it snaps back to its position", function () {
        var point = board.create("point", [0, 0], {
                withLabel: false, highlight: false, snapToGrid: true, fillOpacity: 0.5
            }),
            before;

        board.update();
        board.pointerDownListener(pointer("pointerdown", 100));
        before = pixel(100, 100);
        board.pointerMoveListener(pointer("pointermove", 110));
        expect(point.X()).toBe(0);
        expect(pixel(100, 100)).toEqual(before);
        board.pointerUpListener(pointer("pointerup", 110));
    });

    it("Keeps HTML text on a slide object current when the projected position is unchanged", function () {
        var line = board.create("line", [[-1, 0], [1, 0]], {visible: false}),
            content = "before",
            text = board.create("text", [0, 0, function () { return content; }], {
                slideObject: line, display: "html", parse: false
            });

        text.highlight();
        expect(text.rendNode.textContent).toBe("before");
        content = "after";
        board.moveObject(100, 120, {obj: text}, pointer("pointermove", 100), "mouse");
        expect(text.Y()).toBe(0);
        expect(text.rendNode.textContent).toBe("after");
    });

    it("Leaves the canvas untouched when a highlighted slider snaps back to the same tick", function () {
        var slider = board.create("slider", [[-1, 0], [1, 0], [0, 1, 2]], {
                withLabel: false, withTicks: false, snapWidth: 1
            }),
            before;

        board.pointerDownListener(pointer("pointerdown", 100));
        before = pixel(100, 100);
        spyOn(context, "clearRect").and.callThrough();
        spyOn(board.renderer, "updatePoint").and.callThrough();
        board.pointerMoveListener(pointer("pointermove", 110));
        expect(slider.Value()).toBe(1);
        expect(slider.X()).toBe(0);
        expect(context.clearRect).not.toHaveBeenCalled();
        expect(board.renderer.updatePoint).not.toHaveBeenCalled();
        expect(pixel(100, 100)).toEqual(before);
        board.pointerUpListener(pointer("pointerup", 110));
    });

    it("Paints a moved slider once and keeps the board update handler's drawing", function () {
        var slider = board.create("slider", [[-1, 0], [1, 0], [0, 1, 2]], {
            withLabel: false, withTicks: false, snapWidth: 1
        });

        board.pointerDownListener(pointer("pointerdown", 100));
        board.on("update", function () {
            context.fillStyle = "#ff0000";
            context.fillRect(10, 10, 10, 10);
        });
        spyOn(context, "clearRect").and.callThrough();
        board.pointerMoveListener(pointer("pointermove", 147));
        expect(slider.Value()).toBe(2);
        expect(slider.X()).toBe(1);
        expect(context.clearRect).toHaveBeenCalledTimes(1);
        expect(pixel(15, 15)).toEqual([255, 0, 0, 255]);
        board.pointerUpListener(pointer("pointerup", 147));
    });
});
