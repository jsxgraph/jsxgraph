describe("Board in a Web Worker", function () {
    var source = location.origin + "/base/distrib/jsxgraphsrc.js";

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
