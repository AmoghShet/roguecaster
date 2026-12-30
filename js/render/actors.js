(function () {
  "use strict";
  const RC = globalThis.RC;
  const { clamp, lerp, damp, smoothstep, normalizeAngle, createSpring, stepSpring, mat4 } = RC.core.math;
  const { createRigInstance, updateRig, emitRig, emitRigFlat, partHeights, createDebrisField } = RC.render.rig;
  const { SHAPES } = RC.render.primitives;
  const { rgb, scaled, mix, fx } = RC.render.draw;
  const { getChassis, OVERHEAD_RULES } = RC.data.v3;
  const { BASE_PLAYER_STATS } = RC.data.constants;
  const { POWERUP_DEFS } = RC.data.powerups;

  // A hostile that carries a field tool into a wave (sim/supplies.js) wears it as a small light
  // in the tool's own colour, `above` its head, turning. It drops the tool where it dies.
  const CARRIED = { above: 0.09, size: [0.07, 0.05, 0.07], glow: 2.6, turn: 2.2 };
  const CARRIED_COLORS = Object.fromEntries(Object.entries(POWERUP_DEFS).map(([id, tool]) => [id, rgb(tool.color)]));

  // How a struck hostile is thrown: back along the line of the blow at once, and home again
  // over about a quarter of a second. It is drawn only. Nothing of it reaches the sim, and a
  // hostile thrown this way has not been stopped.
  //   unit         the damage of a blow of 1, a rifle shot's: a blow lands as hard as its damage
  //                against that, between `least` and `most`
  //   pitch, yaw   what a blow of 1 gives the flinch springs from straight ahead, and from the
  //                side; stray: the twist added to it, either way, which is what shows of a
  //                blow when it is seen from where it came
  //   lean         radians of flinch for each unit the spring travels: a blow of 1 tips a Scout
  //                about five degrees
  //   shove        cells the body is put back along the blow; home: how fast it returns
  //   held         a blow's share on a hostile that is braced or attacking, which is how a
  //                small flinch says "this one has not been stopped"
  //   shared       when one shot lands on several hostiles, the first is thrown in full and
  //                each of the rest by this share, so that a blast into a crowd is not a crowd
  //                of jolts
  // How a hostile comes apart, by the blow that killed it (a blow's weight is REACT's).
  //   force     how hard its pieces are thrown, for the lightest blow and the heaviest: most
  //             kills drop nearly where they stood, so that a hard one means something
  //   push      how far the pieces are carried along the line of the blow, for each unit of force
  //   heavy     the weight of blow from which a kill lights the room and shakes the view; a
  //             lighter one throws its sparks and no more, so that a point-blank fight is not
  //             a run of flashes
  //   crowd     kills within `window` seconds of each other are one event: the first `full` of
  //             them get their sparks and (if heavy) their light, the rest half the sparks and no light
  const BREAK = { force: [0.7, 1.4], push: 1.5, heavy: 1.5, crowd: { window: 0.1, full: 3 } };
  // Now and then a hostile breaks another way, and more quietly than the rest: half the
  // sparks, and no light and no shake however hard the blow. It is the hostile's, and says
  // nothing of the shot. One of two, each made to be seen for what it is:
  //   eye     whatever carries its eye comes away whole and lies `linger` seconds after the
  //           rest of it is gone, the eye still lit and lighting the floor round it (`lamp`
  //           times its colour, over `glow` cells); then the eye gutters and goes out, `out`
  //           seconds before the end
  //   stand   what is below `low` of its height stands `stand` seconds where it was while the
  //           rest is thrown off it, and then drops with `slack` of that throw; only for a
  //           hostile with at least `parts` parts both below that line and above it
  //   one in `every` kills, never within `apart` seconds of the last, and only one the frame
  //   is looking at from no further than `reach` cells (the frame's own view; from overhead
  //   every kill on the picture is looked at), and never one of a burst of kills
  //   stands  of the rare breaks of a hostile that can stand, the share that are that one
  const RARE = { every: 15, apart: 30, reach: 8, cone: 0.5, linger: 1.2, out: 0.45, lamp: 1.6, glow: 1.8, low: 0.42, stand: 0.55, slack: 0.25, parts: 3, stands: 0.5 };
  // What a broken hostile leaves on the floor: one dark stain the size of its footprint, darker
  // for a heavier blow. It stays for the rest of the wave and goes once the wave is over, so
  // that the floor of a wave shows where it was fought. It is the floor made darker and nothing
  // laid on it (the pass that draws a body's soft shadow draws it), so the floor's own surface
  // shows through, and it lies under everything else that is drawn there: a warning on the
  // floor is higher (render/draw.js floorDisc, floorRing) and glows, and this never does.
  //   most    how many are kept; the oldest goes first
  //   size    the blot, and the smaller one beside it that makes it uneven, in footprints;
  //           aside: how far off the smaller one lies
  //   shade   how much of the floor's light it takes, for the lightest blow and the heaviest
  //   fade    seconds it takes to go once the wave is over
  const MARK = { most: 64, size: [1.15, 0.62], aside: 0.6, shade: [0.55, 0.85], fade: 1.2 };
  const REACT = { unit: BASE_PLAYER_STATS.damage, least: 0.6, most: 1.7, pitch: 7, yaw: 5, stray: [2, 4], lean: 0.49, shove: 0.05, home: 14, held: 1 / 3, shared: 0.5 };
  // A wind-up of `read` seconds or more can be read in time. It reaches its pose by `posed` of
  // the way through and holds it, and a strike begins its swing early enough to arrive with the
  // hurt. A shorter one is over before either could be seen.
  const ATTACK = { read: 0.4, posed: 0.4 };

  const CAST_TIME = 0.75;
  const CAST_DEPTH = 0.35;
  const EMBER = [1.0, 0.42, 0.1];
  const WHITE = [1, 1, 1];
  const FRAME = [0.1, 0.095, 0.115];
  const STEEL = [0.36, 0.35, 0.38];
  const BONE = [0.9, 0.87, 0.82];
  const BRACE = rgb("#9ee0ff");
  const TELEGRAPH = { lunge: rgb("#8effc8"), seed: rgb("#ff9ec2"), ring: rgb(RC.data.v3.HOSTILES.arrestor.color), charge: rgb(RC.data.v3.HOSTILES.ram.color), beam: rgb(RC.data.v3.HOSTILES.sighter.color) };

  // Common animation contract, passed to every enemy rig's animate(instance, anim, channels):
  //   time, gait (radians, pi per stride), walk 0..1, raise 0..1 (windup pose), strike 0..1 (blow
  //   landed, easing back out over the recovery), kind (standard | lunge | seed | ranged),
  //   flinchPitch, flinchYaw (radians), brace 0..1, links (allies a relay is feeding).
  // A rig exports { rig, animate, stride, strikeTime, core, height, shadow, flinch?, muzzle? }.

  function modelOf(type) {
    const model = RC.render.rigs[type];
    if (!model) {
      throw new Error(`No rig for enemy type "${type}".`);
    }
    return model;
  }

  function createStyle(model, color, accent, tags) {
    const tint = rgb(color);
    const channels = {};
    for (const channel of model.rig.channels) {
      channels[channel] = 1;
    }
    return {
      colors: {
        armor: scaled(tint, 0.62),
        plate: scaled(tint, 0.34),
        frame: FRAME,
        steel: STEEL,
        glow: tint,
        blade: BONE,
        accent: accent ? rgb(accent) : tint,
        hot: EMBER,
        brace: BRACE,
      },
      channels,
      tags,
      flash: 0,
      rim: 0.2,
      heat: 0,
    };
  }

  // look: how far the head (or whatever a chassis looks with) is turned from the way its body
  // faces, in radians, as its joint's own turn.
  function createAnim() {
    return { time: 0, gait: 0, walk: 0, raise: 0, strike: 0, kind: "standard", flinchPitch: 0, flinchYaw: 0, brace: 0, links: 0, look: 0 };
  }

  // What a hostile looks at: the frame, for `on` seconds at a time, then aside by up to `aside`
  // radians for `off` seconds, every hostile on a clock of its own. It turns to the frame over
  // about `toward` seconds and away over about `away`, by `most` at the most; a wind-up puts it
  // on the frame and keeps it there. `pace`: a hostile's own clock runs this much faster or
  // slower than its kind's, so that two of a kind breathe and look apart.
  const LOOK = { on: [1.5, 4], off: [0.4, 0.8], aside: 0.26, toward: 0.2, away: 0.6, most: 1.05, pace: 0.1 };

  function telegraphOf(enemy) {
    let progress = 0;
    if (enemy.attackState === "windup") {
      progress = clamp(1 - enemy.attackTimer / Math.max(enemy.attackDuration, 0.001), 0, 1);
    } else if (enemy.attackState === "burst_pause") {
      progress = 1;
    }
    const color = TELEGRAPH[enemy.attackKind] || (enemy.isElite ? rgb(enemy.eliteAccent) : WHITE);
    return { progress, color };
  }

  // Draws every enemy as an animated rig, driven only by what the sim says happened.
  function createActors(renderer, sim, draw) {
    const visuals = new Map();
    const prev = new Map();
    const debris = createDebrisField();
    const debrisRng = RC.core.rngFromSource(Math.random);
    // The floor's marks: { x, z, radius, roll, shade, left }; left: seconds until it is gone,
    // once that is counting.
    const marks = [];
    const root = mat4.create();
    const onPicture = [0, 0, 0];
    const spike = mat4.create();
    const links = new Map();
    let frameId = 0;

    function createVisual(enemy) {
      const model = modelOf(enemy.type);
      const tags = enemy.isElite ? { elite: true, [enemy.eliteMod]: true } : {};
      return {
        model,
        instance: createRigInstance(model.rig),
        style: createStyle(model, enemy.color, enemy.isElite ? enemy.eliteAccent : null, tags),
        tint: rgb(enemy.color),
        anim: createAnim(),
        seed: fx(0, 40),
        pace: 1 + fx(-LOOK.pace, LOOK.pace),
        look: { turn: 0, aside: 0, until: fx(...LOOK.on) },
        // How far it shows through a wall in the overhead view, 0 to 1 (showThroughWalls).
        ghost: 0,
        age: 0,
        gait: fx(0, Math.PI * 2),
        walk: 0,
        x: enemy.x,
        z: enemy.y,
        lastX: enemy.x,
        lastZ: enemy.y,
        slideX: 0,
        slideZ: 0,
        // How far a blow has put it back (REACT), and the last blow it took (BREAK).
        shoveX: 0,
        shoveZ: 0,
        blow: null,
        scale: 1,
        flinchPitch: createSpring(),
        flinchYaw: createSpring(),
        raise: 0,
        strike: 0,
        kind: "standard",
        strikeTimer: -1,
        recoverLength: 0.3,
        hold: false,
        // The strike's swing was begun before its blow fell (ATTACK).
        swung: false,
        drawn: false,
        seen: 0,
      };
    }

    function updateAttack(visual, enemy, dt) {
      if (enemy.attackState === "windup") {
        const progress = clamp(1 - enemy.attackTimer / Math.max(enemy.attackDuration, 0.001), 0, 1);
        const read = enemy.attackDuration >= ATTACK.read;
        const lead = visual.model.strikeTime;
        visual.kind = enemy.attackKind;
        visual.strikeTimer = -1;
        visual.swung = read && enemy.attackKind === "standard" && enemy.attackTimer <= lead;
        if (visual.swung) {
          const k = 1 - enemy.attackTimer / lead;
          visual.raise = 1 - k * k;
          visual.strike = 1 - (1 - k) * (1 - k);
          return;
        }
        visual.raise = smoothstep(0, read ? ATTACK.posed : 1, progress);
        visual.strike = damp(visual.strike, 0, 14, dt);
        return;
      }
      if (visual.strikeTimer < 0) {
        visual.swung = false;
        visual.raise = damp(visual.raise, 0, 12, dt);
        visual.strike = damp(visual.strike, 0, 12, dt);
        return;
      }
      visual.strikeTimer += dt;
      const strikeTime = visual.model.strikeTime;
      if (visual.strikeTimer < strikeTime) {
        const k = visual.strikeTimer / strikeTime;
        visual.raise = visual.hold ? 1 : 1 - k * k;
        visual.strike = 1 - (1 - k) * (1 - k);
        return;
      }
      const t = clamp((visual.strikeTimer - strikeTime) / visual.recoverLength, 0, 1);
      visual.raise = visual.hold ? 1 : 0;
      visual.strike = 1 - smoothstep(0, 1, t);
      if (t >= 1 && !visual.hold) {
        visual.strikeTimer = -1;
      }
    }

    // Winding up or carrying out an attack: a strike or a shot, a Ram planted or running, a
    // Sighter taking its aim.
    function isAttacking(enemy) {
      return enemy.attackState === "windup" || enemy.attackState === "burst_pause" || Boolean(enemy.charge) || Boolean(enemy.sight);
    }

    // Seen from overhead, a hostile can start an attack from beyond the picture's edge, and a
    // Sighter nearly always does. Each one that is, is pointed at by a chevron on the floor by
    // the frame, in its attack's colour: where it is, which a mark at the picture's edge cannot say.
    function pointAt(enemy, telegraph) {
      renderer.projectToScreen(onPicture, enemy.x, OVERHEAD_RULES.aimHeight, enemy.y);
      if (Math.abs(onPicture[0]) <= 1 && Math.abs(onPicture[1]) <= 1) {
        return;
      }
      const { at, size, width } = OVERHEAD_RULES.pointer;
      const { player } = sim.state;
      const angle = Math.atan2(enemy.y - player.y, enemy.x - player.x);
      const cos = Math.cos(angle);
      const sin = Math.sin(angle);
      const tipX = player.x + cos * (at + size);
      const tipZ = player.y + sin * (at + size);
      for (const side of [-1, 1]) {
        draw.beam(
          tipX, 0.04, tipZ,
          player.x + cos * at - sin * side * size * 0.75, 0.04, player.y + sin * at + cos * side * size * 0.75,
          width, telegraph.color, 1.4 + telegraph.progress * 2.2,
        );
      }
    }

    // Seen from overhead, a wall can hide a hostile that has the frame in plain sight. One that
    // is near, or is winding up or carrying out an attack, is sent to the pass that shows a shape
    // through walls (OVERHEAD_RULES.ghost): faint when it is only near, at full strength when it
    // is attacking. Any other hostile a wall hides stays hidden.
    function showThroughWalls(visual, enemy, dt) {
      const { near, fade, color, faint, spared } = OVERHEAD_RULES.ghost;
      const { player } = sim.state;
      const attacking = isAttacking(enemy);
      const close = !spared.includes(enemy.type) && Math.hypot(enemy.x - player.x, enemy.y - player.y) <= near;
      visual.ghost = clamp(visual.ghost + ((attacking || close ? 1 : -1) * dt) / fade, 0, 1);
      if (visual.ghost > 0) {
        emitRigFlat(visual.instance, renderer.ghostBatch, visual.style.tags, color, visual.ghost * (attacking ? 1 : faint));
      }
    }

    // The line of an attack. Seen from overhead it shows through any wall that stands in front
    // of it, as the attacker does: an attack is never the thing a wall hides.
    function attackLine(ax, ay, az, bx, by, bz, width, color, emissive) {
      draw.beam(ax, ay, az, bx, by, bz, width, color, emissive);
      if (sim.overhead) {
        draw.beam(ax, ay, az, bx, by, bz, width, color, OVERHEAD_RULES.ghost.lines, renderer.ghostBatch);
      }
    }

    function drawTelegraph(enemy, visual, telegraph, x, z) {
      const reach = visual.model.shadow * visual.scale;
      const { strike, sight } = OVERHEAD_RULES;
      const walkable = sim.overhead && enemy.attackKind === "standard" && !enemy.ranged && enemy.attackDuration >= strike.slow;
      const ring = walkable ? (enemy.attackRange + strike.slack) * (1.3 - telegraph.progress * 0.3) : reach * (1.5 - telegraph.progress * 0.5);
      draw.floorRing(x, z, ring, telegraph.color, 0.2 + telegraph.progress * 0.8, visual.age * 2.4, walkable ? 22 : 10);
      renderer.addLight(x, visual.model.core * visual.scale, z, scaled(telegraph.color, telegraph.progress * 1.3), 1.9, renderer.LIGHT.warning);
      if (enemy.attackKind === "lunge") {
        attackLine(
          x, 0.03, z,
          x + Math.cos(enemy.aimAngle) * 1.1, 0.03, z + Math.sin(enemy.aimAngle) * 1.1,
          0.035, telegraph.color, 0.6 + telegraph.progress * 2,
        );
      } else if (enemy.sight) {
        // A Sighter's aim: a thin line from its lens to where it points, brighter once it is fixed.
        const height = visual.model.core * visual.scale;
        const wide = sim.overhead ? sight.wide : 1;
        attackLine(x, height, z, enemy.sight.x, 0.5, enemy.sight.y, (enemy.sight.locked ? 0.03 : 0.014) * wide, telegraph.color, enemy.sight.locked ? 3 : 0.5 + telegraph.progress * 1.2);
        if (sim.overhead) {
          // The Sighter itself is rarely on the picture, so the frame is marked as its target:
          // a ring that closes on it through the aim, and thickens when the aim is fixed.
          const { player } = sim.state;
          draw.floorRing(
            player.x, player.y, sight.ring[0] + (sight.ring[1] - sight.ring[0]) * telegraph.progress,
            telegraph.color, enemy.sight.locked ? 3 : 0.5 + telegraph.progress * 1.2, -visual.age * 1.5, 20, enemy.sight.locked ? 0.06 : 0.025,
          );
        }
      } else if (enemy.charge) {
        // A Ram's line: the two edges of the lane its body will sweep, from where it stands to
        // where the line meets a wall.
        const { angle, reach } = enemy.charge;
        const left = reach - Math.hypot(enemy.x - enemy.charge.x, enemy.y - enemy.charge.y);
        const sideX = -Math.sin(angle) * enemy.size;
        const sideZ = Math.cos(angle) * enemy.size;
        for (const side of [-1, 1]) {
          attackLine(
            x + sideX * side, 0.03, z + sideZ * side,
            x + sideX * side + Math.cos(angle) * left, 0.03, z + sideZ * side + Math.sin(angle) * left,
            0.035, telegraph.color, 0.45 + telegraph.progress * 1.1,
          );
        }
      } else if (enemy.attackKind === "seed") {
        draw.floorRing(
          enemy.attackTargetX, enemy.attackTargetY, enemy.hazardRadius * (1.35 - 0.35 * telegraph.progress),
          telegraph.color, 0.25 + telegraph.progress * 0.9, -visual.age * 3, 12, 0.04,
        );
      }
    }

    function updateLook(visual, enemy, dt) {
      const { look } = visual;
      const { player } = sim.state;
      look.until -= dt;
      if (look.until <= 0) {
        look.aside = look.aside ? 0 : (Math.random() < 0.5 ? -1 : 1) * fx(0.5, 1) * LOOK.aside;
        look.until = fx(...(look.aside ? LOOK.off : LOOK.on));
      }
      const winding = enemy.attackState === "windup";
      const aside = winding ? 0 : look.aside;
      // A joint turned by +a looks a to its left, which is toward a smaller angle of the sim's.
      const toFrame = normalizeAngle(enemy.facingAngle - Math.atan2(player.y - enemy.y, player.x - enemy.x));
      look.turn = damp(look.turn, clamp(toFrame, -LOOK.most, LOOK.most) + aside, 3 / (aside ? LOOK.away : LOOK.toward), dt);
    }

    function drawEnemy(enemy, dt, alpha, time) {
      let visual = visuals.get(enemy.id);
      if (!visual) {
        visual = createVisual(enemy);
        visuals.set(enemy.id, visual);
        draw.motes(enemy.x, 0.02, enemy.y, 0.2, EMBER, 10, 1);
      }
      visual.seen = frameId;

      const before = prev.get(enemy.id);
      const baseX = before ? lerp(before[0], enemy.x, alpha) : enemy.x;
      const baseZ = before ? lerp(before[1], enemy.y, alpha) : enemy.y;
      if (dt > 0) {
        visual.age += dt;
        const dx = baseX - visual.lastX;
        const dz = baseZ - visual.lastZ;
        let moved = Math.hypot(dx, dz);
        // A dash or a reroute teleport is not a step.
        if (moved > enemy.speed * 2 * dt + 0.004) {
          moved = 0;
        }
        const forward = dx * Math.cos(enemy.facingAngle) + dz * Math.sin(enemy.facingAngle);
        visual.gait += (forward < -moved * 0.4 ? -1 : 1) * (moved / visual.model.stride) * Math.PI;
        visual.walk = damp(visual.walk, clamp(moved / dt / (enemy.speed * 0.45), 0, 1), 10, dt);
        stepSpring(visual.flinchPitch, 0, 240, 17, dt);
        stepSpring(visual.flinchYaw, 0, 240, 17, dt);
        visual.slideX = damp(visual.slideX, 0, 24, dt);
        visual.slideZ = damp(visual.slideZ, 0, 24, dt);
        visual.shoveX = damp(visual.shoveX, 0, REACT.home, dt);
        visual.shoveZ = damp(visual.shoveZ, 0, REACT.home, dt);
        updateAttack(visual, enemy, dt);
        updateLook(visual, enemy, dt);
      }
      visual.lastX = baseX;
      visual.lastZ = baseZ;

      const x = baseX + visual.slideX;
      const z = baseZ + visual.slideZ;
      const cast = clamp(visual.age / CAST_TIME, 0, 1);
      const rise = 1 - (1 - cast) * (1 - cast);
      const scale = enemy.size / getChassis(enemy.type).size;
      visual.x = x;
      visual.z = z;
      visual.scale = scale;

      mat4.identity(root);
      // The throw moves the body alone: where it stands, and its marks on the floor, do not move.
      mat4.translate(root, root, x + visual.shoveX, -CAST_DEPTH * (1 - rise), z + visual.shoveZ);
      mat4.rotateY(root, root, -enemy.facingAngle);
      mat4.scale(root, root, scale, scale * (0.25 + 0.75 * rise), scale);

      const anim = visual.anim;
      anim.time = (time + visual.seed) * visual.pace;
      anim.look = visual.look.turn;
      anim.gait = visual.gait;
      anim.walk = visual.walk;
      anim.raise = visual.raise;
      anim.strike = visual.strike;
      anim.kind = visual.kind;
      anim.flinchPitch = visual.flinchPitch.x * REACT.lean;
      anim.flinchYaw = visual.flinchYaw.x * REACT.lean;
      anim.brace = enemy.braceStrength;
      anim.links = links.get(enemy.id) || 0;
      visual.model.animate(visual.instance, anim, visual.style.channels);
      updateRig(visual.instance, root);
      visual.drawn = true;

      const telegraph = telegraphOf(enemy);
      const style = visual.style;
      style.colors.glow = mix(visual.tint, telegraph.color, telegraph.progress);
      style.flash = clamp(enemy.flash / 0.14, 0, 1) * 0.3 * renderer.look.flashes;
      style.heat = (1 - cast) * (1 - cast);
      emitRig(visual.instance, renderer.worldBatch, style);
      if (sim.overhead) {
        showThroughWalls(visual, enemy, dt);
        if (isAttacking(enemy)) {
          pointAt(enemy, telegraph);
        }
      }

      renderer.shadows.add(x, z, visual.model.shadow * scale * 2, 0.6 * rise);
      if (cast < 1) {
        renderer.addLight(x, 0.25, z, scaled(EMBER, 5 * (1 - cast)), 3);
        if (dt > 0 && Math.random() < dt * 30) {
          draw.motes(x, 0.02, z, visual.model.shadow, EMBER, 1, 1.2);
        }
      }
      if (telegraph.progress > 0) {
        drawTelegraph(enemy, visual, telegraph, x, z);
      }
      // The beam itself, for the instant after it fires.
      if (enemy.beam && sim.state.time < enemy.beam.until) {
        const height = visual.model.core * scale;
        draw.beam(x, height, z, enemy.beam.x, height, enemy.beam.y, 0.06, TELEGRAPH.beam, 4);
        renderer.addLight(enemy.beam.x, height, enemy.beam.y, scaled(TELEGRAPH.beam, 2.5), 3, renderer.LIGHT.warning);
      }
      if (enemy.carries) {
        mat4.identity(spike);
        mat4.translate(spike, spike, x, visual.model.height * scale + CARRIED.above, z);
        mat4.rotateY(spike, spike, anim.time * CARRIED.turn);
        mat4.scale(spike, spike, CARRIED.size[0], CARRIED.size[1], CARRIED.size[2]);
        renderer.worldBatch.add(SHAPES.hex, spike, CARRIED_COLORS[enemy.carries], CARRIED.glow, 0, 0, 0);
      }
      if (enemy.isElite && enemy.markedIntensity > 0) {
        mat4.identity(spike);
        mat4.translate(spike, spike, x, visual.model.height * scale + 0.2 + Math.sin(anim.time * 3) * 0.02, z);
        mat4.rotateY(spike, spike, anim.time * 1.6);
        mat4.rotateZ(spike, spike, Math.PI);
        mat4.scale(spike, spike, 0.09, 0.15, 0.09);
        renderer.worldBatch.add(SHAPES.spike, spike, style.colors.accent, (0.45 + 0.55 * enemy.markedIntensity) * 2.2, 0, 0, 0);
      }
    }

    // The moment of the last blow told, by the sim's clock: blows told at the same moment are one shot's.
    let struckAt = -1;
    // The moment of the last kill, and how many have come within BREAK.crowd.window of one another.
    let diedAt = -1;
    let deaths = 0;
    // The moment of the last rare break.
    let rareAt = -Infinity;
    // A new descent's clock starts again.
    sim.on("runReset", () => {
      struckAt = -1;
      diedAt = -1;
      deaths = 0;
      rareAt = -Infinity;
    });
    sim.on("waveEnded", () => {
      for (const mark of marks) {
        mark.left = MARK.fade;
      }
    });

    // Whether this kill is one of the rare ones, and which: "eye", "stand" or null.
    function rareBreak(enemy, visual, x, z) {
      const { time, player } = sim.state;
      if (enemy.type === "mite" || deaths > 1 || time - rareAt < RARE.apart || debrisRng.range(0, 1) >= 1 / RARE.every) {
        return null;
      }
      if (!sim.overhead) {
        const away = Math.hypot(x - player.x, z - player.y);
        const off = Math.abs(normalizeAngle(Math.atan2(z - player.y, x - player.x) - player.angle));
        if (away > RARE.reach || off > RARE.cone) {
          return null;
        }
      }
      rareAt = time;
      const line = visual.model.height * visual.scale * RARE.low;
      const heights = partHeights(visual.instance, visual.style);
      const low = heights.filter(({ y }) => y < line).length;
      const stands = low >= RARE.parts && heights.length - low >= RARE.parts;
      return stands && debrisRng.range(0, 1) < RARE.stands ? "stand" : "eye";
    }

    // What of a hostile does not go as the rest does, for each rare break (render/rig.js shatter).
    function stayOf(rare, visual) {
      if (rare === "stand") {
        const line = visual.model.height * visual.scale * RARE.low;
        return (part, pos) => (pos[1] < line ? { hold: RARE.stand, slack: RARE.slack } : null);
      }
      const bearers = new Set(visual.instance.def.parts.filter((part) => part.channel === "eye").map((part) => part.joint));
      const whole = { whole: "eye", linger: RARE.linger, out: RARE.out, tint: visual.style.colors.glow };
      return (part) => (bearers.has(part.joint) ? whole : null);
    }
    sim.on("enemyHit", ({ enemy, damage, weaponId, braced }) => {
      const visual = visuals.get(enemy.id);
      if (!visual) {
        return;
      }
      const first = sim.state.time !== struckAt;
      struckAt = sim.state.time;
      const blow = clamp(damage / REACT.unit, REACT.least, REACT.most) * (visual.model.flinch ?? 1) * (braced || isAttacking(enemy) ? REACT.held : 1) * (first ? 1 : REACT.shared);
      // The line of the blow runs from the frame to the hostile. A blast or a burn ("aux") has
      // none that is known here: it tips the hostile back the way it faces, and does not move it.
      let lineX = 0;
      let lineZ = 0;
      let along = -1;
      let across = 0;
      if (weaponId !== "aux") {
        const { player } = sim.state;
        const reach = Math.hypot(enemy.x - player.x, enemy.y - player.y) || 1;
        lineX = (enemy.x - player.x) / reach;
        lineZ = (enemy.y - player.y) / reach;
        along = lineX * Math.cos(enemy.facingAngle) + lineZ * Math.sin(enemy.facingAngle);
        across = -lineX * Math.sin(enemy.facingAngle) + lineZ * Math.cos(enemy.facingAngle);
      }
      // Kept for the kill, if this is one: how it breaks follows the blow that broke it.
      visual.blow = { weight: clamp(damage / REACT.unit, REACT.least, REACT.most), lineX, lineZ };
      visual.flinchPitch.v -= along * REACT.pitch * blow;
      visual.flinchYaw.v += ((fx(0, 1) < 0.5 ? -1 : 1) * fx(REACT.stray[0], REACT.stray[1]) - across * REACT.yaw) * blow;
      visual.shoveX += lineX * REACT.shove * blow;
      visual.shoveZ += lineZ * REACT.shove * blow;
      if (braced) {
        const reach = visual.model.shadow * visual.scale;
        draw.sparks(
          renderer.worldParticles,
          visual.x + Math.cos(enemy.facingAngle) * reach, visual.model.core * visual.scale, visual.z + Math.sin(enemy.facingAngle) * reach,
          BRACE, 8, 2.6, Math.cos(enemy.facingAngle), 0.3, Math.sin(enemy.facingAngle),
        );
      }
    });

    sim.on("enemyAttackResolved", ({ enemy, kind }) => {
      const visual = visuals.get(enemy.id);
      if (!visual) {
        return;
      }
      visual.kind = kind;
      // A strike whose swing was begun in the wind-up has arrived: it goes straight to its recovery.
      visual.strikeTimer = visual.swung ? visual.model.strikeTime : 0;
      visual.swung = false;
      visual.hold = enemy.attackState === "burst_pause";
      visual.recoverLength = visual.hold ? enemy.attackTimer : Math.min(enemy.attackTimer * 0.85, 0.55);
      if (kind === "lunge") {
        // The sim moves a lunge in one step; the body is shown crossing that gap over a few frames.
        const before = prev.get(enemy.id);
        if (before) {
          visual.slideX = before[0] - enemy.x;
          visual.slideZ = before[1] - enemy.y;
          prev.set(enemy.id, [enemy.x, enemy.y]);
          visual.lastX = enemy.x;
          visual.lastZ = enemy.y;
        }
      }
    });

    sim.on("enemyTeleported", ({ enemy }) => {
      prev.set(enemy.id, [enemy.x, enemy.y]);
      const visual = visuals.get(enemy.id);
      if (visual) {
        visual.lastX = enemy.x;
        visual.lastZ = enemy.y;
      }
    });

    sim.on("enemyKilled", ({ enemy }) => {
      const visual = visuals.get(enemy.id);
      const tint = rgb(enemy.color);
      const core = visual ? visual.model.core * visual.scale : 0.6;
      const x = visual ? visual.x : enemy.x;
      const z = visual ? visual.z : enemy.y;
      // A hostile that died of something that told no blow (a burn) falls as from the lightest.
      const blow = (visual && visual.blow) || { weight: REACT.least, lineX: 0, lineZ: 0 };
      const heft = clamp((blow.weight - REACT.least) / (REACT.most - REACT.least), 0, 1);
      const { time } = sim.state;
      deaths = time - diedAt <= BREAK.crowd.window ? deaths + 1 : 1;
      diedAt = time;
      const shown = visual && visual.drawn;
      const rare = shown ? rareBreak(enemy, visual, x, z) : null;
      const force = lerp(BREAK.force[0], BREAK.force[1], heft);
      if (shown) {
        visual.style.flash = 0;
        visual.style.heat = 0;
        debris.shatter(visual.instance, visual.style, debrisRng, {
          x, z, pushX: blow.lineX * BREAK.push * force, pushZ: blow.lineZ * BREAK.push * force, force,
          stay: rare && stayOf(rare, visual),
        });
        marks.push({ x, z, radius: visual.model.shadow * visual.scale, roll: fx(0, Math.PI * 2), shade: lerp(MARK.shade[0], MARK.shade[1], heft), left: null });
        if (marks.length > MARK.most) {
          marks.shift();
        }
      }
      visuals.delete(enemy.id);
      const full = deaths <= BREAK.crowd.full && !rare;
      draw.sparks(renderer.worldParticles, x, core, z, tint, full ? 26 : 13, 3.4, 0, 0.4, 0);
      draw.sparks(renderer.worldParticles, x, core - 0.1, z, EMBER, full ? 18 : 9, 2.6, 0, 0.6, 0);
      if (blow.weight >= BREAK.heavy && !rare) {
        if (full) {
          draw.flash(x, core, z, scaled(tint, 7), 5, 0.32);
        }
        draw.shake(0.06, 0.2);
      }
    });

    function drawMarks(dt) {
      for (let i = marks.length - 1; i >= 0; i -= 1) {
        const mark = marks[i];
        if (mark.left !== null) {
          mark.left -= dt;
          if (mark.left <= 0) {
            marks.splice(i, 1);
            continue;
          }
        }
        const shade = mark.shade * (mark.left === null ? 1 : mark.left / MARK.fade);
        const aside = mark.radius * MARK.aside;
        renderer.shadows.add(mark.x, mark.z, -mark.radius * MARK.size[0], shade);
        renderer.shadows.add(mark.x + Math.cos(mark.roll) * aside, mark.z + Math.sin(mark.roll) * aside, -mark.radius * MARK.size[1], shade);
      }
    }

    sim.on("arenaChanged", ({ reason, offsetX, offsetY }) => {
      if (reason === "stage") {
        prev.clear();
        debris.shift(offsetX, offsetY);
        for (const mark of marks) {
          mark.x += offsetX;
          mark.z += offsetY;
        }
      }
    });

    return {
      // How far a hostile shows through walls in the overhead view, 0 to 1.
      ghostOf(enemy) {
        return visuals.get(enemy.id)?.ghost ?? 0;
      },

      beforeStep() {
        prev.clear();
        for (const enemy of sim.state.enemies) {
          prev.set(enemy.id, [enemy.x, enemy.y]);
        }
      },

      reset() {
        visuals.clear();
        prev.clear();
        debris.clear();
        marks.length = 0;
      },

      draw(dt, alpha, time) {
        frameId += 1;
        const state = sim.state;
        links.clear();
        for (const link of state.relayLinks) {
          links.set(link.from.id, (links.get(link.from.id) || 0) + 1);
        }
        for (const enemy of state.enemies) {
          // A boss's body is drawn by its boss (render/bosses.js).
          if (enemy.health > 0 && !enemy.boss) {
            drawEnemy(enemy, dt, alpha, time);
          }
        }
        for (const [id, visual] of visuals) {
          if (visual.seen !== frameId) {
            visuals.delete(id);
          }
        }
        drawMarks(dt);
        debris.update(dt);
        debris.emit(renderer.worldBatch);
        for (const whole of debris.wholes) {
          if (whole.lit > 0) {
            renderer.addLight(whole.pos[0], whole.pos[1] + 0.06, whole.pos[2], scaled(whole.tint, RARE.lamp * whole.lit), RARE.glow);
          }
        }
      },

      // Where an enemy's chest is on screen this frame: the anchor for beams and impacts.
      corePoint(out, enemy) {
        const visual = visuals.get(enemy.id);
        out[0] = visual ? visual.x : enemy.x;
        out[1] = visual ? visual.model.core * visual.scale : 0.6;
        out[2] = visual ? visual.z : enemy.y;
        return out;
      },

      muzzlePoint(out, enemy) {
        const visual = visuals.get(enemy.id);
        if (!visual || !visual.drawn) {
          out[0] = enemy.x;
          out[1] = 0.55;
          out[2] = enemy.y;
          return out;
        }
        const { joint, offset } = visual.model.muzzle;
        return mat4.transformPoint(out, visual.instance.world[visual.model.rig.index.get(joint)], offset[0], offset[1], offset[2]);
      },
    };
  }

  // RARE: for the dev page that stages a break (dev/runs/lookdev.js).
  RC.render.actors = { createActors, createStyle, createAnim, modelOf, RARE };
})();
