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

describe("Test board handling", function() {
    var board;

    // jasmine.clock().install();
    beforeEach(function() {
      jasmine.clock().install();
    });

    afterEach(function() {
      jasmine.clock().uninstall();
    });

    document.getElementsByTagName('body')[0].innerHTML = '<div id="jxgbox" style="width: 100px; height: 100px;"></div>';
    board = JXG.JSXGraph.initBoard('jxgbox', {
        renderer: 'svg',
        axis: false,
        grid: false,
        boundingbox: [-5, 5, 5, -5],
        resize: {enabled: false},
        showCopyright: false,
        showNavigation: false
    });

    it("hides Canvas arrowheads until the segment is long enough", function () {
        var div = document.createElement("div"),
            brd, segment, context, scale;

        function alpha(x, y) {
            return context.getImageData(x * scale, y * scale, 1, 1).data[3];
        }

        div.style.cssText = "position:relative;width:200px;height:200px";
        document.body.appendChild(div);
        brd = JXG.JSXGraph.initBoard(div, {
            renderer: "canvas",
            boundingbox: [-2, 2, 2, -2],
            resize: {enabled: false}
        });
        context = brd.renderer.context;
        scale = context.canvas.width / brd.canvasWidth;
        segment = brd.create("segment", [[0, 0], [0.1, 0]], {
            strokeWidth: 1.5,
            firstArrow: true,
            lastArrow: true
        });

        // Both 9px heads would extend past the opposite end of the 5px segment.
        expect(alpha(102, 100)).toBeGreaterThan(0);
        expect(alpha(97, 102)).toBe(0);
        expect(alpha(107, 102)).toBe(0);
        segment.point2.moveTo([1, 0]);
        expect(alpha(107, 102)).toBeGreaterThan(0);
        expect(alpha(143, 102)).toBeGreaterThan(0);
        JXG.JSXGraph.freeBoard(brd);
        div.remove();
    });

    it("suspendUpdate interruption", function() {
        var el = board.create('text', [0, 10, 'test']);

        board.suspendUpdate();
        // Unfortunately, this test does not throw an error in test environment
        JXG.JSXGraph.freeBoard(board);
    });

    it("removes print media query listeners with the registered callback", function() {
        var mediaQueries = {}, testBoard,
            container = document.createElement('div');

        container.id = 'print-listener-board';
        container.style.width = '100px';
        container.style.height = '100px';
        document.body.appendChild(container);
        spyOn(window, 'matchMedia').and.callFake(function(query) {
            mediaQueries[query] = {
                addEventListener: jasmine.createSpy('addEventListener'),
                removeEventListener: jasmine.createSpy('removeEventListener')
            };
            return mediaQueries[query];
        });

        testBoard = JXG.JSXGraph.initBoard(container.id, {
            axis: false,
            grid: false,
            boundingbox: [-5, 5, 5, -5],
            showCopyright: false,
            showNavigation: false
        });
        JXG.JSXGraph.freeBoard(testBoard);

        ['print', 'screen'].forEach(function(query) {
            var mediaQuery = mediaQueries[query],
                registeredCallback = mediaQuery.addEventListener.calls.mostRecent().args[1];

            expect(mediaQuery.removeEventListener).toHaveBeenCalledWith(
                'change',
                registeredCallback,
                false
            );
        });
        container.remove();
    });

    it("assigns unique IDs to anonymous board containers", function() {
        var firstBoard, secondBoard,
            firstContainer = document.createElement('div'),
            secondContainer = document.createElement('div'),
            attributes = {
                renderer: 'svg',
                axis: false,
                grid: false,
                boundingbox: [-5, 5, 5, -5],
                resize: {enabled: false},
                showCopyright: false,
                showNavigation: false
            };

        firstContainer.style.width = '100px';
        firstContainer.style.height = '100px';
        secondContainer.style.width = '100px';
        secondContainer.style.height = '100px';
        document.body.appendChild(firstContainer);
        document.body.appendChild(secondContainer);

        firstBoard = JXG.JSXGraph.initBoard(firstContainer, attributes);
        secondBoard = JXG.JSXGraph.initBoard(secondContainer, attributes);

        expect(firstContainer.id).not.toEqual('');
        expect(secondContainer.id).not.toEqual('');
        expect(firstContainer.id).not.toEqual(secondContainer.id);
        expect(firstContainer.querySelector('clipPath').id).not.toEqual(
            secondContainer.querySelector('clipPath').id
        );

        JXG.JSXGraph.freeBoard(firstBoard);
        JXG.JSXGraph.freeBoard(secondBoard);
        firstContainer.remove();
        secondContainer.remove();
    });


});

describe("Board update recovery", function () {
    var boards;

    function createBoard(minimizeReflow) {
        var board, container = document.createElement('div');

        container.style.cssText = 'width: 100px; height: 100px';
        document.body.appendChild(container);
        board = JXG.JSXGraph.initBoard(container, {
            renderer: 'svg',
            minimizeReflow: minimizeReflow,
            resize: {enabled: false},
            showCopyright: false,
            showNavigation: false
        });
        boards.push(board);
        return board;
    }

    beforeEach(function () {
        boards = [];
    });

    afterEach(function () {
        boards.forEach(function (board) {
            JXG.JSXGraph.freeBoard(board);
            board.containerObj.remove();
        });
    });

    it("updates again after a coordinate function throws", function () {
        var board = createBoard('all'),
            x = 1,
            point = board.create('point', [function () {
                if (x === null) {
                    throw new Error('missing coordinate');
                }
                return x;
            }, 0]),
            input = document.createElement('input');

        board.containerObj.appendChild(input);
        input.focus();
        x = null;
        expect(function () { board.update(); }).toThrowError('missing coordinate');
        expect(board.containerObj.parentNode).toBe(document.body);
        expect(document.activeElement).toBe(input);

        x = 2;
        expect(board.update()).toBe(board);
        expect(point.X()).toBe(2);
    });

    it("resumes redraw and restores the SVG after a failed full update", function () {
        var board = createBoard('svg'),
            point = board.create('point', [1, 0]),
            render = spyOn(point, 'updateRenderer').and.throwError('render failed'),
            resume = spyOn(board.renderer, 'unsuspendRedraw').and.callThrough();

        expect(function () { board.fullUpdate(); }).toThrowError('render failed');
        expect(resume).toHaveBeenCalledTimes(1);
        expect(board.renderer.svgRoot.parentNode).toBe(board.containerObj);
        expect(board.needsFullUpdate).toBeFalse();

        render.and.callThrough();
        board.update();
        expect(render).toHaveBeenCalledTimes(2);
    });

    it("resumes a dependent renderer and lets the parent retry", function () {
        var board = createBoard('none'),
            child = createBoard('none'),
            point = child.create('point', [1, 0]),
            render, resume;

        board.addChild(child);
        render = spyOn(point, 'updateRenderer').and.throwError('child failed');
        resume = spyOn(child.renderer, 'unsuspendRedraw').and.callThrough();
        expect(function () { board.update(); }).toThrowError('child failed');
        expect(resume).toHaveBeenCalledTimes(1);

        render.and.callThrough();
        board.update();
        expect(render).toHaveBeenCalledTimes(2);
    });
});
