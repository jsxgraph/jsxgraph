describe("Implicit curve in a Web Worker", function () {
    // The folder depends on the test runner, and other specs clear the page with its script tags.
    var source = performance.getEntriesByType("resource")
        .map(function (entry) { return entry.name; })
        .find(function (name) { return /jsxgraphsrc\.js/.test(name); });

    it("does not depend on a global JXG after importScripts", function (done) {
        var code = 'importScripts(' + JSON.stringify(source) + ');' +
                'var lib = self.JXG; self.JXG = undefined; var board = lib.JSXGraph.initBoard(null, {renderer: "no"});' +
                'postMessage(board.create("implicitcurve", ["x^2+y^2-4"]).dataX.length);',
            url = URL.createObjectURL(new Blob([code], { type: "text/javascript" })),
            worker = new Worker(url);

        function cleanup() {
            worker.terminate();
            URL.revokeObjectURL(url);
        }

        worker.onmessage = function (event) {
            cleanup();
            expect(event.data).toBeGreaterThan(0);
            done();
        };
        worker.onerror = function (event) {
            event.preventDefault();
            cleanup();
            done.fail(event.message);
        };
    });
});
