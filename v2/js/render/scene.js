(function () {
  "use strict";
  const RC = globalThis.RC;
  const { lerp, damp, stepSpring } = RC.core.math;
  const { planDecor } = RC.render.worldmesh;
  const { rgb, scaled, fx, createDraw } = RC.render.draw;
  const { FEEL, createViewmodel } = RC.render.viewmodel;
  const { TUNING } = RC.data.constants;

  // Draws the simulation: owns the camera and the arena, and hands enemies, props and the
  // weapon to their own presenters.

  const EYE_HEIGHT = 0.6;
  const AIM_HEIGHT = 0.56;
  const HIT_FLASH = 0.28;
  const EMBER = [1.0, 0.42, 0.1];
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

  function createScene(renderer, sim, feedback) {
    const backdrop = RC.core.grid.gridFromRows(BACKDROP_ROWS);
    const draw = createDraw(renderer);
    const actors = RC.render.actors.createActors(renderer, sim, draw);
    const props = RC.render.createProps(renderer, sim, draw, actors);
    const viewmodel = createViewmodel(renderer, sim, draw);

    let time = 0;
    let worldSeed = 20261208;
    let worldDirty = true;
    let hasArena = false;
    let furnaces = [];
    let hitFlash = 0;

    const prevPlayer = { x: 0, y: 0 };
    const tracers = [];
    const camera = { bobPhase: 0, bobAmount: 0, roll: 0, pitch: { x: 0, v: 0 }, yawRate: 0, lastX: 0, lastY: 0, lastYaw: 0 };

    function snapPlayer() {
      prevPlayer.x = sim.state.player.x;
      prevPlayer.y = sim.state.player.y;
      camera.lastX = prevPlayer.x;
      camera.lastY = prevPlayer.y;
    }

    // Called before every sim step so positions can be drawn between steps.
    function beforeStep() {
      prevPlayer.x = sim.state.player.x;
      prevPlayer.y = sim.state.player.y;
      actors.beforeStep();
      props.beforeStep();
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

    sim.on("runReset", () => {
      tracers.length = 0;
      draw.reset();
      actors.reset();
      props.reset();
      viewmodel.reset();
      feedback.reset();
      worldSeed = Math.floor(Math.random() * 0x7fffffff);
      hitFlash = 0;
    });
    sim.on("arenaChanged", ({ reason }) => {
      hasArena = true;
      worldDirty = true;
      if (reason === "stage") {
        snapPlayer();
        tracers.length = 0;
      }
    });

    sim.on("shotFired", ({ weaponId }) => {
      const feel = FEEL[weaponId];
      draw.shake(feel.shake, feel.shakeCap);
      camera.pitch.v += feel.pitch;
    });

    sim.on("meleeSwing", () => draw.shake(0.038, 0.24));

    sim.on("shotTrace", ({ x, y, options }) => {
      if (options.hit) {
        feedback.hitConfirm(Boolean(options.kill));
      }
      const impact = rgb(options.impactColor ?? options.color ?? "#ffdca8");
      draw.flash(x, AIM_HEIGHT, y, scaled(impact, 3.2), 2.6, 0.14);
      if (options.weaponId === "melee") {
        return;
      }
      const muzzle = viewmodel.muzzleWorld();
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
      draw.shake(amount * 0.008, 0.3);
      hitFlash = HIT_FLASH;
      if (source) {
        feedback.damageIndicator(Math.atan2(source.y - player.y, source.x - player.x));
      }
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

      stepSpring(camera.pitch, 0, 200, 20, dt);
      const shake = draw.shakeAmount;
      const shakeX = (Math.random() - 0.5) * shake * 0.05;
      const shakeY = (Math.random() - 0.5) * shake * 0.05;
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

    function drawTracers(dt) {
      for (let i = tracers.length - 1; i >= 0; i -= 1) {
        const tracer = tracers[i];
        tracer.age += dt;
        if (tracer.age > tracer.life) {
          tracers.splice(i, 1);
          continue;
        }
        const k = 1 - tracer.age / tracer.life;
        draw.beam(tracer.ax, tracer.ay, tracer.az, tracer.bx, tracer.by, tracer.bz, tracer.width * k, tracer.color, 2.2 * k);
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
        const blend = live ? alpha : 1;
        draw.update(dt);
        updateCamera(dt, blend, live);
        viewmodel.draw(dt, time, camera);
        actors.draw(dt, blend, time);
        props.draw(dt, blend, time);
        drawTracers(dt);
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
        spread: viewmodel.spread,
        visible: live,
      });

      return renderer.render({
        time,
        flash: [1, 0.38, 0.38, (hitFlash / HIT_FLASH) * 0.16],
        chromatic: draw.shakeAmount * 0.25,
      });
    }

    return { beforeStep, frame };
  }

  RC.render.createScene = createScene;
})();
