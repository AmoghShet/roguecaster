(function () {
  "use strict";
  const RC = globalThis.RC;
  const { lerp, hexToRgb, mat4 } = RC.core.math;
  const { SHAPES } = RC.render.primitives;

  const colorCache = new Map();
  function rgb(hex) {
    if (!colorCache.has(hex)) {
      colorCache.set(hex, hexToRgb(hex));
    }
    return colorCache.get(hex);
  }
  function scaled(color, k) {
    return [color[0] * k, color[1] * k, color[2] * k];
  }
  function mix(a, b, t) {
    return [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];
  }
  function fx(min, max) {
    return min + Math.random() * (max - min);
  }

  // Loose shapes, sparks and short-lived lights shared by everything that draws into the world.
  function createDraw(renderer) {
    const matrix = mat4.create();
    const flashes = [];
    let shake = 0;

    return {
      // A box stretched from a to b.
      beam(ax, ay, az, bx, by, bz, width, color, emissive, batch = renderer.worldBatch) {
        const dx = bx - ax;
        const dy = by - ay;
        const dz = bz - az;
        const length = Math.hypot(dx, dy, dz);
        if (length < 0.05) {
          return;
        }
        const ux = dx / length;
        const uy = dy / length;
        const uz = dz / length;
        const side = Math.hypot(uz, ux) || 1;
        matrix.set([
          dx, dy, dz, 0,
          ((-ux * uy) / side) * width, side * width, ((-uz * uy) / side) * width, 0,
          (-uz / side) * width, 0, (ux / side) * width, 0,
          ax + dx / 2, ay + dy / 2, az + dz / 2, 1,
        ]);
        batch.add(SHAPES.cube, matrix, color, emissive, 0, 0, 0);
      },

      // A four-sided spike with its point at a and a base of the given width at b. With a at the
      // eye's end it holds its width on screen all the way out, where a box thins away to nothing.
      taper(ax, ay, az, bx, by, bz, baseWidth, color, emissive) {
        const dx = ax - bx;
        const dy = ay - by;
        const dz = az - bz;
        const length = Math.hypot(dx, dy, dz);
        if (length < 0.05) {
          return;
        }
        const ux = dx / length;
        const uy = dy / length;
        const uz = dz / length;
        const side = Math.hypot(uz, ux) || 1;
        matrix.set([
          (-uz / side) * baseWidth, 0, (ux / side) * baseWidth, 0,
          dx, dy, dz, 0,
          ((-ux * uy) / side) * baseWidth, side * baseWidth, ((-uz * uy) / side) * baseWidth, 0,
          (ax + bx) / 2, (ay + by) / 2, (az + bz) / 2, 1,
        ]);
        renderer.worldBatch.add(SHAPES.spike, matrix, color, emissive, 0, 0, 0);
      },

      floorDisc(x, z, radius, color, emissive) {
        mat4.identity(matrix);
        mat4.translate(matrix, matrix, x, 0.012, z);
        mat4.scale(matrix, matrix, radius * 2, 0.012, radius * 2);
        renderer.worldBatch.add(SHAPES.hex, matrix, color, emissive, 0, 0, 0);
      },

      // A thin ring of segments lying on the floor. `share` of them, counted round from `spin`,
      // glow at `emissive` and the rest at `spent`: a ring that reads as a gauge.
      floorRing(x, z, radius, color, emissive, spin = 0, segments = 10, width = 0.03, share = 1, spent = emissive) {
        const length = ((Math.PI * 2 * radius) / segments) * 0.62;
        const lit = Math.ceil(share * segments - 1e-6);
        for (let i = 0; i < segments; i += 1) {
          const angle = spin + (i / segments) * Math.PI * 2;
          mat4.identity(matrix);
          mat4.translate(matrix, matrix, x + Math.cos(angle) * radius, 0.014, z + Math.sin(angle) * radius);
          mat4.rotateY(matrix, matrix, -angle - Math.PI / 2);
          mat4.scale(matrix, matrix, length, 0.012, width);
          renderer.worldBatch.add(SHAPES.cube, matrix, color, i < lit ? emissive : spent, 0, 0, 0);
        }
      },

      shape(shapeId, x, y, z, yaw, sx, sy, sz, color, emissive, rim = 0.18, heat = 0) {
        mat4.identity(matrix);
        mat4.translate(matrix, matrix, x, y, z);
        mat4.rotateY(matrix, matrix, yaw);
        mat4.scale(matrix, matrix, sx, sy, sz);
        renderer.worldBatch.add(shapeId, matrix, color, emissive, 0, rim, heat);
      },

      sparks(system, x, y, z, color, count, speed, dirX, dirY, dirZ) {
        for (let i = 0; i < count; i += 1) {
          system.spawn({
            x,
            y,
            z,
            vx: dirX * speed * fx(0.3, 1) + fx(-1, 1) * speed * 0.45,
            vy: dirY * speed * fx(0.3, 1) + fx(-0.4, 1) * speed * 0.45,
            vz: dirZ * speed * fx(0.3, 1) + fx(-1, 1) * speed * 0.45,
            life: fx(0.18, 0.5),
            size: fx(0.008, 0.016),
            color,
            intensity: fx(3, 7),
            gravity: 5,
            drag: 1.6,
            stretch: 0.035,
          });
        }
      },

      // Slow motes that drift up and fade: furnace embers, hazard spores, cast-in ash.
      motes(x, y, z, spread, color, count, rise) {
        for (let i = 0; i < count; i += 1) {
          renderer.worldParticles.spawn({
            x: x + fx(-spread, spread),
            y: y + fx(0, 0.1),
            z: z + fx(-spread, spread),
            vx: fx(-0.08, 0.08),
            vy: fx(0.4, 1) * rise,
            vz: fx(-0.08, 0.08),
            life: fx(0.5, 1.3),
            size: fx(0.006, 0.013),
            color,
            intensity: fx(2, 5),
            gravity: -0.06,
            drag: 0.6,
            stretch: 0.02,
          });
        }
      },

      flash(x, y, z, color, radius, life) {
        const k = renderer.look.flashes;
        if (k > 0) {
          flashes.push({ x, y, z, color: [color[0] * k, color[1] * k, color[2] * k], radius, life, age: 0 });
        }
      },

      shake(amount, cap) {
        shake = Math.min(Math.max(cap, shake), shake + amount);
      },

      get shakeAmount() {
        return shake * renderer.look.shake;
      },

      reset() {
        flashes.length = 0;
        shake = 0;
      },

      update(dt) {
        shake = Math.max(0, shake - dt * 0.9);
        for (let i = flashes.length - 1; i >= 0; i -= 1) {
          const flash = flashes[i];
          flash.age += dt;
          if (flash.age >= flash.life) {
            flashes.splice(i, 1);
            continue;
          }
          const k = 1 - flash.age / flash.life;
          renderer.addLight(flash.x, flash.y, flash.z, scaled(flash.color, k * k), flash.radius);
        }
      },
    };
  }

  RC.render.draw = { rgb, scaled, mix, fx, createDraw };
})();
