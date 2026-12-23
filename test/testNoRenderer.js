describe("NoRenderer", function () {
    it("does not create a primitive when drawing a point", function () {
        var renderer = new JXG.NoRenderer();
        spyOn(renderer, "createPrim");
        renderer.drawPoint({ id: "p", evalVisProp: function () { return "o"; } });
        expect(renderer.createPrim).not.toHaveBeenCalled();
    });
});
