describe("Loading a board", function () {
    var box, board;

    beforeEach(function () {
        box = document.createElement("div");
        box.id = "load-board";
        box.style.cssText = "width:300px;height:300px";
        document.body.appendChild(box);
        JXG.readers.testpoint = function (target, data) {
            this.read = function () {
                target.create("point", [Number(data), 2], { name: "P" });
            };
        };
    });

    afterEach(function () {
        delete JXG.readers.testpoint;
        if (board) {
            JXG.JSXGraph.freeBoard(board);
            board = null;
        }
        box.remove();
    });

    it("initializes the board before reading a string with default options", function () {
        board = JXG.JSXGraph.loadBoardFromString(box.id, "3", "testpoint");
        expect(board.select("P").X()).toBe(3);
    });

    it("reads a local file with user attributes and board defaults", function (done) {
        var file = new File(["4"], "point.txt");
        board = JXG.JSXGraph.loadBoardFromFile(box.id, file, "testpoint", {
            encoding: "utf-8", showNavigation: false
        }, function (loaded) {
            expect(loaded).toBe(board);
            expect(loaded.attr.shownavigation).toBe(false);
            expect(loaded.select("P").X()).toBe(4);
            done();
        });
    });

    it("calls the string callback once after the reader creates the construction", function () {
        var callback = jasmine.createSpy("ready").and.callFake(function (loaded) {
            expect(loaded.select("P").X()).toBe(5);
        });
        board = JXG.JSXGraph.loadBoardFromString(box.id, "5", "testpoint", {}, callback);
        expect(callback.calls.count()).toBe(1);
        expect(callback).toHaveBeenCalledWith(board);
    });
});
