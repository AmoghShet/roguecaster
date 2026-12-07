(function () {
  "use strict";
  const RC = globalThis.RC;
  const { clamp, lerp, damp, stepSpring, hexToRgb, mat4 } = RC.core.math;
  const { createRigInstance, updateRig, emitRig } = RC.render.rig;
  const { SHAPES } = RC.render.primitives;
  const { planDecor } = RC.render.worldmesh;
  const { TUNING, MELEE_SWING_DURATION, ARMAMENT_FAMILY } = RC.data.constants;
  const { POWERUP_DEFS } = RC.data.powerups;

  // Draws the simulation. M2 greybox: enemies are blocked-in figures sized to their hit width,
  // every v1 cue has a plain stand-in. M3 swaps drawEnemy for rigs, M4 the weapon and feedback.

  const EYE_HEIGHT = 0.6;
  const AIM_HEIGHT = 0.56;
  const SPAWN_RISE = 0.45;
  const HIT_FLASH = 0.28;
  const EMBER = [1.0, 0.42, 0.1];
  const WHITE = [1, 1, 1];
  const FRAME = [0.1, 0.095, 0.115];
  const BRACE = hexToRgb("#9ee0ff");
  const TELEGRAPH = { lunge: hexToRgb("#8effc8"), seed: hexToRgb("#ff9ec2") };
  const FEEL = {
    rifle: { kick: 1.35, climb: 2.3, twist: 1.1, pitch: 0.5, shake: 0.028, shakeCap: 0.2, flash: 0.12, light: [5.2, 3.4, 1.5] },
    shotgun: { kick: 3.2, climb: 5.4, twist: 2.4, pitch: 1.5, shake: 0.04, shakeCap: 0.28, flash: 0.18, light: [5.6, 2.4, 3.6] },
  };
  // Shown behind the start menu until a run has cast an arena.
  const BACKDROP_ROWS = [
    "################",
    "#......#.......#",
    "#......#.......#",
    "#..............#",
    "#......#..##...#",
    "###.####..##...#",
    "#......#.......#",
    "#.####.#.......#",
    "#.#....####.####",
    "#.#.##.........#",
    "#......#.......#",
    "################",
  ];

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

  function createScene(renderer, sim, feedback) {
    const backdrop = RC.core.grid.gridFromRows(BACKDROP_ROWS);
    const rifleRig = RC.render.rigs.rifle;
    const rifleInstance = createRigInstance(rifleRig.rig);
    const root = mat4.create();
    const partMatrix = mat4.create();
    const beamMatrix = mat4.create();
    const point = new Float32Array(3);
    const fx = (min, max) => min + Math.random() * (max - min);

    let time = 0;
    let worldSeed = 20261208;
    let worldDirty = true;
    let hasArena = false;
    let furnaces = [];
    let hitFlash = 0;
    let muzzleFlash = 0;
    let muzzleFeel = FEEL.rifle;
    let meleeTimer = 0;
    let heat = 0;

    const prevPlayer = { x: 0, y: 0 };
    const prevEntities = new Map();
    const visuals = new Map();
    const tracers = [];
    const flashes = [];
    const camera = { bobPhase: 0, bobAmount: 0, roll: 0, shake: 0, pitch: { x: 0, v: 0 }, yawRate: 0, lastX: 0, lastY: 0, lastYaw: 0 };
    const gun = { kick: { x: 0, v: 0 }, climb: { x: 0, v: 0 }, twist: { x: 0, v: 0 }, swayX: 0 };
    const rifleStyle = {
      colors: {
        dark: [0.13, 0.125, 0.14],
        steel: [0.5, 0.48, 0.5],
        paint: [0.72, 0.6, 0.44],
        vent: [1.0, 0.36, 0.08],
        glow: [1.0, 0.62, 0.3],
        glove: [0.1, 0.095, 0.11],
        plate: [0.5, 0.26, 0.16],
      },
      channels: { base: 1, heat: 0, charge: 1 },
      flash: 0,
      rim: 0.1,
      heat: 0,
    };
    const PAINT = { rifle: [0.72, 0.6, 0.44], shotgun: scaled(rgb(ARMAMENT_FAMILY.accent), 0.8) };

    function snapPlayer() {
      prevPlayer.x = sim.state.player.x;
      prevPlayer.y = sim.state.player.y;
      camera.lastX = prevPlayer.x;
      camera.lastY = prevPlayer.y;
    }

    function clearEffects() {
      tracers.length = 0;
      flashes.length = 0;
      visuals.clear();
      prevEntities.clear();
    }

    // Called before every sim step so positions can be drawn between steps.
    function beforeStep() {
      const { player, enemies, projectiles } = sim.state;
      prevPlayer.x = player.x;
      prevPlayer.y = player.y;
      prevEntities.clear();
      for (const enemy of enemies) {
        prevEntities.set(enemy.id, [enemy.x, enemy.y]);
      }
      for (const projectile of projectiles) {
        prevEntities.set(projectile.id, [projectile.x, projectile.y]);
      }
    }

    function rebuildWorld() {
      const state = sim.state;
      let decor;
      if (hasArena) {
        const gates = state.secretRoutes.filter((route) => !route.opened).map((route) => route.gate);
        decor = planDecor(state.map, worldSeed, { x: state.arenaOriginX, y: state.arenaOriginY }, gates);
        renderer.setWorld(state.map, decor);
      } else {
        decor = planDecor(backdrop, worldSeed);
        renderer.setWorld(backdrop, decor);
      }
      furnaces = decor.lights.filter((light) => light.kind === "furnace");
      worldDirty = false;
    }

    function muzzleWorld() {
      const m = rifleInstance.world[rifleRig.rig.index.get("gun")];
      mat4.transformPoint(point, m, rifleRig.muzzle[0], rifleRig.muzzle[1], rifleRig.muzzle[2]);
      return renderer.viewmodelToScene(point, point[0], point[1], point[2]);
    }

    function spawnSparks(system, x, y, z, color, count, speed, dirX, dirY, dirZ) {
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
    }

    function part(shape, base, x, y, z, sx, sy, sz, color, emissive, flash) {
      mat4.translate(partMatrix, base, x, y, z);
      mat4.scale(partMatrix, partMatrix, sx, sy, sz);
      renderer.worldBatch.add(shape, partMatrix, color, emissive, flash, 0.18, 0);
    }

    // Unit shape with its Y axis laid along the base's +X.
    function partForward(shape, base, x, y, z, length, sy, sz, color, emissive, flash) {
      mat4.translate(partMatrix, base, x, y, z);
      mat4.rotateZ(partMatrix, partMatrix, -Math.PI / 2);
      mat4.scale(partMatrix, partMatrix, sy, length, sz);
      renderer.worldBatch.add(shape, partMatrix, color, emissive, flash, 0.18, 0);
    }

    function beam(ax, ay, az, bx, by, bz, width, color, emissive) {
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
      beamMatrix.set([
        dx, dy, dz, 0,
        ((-ux * uy) / side) * width, side * width, ((-uz * uy) / side) * width, 0,
        (-uz / side) * width, 0, (ux / side) * width, 0,
        ax + dx / 2, ay + dy / 2, az + dz / 2, 1,
      ]);
      renderer.worldBatch.add(SHAPES.cube, beamMatrix, color, emissive, 0, 0, 0);
    }

    function floorDisc(x, z, radius, color, emissive) {
      mat4.identity(partMatrix);
      mat4.translate(partMatrix, partMatrix, x, 0.012, z);
      mat4.scale(partMatrix, partMatrix, radius * 2, 0.012, radius * 2);
      renderer.worldBatch.add(SHAPES.hex, partMatrix, color, emissive, 0, 0, 0);
    }

    sim.on("runReset", () => {
      clearEffects();
      feedback.reset();
      worldSeed = Math.floor(Math.random() * 0x7fffffff);
      hitFlash = 0;
      muzzleFlash = 0;
      meleeTimer = 0;
      heat = 0;
      camera.shake = 0;
    });
    sim.on("waveCleared", clearEffects);
    sim.on("arenaChanged", ({ reason }) => {
      hasArena = true;
      worldDirty = true;
      if (reason === "stage") {
        snapPlayer();
        prevEntities.clear();
      }
    });
    sim.on("enemyTeleported", ({ enemy }) => {
      prevEntities.set(enemy.id, [enemy.x, enemy.y]);
    });

    sim.on("shotFired", ({ weaponId }) => {
      const feel = FEEL[weaponId];
      muzzleFeel = feel;
      muzzleFlash = feel.flash;
      heat = Math.min(1, heat + (weaponId === "shotgun" ? 0.5 : 0.24));
      camera.shake = Math.min(feel.shakeCap, camera.shake + feel.shake);
      camera.pitch.v += feel.pitch;
      gun.kick.v += feel.kick;
      gun.climb.v += feel.climb;
      gun.twist.v += fx(-feel.twist, feel.twist);
      const muzzle = muzzleWorld();
      const { angle } = sim.state.player;
      renderer.viewParticles.spawn({
        x: muzzle[0], y: muzzle[1], z: muzzle[2], life: 0.07, size: weaponId === "shotgun" ? 0.1 : 0.07,
        color: scaled(feel.light, 0.2), intensity: 5,
      });
      spawnSparks(renderer.viewParticles, muzzle[0], muzzle[1], muzzle[2], scaled(feel.light, 0.2), 6, 2.2, Math.cos(angle), 0.1, Math.sin(angle));
    });

    sim.on("meleeSwing", () => {
      meleeTimer = MELEE_SWING_DURATION;
      camera.shake = Math.min(0.24, camera.shake + 0.038);
    });

    sim.on("shotTrace", ({ x, y, options }) => {
      if (options.hit) {
        feedback.hitConfirm(Boolean(options.kill));
      }
      const impact = rgb(options.impactColor ?? options.color ?? "#ffdca8");
      flashes.push({ x, y: AIM_HEIGHT, z: y, color: scaled(impact, 3.2), radius: 2.6, life: 0.14, age: 0 });
      if (options.weaponId === "melee") {
        return;
      }
      const muzzle = muzzleWorld();
      const life = options.life ?? 0.12;
      tracers.push({
        ax: muzzle[0], ay: muzzle[1], az: muzzle[2], bx: x, by: AIM_HEIGHT, bz: y,
        age: 0, life: life * 0.6, width: (options.width ?? 2.6) * 0.001, color: rgb(options.color ?? "#ffdca8"),
      });
    });

    sim.on("burst", ({ x, y, color, count }) => {
      const tint = rgb(color);
      for (let i = 0; i < count; i += 1) {
        const angle = fx(-Math.PI, Math.PI);
        const speed = fx(0.4, 2.2);
        renderer.worldParticles.spawn({
          x, y: AIM_HEIGHT + fx(-0.12, 0.12), z: y,
          vx: Math.cos(angle) * speed, vy: fx(-0.2, 1.4), vz: Math.sin(angle) * speed,
          life: fx(0.18, 0.5), size: fx(0.008, 0.017), color: tint, intensity: fx(3, 7),
          gravity: 5, drag: 1.6, stretch: 0.035,
        });
      }
    });

    sim.on("damageNumber", ({ x, y, amount, options }) => feedback.damageNumber(x, y, amount, options));

    sim.on("playerDamaged", ({ amount, source }) => {
      const { player } = sim.state;
      camera.shake = Math.min(0.3, camera.shake + amount * 0.008);
      hitFlash = HIT_FLASH;
      if (source) {
        feedback.damageIndicator(Math.atan2(source.y - player.y, source.x - player.x));
      }
    });

    sim.on("enemyHit", ({ enemy }) => {
      const visual = visuals.get(enemy.id);
      if (visual) {
        visual.flinch.v += 5;
      }
    });

    sim.on("enemyKilled", ({ enemy }) => {
      const tint = rgb(enemy.color);
      spawnSparks(renderer.worldParticles, enemy.x, 0.6, enemy.y, tint, 22, 3.2, 0, 0.4, 0);
      spawnSparks(renderer.worldParticles, enemy.x, 0.5, enemy.y, EMBER, 14, 2.4, 0, 0.6, 0);
      flashes.push({ x: enemy.x, y: 0.6, z: enemy.y, color: scaled(tint, 7), radius: 5, life: 0.32, age: 0 });
      camera.shake = Math.min(0.2, camera.shake + 0.05);
    });

    function updateCamera(dt, alpha, live) {
      const state = sim.state;
      const player = state.player;
      const x = lerp(prevPlayer.x, player.x, alpha);
      const y = lerp(prevPlayer.y, player.y, alpha);
      // Mouse turn not yet consumed by a sim step is shown at once, so aim never lags a frame.
      const yaw = player.angle + (live ? state.mouseDelta * TUNING.player.mouseTurnRate : 0);

      const travelled = Math.hypot(x - camera.lastX, y - camera.lastY);
      const moving = travelled > 0.0004 ? 1 : 0;
      const strafe = (state.keys.has("KeyD") ? 1 : 0) - (state.keys.has("KeyA") ? 1 : 0);
      camera.bobPhase += (travelled / 0.8) * Math.PI;
      camera.bobAmount = damp(camera.bobAmount, moving, 10, dt);
      camera.roll = damp(camera.roll, -strafe * moving * 0.012, 8, dt);
      let turned = yaw - camera.lastYaw;
      turned -= Math.round(turned / (Math.PI * 2)) * Math.PI * 2;
      camera.yawRate = damp(camera.yawRate, dt > 0 ? turned / dt : 0, 18, dt);
      camera.lastX = x;
      camera.lastY = y;
      camera.lastYaw = yaw;

      camera.shake = Math.max(0, camera.shake - dt * 0.9);
      stepSpring(camera.pitch, 0, 200, 20, dt);
      const shakeX = (Math.random() - 0.5) * camera.shake * 0.05;
      const shakeY = (Math.random() - 0.5) * camera.shake * 0.05;
      renderer.setCamera({
        x: x + shakeX,
        y: EYE_HEIGHT - Math.abs(Math.sin(camera.bobPhase)) * 0.02 * camera.bobAmount + shakeY,
        z: y + shakeX,
        yaw,
        pitch: camera.pitch.x,
        roll: camera.roll + Math.sin(camera.bobPhase) * 0.004 * camera.bobAmount,
      });
    }

    function backdropCamera() {
      renderer.setCamera({ x: 8.6, y: EYE_HEIGHT, z: 2.2, yaw: 0.14 + Math.sin(time * 0.11) * 0.42, pitch: 0, roll: 0 });
    }

    function drawViewmodel(dt) {
      const state = sim.state;
      const weapon = sim.getCurrentWeapon();
      stepSpring(gun.kick, 0, 260, 22, dt);
      stepSpring(gun.climb, 0, 230, 19, dt);
      stepSpring(gun.twist, 0, 210, 16, dt);
      gun.swayX = damp(gun.swayX, clamp(-camera.yawRate * 0.0035, -0.014, 0.014), 9, dt);
      heat = Math.max(0, heat - dt * 0.45);
      meleeTimer = Math.max(0, meleeTimer - dt);
      muzzleFlash = Math.max(0, muzzleFlash - dt);

      const swap = clamp(state.weaponSwapTimer / weapon.swapTime, 0, 1);
      const swing = meleeTimer > 0 ? Math.sin((1 - meleeTimer / MELEE_SWING_DURATION) * Math.PI) : 0;
      rifleRig.animate(rifleInstance, {
        time,
        bobPhase: camera.bobPhase,
        bobAmount: camera.bobAmount,
        swayX: gun.swayX - swing * 0.05,
        swayY: -swap * 0.13 + swing * 0.02,
        kick: gun.kick.x - swing * 0.1,
        climb: gun.climb.x - swing * 0.25,
        twist: gun.twist.x + swing * 0.5,
      });
      updateRig(rifleInstance, renderer.cameraWorld);
      const cycle = sim.getWeaponCycleTime();
      const cooldown = state.player.fireCooldown;
      rifleStyle.colors.paint = PAINT[weapon.id];
      rifleStyle.channels.heat = heat * heat * 1.4;
      rifleStyle.channels.charge = cooldown > 0 ? 0.15 + 0.6 * (1 - clamp(cooldown / cycle, 0, 1)) : 1;
      emitRig(rifleInstance, renderer.viewBatch, rifleStyle);

      if (muzzleFlash > 0) {
        const k = muzzleFlash / muzzleFeel.flash;
        const muzzle = muzzleWorld();
        renderer.addLight(muzzle[0], muzzle[1], muzzle[2], scaled(muzzleFeel.light, k * k), 6);
      }
    }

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

    function drawEnemy(enemy, dt, alpha) {
      let visual = visuals.get(enemy.id);
      if (!visual) {
        visual = { age: 0, flinch: { x: 0, v: 0 } };
        visuals.set(enemy.id, visual);
      }
      visual.age += dt;
      visual.seen = time;
      stepSpring(visual.flinch, 0, 240, 17, dt);

      const prev = prevEntities.get(enemy.id);
      const x = prev ? lerp(prev[0], enemy.x, alpha) : enemy.x;
      const z = prev ? lerp(prev[1], enemy.y, alpha) : enemy.y;
      const cast = clamp(visual.age / SPAWN_RISE, 0, 1);
      const rise = 1 - (1 - cast) * (1 - cast);
      const tint = rgb(enemy.color);
      const armor = scaled(tint, 0.55);
      const accent = enemy.isElite ? rgb(enemy.eliteAccent) : tint;
      // Silhouette half-width tracks the hit half-width (size x 1.25).
      const w = enemy.size * 1.2;
      const h = 0.5 + enemy.size * 1.7;
      const flash = Math.sqrt(clamp(enemy.flash / 0.14, 0, 1)) * 0.7;
      const telegraph = telegraphOf(enemy);
      const glow = mix(tint, telegraph.color, telegraph.progress);

      mat4.identity(root);
      mat4.translate(root, root, x, Math.sin(enemy.bob) * 0.012 - 0.3 * (1 - rise), z);
      mat4.rotateY(root, root, -enemy.facingAngle);
      mat4.rotateZ(root, root, visual.flinch.x * 0.03);
      mat4.scale(root, root, 1, 0.25 + 0.75 * rise, 1);

      part(SHAPES.cube, root, 0, 0.19 * h, 0, w * 0.9, 0.38 * h, w * 1.5, FRAME, 0, flash);
      part(SHAPES.cube, root, 0, 0.57 * h, 0, w * 1.25, 0.38 * h, w * 2, armor, 0, flash);
      part(SHAPES.cube, root, w * 0.1, 0.87 * h, 0, w * 0.9, 0.2 * h, w, FRAME, 0, flash);
      part(SHAPES.cube, root, w * 0.56, 0.87 * h, 0, 0.03, 0.06 * h, w * 0.8, glow, 1 + telegraph.progress * 2.4 + flash * 2, 0);

      if (enemy.type === "brute") {
        part(SHAPES.cube, root, 0, 0.74 * h, w * 1.2, w * 1.1, 0.17 * h, w * 0.7, armor, 0, flash);
        part(SHAPES.cube, root, 0, 0.74 * h, -w * 1.2, w * 1.1, 0.17 * h, w * 0.7, armor, 0, flash);
      } else if (enemy.type === "spitter") {
        partForward(SHAPES.hex, root, w * 1.1, 0.6 * h, 0, w * 1.5, w * 0.42, w * 0.42, FRAME, 0, flash);
        part(SHAPES.cube, root, w * 1.86, 0.6 * h, 0, 0.02, w * 0.3, w * 0.3, glow, 1.2 + telegraph.progress * 3, 0);
      } else if (enemy.type === "skulker") {
        partForward(SHAPES.spike, root, w * 1.2, 0.5 * h, w * 0.9, w * 1.6, w * 0.3, w * 0.2, [0.9, 0.87, 0.82], 0, flash);
        partForward(SHAPES.spike, root, w * 1.2, 0.5 * h, -w * 0.9, w * 1.6, w * 0.3, w * 0.2, [0.9, 0.87, 0.82], 0, flash);
      } else if (enemy.type === "relay") {
        const pulse = 1 + 0.4 * Math.sin(time * 6 + enemy.bob);
        part(SHAPES.hex, root, 0, h + 0.07, 0, w * 2.2, 0.03, w * 2.2, tint, pulse, 0);
        part(SHAPES.cube, root, 0, h, 0, 0.03, 0.12, 0.03, FRAME, 0, flash);
      } else if (enemy.type === "bulwark") {
        const brace = enemy.braceStrength;
        if (brace > 0.02) {
          part(SHAPES.cube, root, w * 1.3, 0.5 * h, 0, 0.05, 0.8 * h * brace, w * 2.7, scaled(BRACE, 0.7), 0.35 * brace, flash);
        }
      } else if (enemy.type === "seeder") {
        part(SHAPES.hex, root, -w * 0.95, 0.64 * h, 0, w * 1.2, 0.3 * h, w * 1.2, armor, 0.5, flash);
      }

      if (enemy.isElite) {
        part(SHAPES.cube, root, 0, 0.77 * h, 0, w * 1.36, 0.035 * h, w * 2.12, accent, 1.5, 0);
        if (enemy.markedIntensity > 0) {
          mat4.translate(partMatrix, root, 0, h + 0.26, 0);
          mat4.rotateZ(partMatrix, partMatrix, Math.PI);
          mat4.scale(partMatrix, partMatrix, 0.09, 0.15, 0.09);
          renderer.worldBatch.add(SHAPES.spike, partMatrix, accent, (0.45 + 0.55 * enemy.markedIntensity) * 2.2, 0, 0, 0);
        }
      }

      renderer.shadows.add(x, z, w * 2.1, 0.6 * rise);
      if (cast < 1) {
        renderer.addLight(x, 0.25, z, scaled(EMBER, 5 * (1 - cast)), 3);
      }

      if (telegraph.progress > 0) {
        floorDisc(x, z, w * (1.1 + telegraph.progress * 1.2), telegraph.color, 0.3 + telegraph.progress * 1.4);
        renderer.addLight(x, h * 0.8, z, scaled(telegraph.color, telegraph.progress * 1.3), 1.9);
        if (enemy.attackKind === "lunge") {
          const reach = 1.1;
          beam(
            x, 0.03, z,
            x + Math.cos(enemy.aimAngle) * reach, 0.03, z + Math.sin(enemy.aimAngle) * reach,
            0.035, telegraph.color, 0.6 + telegraph.progress * 2,
          );
        } else if (enemy.attackKind === "seed") {
          floorDisc(enemy.attackTargetX, enemy.attackTargetY, enemy.hazardRadius, telegraph.color, 0.25 + telegraph.progress * 0.9);
        }
      }
    }

    function drawEntities(dt, alpha) {
      const state = sim.state;
      for (const enemy of state.enemies) {
        if (enemy.health > 0) {
          drawEnemy(enemy, dt, alpha);
        }
      }
      for (const [id, visual] of visuals) {
        if (visual.seen !== time) {
          visuals.delete(id);
        }
      }

      for (const link of state.relayLinks) {
        const flicker = 0.9 + 0.5 * Math.sin(time * 14 + link.to.id);
        beam(link.from.x, 0.62, link.from.y, link.to.x, 0.55, link.to.y, 0.012, rgb(link.color), flicker);
      }

      for (const projectile of state.projectiles) {
        const prev = prevEntities.get(projectile.id);
        const x = prev ? lerp(prev[0], projectile.x, alpha) : projectile.x;
        const z = prev ? lerp(prev[1], projectile.y, alpha) : projectile.y;
        const tint = rgb(projectile.color);
        mat4.identity(partMatrix);
        mat4.translate(partMatrix, partMatrix, x, 0.52, z);
        mat4.rotateY(partMatrix, partMatrix, time * 9);
        mat4.scale(partMatrix, partMatrix, 0.13, 0.13, 0.13);
        renderer.worldBatch.add(SHAPES.hex, partMatrix, tint, 3.2, 0, 0, 0);
        renderer.addLight(x, 0.52, z, scaled(tint, 1.6), 2.2);
      }

      for (const hazard of state.hazards) {
        const tint = rgb(hazard.color);
        const fade = clamp(hazard.life / hazard.maxLife, 0, 1);
        const pulse = 0.55 + 0.3 * Math.sin(time * 8 + hazard.id);
        floorDisc(hazard.x, hazard.y, hazard.radius, tint, pulse * (0.35 + 0.65 * fade));
        mat4.identity(partMatrix);
        mat4.translate(partMatrix, partMatrix, hazard.x, 0.07, hazard.y);
        mat4.scale(partMatrix, partMatrix, 0.2, 0.14, 0.2);
        renderer.worldBatch.add(SHAPES.hex, partMatrix, FRAME, 0, 0, 0.18, 0);
        renderer.addLight(hazard.x, 0.3, hazard.y, scaled(tint, 1.3 * fade), hazard.radius * 3.2);
      }

      for (const pickup of state.pickups) {
        const tint = rgb(POWERUP_DEFS[pickup.type].color);
        mat4.identity(partMatrix);
        mat4.translate(partMatrix, partMatrix, pickup.x, 0.3 + Math.sin(pickup.bob) * 0.05, pickup.y);
        mat4.rotateY(partMatrix, partMatrix, pickup.bob);
        mat4.rotateZ(partMatrix, partMatrix, 0.6);
        mat4.scale(partMatrix, partMatrix, 0.16, 0.16, 0.16);
        renderer.worldBatch.add(SHAPES.cube, partMatrix, tint, 1.6, 0, 0, 0);
        renderer.shadows.add(pickup.x, pickup.y, 0.2, 0.4);
        renderer.addLight(pickup.x, 0.3, pickup.y, scaled(tint, 0.9), 1.7);
      }
    }

    function drawTracers(dt) {
      for (let i = tracers.length - 1; i >= 0; i -= 1) {
        const tracer = tracers[i];
        tracer.age += dt;
        if (tracer.age > tracer.life) {
          tracers.splice(i, 1);
          continue;
        }
        const k = 1 - tracer.age / tracer.life;
        beam(tracer.ax, tracer.ay, tracer.az, tracer.bx, tracer.by, tracer.bz, tracer.width * k, tracer.color, 2.2 * k);
      }
    }

    function drawFlashes(dt) {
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
    }

    function drawFurnaces(dt, viewX, viewY) {
      for (const furnace of furnaces) {
        if (Math.hypot(furnace.x - viewX, furnace.y - viewY) > 12) {
          continue;
        }
        const flicker =
          0.55 + 0.25 * Math.sin(time * 9.1 + furnace.x * 3.7) + 0.2 * Math.sin(time * 23.3 + furnace.y * 5.1);
        renderer.addLight(furnace.x, furnace.height, furnace.y, [1.5 * flicker, 0.5 * flicker, 0.12 * flicker], 2.6);
        if (Math.random() < dt * 5) {
          renderer.worldParticles.spawn({
            x: furnace.x + fx(-0.25, 0.25),
            y: fx(0.15, 0.6),
            z: furnace.y + fx(-0.25, 0.25),
            vx: furnace.dirX * fx(0.05, 0.3) + fx(-0.08, 0.08),
            vy: fx(0.12, 0.42),
            vz: furnace.dirY * fx(0.05, 0.3) + fx(-0.08, 0.08),
            life: fx(1.6, 3.6),
            size: fx(0.006, 0.013),
            color: EMBER,
            intensity: fx(2, 6),
            gravity: -0.06,
            drag: 0.5,
            stretch: 0.02,
          });
        }
      }
    }

    // frameDt: real seconds since the last frame. alpha: how far between the last two sim steps.
    function frame(frameDt, alpha) {
      const state = sim.state;
      const live = state.running && !state.paused;
      // Effects run on sim time, so they freeze with the sim (pause, refit) as v1's did.
      const dt = live ? frameDt : 0;
      time += frameDt;
      if (worldDirty) {
        rebuildWorld();
      }

      if (hasArena) {
        updateCamera(dt, live ? alpha : 1, live);
        drawViewmodel(dt);
        drawEntities(dt, live ? alpha : 1);
        drawTracers(dt);
        drawFlashes(dt);
        drawFurnaces(dt, state.player.x, state.player.y);
      } else {
        backdropCamera();
        drawFurnaces(frameDt, 8.6, 2.2);
      }
      renderer.worldParticles.update(hasArena ? dt : frameDt);
      renderer.viewParticles.update(dt);

      hitFlash = Math.max(0, hitFlash - dt * 1.8);
      feedback.update(dt, {
        project: renderer.projectToScreen,
        playerAngle: state.player.angle,
        spread: muzzleFlash * 3 + gun.kick.x * 4,
        visible: live,
      });

      return renderer.render({
        time,
        flash: [1, 0.38, 0.38, (hitFlash / HIT_FLASH) * 0.16],
        chromatic: camera.shake * 0.25,
      });
    }

    return { beforeStep, frame };
  }

  RC.render.createScene = createScene;
})();
