(function () {
  "use strict";
  const RC = globalThis.RC;
  const { lerp, clamp, mat4 } = RC.core.math;
  const { SHAPES } = RC.render.primitives;
  const { rgb, scaled, fx } = RC.render.draw;
  const { TUNING } = RC.data.constants;

  const AIM_HEIGHT = 0.56;
  const EMBER = [1.0, 0.42, 0.1];
  const SCORCH = [0.016, 0.013, 0.013];
  const SLASH = [1.0, 0.72, 0.4];
  // The mark of a blade hit is drawn this far in front of the target's centre, clear of its body.
  const SLASH_STANDOFF = 0.38;
  const SLASH_HALF_WIDTH = 0.34;
  const MAX_DECALS = 48;
  const DECAL_LIFE = 9;
  const FACES = [[1, 0], [-1, 0], [0, 1], [0, -1]];

  // What a shot leaves behind: the tracer, sparks where it lands, a scorch on the wall.
  function createImpacts(renderer, sim, draw, viewmodel, feedback) {
    const tracers = [];
    const decals = [];
    const matrix = mat4.create();

    function isWall(x, y) {
      const { map } = sim.state;
      const cx = Math.floor(x);
      const cy = Math.floor(y);
      return cx < 0 || cy < 0 || cx >= map.width || cy >= map.height || map.cells[cy * map.width + cx] === 0;
    }

    // The sim reports a wall impact a little short of the wall; find the face it belongs to.
    function scorch(x, y, height, size) {
      const reach = TUNING.combat.impactWallInset + 0.03;
      for (const [nx, ny] of FACES) {
        if (!isWall(x + nx * reach, y + ny * reach)) {
          continue;
        }
        const lift = 0.004;
        decals.push({
          x: nx === 0 ? x : (nx > 0 ? Math.floor(x + reach) : Math.floor(x - reach) + 1) - nx * lift,
          y: height,
          z: ny === 0 ? y : (ny > 0 ? Math.floor(y + reach) : Math.floor(y - reach) + 1) - ny * lift,
          alongX: nx !== 0,
          roll: fx(0, Math.PI),
          size,
          age: 0,
        });
        if (decals.length > MAX_DECALS) {
          decals.shift();
        }
        return;
      }
    }

    sim.on("shotTrace", ({ x, y, options }) => {
      if (options.hit) {
        feedback.hitConfirm(Boolean(options.kill));
      }
      const { player } = sim.state;
      const impact = rgb(options.impactColor ?? options.color ?? "#ffdca8");
      const shotgun = options.weaponId === "shotgun";
      const height = AIM_HEIGHT + (shotgun ? fx(-0.09, 0.09) : fx(-0.015, 0.015));
      const back = Math.atan2(player.y - y, player.x - x);
      draw.flash(x, height, y, scaled(impact, 3.2), 2.6, 0.14);

      if (options.weaponId === "melee") {
        // The cut crosses the target from the player's left to their right, as the blade does.
        const rightX = -Math.sin(player.angle);
        const rightZ = Math.cos(player.angle);
        const nearX = x + Math.cos(back) * SLASH_STANDOFF;
        const nearZ = y + Math.sin(back) * SLASH_STANDOFF;
        draw.sparks(renderer.worldParticles, nearX, height, nearZ, EMBER, 14, 3, rightX, -0.1, rightZ);
        tracers.push({
          ax: nearX - rightX * SLASH_HALF_WIDTH, ay: height + 0.13, az: nearZ - rightZ * SLASH_HALF_WIDTH,
          bx: nearX + rightX * SLASH_HALF_WIDTH, by: height - 0.11, bz: nearZ + rightZ * SLASH_HALF_WIDTH,
          age: 0, life: 0.11, width: 0.005, color: SLASH,
        });
        return;
      }
      if (options.hit) {
        draw.sparks(renderer.worldParticles, x, height, y, impact, shotgun ? 3 : 7, 2.4, Math.cos(back), 0.2, Math.sin(back));
      } else if (options.wall) {
        draw.sparks(renderer.worldParticles, x, height, y, EMBER, shotgun ? 3 : 8, 2.2, Math.cos(back), 0.3, Math.sin(back));
        scorch(x, y, height, shotgun ? fx(0.03, 0.045) : fx(0.055, 0.07));
      }

      const muzzle = viewmodel.muzzleWorld();
      tracers.push({
        ax: muzzle[0], ay: muzzle[1], az: muzzle[2], bx: x, by: height, bz: y,
        age: 0, life: (options.life ?? 0.12) * 0.75, width: (options.width ?? 2.6) * 0.001, color: rgb(options.color ?? "#ffdca8"),
      });
    });

    function drawTracers(dt) {
      for (let i = tracers.length - 1; i >= 0; i -= 1) {
        const tracer = tracers[i];
        tracer.age += dt;
        if (tracer.age > tracer.life) {
          tracers.splice(i, 1);
          continue;
        }
        // The head reaches the target in the first third; the tail then chases it home.
        const t = tracer.age / tracer.life;
        const head = clamp(t / 0.34, 0, 1);
        const tail = clamp((t - 0.2) / 0.8, 0, 1);
        const fade = 1 - t * t;
        draw.beam(
          lerp(tracer.ax, tracer.bx, tail), lerp(tracer.ay, tracer.by, tail), lerp(tracer.az, tracer.bz, tail),
          lerp(tracer.ax, tracer.bx, head), lerp(tracer.ay, tracer.by, head), lerp(tracer.az, tracer.bz, head),
          tracer.width * (0.4 + 0.6 * fade), tracer.color, 2.6 * fade,
        );
      }
    }

    function drawDecals(dt) {
      for (let i = decals.length - 1; i >= 0; i -= 1) {
        const decal = decals[i];
        decal.age += dt;
        if (decal.age >= DECAL_LIFE) {
          decals.splice(i, 1);
          continue;
        }
        const shrink = clamp((DECAL_LIFE - decal.age) / 1.2, 0, 1);
        const glow = clamp(1 - decal.age / 0.7, 0, 1);
        for (const [scale, color, emissive, depth] of [[1, SCORCH, 0, 0.003], [0.42, EMBER, glow * glow * 3.5, 0.005]]) {
          if (emissive === 0 && scale < 1) {
            continue;
          }
          const size = decal.size * scale * shrink;
          mat4.identity(matrix);
          mat4.translate(matrix, matrix, decal.x, decal.y, decal.z);
          if (decal.alongX) {
            mat4.rotateX(matrix, matrix, decal.roll);
            mat4.scale(matrix, matrix, depth, size, size);
          } else {
            mat4.rotateZ(matrix, matrix, decal.roll);
            mat4.scale(matrix, matrix, size, size, depth);
          }
          renderer.worldBatch.add(SHAPES.cube, matrix, color, emissive, 0, 0, 0);
        }
      }
    }

    return {
      reset() {
        tracers.length = 0;
        decals.length = 0;
      },

      // The arena grew: everything already in it moved by this much.
      shift(dx, dz) {
        tracers.length = 0;
        for (const decal of decals) {
          decal.x += dx;
          decal.z += dz;
        }
      },

      draw(dt) {
        drawTracers(dt);
        drawDecals(dt);
      },
    };
  }

  RC.render.createImpacts = createImpacts;
})();
