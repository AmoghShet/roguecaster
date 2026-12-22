(function () {
  "use strict";
  const RC = globalThis.RC;
  const { lerp, clamp, mat4 } = RC.core.math;
  const { SHAPES } = RC.render.primitives;
  const { rgb, scaled, fx } = RC.render.draw;
  const { TUNING } = RC.data.constants;

  const AIM_HEIGHT = 0.56;
  const EMBER = [1.0, 0.42, 0.1];
  const LANCE_CORE = [0.9, 1.0, 1.0];
  // The lance's line at its far end, as a share of its length, per unit of the sim's width.
  const LANCE_ARC = 0.0006;
  const SCORCH = [0.016, 0.013, 0.013];
  const SLASH = [1.0, 0.72, 0.4];
  const PELLET_GLOW = [1.0, 0.71, 0.39];
  // A pellet's line, as an angle at the eye per unit of the sim's trace width. v1 drew that width in
  // pixels of its 540-line view (0.0012 here) and added a glow about as wide again on each side.
  const PELLET_ARC = 0.003;
  // How far pellets scatter above and below the aim line, per cell of range (the sim spreads them
  // side to side only).
  const PELLET_RISE = 0.03;
  // Pellet lines stay this many times longer than the sim's trace life, so they outlast the muzzle
  // flare that covers their first frames, and where each landed glows on a little after that.
  const PELLET_LINGER = 2.2;
  const PELLET_MARK_LIFE = 0.45;
  // The mark of a blade hit is drawn this far in front of the target's centre, clear of its body.
  const SLASH_STANDOFF = 0.38;
  const CUT_HALF_WIDTH = 0.34;
  // Each mark runs the way its cut is carried: 1 right to left and a little down, 2 back left to
  // right and a little down, 3 from upper right to lower left, 4 wide from lower left to upper right.
  const KATANA_MARKS = [null, [1, 0.3, -1, -0.3], [-1, 0.3, 1, -0.3], [0.8, 1, -0.8, -1], [-1.6, -0.9, 1.6, 0.9]];
  const MAX_DECALS = 48;
  const DECAL_LIFE = 9;
  const FACES = [[1, 0], [-1, 0], [0, 1], [0, -1]];

  // What a shot leaves behind: the tracer, sparks where it lands, a scorch on the wall.
  // muzzle(): where the weapon in hand ends, [x, y, z] in the world, for what leaves it.
  function createImpacts(renderer, sim, draw, muzzle, feedback) {
    const tracers = [];
    const decals = [];
    const matrix = mat4.create();
    const struck = [0, 0, 0];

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
        // From overhead the tick sits on what was hit. The aim is not where the hit is, and with
        // keys or touch there is no cursor to tick at all.
        if (sim.overhead) {
          renderer.projectToScreen(struck, x, AIM_HEIGHT, y);
        }
        feedback.hitConfirm(Boolean(options.kill), sim.overhead ? struck : null);
      }
      const { player } = sim.state;
      const impact = rgb(options.impactColor ?? options.color ?? "#ffdca8");
      const shotgun = options.weaponId === "shotgun";
      // The sim reports a pellet that hit at its target's centre. It is drawn where its own line
      // meets the target, so the spread still shows on a hit.
      if (shotgun && options.hit) {
        const range = Math.hypot(x - player.x, y - player.y);
        x = player.x + Math.cos(options.angle) * range;
        y = player.y + Math.sin(options.angle) * range;
      }
      const reach = Math.hypot(x - player.x, y - player.y);
      const height = AIM_HEIGHT + (shotgun ? fx(-1, 1) * clamp(reach * PELLET_RISE, 0.02, 0.16) : fx(-0.015, 0.015));
      const back = Math.atan2(player.y - y, player.x - x);
      draw.flash(x, height, y, scaled(impact, 3.2), 2.6, 0.14);

      if (options.weaponId === "katana") {
        // The mark each cut leaves across its target, the way that cut travels:
        // [from across, from up, to across, to up] in cut-widths, as the frame sees it.
        const [fromAcross, fromUp, toAcross, toUp] = KATANA_MARKS[options.cut];
        const rightX = -Math.sin(player.angle);
        const rightZ = Math.cos(player.angle);
        const nearX = x + Math.cos(back) * SLASH_STANDOFF;
        const nearZ = y + Math.sin(back) * SLASH_STANDOFF;
        draw.sparks(renderer.worldParticles, nearX, height, nearZ, EMBER, 10 + options.cut * 4, 3.4, rightX * (toAcross - fromAcross), toUp - fromUp, rightZ * (toAcross - fromAcross));
        tracers.push({
          ax: nearX + rightX * CUT_HALF_WIDTH * fromAcross, ay: height + CUT_HALF_WIDTH * fromUp, az: nearZ + rightZ * CUT_HALF_WIDTH * fromAcross,
          bx: nearX + rightX * CUT_HALF_WIDTH * toAcross, by: height + CUT_HALF_WIDTH * toUp, bz: nearZ + rightZ * CUT_HALF_WIDTH * toAcross,
          age: 0, life: 0.13 + options.cut * 0.02, width: 0.005 + options.cut * 0.0015, color: SLASH,
        });
        return;
      }
      if (options.weaponId === "melee") {
        // The cut crosses the target from the player's left to their right, as the hook carries it.
        const rightX = -Math.sin(player.angle);
        const rightZ = Math.cos(player.angle);
        const nearX = x + Math.cos(back) * SLASH_STANDOFF;
        const nearZ = y + Math.sin(back) * SLASH_STANDOFF;
        draw.sparks(renderer.worldParticles, nearX, height, nearZ, EMBER, 14, 3, rightX, -0.1, rightZ);
        tracers.push({
          ax: nearX - rightX * CUT_HALF_WIDTH, ay: height - 0.03, az: nearZ - rightZ * CUT_HALF_WIDTH,
          bx: nearX + rightX * CUT_HALF_WIDTH, by: height - 0.07, bz: nearZ + rightZ * CUT_HALF_WIDTH,
          age: 0, life: 0.11, width: 0.005, color: SLASH,
        });
        return;
      }
      // A blast is eight of these at once: few sparks each, so the pellets' own lines and marks show.
      if (options.hit) {
        draw.sparks(renderer.worldParticles, x, height, y, impact, shotgun ? 2 : 7, 2.4, Math.cos(back), 0.2, Math.sin(back));
      } else if (options.wall) {
        draw.sparks(renderer.worldParticles, x, height, y, EMBER, shotgun ? 1 : 8, 2.2, Math.cos(back), 0.3, Math.sin(back));
        scorch(x, y, height, shotgun ? fx(0.04, 0.055) : fx(0.055, 0.07));
      }

      const from = muzzle();
      if (options.weaponId === "lance") {
        // The whole line shows at once and burns out where it stands. It is drawn widening with
        // distance, so it is one thickness on screen and does not swell over the muzzle.
        const length = Math.hypot(x - from[0], height - from[1], y - from[2]);
        tracers.push({
          ax: from[0], ay: from[1], az: from[2], bx: x, by: height, bz: y,
          age: 0, life: options.life, width: options.width * LANCE_ARC * length, color: rgb(options.color), lance: true,
        });
        draw.sparks(renderer.worldParticles, x, height, y, impact, 14, 3.4, Math.cos(back), 0.3, Math.sin(back));
        draw.flash(x, height, y, scaled(impact, 5), 4.2, 0.3);
        return;
      }
      if (shotgun) {
        // Each pellet shows its whole line at once and where it landed, so the blast reads as a fan.
        const length = Math.hypot(x - from[0], height - from[1], y - from[2]);
        tracers.push({
          ax: from[0], ay: from[1], az: from[2], bx: x, by: height, bz: y,
          age: 0, life: (options.life ?? 0.12) * PELLET_LINGER, spread: (options.width ?? 2.6) * PELLET_ARC * length,
          color: rgb(options.color ?? "#ffdca8"),
        });
        renderer.worldParticles.spawn({
          x, y: height, z: y, vx: 0, vy: 0, vz: 0, life: PELLET_MARK_LIFE, size: clamp(reach * 0.012, 0.015, 0.07),
          color: options.hit ? impact : PELLET_GLOW, intensity: 7, gravity: 0, drag: 0,
        });
        return;
      }
      tracers.push({
        ax: from[0], ay: from[1], az: from[2], bx: x, by: height, bz: y,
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
        const t = tracer.age / tracer.life;
        if (tracer.spread) {
          const left = 1 - t;
          draw.taper(
            tracer.ax, tracer.ay, tracer.az, tracer.bx, tracer.by, tracer.bz,
            tracer.spread * (0.54 + 0.52 * left), tracer.color, 4.5 * left,
          );
          continue;
        }
        if (tracer.lance) {
          const left = 1 - t;
          const burn = left * left;
          draw.taper(tracer.ax, tracer.ay, tracer.az, tracer.bx, tracer.by, tracer.bz, tracer.width * (0.25 + 0.75 * burn), tracer.color, 2.6 * burn);
          draw.taper(tracer.ax, tracer.ay, tracer.az, tracer.bx, tracer.by, tracer.bz, tracer.width * 0.3 * left, LANCE_CORE, 5 * left);
          continue;
        }
        // The head reaches the target in the first third; the tail then chases it home.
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
