(function () {
  "use strict";
  const RC = globalThis.RC;

  const FIELDS = 16;
  const INSTANCE_FLOATS = 12;
  const F = { x: 0, y: 1, z: 2, vx: 3, vy: 4, vz: 5, age: 6, life: 7, size: 8, r: 9, g: 10, b: 11, intensity: 12, gravity: 13, drag: 14, stretch: 15 };

  function createQuadBatch(gl, capacity, instanceFloats, attributeSizes) {
    const vao = gl.createVertexArray();
    gl.bindVertexArray(vao);
    const corners = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, corners);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    const buffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(gl.ARRAY_BUFFER, capacity * instanceFloats * 4, gl.DYNAMIC_DRAW);
    let offset = 0;
    attributeSizes.forEach((size, i) => {
      gl.enableVertexAttribArray(1 + i);
      gl.vertexAttribPointer(1 + i, size, gl.FLOAT, false, instanceFloats * 4, offset * 4);
      gl.vertexAttribDivisor(1 + i, 1);
      offset += size;
    });
    gl.bindVertexArray(null);
    const data = new Float32Array(capacity * instanceFloats);
    return {
      data,
      draw(count) {
        if (count === 0) {
          return 0;
        }
        gl.bindVertexArray(vao);
        gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
        gl.bufferSubData(gl.ARRAY_BUFFER, 0, data, 0, count * instanceFloats);
        gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, count);
        gl.bindVertexArray(null);
        return 1;
      },
    };
  }

  // Additive glow particles. Motion is CPU-simulated; `stretch` (seconds of velocity) turns a dot into a streak.
  function createParticleSystem(gl, capacity) {
    const pool = new Float32Array(capacity * FIELDS);
    const batch = createQuadBatch(gl, capacity, INSTANCE_FLOATS, [4, 4, 4]);
    let count = 0;

    return {
      // p: { x, y, z, vx, vy, vz, life, size, color: [r, g, b], intensity, gravity, drag, stretch }
      spawn(p) {
        if (count >= capacity) {
          return;
        }
        const o = count * FIELDS;
        pool[o + F.x] = p.x;
        pool[o + F.y] = p.y;
        pool[o + F.z] = p.z;
        pool[o + F.vx] = p.vx || 0;
        pool[o + F.vy] = p.vy || 0;
        pool[o + F.vz] = p.vz || 0;
        pool[o + F.age] = 0;
        pool[o + F.life] = p.life;
        pool[o + F.size] = p.size;
        pool[o + F.r] = p.color[0];
        pool[o + F.g] = p.color[1];
        pool[o + F.b] = p.color[2];
        pool[o + F.intensity] = p.intensity;
        pool[o + F.gravity] = p.gravity || 0;
        pool[o + F.drag] = p.drag || 0;
        pool[o + F.stretch] = p.stretch || 0;
        count += 1;
      },

      update(dt) {
        for (let i = count - 1; i >= 0; i -= 1) {
          const o = i * FIELDS;
          pool[o + F.age] += dt;
          if (pool[o + F.age] >= pool[o + F.life]) {
            count -= 1;
            pool.copyWithin(o, count * FIELDS, (count + 1) * FIELDS);
            continue;
          }
          const drag = Math.exp(-pool[o + F.drag] * dt);
          pool[o + F.vx] *= drag;
          pool[o + F.vy] = pool[o + F.vy] * drag - pool[o + F.gravity] * dt;
          pool[o + F.vz] *= drag;
          pool[o + F.x] += pool[o + F.vx] * dt;
          pool[o + F.y] += pool[o + F.vy] * dt;
          pool[o + F.z] += pool[o + F.vz] * dt;
          if (pool[o + F.y] < 0.02 && pool[o + F.vy] < 0) {
            pool[o + F.y] = 0.02;
            pool[o + F.vy] *= -0.35;
            pool[o + F.vx] *= 0.6;
            pool[o + F.vz] *= 0.6;
          }
        }
      },

      draw() {
        const out = batch.data;
        for (let i = 0; i < count; i += 1) {
          const o = i * FIELDS;
          const t = pool[o + F.age] / pool[o + F.life];
          const fade = (1 - t) * (1 - t);
          const d = i * INSTANCE_FLOATS;
          out[d] = pool[o + F.x];
          out[d + 1] = pool[o + F.y];
          out[d + 2] = pool[o + F.z];
          out[d + 3] = pool[o + F.size] * (0.55 + 0.45 * (1 - t));
          out[d + 4] = pool[o + F.vx];
          out[d + 5] = pool[o + F.vy];
          out[d + 6] = pool[o + F.vz];
          out[d + 7] = pool[o + F.stretch];
          out[d + 8] = pool[o + F.r];
          out[d + 9] = pool[o + F.g];
          out[d + 10] = pool[o + F.b];
          out[d + 11] = pool[o + F.intensity] * fade;
        }
        return batch.draw(count);
      },

      get count() {
        return count;
      },
    };
  }

  function createShadowBatch(gl, capacity) {
    const batch = createQuadBatch(gl, capacity, 4, [4]);
    let count = 0;
    return {
      clear() {
        count = 0;
      },
      // radius: negative for a stain that lies where it is put (render/shaders.js SHADOW_VS).
      add(x, z, radius, strength) {
        if (count >= capacity) {
          throw new Error("Shadow batch capacity exceeded.");
        }
        batch.data.set([x, z, radius, strength], count * 4);
        count += 1;
      },
      draw() {
        return batch.draw(count);
      },
    };
  }

  RC.render.particles = { createParticleSystem, createShadowBatch };
})();
