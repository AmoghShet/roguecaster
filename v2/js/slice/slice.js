(function () {
  "use strict";
  const RC = globalThis.RC;
  const { clamp, lerp, damp, stepSpring, normalizeAngle, hexToRgb, smoothstep, mat4 } = RC.core.math;
  const { gridFromRows, canOccupyPoint, castRay } = RC.core.grid;
  const { createRigInstance, updateRig, emitRig, createDebrisField } = RC.render.rig;
  const { SHAPES } = RC.render.primitives;

  // M1 LOOK SLICE. Throwaway driver: a fixed room, v1 movement, one scout on a loop, and a rifle
  // that only makes pictures. Everything here is replaced by the simulation at M2; nothing in
  // render/ depends on it.

  const ROWS = [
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

  const EYE_HEIGHT = 0.6;
  const AIM_HEIGHT = 0.56;
  const V1 = {
    playerRadius: 0.2,
    moveSpeed: 3.0,
    mouseTurn: 0.0024,
    keyTurn: 2.4,
    maxViewDistance: 28,
    rifleCycle: 0.38,
    rifleDamage: 26,
    rifleSpread: 0.01,
    rifleMuzzleFlash: 0.12,
    rifleScreenShake: 0.028,
    scoutHealth: 40,
    scoutSpeed: 2.4,
    scoutSize: 0.22,
    scoutColor: "#68f0ff",
    scoutRecovery: 0.26,
    enemyFlash: 0.14,
  };
  const SCOUT_WINDUP = 0.42;
  const SCOUT_STRIKE = 0.12;
  const SCOUT_CAST = 0.75;
  const SCOUT_RESPAWN = 1.9;
  const SCOUT_PATH = [
    [9.0, 3.3],
    [13.4, 3.3],
    [13.4, 6.8],
    [9.0, 6.8],
  ];
  const EMBER = [1.0, 0.42, 0.1];
  const MUZZLE_LIGHT = [5.2, 3.4, 1.5];

  function createSlice(renderer, input) {
    const grid = gridFromRows(ROWS);
    const decor = RC.render.worldmesh.planDecor(grid, 20261208);
    renderer.setWorld(grid, decor);

    const rng = RC.core.createRng(77);
    const furnaces = decor.lights.filter((light) => light.kind === "furnace");
    const scoutRig = RC.render.rigs.scout;
    const rifleRig = RC.render.rigs.rifle;
    const scoutInstance = createRigInstance(scoutRig.rig);
    const rifleInstance = createRigInstance(rifleRig.rig);
    const debris = createDebrisField();
    const scoutColor = hexToRgb(V1.scoutColor);
    const ray = {};
    const root = mat4.create();
    const tracerMatrix = mat4.create();
    const point = new Float32Array(3);
    const tracers = [];
    const flashes = [];
    let time = 0;

    const player = { x: 8.6, y: 2.2, angle: 0.14, cooldown: 0, heat: 0, muzzleFlash: 0 };
    const camera = {
      bobPhase: 0,
      bobAmount: 0,
      roll: 0,
      shake: 0,
      pitch: { x: 0, v: 0 },
      yawRate: 0,
    };
    const gun = { kick: { x: 0, v: 0 }, climb: { x: 0, v: 0 }, twist: { x: 0, v: 0 }, swayX: 0, swayY: 0 };
    const scout = {
      x: SCOUT_PATH[0][0],
      y: SCOUT_PATH[0][1],
      angle: 0,
      health: V1.scoutHealth,
      state: "cast",
      timer: 0,
      waypoint: 1,
      gait: 0,
      walk: 0,
      raise: 0,
      lunge: 0,
      flash: 0,
      nextAttackAt: 4,
      flinchPitch: { x: 0, v: 0 },
      flinchYaw: { x: 0, v: 0 },
    };
    const scoutStyle = {
      colors: {
        armor: scoutColor.map((c) => c * 0.62),
        frame: [0.1, 0.095, 0.115],
        steel: [0.36, 0.35, 0.38],
        glow: scoutColor,
        blade: [0.9, 0.87, 0.82],
      },
      channels: { base: 1, eye: 1 },
      flash: 0,
      rim: 0.2,
      heat: 0,
    };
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

    function movePlayer(dt) {
      const keys = input.keys;
      const move = (keys.has("KeyW") || keys.has("ArrowUp") ? 1 : 0) - (keys.has("KeyS") ? 1 : 0);
      const strafe = (keys.has("KeyD") ? 1 : 0) - (keys.has("KeyA") ? 1 : 0);
      const turn =
        (keys.has("KeyE") || keys.has("ArrowRight") ? 1 : 0) - (keys.has("KeyQ") || keys.has("ArrowLeft") ? 1 : 0);
      const turned = input.mouseDelta * V1.mouseTurn + turn * dt * V1.keyTurn;
      input.mouseDelta = 0;
      player.angle = normalizeAngle(player.angle + turned);
      camera.yawRate = damp(camera.yawRate, dt > 0 ? turned / dt : 0, 18, dt);

      const fx = Math.cos(player.angle);
      const fy = Math.sin(player.angle);
      const dx = fx * move - fy * strafe;
      const dy = fy * move + fx * strafe;
      const magnitude = Math.hypot(dx, dy) || 1;
      const stepX = (dx / magnitude) * V1.moveSpeed * dt;
      const stepY = (dy / magnitude) * V1.moveSpeed * dt;
      const fromX = player.x;
      const fromY = player.y;
      if (canOccupyPoint(grid, player.x + stepX, player.y, V1.playerRadius)) {
        player.x += stepX;
      }
      if (canOccupyPoint(grid, player.x, player.y + stepY, V1.playerRadius)) {
        player.y += stepY;
      }
      const travelled = Math.hypot(player.x - fromX, player.y - fromY);
      const moving = travelled > 0.0004 ? 1 : 0;
      camera.bobPhase += (travelled / 0.8) * Math.PI;
      camera.bobAmount = damp(camera.bobAmount, moving, 10, dt);
      camera.roll = damp(camera.roll, -strafe * moving * 0.012, 8, dt);
    }

    function spawnSparks(system, x, y, z, color, count, speed, dirX, dirY, dirZ) {
      for (let i = 0; i < count; i += 1) {
        system.spawn({
          x,
          y,
          z,
          vx: dirX * speed * rng.range(0.3, 1) + rng.range(-1, 1) * speed * 0.45,
          vy: dirY * speed * rng.range(0.3, 1) + rng.range(-0.4, 1) * speed * 0.45,
          vz: dirZ * speed * rng.range(0.3, 1) + rng.range(-1, 1) * speed * 0.45,
          life: rng.range(0.18, 0.5),
          size: rng.range(0.008, 0.016),
          color,
          intensity: rng.range(3, 7),
          gravity: 5,
          drag: 1.6,
          stretch: 0.035,
        });
      }
    }

    function muzzleWorld() {
      const m = rifleInstance.world[rifleRig.rig.index.get("gun")];
      mat4.transformPoint(point, m, rifleRig.muzzle[0], rifleRig.muzzle[1], rifleRig.muzzle[2]);
      return renderer.viewmodelToScene(point, point[0], point[1], point[2]);
    }

    function scoutAlive() {
      return scout.state !== "dead" && scout.state !== "cast";
    }

    function killScout(shotAngle) {
      scout.state = "dead";
      scout.timer = 0;
      debris.shatter(scoutInstance, scoutStyle, rng, {
        x: scout.x,
        z: scout.y,
        pushX: Math.cos(shotAngle) * 1.6,
        pushZ: Math.sin(shotAngle) * 1.6,
        force: 1,
      });
      spawnSparks(renderer.worldParticles, scout.x, 0.6, scout.y, scoutColor, 26, 3.4, 0, 0.4, 0);
      spawnSparks(renderer.worldParticles, scout.x, 0.5, scout.y, EMBER, 18, 2.6, 0, 0.6, 0);
      flashes.push({ x: scout.x, y: 0.6, z: scout.y, color: scoutColor.map((c) => c * 7), radius: 5, life: 0.32, age: 0 });
      camera.shake = Math.min(0.2, camera.shake + 0.06);
    }

    function fire() {
      player.cooldown = V1.rifleCycle;
      player.muzzleFlash = V1.rifleMuzzleFlash;
      player.heat = Math.min(1, player.heat + 0.24);
      camera.shake = Math.min(0.2, camera.shake + V1.rifleScreenShake);
      camera.pitch.v += 0.5;
      gun.kick.v += 1.35;
      gun.climb.v += 2.3;
      gun.twist.v += rng.range(-1.1, 1.1);

      const aim = player.angle + rng.range(-V1.rifleSpread, V1.rifleSpread);
      castRay(grid, player.x, player.y, aim, V1.maxViewDistance, ray);
      let impactX = player.x + Math.cos(aim) * Math.max(ray.distance - 0.06, 0.1);
      let impactZ = player.y + Math.sin(aim) * Math.max(ray.distance - 0.06, 0.1);
      let impactColor = [1.0, 0.71, 0.39];
      let hitScout = false;

      if (scoutAlive()) {
        const dist = Math.hypot(scout.x - player.x, scout.y - player.y);
        const gap = Math.abs(normalizeAngle(Math.atan2(scout.y - player.y, scout.x - player.x) - aim));
        if (dist <= ray.distance + 0.3 && gap <= Math.atan2(V1.scoutSize * 1.25, dist)) {
          hitScout = true;
          impactX = scout.x - Math.cos(aim) * 0.2;
          impactZ = scout.y - Math.sin(aim) * 0.2;
          impactColor = scoutColor;
          scout.health -= V1.rifleDamage;
          scout.flash = V1.enemyFlash;
          scout.flinchPitch.v += 7;
          scout.flinchYaw.v += rng.range(-6, 6);
          if (scout.health <= 0) {
            killScout(aim);
          }
        }
      }

      const muzzle = muzzleWorld();
      tracers.push({ ax: muzzle[0], ay: muzzle[1], az: muzzle[2], bx: impactX, by: AIM_HEIGHT, bz: impactZ, age: 0 });
      const back = hitScout ? 0 : 1;
      spawnSparks(
        renderer.worldParticles, impactX, AIM_HEIGHT, impactZ, impactColor, hitScout ? 9 : 7, 2.4,
        -Math.cos(aim) * back, 0.3, -Math.sin(aim) * back,
      );
      flashes.push({ x: impactX, y: AIM_HEIGHT, z: impactZ, color: impactColor.map((c) => c * 3.2), radius: 2.6, life: 0.14, age: 0 });

      const fx = Math.cos(player.angle);
      const fz = Math.sin(player.angle);
      renderer.viewParticles.spawn({
        x: muzzle[0], y: muzzle[1], z: muzzle[2], life: 0.07, size: 0.07, color: [1.0, 0.72, 0.36], intensity: 5,
      });
      spawnSparks(renderer.viewParticles, muzzle[0], muzzle[1], muzzle[2], [1.0, 0.7, 0.3], 6, 2.2, fx, 0.1, fz);
    }

    function updateScout(dt) {
      scout.timer += dt;
      scout.flash = Math.max(0, scout.flash - dt);
      stepSpring(scout.flinchPitch, 0, 240, 17, dt);
      stepSpring(scout.flinchYaw, 0, 240, 17, dt);
      const toPlayer = Math.atan2(player.y - scout.y, player.x - scout.x);
      const turnToward = (target, rate) => {
        scout.angle += clamp(normalizeAngle(target - scout.angle), -rate * dt, rate * dt);
      };

      if (scout.state === "dead") {
        if (scout.timer >= SCOUT_RESPAWN) {
          scout.state = "cast";
          scout.timer = 0;
          scout.health = V1.scoutHealth;
          scout.x = SCOUT_PATH[0][0];
          scout.y = SCOUT_PATH[0][1];
          scout.waypoint = 1;
          scout.angle = 0;
          scout.nextAttackAt = time + 4;
          spawnSparks(renderer.worldParticles, scout.x, 0.1, scout.y, EMBER, 22, 1.6, 0, 1, 0);
        }
        return;
      }
      if (scout.state === "cast") {
        scout.walk = 0;
        if (scout.timer >= SCOUT_CAST) {
          scout.state = "walk";
        }
        return;
      }
      if (scout.state === "walk") {
        const [tx, ty] = SCOUT_PATH[scout.waypoint];
        const dx = tx - scout.x;
        const dy = ty - scout.y;
        const dist = Math.hypot(dx, dy);
        if (dist < 0.08) {
          scout.waypoint = (scout.waypoint + 1) % SCOUT_PATH.length;
        } else {
          turnToward(Math.atan2(dy, dx), 7);
          const step = Math.min(dist, V1.scoutSpeed * dt);
          scout.x += Math.cos(scout.angle) * step;
          scout.y += Math.sin(scout.angle) * step;
          scout.gait += (step / 0.44) * Math.PI;
        }
        scout.walk = damp(scout.walk, 1, 10, dt);
        scout.raise = damp(scout.raise, 0, 12, dt);
        scout.lunge = damp(scout.lunge, 0, 12, dt);
        if (time >= scout.nextAttackAt) {
          scout.state = "windup";
          scout.timer = 0;
        }
        return;
      }

      scout.walk = damp(scout.walk, 0, 14, dt);
      if (scout.state === "windup") {
        turnToward(toPlayer, 9);
        scout.raise = smoothstep(0, 1, scout.timer / SCOUT_WINDUP);
        if (scout.timer >= SCOUT_WINDUP) {
          scout.state = "strike";
          scout.timer = 0;
        }
      } else if (scout.state === "strike") {
        const k = clamp(scout.timer / SCOUT_STRIKE, 0, 1);
        scout.raise = 1 - k * k;
        scout.lunge = 1 - (1 - k) * (1 - k);
        if (scout.timer >= SCOUT_STRIKE) {
          scout.state = "recover";
          scout.timer = 0;
        }
      } else if (scout.state === "recover") {
        scout.raise = 0;
        scout.lunge = 1 - smoothstep(0, 1, scout.timer / V1.scoutRecovery);
        if (scout.timer >= V1.scoutRecovery) {
          scout.state = "walk";
          scout.nextAttackAt = time + 4.5;
        }
      }
    }

    function drawScout() {
      if (scout.state === "dead") {
        return;
      }
      const cast = scout.state === "cast" ? clamp(scout.timer / SCOUT_CAST, 0, 1) : 1;
      const rise = 1 - (1 - cast) * (1 - cast);
      scoutRig.animate(scoutInstance, {
        time,
        gait: scout.gait,
        walk: scout.walk,
        raise: scout.raise,
        lunge: scout.lunge,
        flinchPitch: scout.flinchPitch.x,
        flinchYaw: scout.flinchYaw.x,
      });
      mat4.identity(root);
      mat4.translate(root, root, scout.x, -0.35 * (1 - rise), scout.y);
      mat4.rotateY(root, root, -scout.angle);
      mat4.scale(root, root, 1, 0.25 + 0.75 * rise, 1);
      updateRig(scoutInstance, root);

      const flicker = 0.9 + 0.1 * Math.sin(time * 31) * Math.sin(time * 7.3);
      scoutStyle.channels.base = 1 + scout.raise * 0.5;
      scoutStyle.channels.eye = (0.8 + scout.raise * 1.8) * flicker;
      scoutStyle.flash = Math.sqrt(clamp(scout.flash / V1.enemyFlash, 0, 1)) * 0.7;
      scoutStyle.heat = (1 - cast) * (1 - cast);
      emitRig(scoutInstance, renderer.worldBatch, scoutStyle);
      renderer.shadows.add(scout.x, scout.y, 0.46, 0.6 * rise);

      const head = scoutInstance.world[scoutRig.rig.index.get(scoutRig.eyeJoint)];
      mat4.transformPoint(point, head, 0.32, 0, 0);
      const glow = 0.16 + scout.raise * 0.7 + (1 - cast) * 2;
      renderer.addLight(point[0], point[1], point[2], scoutColor.map((c) => c * glow), 1.9);
      if (cast < 1) {
        renderer.addLight(scout.x, 0.25, scout.y, EMBER.map((c) => c * 6 * (1 - cast)), 3.2);
      }
    }

    function drawTracers(dt) {
      for (let i = tracers.length - 1; i >= 0; i -= 1) {
        const tracer = tracers[i];
        tracer.age += dt;
        if (tracer.age > 0.07) {
          tracers.splice(i, 1);
          continue;
        }
        const dx = tracer.bx - tracer.ax;
        const dy = tracer.by - tracer.ay;
        const dz = tracer.bz - tracer.az;
        const length = Math.hypot(dx, dy, dz);
        if (length < 0.3) {
          continue;
        }
        const width = 0.012 * (1 - tracer.age / 0.07);
        const ux = dx / length, uy = dy / length, uz = dz / length;
        // Side and up vectors perpendicular to a near-horizontal shot direction.
        const sx = -uz, sz = ux;
        const side = Math.hypot(sx, sz) || 1;
        const m = tracerMatrix;
        m.set([
          dx, dy, dz, 0,
          ((-ux * uy) / side) * width, side * width, ((-uz * uy) / side) * width, 0,
          (sx / side) * width, 0, (sz / side) * width, 0,
          tracer.ax + dx / 2, tracer.ay + dy / 2, tracer.az + dz / 2, 1,
        ]);
        renderer.worldBatch.add(SHAPES.cube, m, [1.0, 0.86, 0.6], 2.2 * (1 - tracer.age / 0.07), 0, 0, 0);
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
        renderer.addLight(flash.x, flash.y, flash.z, flash.color.map((c) => c * k * k), flash.radius);
      }
    }

    function drawFurnaces(dt) {
      for (const furnace of furnaces) {
        const dist = Math.hypot(furnace.x - player.x, furnace.y - player.y);
        if (dist > 12) {
          continue;
        }
        const flicker =
          0.55 + 0.25 * Math.sin(time * 9.1 + furnace.x * 3.7) + 0.2 * Math.sin(time * 23.3 + furnace.y * 5.1);
        renderer.addLight(furnace.x, furnace.height, furnace.y, [1.5 * flicker, 0.5 * flicker, 0.12 * flicker], 2.6);
        if (rng.next() < dt * 5) {
          renderer.worldParticles.spawn({
            x: furnace.x + rng.range(-0.25, 0.25),
            y: rng.range(0.15, 0.6),
            z: furnace.y + rng.range(-0.25, 0.25),
            vx: furnace.dirX * rng.range(0.05, 0.3) + rng.range(-0.08, 0.08),
            vy: rng.range(0.12, 0.42),
            vz: furnace.dirY * rng.range(0.05, 0.3) + rng.range(-0.08, 0.08),
            life: rng.range(1.6, 3.6),
            size: rng.range(0.006, 0.013),
            color: EMBER,
            intensity: rng.range(2, 6),
            gravity: -0.06,
            drag: 0.5,
            stretch: 0.02,
          });
        }
      }
    }

    function update(dt) {
      time += dt;
      movePlayer(dt);
      player.cooldown = Math.max(0, player.cooldown - dt);
      player.muzzleFlash = Math.max(0, player.muzzleFlash - dt);
      player.heat = Math.max(0, player.heat - dt * 0.45);
      camera.shake = Math.max(0, camera.shake - dt * 0.9);
      stepSpring(camera.pitch, 0, 200, 20, dt);
      stepSpring(gun.kick, 0, 260, 22, dt);
      stepSpring(gun.climb, 0, 230, 19, dt);
      stepSpring(gun.twist, 0, 210, 16, dt);
      gun.swayX = damp(gun.swayX, clamp(-camera.yawRate * 0.0035, -0.014, 0.014), 9, dt);

      if (input.fireQueued > 0) {
        input.fireQueued = 0;
        if (player.cooldown <= 0) {
          fire();
        }
      }
      updateScout(dt);
      debris.update(dt);
      renderer.worldParticles.update(dt);
      renderer.viewParticles.update(dt);
      return dt;
    }

    function render(dt) {
      const shakeX = (rng.next() - 0.5) * camera.shake * 0.05;
      const shakeY = (rng.next() - 0.5) * camera.shake * 0.05;
      renderer.setCamera({
        x: player.x + shakeX,
        y: EYE_HEIGHT - Math.abs(Math.sin(camera.bobPhase)) * 0.02 * camera.bobAmount + shakeY,
        z: player.y + shakeX,
        yaw: player.angle,
        pitch: camera.pitch.x,
        roll: camera.roll + Math.sin(camera.bobPhase) * 0.004 * camera.bobAmount,
      });

      rifleRig.animate(rifleInstance, {
        time,
        bobPhase: camera.bobPhase,
        bobAmount: camera.bobAmount,
        swayX: gun.swayX,
        swayY: gun.swayY,
        kick: gun.kick.x,
        climb: gun.climb.x,
        twist: gun.twist.x,
      });
      updateRig(rifleInstance, renderer.cameraWorld);
      const ready = player.cooldown > 0 ? 0.15 + 0.6 * (1 - player.cooldown / V1.rifleCycle) : 1;
      rifleStyle.channels.heat = player.heat * player.heat * 1.4;
      rifleStyle.channels.charge = ready;
      emitRig(rifleInstance, renderer.viewBatch, rifleStyle);

      if (player.muzzleFlash > 0) {
        const k = player.muzzleFlash / V1.rifleMuzzleFlash;
        const muzzle = muzzleWorld();
        renderer.addLight(muzzle[0], muzzle[1], muzzle[2], MUZZLE_LIGHT.map((c) => c * k * k), 6);
      }

      drawScout();
      debris.emit(renderer.worldBatch);
      drawTracers(dt);
      drawFlashes(dt);
      drawFurnaces(dt);

      return renderer.render({ time, flash: [0, 0, 0, 0], chromatic: camera.shake * 0.25 });
    }

    return { update, render, player, scout, camera, grid, decor };
  }

  RC.slice = { createSlice };
})();
