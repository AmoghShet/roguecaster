(function () {
  "use strict";
  const RC = globalThis.RC;
  const { clamp, lerp, mat4 } = RC.core.math;
  const { SHAPES } = RC.render.primitives;
  const { rgb, scaled, fx } = RC.render.draw;
  const { POWERUP_DEFS } = RC.data.powerups;
  const KILLBOX_COLOR = RC.data.v3.TWISTS.killbox.color;
  const MORTAR = RC.data.v3.ARMAMENTS.mortar;
  const { GRENADES } = RC.data.v3;
  // A shell leaves from this far ahead of the frame and this high, and lands at SHELL_LAND.
  const SHELL_START = 0.45;
  const SHELL_LEAVE = 0.5;
  const SHELL_LAND = 0.05;
  // How high its arc rises over the straight line, per cell of flight, and at most.
  const SHELL_ARC = 0.1;
  const SHELL_ARC_MOST = 0.42;
  const BURST_TIME = 0.5;

  const FRAME = [0.1, 0.095, 0.115];
  const STEEL = [0.36, 0.35, 0.38];
  const BOLT_HEIGHT = 0.52;
  const LOB_TIME = 0.24;
  const PICKUP_CAST = 0.3;
  const PULSE_TIME = 0.45;
  const HALF_PI = Math.PI / 2;

  // Everything in the arena that is not a wall, an enemy or the player: bolts, hazard pods,
  // relay links, field-tool pickups.
  function createProps(renderer, sim, draw, actors) {
    const prev = new Map();
    const lobs = new Map();
    const pickupAge = new WeakMap();
    const pulses = [];
    const bursts = [];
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

    sim.on("arrivalsLanded", ({ hostiles }) => {
      for (const hostile of hostiles) {
        const tint = rgb(hostile.isElite ? hostile.eliteAccent : hostile.color);
        draw.sparks(renderer.worldParticles, hostile.x, 0.1, hostile.y, tint, 5, 2, 0, 1, 0);
      }
    });

    // The link's charge bursts back out of everything the dead Relay was feeding.
    sim.on("relayBroken", ({ relay, dazed }) => {
      const tint = rgb(relay.isElite ? relay.eliteAccent : relay.color);
      for (const hostile of dazed) {
        draw.sparks(renderer.worldParticles, hostile.x, 0.5, hostile.y, tint, 10, 2.6, 0, 1, 0);
        draw.flash(hostile.x, 0.5, hostile.y, scaled(tint, 3), 2.4, 0.25);
      }
    });

    sim.on("grenadeBurst", ({ grenade }) => {
      const { color, radius } = GRENADES[grenade.type];
      const tint = rgb(color);
      const near = Math.hypot(grenade.x - sim.state.player.x, grenade.y - sim.state.player.y) < 9;
      if (grenade.type === "frag") {
        draw.sparks(renderer.worldParticles, grenade.x, 0.25, grenade.y, tint, 28, 4.5, 0, 0.6, 0);
        draw.flash(grenade.x, 0.5, grenade.y, scaled(tint, 6), radius * 3.2, 0.3);
        if (near) {
          draw.shake(0.06, 0.32);
        }
      } else {
        draw.sparks(renderer.worldParticles, grenade.x, 0.4, grenade.y, tint, 16, 3, 0, 0.2, 0);
        draw.flash(grenade.x, 0.6, grenade.y, scaled(tint, 4), radius * 2.6, 0.4);
      }
      // The ring on the floor is the blast's reach.
      bursts.push({ x: grenade.x, z: grenade.y, tint, radius, age: 0 });
    });

    sim.on("shellLanded", ({ shell }) => {
      const tint = rgb(MORTAR.color);
      draw.sparks(renderer.worldParticles, shell.x, 0.08, shell.y, tint, 16, 3, 0, 1, 0);
      draw.flash(shell.x, 0.3, shell.y, scaled(tint, 3.4), 3.4, 0.22);
      pulses.push({ x: shell.x, z: shell.y, tint, age: 0 });
    });

    sim.on("pickupCollected", ({ pickup }) => {
      const tint = toolPaint(pickup.type);
      // Taken at the player's feet: nothing may rise into the eye, so the cradle discharges along the floor.
      pulses.push({ x: pickup.x, z: pickup.y, tint, age: 0 });
      draw.motes(pickup.x, 0.03, pickup.y, 0.3, tint, 6, 0.2);
      draw.flash(pickup.x, 0.3, pickup.y, scaled(tint, 2.2), 3, 0.3);
    });

    sim.on("arenaChanged", ({ reason }) => {
      if (reason === "stage") {
        prev.clear();
        lobs.clear();
        pulses.length = 0;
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

    // A grenade on its arc, and the ring each burst leaves for a moment.
    function drawGrenades(dt, time) {
      for (const grenade of sim.state.grenades.flying) {
        const reach = Math.hypot(grenade.x - grenade.fromX, grenade.y - grenade.fromY);
        if (reach <= SHELL_START) {
          continue;
        }
        const tint = rgb(GRENADES[grenade.type].color);
        const k = clamp(grenade.age / grenade.flight, 0, 1);
        const along = lerp(SHELL_START / reach, 1, k);
        const y = lerp(SHELL_LEAVE - 0.12, SHELL_LAND, k) + Math.min(SHELL_ARC_MOST, reach * SHELL_ARC) * 4 * k * (1 - k);
        draw.shape(SHAPES.hex, lerp(grenade.fromX, grenade.x, along), y, lerp(grenade.fromY, grenade.y, along), time * 11 + grenade.id, 0.06, 0.08, 0.06, tint, 0.9, 0);
      }
      for (let i = bursts.length - 1; i >= 0; i -= 1) {
        const burst = bursts[i];
        burst.age += dt;
        if (burst.age >= BURST_TIME) {
          bursts.splice(i, 1);
          continue;
        }
        const k = burst.age / BURST_TIME;
        draw.floorRing(burst.x, burst.z, burst.radius * (0.3 + 0.7 * Math.sqrt(k)), burst.tint, 1.6 * (1 - k) ** 2, k, 16, 0.05);
      }
    }

    // A mortar shell: a hot slug tumbling along its arc, shedding slag.
    function drawShells(dt, time) {
      const tint = rgb(MORTAR.color);
      for (const shell of sim.state.armament.shells) {
        const reach = Math.hypot(shell.x - shell.fromX, shell.y - shell.fromY);
        if (reach <= SHELL_START) {
          continue;
        }
        const k = clamp(shell.age / shell.flight, 0, 1);
        const along = lerp(SHELL_START / reach, 1, k);
        const x = lerp(shell.fromX, shell.x, along);
        const z = lerp(shell.fromY, shell.y, along);
        const y = lerp(SHELL_LEAVE, SHELL_LAND, k) + Math.min(SHELL_ARC_MOST, reach * SHELL_ARC) * 4 * k * (1 - k);
        mat4.identity(base);
        mat4.translate(base, base, x, y, z);
        mat4.rotateY(base, base, time * 9 + shell.id);
        mat4.rotateX(base, base, time * 13);
        mat4.scale(matrix, base, 0.08, 0.11, 0.08);
        renderer.worldBatch.add(SHAPES.hex, matrix, tint, 1.1, 0, 0, 0);
        // It is dim leaving the tube, right by the eye, and brightens as it goes.
        renderer.addLight(x, y, z, scaled(tint, 0.25 + 0.75 * k), 2.2);
        if (dt > 0 && k > 0.12 && Math.random() < dt * 40) {
          renderer.worldParticles.spawn({
            x, y, z, vx: fx(-0.3, 0.3), vy: fx(-0.4, 0.1), vz: fx(-0.3, 0.3),
            life: fx(0.25, 0.5), size: fx(0.008, 0.016), color: tint, intensity: fx(1.5, 3), drag: 1.5,
          });
        }
      }
    }

    // A wave being cast in: a ring on the floor where each hostile will stand, closing as the
    // cast runs out, in the hostile's own colour.
    function drawArrivals(time) {
      const { hostiles, timer } = sim.state.arriving;
      if (!hostiles.length) {
        return;
      }
      const left = clamp(timer / sim.v3.castIn, 0, 1);
      for (const hostile of hostiles) {
        const tint = rgb(hostile.isElite ? hostile.eliteAccent : hostile.color);
        draw.floorRing(hostile.x, hostile.y, hostile.size * (0.9 + left * 1.4), tint, 0.2 + (1 - left) * 0.5, time * 2 + hostile.id, 10, 0.03);
        draw.floorDisc(hostile.x, hostile.y, hostile.size * 0.7 * (1 - left), tint, 0.04 + (1 - left) * 0.1);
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
      const { killbox } = sim.state.twists;
      if (killbox) {
        // The marked floor itself is lit, cell by cell, and burns brighter while the frame holds it.
        const held = sim.isInKillbox();
        const tint = rgb(KILLBOX_COLOR);
        // A dark tile with a low glow: the tile itself is lit by the site, and a pale one would
        // read as bright floor, not as a mark.
        const tile = scaled(tint, 0.16);
        const glow = (held ? 0.2 : 0.06) * (1 + 0.2 * Math.sin(time * 3));
        for (const cell of killbox.cells) {
          draw.floorDisc(cell.x + 0.5, cell.y + 0.5, 0.56, tile, glow);
        }
        draw.floorRing(killbox.x, killbox.y, 0.42, tint, held ? 1.6 : 0.8, time * 0.6, 12, 0.04);
      }
      for (const effect of sim.state.groundEffects) {
        const tint = rgb(effect.color);
        if (effect.kind === "vent") {
          drawVent(effect, tint, time, dt);
          continue;
        }
        const opening = clamp(effect.age / 0.25, 0, 1);
        const closing = Number.isFinite(effect.life) ? clamp(effect.life / 0.5, 0, 1) : 1;
        const size = effect.radius * opening * closing;
        const pulse = 0.6 + 0.25 * Math.sin(time * 7 + effect.id);
        draw.floorDisc(effect.x, effect.y, size, tint, pulse * 0.7);
        draw.floorRing(effect.x, effect.y, size, tint, 1 + pulse, time * 0.6 + effect.id, 14, 0.035);
        renderer.addLight(effect.x, 0.3, effect.y, scaled(tint, 1.2 * closing), effect.radius * 3);
        if (dt > 0 && Math.random() < dt * 12) {
          draw.motes(effect.x, 0.03, effect.y, effect.radius * 0.8, tint, 1, 0.9);
        }
      }
    }

    // A vent shows its grate while cold, swells and flickers as it warns, and burns for its burst.
    function drawVent(effect, tint, time, dt) {
      const { period, warn, burn, offset } = effect.cycle;
      if (effect.phase === "cold") {
        draw.floorRing(effect.x, effect.y, effect.radius, tint, 0.3, 0, 8, 0.03);
        return;
      }
      if (effect.phase === "warn") {
        const k = clamp((((effect.age + offset) % period) - (period - burn - warn)) / warn, 0, 1);
        const flicker = 0.6 + 0.4 * Math.sin(time * (14 + k * 22));
        draw.floorDisc(effect.x, effect.y, effect.radius * (0.35 + 0.65 * k), tint, (0.25 + 0.9 * k) * flicker);
        draw.floorRing(effect.x, effect.y, effect.radius, tint, 1 + k, time * 2, 8, 0.035);
        renderer.addLight(effect.x, 0.25, effect.y, scaled(tint, 0.5 * k), effect.radius * 3);
        return;
      }
      draw.floorDisc(effect.x, effect.y, effect.radius, tint, 2.4);
      draw.floorRing(effect.x, effect.y, effect.radius * 1.1, tint, 2.8, time * 3, 8, 0.05);
      renderer.addLight(effect.x, 0.4, effect.y, scaled(tint, 2.2), effect.radius * 5);
      if (dt > 0) {
        draw.sparks(renderer.worldParticles, effect.x, 0.05, effect.y, tint, 3, 3.2, 0, 1, 0);
      }
    }

    function part(shapeId, ox, oy, oz, rx, rz, sx, sy, sz, color, emissive) {
      mat4.copy(matrix, base);
      mat4.translate(matrix, matrix, ox, oy, oz);
      mat4.rotateZ(matrix, matrix, rz);
      mat4.rotateX(matrix, matrix, rx);
      mat4.scale(matrix, matrix, sx, sy, sz);
      renderer.worldBatch.add(shapeId, matrix, color, emissive, 0, 0.18, 0);
    }

    // The tools' colours are pastel and bloom to white; squaring them keeps the hue under glow.
    const paints = new Map();
    function toolPaint(type) {
      if (!paints.has(type)) {
        const tint = rgb(POWERUP_DEFS[type].color);
        paints.set(type, [tint[0] ** 2, tint[1] ** 2, tint[2] ** 2]);
      }
      return paints.get(type);
    }

    // The body each field tool carries above its cradle.
    const TOOL_BODIES = {
      medigel(tint, glow) {
        part(SHAPES.hex, 0, 0, 0, 0, 0, 0.1, 0.19, 0.1, tint, glow);
        part(SHAPES.hex, 0, 0.11, 0, 0, 0, 0.125, 0.035, 0.125, STEEL, 0);
        part(SHAPES.hex, 0, -0.11, 0, 0, 0, 0.125, 0.035, 0.125, STEEL, 0);
        part(SHAPES.cube, 0, 0.15, 0, 0, 0, 0.05, 0.05, 0.05, FRAME, 0);
      },
      barrier(tint, glow) {
        part(SHAPES.hex, 0, 0, 0, HALF_PI, 0, 0.25, 0.04, 0.25, tint, glow * 0.45);
        part(SHAPES.hex, 0, 0, 0, HALF_PI, 0, 0.3, 0.022, 0.3, FRAME, 0);
        part(SHAPES.cube, 0, 0, 0, 0, 0, 0.06, 0.06, 0.08, STEEL, 0);
      },
      overdrive(tint, glow) {
        part(SHAPES.hex, 0, 0, 0, 0, 0, 0.13, 0.2, 0.13, FRAME, 0);
        part(SHAPES.hex, 0, 0.05, 0, 0, 0, 0.148, 0.03, 0.148, tint, glow);
        part(SHAPES.hex, 0, -0.05, 0, 0, 0, 0.148, 0.03, 0.148, tint, glow);
        part(SHAPES.spike, 0, 0.15, 0, 0, 0, 0.08, 0.1, 0.08, STEEL, 0);
      },
      shockAmpoule(tint, glow) {
        part(SHAPES.spike, 0, 0.075, 0, 0, 0, 0.09, 0.15, 0.09, tint, glow);
        part(SHAPES.spike, 0, -0.075, 0, Math.PI, 0, 0.09, 0.15, 0.09, tint, glow);
        part(SHAPES.hex, 0, 0, 0, 0, 0, 0.135, 0.028, 0.135, STEEL, 0);
        part(SHAPES.cube, 0.1, 0, 0, 0, 0, 0.02, 0.2, 0.02, FRAME, 0);
        part(SHAPES.cube, -0.1, 0, 0, 0, 0, 0.02, 0.2, 0.02, FRAME, 0);
      },
      coolantCapsule(tint, glow) {
        part(SHAPES.hex, 0, 0, 0, 0, HALF_PI, 0.11, 0.2, 0.11, tint, glow);
        part(SHAPES.cube, 0.115, 0, 0, 0, 0, 0.04, 0.125, 0.125, STEEL, 0);
        part(SHAPES.cube, -0.115, 0, 0, 0, 0, 0.04, 0.125, 0.125, STEEL, 0);
        part(SHAPES.cube, 0, 0.068, 0, 0, 0, 0.15, 0.02, 0.035, FRAME, 0);
      },
    };

    function drawPickups(dt, time) {
      for (const pickup of sim.state.pickups) {
        const tint = toolPaint(pickup.type);
        const age = (pickupAge.get(pickup) || 0) + dt;
        pickupAge.set(pickup, age);
        const cast = clamp(age / PICKUP_CAST, 0, 1);
        const pulse = 0.5 + 0.5 * Math.sin(pickup.bob * 2);
        const { x, y } = pickup;

        draw.shape(SHAPES.hex, x, 0.02, y, 0, 0.26, 0.04, 0.26, FRAME, 0);
        draw.shape(SHAPES.hex, x, 0.05, y, 0, 0.15, 0.03, 0.15, tint, 0.25 + pulse * 0.2);
        for (let i = 0; i < 3; i += 1) {
          const angle = (i / 3) * Math.PI * 2 + 0.5;
          draw.shape(
            SHAPES.wedge, x + Math.cos(angle) * 0.13, 0.08, y + Math.sin(angle) * 0.13, -angle,
            0.09, 0.12, 0.04, STEEL, 0,
          );
        }
        draw.floorRing(x, y, 0.3, tint, 0.2 + pulse * 0.15, -pickup.bob * 0.35, 6, 0.012);
        draw.beam(x, 0.62, y, x, 0.62 + 0.5 * cast, y, 0.006, tint, 0.4);

        mat4.identity(base);
        mat4.translate(base, base, x, 0.34 + Math.sin(pickup.bob) * 0.035, y);
        mat4.rotateY(base, base, pickup.bob * 0.7);
        mat4.rotateZ(base, base, 0.22);
        mat4.scale(base, base, cast, cast, cast);
        TOOL_BODIES[pickup.type](tint, 0.4 + pulse * 0.2);

        renderer.shadows.add(x, y, 0.2, 0.4);
        renderer.addLight(x, 0.34, y, scaled(tint, 0.45 * cast), 1.4);
        if (dt > 0 && Math.random() < dt * 2.5) {
          draw.motes(x, 0.1, y, 0.12, tint, 1, 0.2);
        }
      }
      for (let i = pulses.length - 1; i >= 0; i -= 1) {
        const pulse = pulses[i];
        pulse.age += dt;
        if (pulse.age >= PULSE_TIME) {
          pulses.splice(i, 1);
          continue;
        }
        const k = pulse.age / PULSE_TIME;
        draw.floorRing(pulse.x, pulse.z, 0.3 + k * 0.9, pulse.tint, 1.4 * (1 - k) ** 2, k * 1.5, 12, 0.03);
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
        pulses.length = 0;
      },

      draw(dt, alpha, time) {
        drawLinks(time);
        drawProjectiles(dt, alpha, time);
        drawShells(dt, time);
        drawArrivals(time);
        drawGrenades(dt, time);
        drawHazards(dt, time);
        drawPickups(dt, time);
      },
    };
  }

  RC.render.createProps = createProps;
})();
