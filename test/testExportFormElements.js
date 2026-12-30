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

describe("SVG export of form elements", function () {
    var div, board;

    function exported() {
        var svg = decodeURIComponent(escape(atob(board.renderer.dumpToDataURI().split(",")[1])));
        return new DOMParser().parseFromString(svg, "image/svg+xml");
    }
    function field(doc) {
        return [].slice.call(doc.getElementsByTagName("*")).filter(function (n) {
            return n.nodeName.toLowerCase() === "input";
        })[0];
    }

    beforeEach(function () {
        div = document.createElement("div");
        div.style.cssText = "width: 300px; height: 300px;";
        document.body.appendChild(div);
        board = JXG.JSXGraph.initBoard(div, {renderer: "svg", showCopyright: false, showNavigation: false});
    });
    afterEach(function () {
        JXG.JSXGraph.freeBoard(board);
        div.remove();
    });

    ["2*x", "x<2", "a & b", "say \"hi\"", "$& and $1"].forEach(function (value) {
        it("keeps the input value " + value, function () {
            var doc;

            board.create("input", [0, 0, value, "f = "]);
            doc = exported();
            expect(doc.getElementsByTagName("parsererror").length).toBe(0);
            expect(field(doc) && field(doc).getAttribute("value")).toBe(value);
        });
    });

    it("keeps the state of a checkbox", function () {
        var box = board.create("checkbox", [0, 0, "show"]);

        box.rendNodeCheckbox.checked = true;
        expect(field(exported()).hasAttribute("checked")).toBe(true);
    });

    it("exports a typed value once without changing the default in the live field", function () {
        var input, doc;

        board.create("text", [0, 0, '<input id="ownField" value="3">']);
        input = div.querySelector("#ownField");
        input.value = "7";
        doc = exported();
        expect(doc.querySelector("parsererror")).toBeNull();
        expect(field(doc) && field(doc).getAttribute("value")).toBe("7");
        expect(input.defaultValue).toBe("3");
    });

    it("rejects a canvas export if the SVG image fails to load", function (done) {
        var canvas = document.createElement("canvas");

        canvas.id = "exportCanvas";
        div.parentNode.appendChild(canvas);
        spyOn(board.renderer, "dumpToDataURI").and.returnValue("data:image/svg+xml,broken");
        board.renderer.dumpToCanvas(canvas.id, 100, 100).then(done.fail, function () {
            done();
        });
        canvas.remove();
    });

    it("leaves inline SVG icons in HTML text intact", function () {
        var text = board.create("text", [0, 0,
            '<svg width="10" height="10"><image xlink:href="icon.png"/></svg>']);

        expect(exported().querySelector("parsererror")).toBeNull();
        expect(text.rendNode.parentNode).toBe(div);
    });

    it("preserves a live radio group across repeated exports", function () {
        var radios, fields, i;
        board.create("text", [-4, 4, '<input type="radio" name="choice"><input type="radio" name="choice">'],
            {display: "html", parse: false});
        radios = div.querySelectorAll('input[type="radio"]');
        radios[1].checked = true;
        for (i = 0; i < 2; i++) {
            fields = exported().querySelectorAll('input[type="radio"]');
            expect(radios[1].checked).toBe(true);
            expect(fields[0].hasAttribute("checked")).toBe(false);
            expect(fields[1].hasAttribute("checked")).toBe(true);
        }
    });

    it("keeps the browser's own text on buttons without a value", function () {
        board.create("text", [-4, 4, '<input type="submit"><input type="reset" value="Again">'],
            {display: "html", parse: false});
        expect(exported().querySelector('input[type="submit"]').hasAttribute("value")).toBe(false);
        expect(exported().querySelector('input[type="reset"]').getAttribute("value")).toBe("Again");
    });

    it("does not start web components again", function () {
        var made = 0, connected = 0;

        if (!window.customElements.get("export-counter")) {
            window.customElements.define("export-counter", class extends window.HTMLElement {
                constructor() { super(); window.exportCounter.made(); }
                connectedCallback() { window.exportCounter.connected(); }
            });
        }
        window.exportCounter = {
            made: function () { made++; },
            connected: function () { connected++; }
        };
        board.create("text", [1, 1, '<export-counter>a</export-counter>'], {parse: false});
        expect([made, connected]).toEqual([1, 1]);

        expect(new XMLSerializer().serializeToString(exported())).toContain("export-counter");
        expect([made, connected]).toEqual([1, 1]);
        delete window.exportCounter;
    });

    it("restores navigation and removes the screenshot UI after an export error", function () {
        var renderer = board.renderer, nav = document.createElement("div"),
            parent = div.parentNode, count = parent.children.length;

        nav.id = renderer.uniqName("navigationbar");
        nav.style.display = "inline";
        div.appendChild(nav);
        spyOn(renderer, "dumpToDataURI").and.throwError("export failed");
        expect(function () { renderer.screenshot(board); }).toThrowError("export failed");
        expect(nav.parentNode).toBe(div);
        expect(nav.style.display).toBe("inline");
        expect(parent.children.length).toBe(count);
    });

    it("discards the temporary canvas and preview on a rejected screenshot", async function () {
        var renderer = board.renderer, parent = div.parentNode, count = parent.children.length;

        spyOn(JXG, "warn");
        spyOn(renderer, "dumpToCanvas").and.callFake(function () {
            return Promise.reject(new Error("decode failure"));
        });
        renderer.screenshot(board);
        await new Promise(function (resolve) { setTimeout(resolve, 0); });
        expect(JXG.warn).toHaveBeenCalled();
        expect(parent.children.length).toBe(count);
    });

    it("keeps the text of a text area and the choice of a menu", function () {
        var doc, live, all = function (name) {
            return [].slice.call(doc.getElementsByTagName("*")).filter(function (n) {
                return n.nodeName.toLowerCase() === name;
            });
        };

        board.create("text", [0, 0, '<textarea>old</textarea><select><option selected>a</option><option>b</option></select>' +
            '<select multiple><option selected>c</option><option>d</option><option>e</option></select>'], {parse: false});
        live = div.querySelectorAll("select, textarea");
        live[0].value = "x < 2 & new";
        live[1].value = "b";
        live[2].options[0].selected = false;
        live[2].options[1].selected = live[2].options[2].selected = true;
        doc = exported();

        expect(all("textarea")[0].textContent).toBe("x < 2 & new");
        expect(all("option").filter(function (o) { return o.hasAttribute("selected"); })
            .map(function (o) { return o.textContent; })).toEqual(["b", "d", "e"]);
        expect(live[0].defaultValue).toBe("old");
        expect(live[1].options[0].defaultSelected).toBe(true);
        expect(live[1].value).toBe("b");
    });

    it("exports a loaded image of the same site with its pixels", async function () {
        var canvas = document.createElement("canvas"), ctx = canvas.getContext("2d"), img, url, el;

        canvas.width = canvas.height = 8;
        ctx.fillStyle = "#ff0000";
        ctx.fillRect(0, 0, 8, 8);
        url = URL.createObjectURL(await new Promise(function (resolve) { canvas.toBlob(resolve); }));
        el = board.create("image", [url, [-1, -1], [2, 2]]).rendNode;
        // The board may have started loading before this listener is added.
        img = new Image();
        img.src = url;
        await img.decode();
        await new Promise(function (resolve) { setTimeout(resolve, 100); });

        board.renderer.dumpToDataURI();
        expect(el.getAttribute("href").indexOf("data:image/png")).toBe(0);
        img = new Image();
        img.src = el.getAttribute("href");
        await img.decode();
        ctx.clearRect(0, 0, 8, 8);
        ctx.drawImage(img, 0, 0, 8, 8);
        expect([].slice.call(ctx.getImageData(4, 4, 1, 1).data)).toEqual([255, 0, 0, 255]);
        URL.revokeObjectURL(url);
    });
});
