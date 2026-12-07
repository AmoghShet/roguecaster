(function () {
  "use strict";
  const RC = globalThis.RC;
  const { clamp, lerp, mat4 } = RC.core.math;
  const { SHAPES } = RC.render.primitives;
  const { rgb, scaled, fx } = RC.render.draw;
  const { POWERUP_DEFS } = RC.data.powerups;

  const FRAME = [0.1, 0.095, 0.115];
  const STEEL = [0.36, 0.35, 0.38];
  const BOLT_HEIGHT = 0.52;
  const LOB_TIME = 0.24;

  // Everything in the arena that is not a wall, an enemy or the player: bolts, hazard pods,
  // relay links, field-tool pickups.
  function createProps(renderer, sim, draw, actors) {
    const prev = new Map();
    const lobs = new Map();
    const matrix = mat4.create();
    const base = mat4.create();
    const from = new Float32Array(3);
    const to = new Float32Array(3);

    sim.on("projectileSpawned", ({ projectile, enemy }) => {
      actors.muzzlePoint(from, enemy);
      const tint = rgb(projectile.color);
      const speed = Math.hypot(projectile.vx, projectile.vy) || 1;
      draw.sparks(renderer.worldParticles, from[0], from[1], from[2], tint, 7, 2.4, projectile.vx / speed, 0.1, projectile.vy / speed);
      draw.flash(from[0], from[1], from[2], scaled(tint, 4), 2.6, 0.12);
    });

    sim.on("hazardSpawned", ({ hazard, enemy }) => {
      actors.muzzlePoint(from, enemy);
      lobs.set(hazard.id, { x: from[0], y: from[1], z: from[2], age: 0 });
      draw.sparks(renderer.worldParticles, from[0], from[1], from[2], rgb(hazard.color), 6, 1.8, 0, 1, 0);
    });

    sim.on("arenaChanged", ({ reason }) => {
      if (reason === "stage") {
        prev.clear();
        lobs.clear();
      }
    });

    function drawLinks(time) {
      for (const link of sim.state.relayLinks) {
        actors.corePoint(from, link.from);
        actors.corePoint(to, link.to);
        const tint = rgb(link.color);
        const flicker = 0.9 + 0.5 * Math.sin(time * 14 + link.to.id);
        draw.beam(from[0], from[1], from[2], to[0], to[1], to[2], 0.012, tint, flicker);
        // A charge packet runs down the link, so it reads as feeding the ally.
        const k = (time * 1.7 + link.to.id * 0.37) % 1;
        draw.shape(
          SHAPES.cube, lerp(from[0], to[0], k), lerp(from[1], to[1], k), lerp(from[2], to[2], k), time * 5,
          0.045, 0.045, 0.045, tint, 3.2, 0,
        );
        renderer.addLight(to[0], to[1], to[2], scaled(tint, 0.5), 1.2);
      }
    }

    function drawProjectiles(dt, alpha, time) {
      for (const projectile of sim.state.projectiles) {
        const before = prev.get(projectile.id);
        const x = before ? lerp(before[0], projectile.x, alpha) : projectile.x;
        const z = before ? lerp(before[1], projectile.y, alpha) : projectile.y;
        const tint = rgb(projectile.color);
        const heading = Math.atan2(projectile.vy, projectile.vx);
        // A cast lance: hot core, a point leading it, fins spinning about the line of flight.
        mat4.identity(base);
        mat4.translate(base, base, x, BOLT_HEIGHT, z);
        mat4.rotateY(base, base, -heading);
        mat4.rotateX(base, base, time * 14);
        mat4.rotateZ(matrix, base, -Math.PI / 2);
        mat4.scale(matrix, matrix, 0.07, 0.3, 0.07);
        renderer.worldBatch.add(SHAPES.spike, matrix, tint, 2.2, 0, 0, 0);
        mat4.scale(matrix, base, 0.1, 0.16, 0.02);
        renderer.worldBatch.add(SHAPES.cube, matrix, tint, 1.3, 0, 0, 0);
        mat4.scale(matrix, base, 0.1, 0.02, 0.16);
        renderer.worldBatch.add(SHAPES.cube, matrix, tint, 1.3, 0, 0, 0);
        renderer.addLight(x, BOLT_HEIGHT, z, scaled(tint, 1.7), 2.3);
        if (dt > 0 && Math.random() < dt * 60) {
          renderer.worldParticles.spawn({
            x, y: BOLT_HEIGHT + fx(-0.03, 0.03), z,
            vx: -projectile.vx * 0.12 + fx(-0.2, 0.2), vy: fx(-0.1, 0.25), vz: -projectile.vy * 0.12 + fx(-0.2, 0.2),
            life: fx(0.18, 0.4), size: fx(0.008, 0.015), color: tint, intensity: fx(2, 5), drag: 2, stretch: 0.02,
          });
        }
      }
    }

    function drawPod(x, y, z, tint, glow, time, seed) {
      draw.shape(SHAPES.hex, x, y + 0.035, z, seed, 0.22, 0.07, 0.22, FRAME, 0);
      draw.shape(SHAPES.hex, x, y + 0.1, z, seed, 0.14, 0.08, 0.14, STEEL, 0);
      draw.shape(SHAPES.spike, x, y + 0.2, z, time * 2 + seed, 0.09, 0.16, 0.09, tint, glow, 0);
      for (let i = 0; i < 3; i += 1) {
        const angle = seed + (i / 3) * Math.PI * 2;
        draw.shape(
          SHAPES.wedge, x + Math.cos(angle) * 0.12, y + 0.04, z + Math.sin(angle) * 0.12, -angle,
          0.12, 0.06, 0.05, STEEL, 0,
        );
      }
    }

    function drawHazards(dt, time) {
      const live = new Set();
      for (const hazard of sim.state.hazards) {
        live.add(hazard.id);
        const tint = rgb(hazard.color);
        const lob = lobs.get(hazard.id);
        if (lob && lob.age < LOB_TIME) {
          lob.age += dt;
          const k = clamp(lob.age / LOB_TIME, 0, 1);
          const arc = Math.sin(k * Math.PI) * 0.55;
          drawPod(lerp(lob.x, hazard.x, k), lerp(lob.y, 0, k) + arc, lerp(lob.z, hazard.y, k), tint, 3, time * 6, hazard.id);
          draw.floorRing(hazard.x, hazard.y, hazard.radius, tint, 1.2, time * 3, 12, 0.04);
          if (lob.age >= LOB_TIME) {
            draw.sparks(renderer.worldParticles, hazard.x, 0.08, hazard.y, tint, 14, 2.2, 0, 0.5, 0);
            draw.flash(hazard.x, 0.2, hazard.y, scaled(tint, 4), 3, 0.2);
          }
          continue;
        }
        const fade = clamp(hazard.life / hazard.maxLife, 0, 1);
        const ending = clamp(hazard.life / 0.5, 0, 1);
        const pulse = 0.55 + 0.3 * Math.sin(time * 8 + hazard.id);
        draw.floorDisc(hazard.x, hazard.y, hazard.radius * ending, tint, pulse * (0.3 + 0.5 * fade));
        draw.floorRing(hazard.x, hazard.y, hazard.radius * ending, tint, 1 + pulse, time * 0.8 + hazard.id, 12, 0.035);
        drawPod(hazard.x, 0, hazard.y, tint, 1.6 + pulse * 2, time, hazard.id);
        renderer.addLight(hazard.x, 0.3, hazard.y, scaled(tint, 1.3 * fade), hazard.radius * 3.2);
        if (dt > 0 && Math.random() < dt * 9) {
          draw.motes(hazard.x, 0.03, hazard.y, hazard.radius * 0.7, tint, 1, 0.8);
        }
      }
      for (const id of lobs.keys()) {
        if (!live.has(id)) {
          lobs.delete(id);
        }
      }
    }

    function drawPickups() {
      for (const pickup of sim.state.pickups) {
        const tint = rgb(POWERUP_DEFS[pickup.type].color);
        mat4.identity(matrix);
        mat4.translate(matrix, matrix, pickup.x, 0.3 + Math.sin(pickup.bob) * 0.05, pickup.y);
        mat4.rotateY(matrix, matrix, pickup.bob);
        mat4.rotateZ(matrix, matrix, 0.6);
        mat4.scale(matrix, matrix, 0.16, 0.16, 0.16);
        renderer.worldBatch.add(SHAPES.cube, matrix, tint, 1.6, 0, 0, 0);
        renderer.shadows.add(pickup.x, pickup.y, 0.2, 0.4);
        renderer.addLight(pickup.x, 0.3, pickup.y, scaled(tint, 0.9), 1.7);
      }
    }

    return {
      beforeStep() {
        prev.clear();
        for (const projectile of sim.state.projectiles) {
          prev.set(projectile.id, [projectile.x, projectile.y]);
        }
      },

      reset() {
        prev.clear();
        lobs.clear();
      },

      draw(dt, alpha, time) {
        drawLinks(time);
        drawProjectiles(dt, alpha, time);
        drawHazards(dt, time);
        drawPickups();
      },
    };
  }

  RC.render.createProps = createProps;
})();
