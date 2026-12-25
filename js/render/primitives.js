(function () {
  "use strict";
  const RC = globalThis.RC;

  const SHAPES = { cube: 0, wedge: 1, hex: 2, spike: 3 };
  // What a shape's surface is made of. `none` is drawn plain, as a tracer or a floor mark is.
  const MATERIALS = { none: 0, paint: 1, steel: 2, dark: 3, bone: 4 };
  // Added to a material: the surface keeps that material's full highlight, as a boss's does.
  // Without it the highlight is dulled.
  const SHEEN = 32768;
  const INSTANCE_FLOATS = 24;
  const VERTEX_FLOATS = 18;

  // Every shape fits the unit box centred on the origin, so a part's size is just its scale.
  // A vertex is its place, its face's normal, and the four corners of its face (a triangle's last
  // corner twice). The model shader works out from the corners how far the vertex is from each
  // edge of its face, and draws the face's worn edges and panel lines from that. A face of more
  // than four corners is cut into wedges from its middle, each knowing the one edge it reaches.
  function facesToVertices(faces) {
    const out = [];
    for (const face of faces) {
      const [a, b, c] = face;
      const ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2];
      const vx = c[0] - a[0], vy = c[1] - a[1], vz = c[2] - a[2];
      let nx = uy * vz - uz * vy;
      let ny = uz * vx - ux * vz;
      let nz = ux * vy - uy * vx;
      const length = Math.hypot(nx, ny, nz);
      nx /= length;
      ny /= length;
      nz /= length;
      const push = (p, corners) => out.push(p[0], p[1], p[2], nx, ny, nz, ...corners.flat());
      if (face.length <= 4) {
        const corners = [face[0], face[1], face[2], face[face.length - 1]];
        for (let i = 1; i < face.length - 1; i += 1) {
          for (const p of [face[0], face[i], face[i + 1]]) {
            push(p, corners);
          }
        }
      } else {
        const middle = [0, 1, 2].map((axis) => face.reduce((sum, p) => sum + p[axis], 0) / face.length);
        face.forEach((p, i) => {
          const next = face[(i + 1) % face.length];
          for (const q of [middle, p, next]) {
            push(q, [p, next, next, next]);
          }
        });
      }
    }
    return new Float32Array(out);
  }

  function cubeFaces() {
    const h = 0.5;
    return [
      [[h, -h, -h], [h, h, -h], [h, h, h], [h, -h, h]],
      [[-h, -h, h], [-h, h, h], [-h, h, -h], [-h, -h, -h]],
      [[-h, h, -h], [-h, h, h], [h, h, h], [h, h, -h]],
      [[-h, -h, h], [-h, -h, -h], [h, -h, -h], [h, -h, h]],
      [[-h, -h, h], [h, -h, h], [h, h, h], [-h, h, h]],
      [[h, -h, -h], [-h, -h, -h], [-h, h, -h], [h, h, -h]],
    ];
  }

  // Ramp: full height at -X, falling to nothing at +X.
  function wedgeFaces() {
    const h = 0.5;
    return [
      [[-h, -h, h], [-h, h, h], [-h, h, -h], [-h, -h, -h]],
      [[-h, -h, h], [-h, -h, -h], [h, -h, -h], [h, -h, h]],
      [[-h, h, -h], [-h, h, h], [h, -h, h], [h, -h, -h]],
      [[-h, -h, h], [h, -h, h], [-h, h, h]],
      [[h, -h, -h], [-h, -h, -h], [-h, h, -h]],
    ];
  }

  // Hexagonal prism along Y.
  function hexFaces() {
    const ring = [];
    for (let i = 0; i < 6; i += 1) {
      const angle = (i / 6) * Math.PI * 2;
      ring.push([Math.cos(angle) * 0.5, Math.sin(angle) * 0.5]);
    }
    const faces = [];
    for (let i = 0; i < 6; i += 1) {
      const [ax, az] = ring[i];
      const [bx, bz] = ring[(i + 1) % 6];
      faces.push([[ax, -0.5, az], [ax, 0.5, az], [bx, 0.5, bz], [bx, -0.5, bz]]);
    }
    faces.push(ring.map(([x, z]) => [x, 0.5, z]).reverse());
    faces.push(ring.map(([x, z]) => [x, -0.5, z]));
    return faces;
  }

  // Four-sided spike: square base at -Y, apex at +Y.
  function spikeFaces() {
    const h = 0.5;
    const apex = [0, h, 0];
    return [
      [[-h, -h, h], [-h, -h, -h], [h, -h, -h], [h, -h, h]],
      [[-h, -h, h], [h, -h, h], apex],
      [[h, -h, h], [h, -h, -h], apex],
      [[h, -h, -h], [-h, -h, -h], apex],
      [[-h, -h, -h], [-h, -h, h], apex],
    ];
  }

  function createPrimitiveBatch(gl, capacity) {
    const geometries = [cubeFaces(), wedgeFaces(), hexFaces(), spikeFaces()].map(facesToVertices);
    const shapes = geometries.map((vertices) => {
      const vao = gl.createVertexArray();
      gl.bindVertexArray(vao);
      const vertexBuffer = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, vertexBuffer);
      gl.bufferData(gl.ARRAY_BUFFER, vertices, gl.STATIC_DRAW);
      const stride = VERTEX_FLOATS * 4;
      gl.enableVertexAttribArray(0);
      gl.vertexAttribPointer(0, 3, gl.FLOAT, false, stride, 0);
      gl.enableVertexAttribArray(1);
      gl.vertexAttribPointer(1, 3, gl.FLOAT, false, stride, 12);
      for (let corner = 0; corner < 4; corner += 1) {
        gl.enableVertexAttribArray(8 + corner);
        gl.vertexAttribPointer(8 + corner, 3, gl.FLOAT, false, stride, 24 + corner * 12);
      }

      const instanceBuffer = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, instanceBuffer);
      gl.bufferData(gl.ARRAY_BUFFER, capacity * INSTANCE_FLOATS * 4, gl.DYNAMIC_DRAW);
      for (let slot = 0; slot < 6; slot += 1) {
        const location = 2 + slot;
        gl.enableVertexAttribArray(location);
        gl.vertexAttribPointer(location, 4, gl.FLOAT, false, INSTANCE_FLOATS * 4, slot * 16);
        gl.vertexAttribDivisor(location, 1);
      }
      return {
        vao,
        instanceBuffer,
        vertexCount: vertices.length / VERTEX_FLOATS,
        data: new Float32Array(capacity * INSTANCE_FLOATS),
        count: 0,
      };
    });
    gl.bindVertexArray(null);

    return {
      clear() {
        for (const shape of shapes) {
          shape.count = 0;
        }
      },

      // color = [r, g, b]; fx: flash 0..1, rim strength, heat 0..1. surface: a material, plus for
      // a rig's part eight times its baked shade (render/rig.js), plus SHEEN or not; 0 is drawn plain.
      add(shapeId, matrix, color, emissive, flash, rim, heat, surface = 0) {
        const shape = shapes[shapeId];
        if (shape.count >= capacity) {
          throw new Error("Primitive batch capacity exceeded.");
        }
        const o = shape.count * INSTANCE_FLOATS;
        shape.data.set(matrix, o);
        shape.data[o + 16] = color[0];
        shape.data[o + 17] = color[1];
        shape.data[o + 18] = color[2];
        shape.data[o + 19] = emissive;
        shape.data[o + 20] = flash;
        shape.data[o + 21] = rim;
        shape.data[o + 22] = heat;
        shape.data[o + 23] = surface;
        shape.count += 1;
      },

      draw() {
        let calls = 0;
        for (const shape of shapes) {
          if (shape.count === 0) {
            continue;
          }
          gl.bindVertexArray(shape.vao);
          gl.bindBuffer(gl.ARRAY_BUFFER, shape.instanceBuffer);
          gl.bufferSubData(gl.ARRAY_BUFFER, 0, shape.data, 0, shape.count * INSTANCE_FLOATS);
          gl.drawArraysInstanced(gl.TRIANGLES, 0, shape.vertexCount, shape.count);
          calls += 1;
        }
        gl.bindVertexArray(null);
        return calls;
      },
    };
  }

  RC.render.primitives = { SHAPES, MATERIALS, SHEEN, createPrimitiveBatch };
})();
