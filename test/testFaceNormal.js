describe("The plane of a triangular face", function () {
    it("computes the normal without copying either spanning vector", function () {
        var face = Object.create(JXG.Face3D.prototype),
            slice = Array.prototype.slice,
            copies = 0;

        face.view = { board: {} };
        face.needsUpdate = true;
        face.faceNumber = 1;
        face.polyhedron = {
            coords: [[1, 0, 0, 1], [1, 3, 0, 1], [1, 0, 4, 4]],
            faces: [[], [0, 1, 2]]
        };
        Array.prototype.slice = function () {
            if (this === face.vec1 || this === face.vec2) {
                copies++;
            }
            return slice.apply(this, arguments);
        };
        try {
            face.update();
        } finally {
            Array.prototype.slice = slice;
        }
        expect(copies).toBe(0);
        expect(face.normal).toEqual([0, 0, -0.6, 0.8]);
        expect(face.d).toBe(0.8);
        face.polyhedron.coords[2] = face.polyhedron.coords[0];
        face.update();
        expect(face.normal).toEqual([0, 0, 0, 0]);
        expect(face.d).toBe(0);
    });
});
