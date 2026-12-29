(function () {
  "use strict";
  const RC = globalThis.RC;
  const { clamp, lerp, mat4, normalizeAngle } = RC.core.math;
  const { SHAPES } = RC.render.primitives;
  const { rgb, scaled, fx } = RC.render.draw;
  const { POWERUP_DEFS } = RC.data.powerups;
  const KILLBOX_COLOR = RC.data.v3.TWISTS.killbox.color;
  const CACHE_COLOR = RC.data.v3.CACHE_RULES.color;
  const MORTAR = RC.data.v3.ARMAMENTS.mortar;
  const { GRENADES, OVERHEAD_RULES } = RC.data.v3;
  // A shell leaves from this far ahead of the frame and this high, and lands at SHELL_LAND.
  const SHELL_START = 0.45;
  const SHELL_LEAVE = 0.5;
  const SHELL_LAND = 0.05;
  // How high its arc rises over the straight line, per cell of flight, and at most.
  const SHELL_ARC = 0.1;
  const SHELL_ARC_MOST = 0.42;
  const BURST_TIME = 0.5;
  const ARC_TIME = 0.4;
  const SCORCH_TIME = 7;
  const WHITE_HOT = [1, 0.96, 0.85];
  const SMOKE = [0.16, 0.14, 0.13];
  const FIRE = [1, 0.5, 0.12];
  const FIREBALL_TIME = 0.34;
  const SCORCH_TINT = [0.02, 0.015, 0.012];
  const DAZE_TINT = [0.7, 0.9, 1];
  const HUNTER_EMBER = rgb(RC.data.v3.TWISTS.hunter.accent);
  const HUNTER_LIGHT = scaled(HUNTER_EMBER, 1.1);
  const BEACON_REACH = RC.data.v3.DISTRICT_RULES.beaconReach;
  const ARRESTOR = RC.data.v3.ARRESTOR_RULES;
  const RING_TINT = rgb(RC.data.v3.HOSTILES.arrestor.color);
  // The wall of a ring that holds: this many posts, this high when it closes, sinking to
  // RING_LOW of that as the hold runs out. A post flares within RING_FLARE radians of where the
  // frame pushes, for RING_FLARE_TIME.
  const RING_POSTS = 32;
  const RING_WALL = 0.46;
  const RING_LOW = 0.25;
  const RING_FLARE = 0.7;
  const RING_FLARE_TIME = 0.3;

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
    const arcs = [];
    const fireballs = [];
    const scorches = [];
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

    // The link's charge cracks back down every line the dead Relay was feeding.
    sim.on("relayBroken", ({ relay, dazed }) => {
      const tint = rgb(relay.isElite ? relay.eliteAccent : relay.color);
      draw.flash(relay.x, 0.6, relay.y, scaled(tint, 8), 4, 0.35);
      bursts.push({ x: relay.x, z: relay.y, tint, radius: 2.2, age: 0 });
      for (const hostile of dazed) {
        arcs.push({ ax: relay.x, ay: 0.6, az: relay.y, bx: hostile.x, by: 0.55, bz: hostile.y, tint, age: 0 });
        draw.sparks(renderer.worldParticles, hostile.x, 0.5, hostile.y, tint, 18, 3.4, 0, 1, 0);
        draw.flash(hostile.x, 0.5, hostile.y, scaled(tint, 5), 2.8, 0.3);
      }
    });

    function ringSparks(x, z, radius, count) {
      for (let i = 0; i < count; i += 1) {
        const angle = (i / count) * Math.PI * 2;
        draw.sparks(renderer.worldParticles, x + Math.cos(angle) * radius, 0.3, z + Math.sin(angle) * radius, RING_TINT, 4, 2.2, 0, 1, 0);
      }
    }

    sim.on("ringClosed", () => {
      const { ring } = sim.state;
      ringSparks(ring.x, ring.y, ring.radius, 20);
      draw.flash(ring.x, 0.5, ring.y, scaled(RING_TINT, 6), ring.radius * 3, 0.25);
    });

    sim.on("ringFailed", ({ thrower }) => {
      actors.muzzlePoint(from, thrower);
      draw.sparks(renderer.worldParticles, from[0], from[1], from[2], RING_TINT, 22, 3, 0, 1, 0);
      draw.flash(from[0], from[1], from[2], scaled(RING_TINT, 4), 2.4, 0.2);
    });

    sim.on("ringEnded", ({ x, y, radius }) => {
      ringSparks(x, y, radius, 14);
    });

    // Killed while it held, the ring's charge runs inward to every hostile it dazes.
    sim.on("ringDischarged", ({ x, y, radius, dazed }) => {
      draw.flash(x, 0.6, y, scaled(RING_TINT, 10), radius * 3.5, 0.4);
      bursts.push({ x, z: y, tint: RING_TINT, radius, age: 0 }, { x, z: y, tint: RING_TINT, radius: radius * 0.5, age: -0.08 });
      for (const hostile of dazed) {
        const bearing = Math.atan2(hostile.y - y, hostile.x - x);
        arcs.push({ ax: x + Math.cos(bearing) * radius, ay: 0.5, az: y + Math.sin(bearing) * radius, bx: hostile.x, by: 0.55, bz: hostile.y, tint: RING_TINT, age: 0 });
        draw.sparks(renderer.worldParticles, hostile.x, 0.5, hostile.y, RING_TINT, 18, 3.4, 0, 1, 0);
        draw.flash(hostile.x, 0.5, hostile.y, scaled(RING_TINT, 5), 2.8, 0.3);
      }
    });

    // A Spitter's cast going off in its lance.
    sim.on("castCookedOff", ({ spitter, radius, dazed }) => {
      const tint = rgb(spitter.isElite ? spitter.eliteAccent : spitter.color);
      draw.flash(spitter.x, 0.55, spitter.y, scaled(tint, 9), radius * 3.2, 0.3);
      draw.sparks(renderer.worldParticles, spitter.x, 0.55, spitter.y, tint, 40, 4.6, 0, 0.6, 0);
      bursts.push({ x: spitter.x, z: spitter.y, tint, radius, age: 0 });
      for (const hostile of dazed) {
        arcs.push({ ax: spitter.x, ay: 0.55, az: spitter.y, bx: hostile.x, by: 0.55, bz: hostile.y, tint, age: 0 });
        draw.sparks(renderer.worldParticles, hostile.x, 0.5, hostile.y, tint, 14, 3, 0, 1, 0);
      }
    });

    sim.on("grenadeBurst", ({ grenade }) => {
      const { color, radius } = GRENADES[grenade.type];
      const tint = rgb(color);
      const { x, y: z } = grenade;
      if (grenade.type === "frag") {
        // The blast: a white heart, fire thrown wide and up, smoke rolling off it, and the floor
        // left scorched.
        draw.flash(x, 0.6, z, [9, 8.4, 7], radius * 3.4, 0.14);
        draw.flash(x, 0.6, z, scaled(tint, 12), radius * 5.5, 0.5);
        draw.sparks(renderer.worldParticles, x, 0.3, z, tint, 70, 7.5, 0, 0.35, 0);
        draw.sparks(renderer.worldParticles, x, 0.3, z, WHITE_HOT, 34, 11, 0, 1, 0);
        fireballs.push({ x, z, radius, age: 0 });
        for (let i = 0; i < 46; i += 1) {
          // Burning pieces thrown out and up, falling back.
          const bearing = fx(0, Math.PI * 2);
          const speed = fx(2.5, 7.5);
          renderer.worldParticles.spawn({
            x, y: fx(0.2, 0.6), z,
            vx: Math.cos(bearing) * speed, vy: fx(1.5, 6), vz: Math.sin(bearing) * speed,
            life: fx(0.45, 1.1), size: fx(0.03, 0.09), color: i % 3 ? tint : WHITE_HOT, intensity: fx(5, 9), gravity: 7, drag: 0.6, stretch: 0.03,
          });
        }
        for (let i = 0; i < 26; i += 1) {
          const bearing = fx(0, Math.PI * 2);
          const out = fx(0.1, radius * 0.8);
          renderer.worldParticles.spawn({
            x: x + Math.cos(bearing) * out, y: fx(0.2, 0.9), z: z + Math.sin(bearing) * out,
            vx: Math.cos(bearing) * fx(0.3, 1.4), vy: fx(0.5, 1.8), vz: Math.sin(bearing) * fx(0.3, 1.4),
            life: fx(1, 2.2), size: fx(0.16, 0.34), color: SMOKE, intensity: 1.6, gravity: -0.25, drag: 1.4,
          });
        }
        bursts.push({ x, z, tint, radius, age: 0 }, { x, z, tint: WHITE_HOT, radius: radius * 1.5, age: -0.05 });
        scorches.push({ x, z, radius: radius * 0.8, age: 0 });
      } else {
        draw.flash(x, 0.7, z, scaled(tint, 9), radius * 4.5, 0.4);
        draw.sparks(renderer.worldParticles, x, 0.5, z, tint, 40, 6, 0, 0.3, 0);
        bursts.push({ x, z, tint, radius, age: 0 }, { x, z, tint, radius: radius * 0.6, age: -0.08 });
        // The charge jumps from one hostile it caught to the next.
        const caught = grenade.caught.filter((enemy) => enemy.health > 0);
        caught.forEach((enemy, index) => {
          const from = index === 0 ? { x, y: z } : caught[index - 1];
          arcs.push({ ax: from.x, ay: 0.55, az: from.y, bx: enemy.x, by: 0.55, bz: enemy.y, tint, age: 0 });
        });
      }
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

    // What a blast or a broken link leaves for a moment: the ball of fire, arcs between what it
    // struck, and the floor a frag has scorched.
    function drawAftermath(dt, time) {
      for (let i = fireballs.length - 1; i >= 0; i -= 1) {
        const ball = fireballs[i];
        ball.age += dt;
        if (ball.age >= FIREBALL_TIME) {
          fireballs.splice(i, 1);
          continue;
        }
        // It swells fast and thins as it goes: a white heart inside an orange shell.
        const k = ball.age / FIREBALL_TIME;
        const swell = 1 - (1 - k) ** 3;
        const fade = (1 - k) ** 2;
        const size = ball.radius * (0.25 + 0.75 * swell);
        draw.shape(SHAPES.hex, ball.x, 0.5, ball.z, time * 3, size * 1.25, size * 0.9, size * 1.25, FIRE, 5 * fade, 0);
        draw.shape(SHAPES.hex, ball.x, 0.5, ball.z, -time * 4, size * 0.7, size * 0.6, size * 0.7, WHITE_HOT, 9 * fade, 0);
        renderer.addLight(ball.x, 0.6, ball.z, scaled(FIRE, 6 * fade), ball.radius * 5);
      }
      for (let i = arcs.length - 1; i >= 0; i -= 1) {
        const arc = arcs[i];
        arc.age += dt;
        if (arc.age >= ARC_TIME) {
          arcs.splice(i, 1);
          continue;
        }
        // A bolt is redrawn crooked each frame: two legs through a point that jumps about.
        const fade = 1 - arc.age / ARC_TIME;
        const mx = (arc.ax + arc.bx) / 2 + fx(-0.22, 0.22);
        const my = (arc.ay + arc.by) / 2 + fx(-0.18, 0.28);
        const mz = (arc.az + arc.bz) / 2 + fx(-0.22, 0.22);
        draw.beam(arc.ax, arc.ay, arc.az, mx, my, mz, 0.022 * fade + 0.008, arc.tint, 3.4 * fade);
        draw.beam(mx, my, mz, arc.bx, arc.by, arc.bz, 0.022 * fade + 0.008, arc.tint, 3.4 * fade);
      }
      for (let i = scorches.length - 1; i >= 0; i -= 1) {
        const scorch = scorches[i];
        scorch.age += dt;
        if (scorch.age >= SCORCH_TIME) {
          scorches.splice(i, 1);
          continue;
        }
        const left = 1 - scorch.age / SCORCH_TIME;
        // Black, with the last of the heat in it for the first second.
        draw.floorDisc(scorch.x, scorch.z, scorch.radius, SCORCH_TINT, Math.max(0, 1 - scorch.age) * 0.25 * left);
      }
      // A dazed hostile sparks for as long as it is dazed; the Hunter trails embers always.
      const state = sim.state;
      for (const enemy of state.enemies) {
        if (enemy.dazedUntil > state.time && dt > 0 && Math.random() < dt * 14) {
          draw.sparks(renderer.worldParticles, enemy.x + fx(-0.2, 0.2), fx(0.3, 0.9), enemy.y + fx(-0.2, 0.2), DAZE_TINT, 2, 1.4, 0, 1, 0);
        }
        if (enemy.hunter) {
          renderer.addLight(enemy.x, 0.7, enemy.y, HUNTER_LIGHT, 3.4);
          if (dt > 0 && Math.random() < dt * 26) {
            renderer.worldParticles.spawn({
              x: enemy.x + fx(-0.25, 0.25), y: fx(0.2, 1.1), z: enemy.y + fx(-0.25, 0.25),
              vx: fx(-0.15, 0.15), vy: fx(0.2, 0.7), vz: fx(-0.15, 0.15),
              life: fx(0.7, 1.5), size: fx(0.008, 0.018), color: HUNTER_EMBER, intensity: fx(3, 7), gravity: -0.05, drag: 0.6, stretch: 0.02,
            });
          }
        }
      }
      // A district that has just opened: a column of its own light stands in each doorway until
      // the frame gets there.
      const ground = state.newGround;
      if (ground && ground.doors.length) {
        const tint = ground.district.look.ember;
        const { player } = state;
        const reached = ground.doors.some((door) => Math.hypot(door.x + 0.5 - player.x, door.y + 0.5 - player.y) < BEACON_REACH);
        if (!reached) {
          for (const door of ground.doors) {
            const pulse = 0.7 + 0.3 * Math.sin(time * 5 + door.x);
            draw.beam(door.x + 0.5, 0.02, door.y + 0.5, door.x + 0.5, 1.46, door.y + 0.5, 0.05, tint, 1.6 * pulse);
            draw.floorRing(door.x + 0.5, door.y + 0.5, 0.4 + 0.12 * pulse, tint, 1.4 * pulse, time, 8, 0.04);
            renderer.addLight(door.x + 0.5, 0.8, door.y + 0.5, scaled(tint, 1.4 * pulse), 4);
          }
        }
      }
    }

    // An Arrestor's ring. Thrown, it is a ring on the floor closing on the mark where it will
    // stop, with a line to it from the Arrestor's hoop. Holding, it is a wall of posts with a rim,
    // which sinks as the hold runs out and flares where the frame leans on it.
    function drawRing(time) {
      const state = sim.state;
      const { ring } = state;
      if (ring.phase === "none") {
        return;
      }
      const { thrower } = ring;
      actors.muzzlePoint(from, thrower);
      const bearing = Math.atan2(thrower.y - ring.y, thrower.x - ring.x);
      const reach = Math.min(ring.radius, Math.hypot(thrower.x - ring.x, thrower.y - ring.y));
      const ex = ring.x + Math.cos(bearing) * reach;
      const ez = ring.y + Math.sin(bearing) * reach;
      const flicker = 0.85 + 0.3 * Math.sin(time * 22);
      if (ring.phase === "closing") {
        const k = clamp((ARRESTOR.throwRadius - ring.radius) / (ARRESTOR.throwRadius - ARRESTOR.radius), 0, 1);
        draw.floorRing(ring.x, ring.y, ring.radius, RING_TINT, 0.5 + k * 0.8, time * 1.5, RING_POSTS, 0.05);
        draw.floorRing(ring.x, ring.y, ARRESTOR.radius, RING_TINT, 0.25, -time, 16, 0.02);
        draw.taper(ex, 0.03, ez, from[0], from[1], from[2], 0.02 + 0.015 * k, RING_TINT, (0.5 + k * 0.5) * flicker);
        renderer.addLight(ring.x, 0.3, ring.y, scaled(RING_TINT, 0.2 + k * 0.4), ring.radius * 2);
        return;
      }
      const height = RING_WALL * lerp(RING_LOW, 1, clamp(ring.timer / ARRESTOR.hold, 0, 1));
      const pressed = clamp(1 - (state.time - ring.pressedAt) / RING_FLARE_TIME, 0, 1);
      const step = (Math.PI * 2) / RING_POSTS;
      for (let i = 0; i < RING_POSTS; i += 1) {
        const angle = i * step;
        const px = ring.x + Math.cos(angle) * ring.radius;
        const pz = ring.y + Math.sin(angle) * ring.radius;
        const flare = pressed * Math.max(0, 1 - Math.abs(normalizeAngle(angle - ring.pressAngle)) / RING_FLARE);
        draw.beam(px, 0.02, pz, px, height, pz, 0.02, RING_TINT, 0.7 + 0.15 * Math.sin(time * 6 + i) + flare * 2.2);
        draw.beam(
          px, height, pz,
          ring.x + Math.cos(angle + step) * ring.radius, height, ring.y + Math.sin(angle + step) * ring.radius,
          0.014, RING_TINT, 0.6 + flare * 1.6,
        );
      }
      draw.floorRing(ring.x, ring.y, ring.radius, RING_TINT, 0.8, time * 0.6, RING_POSTS, 0.05);
      // Tapered to a point at the foot of the wall: a frame standing there has the line's end
      // at its feet, where a box of any width would fill the view.
      draw.taper(ex, 0.03, ez, from[0], from[1], from[2], 0.035, RING_TINT, 0.8 * flicker);
      renderer.addLight(ring.x, 0.4, ring.y, scaled(RING_TINT, 0.35), ring.radius * 2.5);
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
        const gx = lerp(grenade.fromX, grenade.x, along);
        const gz = lerp(grenade.fromY, grenade.y, along);
        draw.shape(SHAPES.hex, gx, y, gz, time * 11 + grenade.id, 0.06, 0.08, 0.06, tint, 0.9, 0);
        // It leaves a thread of light behind it, so the throw can be followed.
        if (dt > 0) {
          renderer.worldParticles.spawn({ x: gx, y, z: gz, vx: 0, vy: 0, vz: 0, life: 0.3, size: 0.02, color: tint, intensity: 3, gravity: 0, drag: 0 });
        }
      }
      for (let i = bursts.length - 1; i >= 0; i -= 1) {
        const burst = bursts[i];
        burst.age += dt;
        if (burst.age >= BURST_TIME) {
          bursts.splice(i, 1);
          continue;
        }
        // A second ring is given a negative age: it follows the first a moment later.
        if (burst.age < 0) {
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
      const { hostiles, timer, seconds } = sim.state.arriving;
      if (!hostiles.length) {
        return;
      }
      const left = clamp(timer / seconds, 0, 1);
      for (const hostile of hostiles) {
        const tint = rgb(hostile.isElite ? hostile.eliteAccent : hostile.color);
        draw.floorRing(hostile.x, hostile.y, hostile.size * (0.9 + left * 1.4), tint, 0.2 + (1 - left) * 0.5, time * 2 + hostile.id, 10, 0.03);
        draw.floorDisc(hostile.x, hostile.y, hostile.size * 0.7 * (1 - left), tint, 0.04 + (1 - left) * 0.1);
      }
    }

    // Seen from overhead, what a hostile has sent at the frame shows through a wall as the
    // hostile's own wind-up does (OVERHEAD_RULES.ghost).
    function throughWalls(shape, shapeMatrix) {
      if (sim.overhead) {
        renderer.ghostBatch.add(shape, shapeMatrix, OVERHEAD_RULES.ghost.color, 1, 0, 0, 0);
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
        throughWalls(SHAPES.spike, matrix);
        mat4.scale(matrix, base, 0.1, 0.16, 0.02);
        renderer.worldBatch.add(SHAPES.cube, matrix, tint, 1.3, 0, 0, 0);
        throughWalls(SHAPES.cube, matrix);
        mat4.scale(matrix, base, 0.1, 0.02, 0.16);
        renderer.worldBatch.add(SHAPES.cube, matrix, tint, 1.3, 0, 0, 0);
        throughWalls(SHAPES.cube, matrix);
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
          const podX = lerp(lob.x, hazard.x, k);
          const podY = lerp(lob.y, 0, k) + arc;
          const podZ = lerp(lob.z, hazard.y, k);
          drawPod(podX, podY, podZ, tint, 3, time * 6, hazard.id);
          mat4.identity(matrix);
          mat4.translate(matrix, matrix, podX, podY + 0.1, podZ);
          mat4.scale(matrix, matrix, 0.22, 0.2, 0.22);
          throughWalls(SHAPES.hex, matrix);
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
        // What the pod slows drags its light along.
        for (const enemy of sim.state.enemies) {
          if (dt > 0 && Math.hypot(enemy.x - hazard.x, enemy.y - hazard.y) <= hazard.radius && Math.random() < dt * 22) {
            draw.sparks(renderer.worldParticles, enemy.x + fx(-0.15, 0.15), 0.06, enemy.y + fx(-0.15, 0.15), tint, 2, 1, 0, 1, 0);
          }
        }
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
      // The wave's cache: its floor lit as a Killbox's is, and a beacon over its middle until it
      // is opened, to be seen from across the ground.
      const { cache } = sim.state;
      if (cache.ring) {
        const held = sim.isInCache();
        const tint = rgb(CACHE_COLOR);
        const tile = scaled(tint, 0.14);
        const glow = (cache.open ? 0.03 : held ? 0.2 : 0.07) * (1 + 0.2 * Math.sin(time * 3));
        for (const cell of cache.ring.cells) {
          draw.floorDisc(cell.x + 0.5, cell.y + 0.5, 0.56, tile, glow);
        }
        if (!cache.open) {
          const pulse = 0.7 + 0.3 * Math.sin(time * 4);
          draw.beam(cache.ring.x, 0.02, cache.ring.y, cache.ring.x, 1.46, cache.ring.y, 0.05, tint, 1.3 * pulse);
          draw.floorRing(cache.ring.x, cache.ring.y, 0.42, tint, held ? 1.6 : 0.9, time * 0.6, 12, 0.04);
          renderer.addLight(cache.ring.x, 0.8, cache.ring.y, scaled(tint, 1.1 * pulse), 4);
        }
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
        renderer.addLight(effect.x, 0.3, effect.y, scaled(tint, 1.2 * closing), effect.radius * 3, renderer.LIGHT.warning);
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
        drawRing(time);
        drawGrenades(dt, time);
        drawAftermath(dt, time);
        drawHazards(dt, time);
        drawPickups(dt, time);
      },
    };
  }

  RC.render.createProps = createProps;
})();
