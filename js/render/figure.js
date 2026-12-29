(function () {
  "use strict";
  const RC = globalThis.RC;
  const { clamp, lerp, damp, smoothstep, createSpring, stepSpring, mat4 } = RC.core.math;
  const { createRigInstance, updateRig, emitRig, createDebrisField } = RC.render.rig;
  const { SHAPES } = RC.render.primitives;
  const { rgb, scaled, fx } = RC.render.draw;
  const { FEEL, EMBER, TRAIL_COLOR, WIND_RELEASE, LANCE_WIND_UP, pumpAt, createWeaponStyle, createBladeStyle, lightWeapon } = RC.render.viewmodel;
  const { OVERHEAD_RULES, GRENADE_RULES, GRENADES, ARMAMENTS } = RC.data.v3;
  const { MELEE_RANGE, MELEE_ARC } = RC.data.constants;
  const HALF_PI = Math.PI / 2;
  // The ring the figure stands in is also its health: the share of it that is lit, counted
  // clockwise from the top of the picture, is the share of its health it has left. The rest
  // glows at `spent` of the ring's glow, so that the ring keeps its shape.
  const RING = { radius: 0.4, segments: 40, width: 0.016, glow: 0.55, spent: 0.14 };
  // A weapon in the figure's hands is first person's own model and motion, and first person
  // carries a blade's hand far past where an arm reaches: a katana's cut by nearly three arm
  // lengths. Here the hand that leads stays within `arm` of the arm's whole length from its
  // shoulder: the weapon keeps its angle and its motion, and is brought in by what is over.
  // The body is drawn after the hand by up to `step` cells, coming round at `follow` a second.
  const REACH = { arm: 0.98, step: 0.15, follow: 16 };
  // The streak a blade leaves: where it stood at this many earlier moments of the move, each this
  // share of the move apart. First person draws its streaks a hand's length from the eye; these
  // are seen from seventeen cells, so they are drawn this wide.
  // `swing` is the knife's, `cut` the katana's: a cut's are close enough to read as one fan.
  // `sheet`: how thick the sheet a cut sweeps is drawn.
  const TRAIL = { swing: { steps: 7, spacing: 0.03 }, cut: { steps: 14, spacing: 0.016 }, width: 0.03, sheet: 0.006 };
  // A throw: the free hand goes out and up ahead, and comes back to the weapon. The sim lets a
  // grenade go the instant it is asked for, so there is no drawing back first: the hand would
  // still be going back with the grenade already in the air. Seconds, the share of them spent
  // going out, and where out is: forward, up and right of the root.
  const THROW = { time: 0.3, out: 0.3, to: [0.6, 0.78, -0.1] };
  // The figure thrown by a blow: `kick` is what each point of damage (24 at most) gives the
  // springs that tip it, away from where the blow came from; `most` is the furthest it tips,
  // in radians.
  const KNOCK = { kick: 0.31, most: 0.2 };
  // The figure's gait, read from how it moves (the steps themselves are rigs/frame.js).
  //   still, walking, run   cells a second: under `still` it has no heading, at `walking` it is
  //                         fully in its stride, at `run` the stride is a run's
  //   turn      how fast the hips come round to the way it is going
  //   back      how far from the aim it must be going to step backwards, in radians: it starts
  //             past the second and stops inside the first
  //   settle    how fast a change of speed stops throwing the body; thrown: radians of lean for
  //             each cell a second gained; carried: for each it keeps; most: the lean's limit
  const STRIDE = { still: 0.2, walking: 0.6, run: 3, turn: 14, back: [1.25, 1.9], settle: 6, thrown: 0.035, carried: 0.02, most: 0.2 };
  const ARM_WIDTH = 0.058;

  // The player's frame in the overhead view: the figure, the weapon in its hands, the ring it
  // stands in, the line of its aim. First person draws none of this (render/viewmodel.js is the
  // frame seen from inside).
  //
  // The weapon in its hands is first person's own model, moved by first person's own motion:
  // every weapon's model is built round the eye, so here it hangs from a point at the base of
  // the figure's neck (rigs/frame.js, carry), and a recoil, a pump, a cut or a swing plays out in
  // front of the figure as it does in front of the eye. The figure's arms are drawn from its
  // shoulders to wherever the weapon's hands are.
  function createFigure(renderer, sim, draw) {
    const { frame, blade, katana } = RC.render.rigs;
    const body = createRigInstance(frame.rig);
    const shoulders = frame.shoulders.map((name) => frame.rig.index.get(name));
    const style = { colors: frame.colors, channels: { base: 1, eye: 1, trim: 1 }, tags: {}, flash: 0, rim: 0.22, heat: 0 };
    const weapons = {};
    for (const id of Object.keys(FEEL)) {
      const model = RC.render.rigs[id];
      const joint = (name) => model.rig.index.get(name);
      weapons[id] = {
        id,
        model,
        instance: createRigInstance(model.rig),
        gun: joint("gun"),
        // A gun is held at its grip and under its barrel. The katana is the hand itself.
        right: joint("armR") ?? joint("gun"),
        left: joint("armL"),
        style: createWeaponStyle(id, {}),
      };
    }
    const katanaBlade = katana.rig.index.get(katana.blade);
    const knife = createRigInstance(blade.rig);
    const knifeGrip = blade.rig.index.get(blade.grip);
    const knifeStyle = createBladeStyle({});
    const wreck = createDebrisField();
    const shards = createDebrisField();
    const cells = createDebrisField();
    const wreckRng = RC.core.rngFromSource(Math.random);
    const root = mat4.create();
    const carry = mat4.create();
    const held = mat4.create();
    // How far the leading hand was brought in this frame, and how far the body stands after it:
    // each level with the floor, [x, z]. `posed`: the body has been stood once, so its shoulders
    // are somewhere.
    const over = [0, 0];
    const stepped = [0, 0];
    let posed = false;
    const flare = mat4.create();
    const sheet = mat4.create();
    const muzzle = new Float32Array(3);
    const point = new Float32Array(3);
    const right = new Float32Array(3);
    const left = new Float32Array(3);
    const trailA = new Float32Array((TRAIL.cut.steps + 1) * 3);
    const trailB = new Float32Array((TRAIL.cut.steps + 1) * 3);
    const gun = { kick: createSpring(), climb: createSpring(), twist: createSpring() };
    // How far a blow has tipped the figure: ahead, and to its right.
    const knock = [createSpring(), createSpring()];
    const thrown = [0, 0];
    const anim = { time: 0, breath: 0, bobPhase: 0, bobAmount: 0, swayX: 0, swayY: 0, kick: 0, climb: 0, twist: 0, lower: 0, stow: 0, pump: 0, wind: 0, spent: 0, cycled: 1, cut: null };
    let shown = weapons.rifle;
    let lastActiveId = "rifle";
    let swapFrom = weapons.rifle;
    let gait = 0;
    let walk = 0;
    let pace = 0;
    let hip = 0;
    let backing = false;
    const lean = [0, 0];
    const drift = [0, 0];
    let last = null;
    let heat = 0;
    let wind = 0;
    let flash = 0;
    let flashFeel = FEEL.rifle;
    let flareRoll = 0;
    let pumpPending = false;
    let turn = 0;
    // Seconds into the knife's swing and into a throw, or -1. The katana cut being played:
    // { number, age, broke, start }, or null.
    let swipe = -1;
    let throwing = -1;
    let cut = null;
    let broken = false;
    // The reach of the blade last swung, and the seconds since: { range, age }, or null.
    let swung = null;

    function reset() {
      posed = false;
      over.fill(0);
      stepped.fill(0);
      wreck.clear();
      shards.clear();
      cells.clear();
      broken = false;
      last = null;
      gait = 0;
      walk = 0;
      pace = 0;
      hip = 0;
      backing = false;
      lean.fill(0);
      drift.fill(0);
      heat = 0;
      wind = 0;
      flash = 0;
      turn = 0;
      swipe = -1;
      throwing = -1;
      cut = null;
      swung = null;
      pumpPending = false;
      for (const spring of [gun.kick, gun.climb, gun.twist, ...knock]) {
        spring.x = 0;
        spring.v = 0;
      }
      shown = weapons[sim.state.activeWeaponId];
      swapFrom = shown;
      lastActiveId = shown.id;
    }

    sim.on("shotFired", ({ weaponId }) => {
      if (!sim.overhead) {
        return;
      }
      const feel = FEEL[weaponId];
      flashFeel = feel;
      flash = feel.flash;
      flareRoll = fx(0, Math.PI);
      heat = Math.min(1, heat + feel.heat);
      gun.kick.v += feel.kick;
      gun.climb.v += feel.climb;
      gun.twist.v += fx(-feel.twist, feel.twist);
      if (weaponId === "shotgun") {
        pumpPending = true;
      } else if (feel.cell) {
        eject(feel);
      }
    });
    sim.on("meleeSwing", () => {
      if (sim.overhead) {
        swipe = 0;
        swung = { range: MELEE_RANGE, age: 0 };
      }
    });
    sim.on("katanaCut", ({ number, broke }) => {
      if (sim.overhead) {
        // A cut made while the last is still playing starts from where that one has the blade.
        cut = { number, age: 0, broke, start: cut ? weapons.katana.instance.katanaPose : null };
        swung = { range: ARMAMENTS.katana.range, age: 0 };
      }
    });
    sim.on("grenadeThrown", () => {
      if (sim.overhead) {
        throwing = 0;
      }
    });
    sim.on("playerDamaged", ({ amount, source }) => {
      if (!sim.overhead) {
        return;
      }
      // Away from the blow, in the figure's own bearings. Hurt with nothing to point at (burning
      // ground) tips it straight back.
      const { player } = sim.state;
      let ahead = -1;
      let right = 0;
      if (source) {
        const dx = player.x - source.x;
        const dz = player.y - source.y;
        const reach = Math.hypot(dx, dz) || 1;
        ahead = (dx * Math.cos(player.angle) + dz * Math.sin(player.angle)) / reach;
        right = (-dx * Math.sin(player.angle) + dz * Math.cos(player.angle)) / reach;
      }
      const push = Math.min(amount, 24) * KNOCK.kick;
      knock[0].v += ahead * push;
      knock[1].v += right * push;
    });
    sim.on("arenaChanged", ({ reason, offsetX, offsetY }) => {
      if (reason === "stage") {
        wreck.shift(offsetX, offsetY);
        shards.shift(offsetX, offsetY);
        cells.shift(offsetX, offsetY);
        last = null;
      }
    });

    // Where the weapon in its hands ends, as of the last draw.
    function muzzleWorld() {
      return muzzle;
    }

    function eject(feel) {
      const port = mat4.transformPoint(point, shown.instance.world[shown.gun], ...shown.model.port);
      const { angle } = sim.state.player;
      const out = fx(0.9, 1.5);
      const along = fx(-0.2, 0.3);
      cells.add(
        SHAPES.hex, feel.cell, [port[0], port[1], port[2]],
        [-Math.sin(angle) * out + Math.cos(angle) * along, fx(1.1, 1.8), Math.cos(angle) * out + Math.sin(angle) * along],
        [fx(-14, 14), fx(-14, 14), fx(-14, 14)], scaled(feel.light, 0.16), 1.6, fx(1.1, 1.6),
      );
    }

    // The frame's death: it comes apart where it stands, as a hostile does.
    function shatter() {
      if (broken) {
        return;
      }
      broken = true;
      const { x, y, angle } = sim.state.player;
      const burst = { x, z: y, pushX: -Math.cos(angle) * 0.5, pushZ: -Math.sin(angle) * 0.5, force: 0.6 };
      wreck.shatter(body, style, wreckRng, burst);
      wreck.shatter(shown.instance, shown.style, wreckRng, burst);
    }

    // Stands a weapon's rig in the figure's hands with `joint`, the hand that leads, in reach of
    // `shoulder` as that stood on the last frame (REACH).
    function hold(instance, joint, shoulder) {
      updateRig(instance, carry);
      if (!posed) {
        return;
      }
      const hand = instance.world[joint];
      const from = body.world[shoulder];
      const dx = hand[12] - from[12];
      const dy = hand[13] - from[13];
      const dz = hand[14] - from[14];
      const span = Math.hypot(dx, dy, dz);
      const most = (frame.arm.upper + frame.arm.fore) * REACH.arm;
      if (span <= most) {
        return;
      }
      const back = most / span - 1;
      held.set(carry);
      held[12] += dx * back;
      held[13] += dy * back;
      held[14] += dz * back;
      updateRig(instance, held);
      over[0] = -dx * back;
      over[1] = -dz * back;
    }

    function place(out, matrix) {
      out[0] = matrix[12];
      out[1] = matrix[13];
      out[2] = matrix[14];
      return out;
    }

    function keep(points, index, matrix, offset) {
      mat4.transformPoint(point, matrix, offset[0], offset[1], offset[2]);
      points.set(point, index * 3);
    }

    function streak(points, index, width, emissive) {
      const a = index * 3;
      draw.beam(points[a], points[a + 1], points[a + 2], points[a + 3], points[a + 4], points[a + 5], width, TRAIL_COLOR, emissive);
    }

    // The knife's swing, t 0..1 through it: the fist, the blade and the streak of its edge.
    // Leaves the free hand's place in `left`. Returns how far the gun is rolled aside for it.
    function drawSwipe(t) {
      const { steps, spacing } = TRAIL.swing;
      // Oldest first, so the rig is left standing at the present moment.
      for (let i = steps; i >= 0; i -= 1) {
        blade.pose(knife, Math.max(0, t - i * spacing));
        hold(knife, knifeGrip, shoulders[1]);
        keep(trailA, i, knife.world[knifeGrip], blade.point);
        keep(trailB, i, knife.world[knifeGrip], blade.belly);
      }
      const hot = Math.sin(Math.PI * t);
      knifeStyle.channels.edge = 0.3 + hot * 0.5;
      emitRig(knife, renderer.worldBatch, knifeStyle);
      for (let i = 0; i < steps; i += 1) {
        const fade = (1 - i / steps) * hot;
        if (fade >= 0.02) {
          streak(trailA, i, TRAIL.width * (0.4 + fade), 1.5 * fade * fade);
          streak(trailB, i, TRAIL.width * (0.3 + fade * 0.6), 0.8 * fade * fade);
        }
      }
      renderer.addLight(trailB[0], trailB[1], trailB[2], scaled(EMBER, 0.25 + hot * 0.7), 2.4, renderer.LIGHT.weapon);
      place(left, knife.world[knifeGrip]);
      return smoothstep(0, 0.15, t) * (1 - smoothstep(0.6, 1, t));
    }

    // Advances the katana cut being played and poses the blade for it, with the fan its edge has
    // swept. Returns whether the katana is still to be shown.
    function playCut(dt, x, z, facing) {
      const { instance, style: katanaStyle } = weapons.katana;
      cut.age += dt;
      const t = cut.age / katana.cutTime(cut.number);
      const from = katana.sweepFrom(cut.number);
      const to = katana.sweepTo(cut.number);
      // A blade that broke on this cut comes apart as it crosses the front; one that did not is
      // carried back to rest.
      const breakAt = katana.crossing(cut.number);
      if (t >= (cut.broke ? breakAt : 1)) {
        const { broke } = cut;
        if (broke) {
          anim.cut = { number: cut.number, t: breakAt, start: cut.start };
          katana.animate(instance, anim);
          hold(instance, weapons.katana.right, shoulders[0]);
          shards.shatter(instance, katanaStyle, wreckRng, { x, z, pushX: Math.cos(facing) * 0.9, pushZ: Math.sin(facing) * 0.9, force: 0.5 });
        }
        cut = null;
        anim.cut = null;
        return !broke;
      }
      anim.cut = { number: cut.number, t, start: cut.start };
      if (t > from && t < to + 0.12) {
        const { steps, spacing } = TRAIL.cut;
        for (let i = steps; i >= 0; i -= 1) {
          anim.cut.t = Math.max(from, t - i * spacing);
          katana.animate(instance, anim);
          hold(instance, weapons.katana.right, shoulders[0]);
          keep(trailA, i, instance.world[katanaBlade], katana.tip);
          keep(trailB, i, instance.world[katanaBlade], katana.root);
        }
        anim.cut.t = t;
        const hot = Math.sin(Math.PI * clamp((t - from) / (to + 0.12 - from), 0, 1));
        // What the blade has swept, as one sheet between each place it stood and the next. The
        // blade keeps its angle through a cut, so each piece is a slanted box: one edge the
        // point's travel, the other the blade, less of it the older the piece, so that the
        // sheet narrows to the point's path as it cools.
        for (let i = 1; i <= steps; i += 1) {
          const fade = (1 - i / (steps + 1)) * hot;
          if (fade < 0.03) {
            continue;
          }
          const a = i * 3;
          const b = a - 3;
          const tx = trailA[b] - trailA[a];
          const ty = trailA[b + 1] - trailA[a + 1];
          const tz = trailA[b + 2] - trailA[a + 2];
          const bx = (trailA[a] - trailB[a]) * fade;
          const by = (trailA[a + 1] - trailB[a + 1]) * fade;
          const bz = (trailA[a + 2] - trailB[a + 2]) * fade;
          const nx = ty * bz - tz * by;
          const ny = tz * bx - tx * bz;
          const nz = tx * by - ty * bx;
          const thin = TRAIL.sheet / (Math.hypot(nx, ny, nz) || 1);
          sheet.set([
            tx, ty, tz, 0,
            nx * thin, ny * thin, nz * thin, 0,
            bx, by, bz, 0,
            trailA[a] + tx / 2 - bx / 2, trailA[a + 1] + ty / 2 - by / 2, trailA[a + 2] + tz / 2 - bz / 2, 1,
          ]);
          renderer.worldBatch.add(SHAPES.cube, sheet, TRAIL_COLOR, 1.6 * fade * fade, 0, 0, 0);
        }
        renderer.addLight(trailA[0], trailA[1], trailA[2], scaled(EMBER, 0.15 + hot * 0.45), 2.4, renderer.LIGHT.weapon);
      }
      return true;
    }

    // An arm, from a shoulder to a hand: two lengths bent at an elbow that hangs down and out to
    // the arm's own side. A hand further off than the arm is long is still reached, by an arm
    // that much longer: a cut carries the hand well past the body, and the arm never lets go.
    function drawArm(shoulder, hand, side, facing) {
      const sx = body.world[shoulder][12];
      const sy = body.world[shoulder][13];
      const sz = body.world[shoulder][14];
      const dx = hand[0] - sx;
      const dy = hand[1] - sy;
      const dz = hand[2] - sz;
      const span = Math.hypot(dx, dy, dz);
      if (span < 0.01) {
        return;
      }
      const stretch = Math.max(1, span / ((frame.arm.upper + frame.arm.fore) * 0.98));
      const upper = frame.arm.upper * stretch;
      const fore = frame.arm.fore * stretch;
      const along = (upper * upper - fore * fore + span * span) / (2 * span);
      const out = Math.sqrt(Math.max(0, upper * upper - along * along));
      const ux = dx / span;
      const uy = dy / span;
      const uz = dz / span;
      // Down and outward, with what of it lies along the arm taken off.
      let px = -Math.sin(facing) * side * 0.5;
      let py = -1;
      let pz = Math.cos(facing) * side * 0.5;
      const lies = px * ux + py * uy + pz * uz;
      px -= ux * lies;
      py -= uy * lies;
      pz -= uz * lies;
      const length = Math.hypot(px, py, pz) || 1;
      const ex = sx + ux * along + (px / length) * out;
      const ey = sy + uy * along + (py / length) * out;
      const ez = sz + uz * along + (pz / length) * out;
      draw.beam(sx, sy, sz, ex, ey, ez, ARM_WIDTH, style.colors.frame, 0);
      draw.beam(ex, ey, ez, hand[0], hand[1], hand[2], ARM_WIDTH * 1.15, style.colors.armor, 0);
      draw.shape(SHAPES.cube, ex, ey, ez, -facing, ARM_WIDTH * 1.3, ARM_WIDTH * 1.3, ARM_WIDTH * 1.3, style.colors.steel, 0);
      draw.shape(SHAPES.cube, hand[0], hand[1], hand[2], -facing, ARM_WIDTH * 1.25, ARM_WIDTH * 1.25, ARM_WIDTH * 1.25, style.colors.frame, 0);
    }

    // The free hand's place during a throw, k 0..1 through it: out ahead, fast, and back to
    // where it was (which `left` holds on the way in).
    function throwHand(k) {
      const out = mat4.transformPoint(point, root, THROW.to[0], THROW.to[1], THROW.to[2]);
      const away = k < THROW.out ? 1 - (1 - k / THROW.out) ** 2 : 1 - smoothstep(0, 1, (k - THROW.out) / (1 - THROW.out));
      left[0] = lerp(left[0], out[0], away);
      left[1] = lerp(left[1], out[1], away);
      left[2] = lerp(left[2], out[2], away);
    }

    // Where the weapon in hand will strike, drawn on the air ahead as a dashed line: to the first
    // wall, or as far as the weapon reaches. A weapon that scatters shows the two edges of its
    // scatter, and one that lands a shell shows where it lands.
    // The line says what the shot will do. Past the first hostile a shot stops at it is all but
    // out (the lance's goes through, and keeps its line). A weapon whose damage falls with
    // distance fades as that does. While the lance winds up, two guides close on the line. The
    // line shows through walls, as an attack's does.
    function drawAim(x, z, facing, weapon, winding) {
      const { from, dash, gap, width, glow, fade, faint, height, cone, length, spent, guide } = OVERHEAD_RULES.aim;
      const half = sim.getWeaponSpread(weapon.id) / 2;
      const lines = half >= cone ? [facing - half, facing + half] : [facing];
      if (winding !== null) {
        lines.push(facing - guide * (1 - winding), facing + guide * (1 - winding));
      }
      const pierces = weapon.maxTargets !== undefined;
      let landing = null;
      for (const angle of lines) {
        const wall = sim.castRayFrom(x, z, angle);
        let reach = Math.min(wall, weapon.maxRange ?? weapon.range ?? length, length);
        if (weapon.wallInset !== undefined) {
          reach = sim.getLobReach(weapon.range, weapon.wallInset);
          landing = reach;
        }
        const stops = lines.length === 1 && !pierces && landing === null ? sim.findRayEnemyHits(angle, reach, weapon.id)[0]?.distance ?? Infinity : Infinity;
        const cos = Math.cos(angle);
        const sin = Math.sin(angle);
        for (let at = from; at < reach; at += dash + gap) {
          const end = Math.min(at + dash, reach);
          const near = 1 - clamp((at - from) / fade, 0, 1);
          const falls = weapon.falloffRange === undefined ? 1 : lerp(1, weapon.minDamageScale, clamp((at - weapon.fullDamageRange) / (weapon.falloffRange - weapon.fullDamageRange), 0, 1));
          const strength = glow * (faint + (1 - faint) * near * near) * falls * (at > stops ? spent : 1);
          draw.beam(x + cos * at, height, z + sin * at, x + cos * end, height, z + sin * end, width, style.colors.glow, strength);
          draw.beam(x + cos * at, height, z + sin * at, x + cos * end, height, z + sin * end, width, style.colors.glow, OVERHEAD_RULES.ghost.lines * (strength / glow), renderer.ghostBatch);
        }
      }
      if (landing !== null) {
        draw.floorRing(x + Math.cos(facing) * landing, z + Math.sin(facing) * landing, weapon.patch.radius, style.colors.glow, glow * 0.6, 0, 28, width);
      }
    }

    // What a blade's swing really tests: an arc at its reach, as wide as the sim's own sector.
    // The swing drawn in the figure's hands is first person's, which is not to scale from above.
    function drawReach(dt, x, z, facing) {
      swung.age += dt;
      const left = 1 - swung.age / OVERHEAD_RULES.reach.time;
      if (left <= 0) {
        swung = null;
        return;
      }
      const steps = 8;
      const point = (step) => {
        const angle = facing + (step / steps - 0.5) * MELEE_ARC;
        return [x + Math.cos(angle) * swung.range, z + Math.sin(angle) * swung.range];
      };
      for (let step = 0; step < steps; step += 1) {
        const [ax, az] = point(step);
        const [bx, bz] = point(step + 1);
        draw.beam(ax, 0.04, az, bx, 0.04, bz, OVERHEAD_RULES.reach.width, TRAIL_COLOR, 2 * left * left);
      }
    }

    // A grenade in hand: where it will come down, and how far its burst reaches.
    function drawLanding(x, z, facing, type) {
      const reach = sim.getLobReach(GRENADE_RULES.range, GRENADE_RULES.wallInset);
      const { glow, width } = OVERHEAD_RULES.aim;
      const tint = rgb(GRENADES[type].color);
      const lx = x + Math.cos(facing) * reach;
      const lz = z + Math.sin(facing) * reach;
      draw.floorRing(lx, lz, GRENADES[type].radius, tint, glow, 0, 36, width * 1.6);
      draw.floorRing(lx, lz, 0.12, tint, glow * 1.4, 0, 8, width * 1.6);
    }

    function drawFlare(k) {
      const [width, length] = flashFeel.flare;
      const at = shown.model.muzzle;
      const color = scaled(flashFeel.light, 0.22);
      mat4.translate(flare, shown.instance.world[shown.gun], at[0], at[1], at[2] - length * k);
      mat4.rotateZ(flare, flare, flareRoll);
      mat4.rotateX(flare, flare, -HALF_PI);
      mat4.scale(flare, flare, width * 2 * k, length * 2 * k, width * 2 * k);
      renderer.worldBatch.add(SHAPES.spike, flare, color, 6 * k, 0, 0, 0);
    }

    // The figure's gait from how it moved this frame: (vx, vz) cells a second, aiming `facing`.
    // The hips turn to the way it is going, the shoulders stay with the aim, and past a
    // right angle to the aim it steps backwards instead (STRIDE.back, with slack either way so
    // that it does not flicker between the two). The body is thrown the way it speeds up.
    function stride(dt, vx, vz, facing) {
      const speed = Math.hypot(vx, vz);
      const ahead = vx * Math.cos(facing) + vz * Math.sin(facing);
      const right = -vx * Math.sin(facing) + vz * Math.cos(facing);
      let turned = 0;
      if (speed > STRIDE.still) {
        const off = Math.atan2(right, ahead);
        if (Math.abs(off) > (backing ? STRIDE.back[0] : STRIDE.back[1])) {
          backing = true;
          turned = off - Math.sign(off) * Math.PI;
        } else {
          backing = false;
          turned = off;
        }
      }
      hip = damp(hip, turned, STRIDE.turn, dt);
      walk = damp(walk, clamp(speed / STRIDE.walking, 0, 1), 10, dt);
      pace = damp(pace, clamp(speed / STRIDE.run, 0, 1), 10, dt);
      gait += ((speed * dt) / frame.stepLength(pace, backing)) * Math.PI;
      // drift: the speed it had a moment ago. What it has gained on that throws the body.
      drift[0] = damp(drift[0], ahead, STRIDE.settle, dt);
      drift[1] = damp(drift[1], right, STRIDE.settle, dt);
      lean[0] = clamp((ahead - drift[0]) * STRIDE.thrown + ahead * STRIDE.carried, -STRIDE.most, STRIDE.most);
      lean[1] = clamp((right - drift[1]) * STRIDE.thrown + right * STRIDE.carried, -STRIDE.most, STRIDE.most);
    }

    // x, z: where the player stands this frame. facing: the way it aims.
    function drawFigure(dt, time, x, z, facing) {
      if (broken) {
        wreck.update(dt);
        wreck.emit(renderer.worldBatch);
        return;
      }
      const state = sim.state;
      const weapon = sim.getCurrentWeapon();
      if (dt > 0 && last) {
        stride(dt, (x - last.x) / dt, (z - last.z) / dt, facing);
      }
      last = { x, z };
      const [stiffness, damping] = flashFeel.spring;
      stepSpring(gun.kick, 0, stiffness, damping, dt);
      stepSpring(gun.climb, 0, stiffness, damping, dt);
      stepSpring(gun.twist, 0, 210, 16, dt);
      stepSpring(knock[0], 0, 240, 17, dt);
      stepSpring(knock[1], 0, 240, 17, dt);
      thrown[0] = clamp(knock[0].x, -KNOCK.most, KNOCK.most);
      thrown[1] = clamp(knock[1].x, -KNOCK.most, KNOCK.most);
      heat = Math.max(0, heat - dt * 0.45);
      flash = Math.max(0, flash - dt);

      // The body goes after a hand that was brought in (REACH). The ring, the shadow and the
      // line of aim stay where the frame is.
      const reach = Math.hypot(over[0], over[1]);
      const most = reach > REACH.step ? REACH.step / reach : 1;
      stepped[0] = damp(stepped[0], over[0] * most, REACH.follow, dt);
      stepped[1] = damp(stepped[1], over[1] * most, REACH.follow, dt);
      over[0] = 0;
      over[1] = 0;
      mat4.identity(root);
      mat4.translate(root, root, x + stepped[0], 0, z + stepped[1]);
      mat4.rotateY(root, root, -facing);
      // A first-person model looks down -Z with +X to its right; the figure looks down +X with
      // +Z to its right.
      mat4.translate(carry, root, frame.carry[0], frame.carry[1], frame.carry[2]);
      mat4.rotateY(carry, carry, -HALF_PI);
      mat4.scale(carry, carry, frame.hold, frame.hold, frame.hold);

      // The old weapon drops for the first half of a swap, the new one rises for the second.
      if (weapon.id !== lastActiveId) {
        swapFrom = weapons[lastActiveId];
        lastActiveId = weapon.id;
      }
      const swap = clamp(1 - state.weaponSwapTimer / weapon.swapTime, 0, 1);
      shown = swap < 0.5 ? swapFrom : weapons[weapon.id];
      if (swap >= 1) {
        swapFrom = shown;
      }
      const lower = swap >= 1 ? 0 : 1 - Math.abs(swap * 2 - 1);

      let stow = 0;
      if (swipe >= 0) {
        swipe += dt;
        if (swipe >= blade.duration) {
          swipe = -1;
        } else {
          stow = drawSwipe(swipe / blade.duration);
        }
      }
      // A cut carries on to its end, even when the blade broke on it and the other weapon is
      // already the one in hand.
      anim.cut = null;
      if (cut) {
        if (playCut(dt, x, z, facing)) {
          shown = weapons.katana;
        } else if (shown === weapons.katana) {
          shown = weapons[weapon.id];
        }
      }

      const cycle = sim.getWeaponCycleTime();
      const cooldown = state.player.fireCooldown;
      const cycled = cooldown > 0 ? 1 - clamp(cooldown / cycle, 0, 1) : 1;
      const pump = shown.id === "shotgun" ? pumpAt(cycled) : 0;
      if (pumpPending && (cycled >= FEEL.shotgun.pump.eject || shown.id !== "shotgun")) {
        pumpPending = false;
        if (shown.id === "shotgun") {
          eject(FEEL.shotgun);
        }
      }
      const { windUp } = state.armament;
      wind = windUp === null ? damp(wind, 0, WIND_RELEASE, dt) : 1 - clamp(windUp / LANCE_WIND_UP, 0, 1);

      anim.time = time;
      anim.breath = Math.sin(time * 1.7 * shown.model.rest[0]) * shown.model.rest[1];
      anim.bobPhase = gait;
      anim.bobAmount = walk;
      anim.kick = gun.kick.x;
      anim.climb = gun.climb.x;
      anim.twist = gun.twist.x;
      anim.lower = smoothstep(0, 1, lower);
      anim.stow = stow;
      anim.pump = pump;
      anim.wind = wind;
      // The lance from its shot until it can fire again: 1 just after the shot, 0 when ready.
      anim.spent = shown.id === "lance" && windUp === null ? clamp(cooldown / Math.max(cycle - LANCE_WIND_UP, 0.01), 0, 1) : 0;
      anim.cycled = shown.id === "mortar" ? sim.getMortarReadiness() : cycled;
      shown.model.animate(shown.instance, anim);
      hold(shown.instance, shown.right, shoulders[0]);

      place(right, shown.instance.world[shown.right]);
      if (swipe < 0) {
        if (shown.left === undefined) {
          mat4.transformPoint(left, root, frame.idleHand[0], frame.idleHand[1], frame.idleHand[2]);
        } else {
          place(left, shown.instance.world[shown.left]);
        }
        if (throwing >= 0) {
          throwing += dt;
          if (throwing >= THROW.time) {
            throwing = -1;
          } else {
            throwHand(throwing / THROW.time);
          }
        }
      }
      // The shoulders turn after the hand that leads: the knife's while it swings, else the
      // weapon's. How far right of its place at rest that hand is, across the way the frame faces.
      const lead = swipe >= 0 ? left : right;
      const across = (lead[0] - x) * -Math.sin(facing) + (lead[2] - z) * Math.cos(facing);
      turn = damp(turn, clamp((across - (swipe >= 0 ? -0.05 : 0.09)) * 1.1, -0.85, 0.85), 22, dt);

      frame.animate(body, { time, gait, walk, pace, hip, backing, lean, kick: clamp(gun.kick.x * 1.2, -0.1, 0.25), brace: wind, knock: thrown, twist: turn });
      updateRig(body, root);
      posed = true;
      emitRig(body, renderer.worldBatch, style);

      lightWeapon(shown, sim, { heat, cycled: anim.cycled, wind, cutting: Boolean(anim.cut), broke: Boolean(cut && cut.broke), time });
      emitRig(shown.instance, renderer.worldBatch, shown.style);
      drawArm(shoulders[0], right, 1, facing);
      drawArm(shoulders[1], left, -1, facing);
      mat4.transformPoint(muzzle, shown.instance.world[shown.gun], shown.model.muzzle[0], shown.model.muzzle[1], shown.model.muzzle[2]);

      renderer.shadows.add(x, z, frame.shadow, 0.6);
      draw.floorRing(
        x, z, RING.radius, style.colors.glow, RING.glow, OVERHEAD_RULES.yaw, RING.segments, RING.width,
        clamp(state.player.health / state.player.maxHealth, 0, 1), RING.glow * RING.spent,
      );
      drawAim(x, z, facing, weapon, windUp === null ? null : wind);
      if (swung) {
        drawReach(dt, x, z, facing);
      }
      if (state.grenades.held) {
        drawLanding(x, z, facing, state.grenades.held);
      }
      if (windUp !== null) {
        renderer.addLight(muzzle[0], muzzle[1], muzzle[2], scaled(FEEL.lance.light, wind * wind * 0.5), 3.2, renderer.LIGHT.weapon);
      }
      if (flash > 0) {
        const k = flash / flashFeel.flash;
        renderer.addLight(muzzle[0], muzzle[1], muzzle[2], scaled(flashFeel.light, k * k * renderer.look.flashes), 6, renderer.LIGHT.weapon);
        drawFlare(k ** 2.5);
      }
      cells.update(dt);
      cells.emit(renderer.worldBatch);
      shards.update(dt);
      shards.emit(renderer.worldBatch);
    }

    return { draw: drawFigure, muzzleWorld, shatter, reset };
  }

  RC.render.createFigure = createFigure;
})();
