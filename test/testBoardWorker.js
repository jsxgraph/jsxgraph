describe("Board in a Web Worker", function () {
    // The folder depends on the test runner, and other specs clear the page with its script tags.
    var source = performance.getEntriesByType("resource")
        .map(function (entry) { return entry.name; })
        .find(function (name) { return /jsxgraphsrc\.js/.test(name); });

    it("can construct a point without a document", function (done) {
        var code = 'importScripts(' + JSON.stringify(source) + ');' +
                'var board = JXG.JSXGraph.initBoard(null, {renderer: "no"});' +
                'postMessage(board.create("point", [1, 2]).X());',
            url = URL.createObjectURL(new Blob([code], { type: "text/javascript" })),
            worker = new Worker(url);

        function cleanup() {
            worker.terminate();
            URL.revokeObjectURL(url);
        }

        worker.onmessage = function (event) {
            cleanup();
            expect(event.data).toBe(1);
            done();
        };
        worker.onerror = function (event) {
            event.preventDefault();
            cleanup();
            done.fail(event.message);
        };
    });
});
