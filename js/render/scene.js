(function () {
  "use strict";
  const RC = globalThis.RC;
  const { clamp, lerp, damp, stepSpring } = RC.core.math;
  const { rgb, fx, createDraw } = RC.render.draw;
  const { FEEL, createViewmodel } = RC.render.viewmodel;

  // Draws the simulation: owns the camera and the arena, and hands enemies, props and the
  // weapon to their own presenters.

  const EYE_HEIGHT = RC.data.v3.VIEW_RULES.eye;
  // A frag is felt in the view out to this many cells.
  const BLAST_FELT = 13;
  const AIM_HEIGHT = 0.56;
  const HIT_FLASH = 0.28;
  // Where the eye ends up when the frame dies: lower, nose down, fallen to one side.
  const SLUMP_DROP = 0.34;
  const SLUMP_PITCH = 0.2;
  const SLUMP_ROLL = 0.38;
  // What is left of the site's fixed lighting in a blackout.
  const BLACKOUT_LIGHT = 0.05;
  const { DISTRICTS, OVERHEAD_RULES } = RC.data.v3;
  // How far a shake of 1 moves the overhead lens, in cells.
  const OVERHEAD_SHAKE = 0.25;

  // death: the death sequence's clock (js/ui/death.js): { active, fall, derez, black }.
  function createScene(renderer, sim, feedback, death) {
    const draw = createDraw(renderer);
    const world = RC.render.createWorld(renderer, sim, draw);
    const actors = RC.render.actors.createActors(renderer, sim, draw);
    const props = RC.render.createProps(renderer, sim, draw, actors);
    const viewmodel = createViewmodel(renderer, sim, draw);
    const figure = RC.render.createFigure(renderer, sim, draw);
    const impacts = RC.render.createImpacts(renderer, sim, draw, () => (sim.overhead ? figure.muzzleWorld() : viewmodel.muzzleWorld()), feedback);
    const showcase = RC.render.createShowcase(renderer);

    let time = 0;
    let hitFlash = 0;

    const prevPlayer = { x: 0, y: 0 };
    const camera = {
      bobPhase: 0, bobAmount: 0, roll: 0, pitch: { x: 0, v: 0 }, jolt: { x: 0, v: 0 }, yawRate: 0, lastX: 0, lastY: 0, lastYaw: 0,
    };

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

    sim.on("runReset", () => {
      impacts.reset();
      draw.reset();
      actors.reset();
      props.reset();
      viewmodel.reset();
      figure.reset();
      feedback.reset();
      hitFlash = 0;
    });
    sim.on("runEnded", () => {
      feedback.reset();
      if (sim.overhead) {
        figure.shatter();
      } else {
        viewmodel.shatter();
      }
      draw.shake(0.06, 0.55);
      hitFlash = HIT_FLASH * 2.5;
    });
    sim.on("arenaChanged", ({ reason, offsetX, offsetY }) => {
      if (reason === "stage") {
        snapPlayer();
        impacts.shift(offsetX, offsetY);
      }
    });

    sim.on("shotFired", ({ weaponId }) => {
      const feel = FEEL[weaponId];
      draw.shake(feel.shake, feel.shakeCap);
      camera.pitch.v += feel.pitch;
    });

    // The view goes with each katana cut: [roll, pitch, shake]. The fourth is the one that breaks it.
    const KATANA_VIEW = [null, [-0.55, 0.15, 0.014], [0.6, 0.15, 0.018], [-0.5, 0.6, 0.03], [1.2, -0.5, 0.06]];
    sim.on("katanaCut", ({ number }) => {
      const [roll, pitch, shake] = KATANA_VIEW[number];
      camera.jolt.v += roll;
      camera.pitch.v += pitch;
      draw.shake(shake, 0.34);
    });

    // A frag throws the view: a kick up and a roll, and a shake, all less with distance.
    sim.on("grenadeBurst", ({ grenade }) => {
      const { player } = sim.state;
      const near = clamp(1 - Math.hypot(grenade.x - player.x, grenade.y - player.y) / BLAST_FELT, 0, 1);
      if (grenade.type !== "frag" || near === 0) {
        return;
      }
      draw.shake(1.4 * near, 1.8);
      camera.pitch.v -= 2.2 * near;
      camera.jolt.v += (Math.random() < 0.5 ? -1 : 1) * 2.4 * near;
    });

    // The view rolls with the hook.
    sim.on("meleeSwing", () => {
      draw.shake(0.012, 0.24);
      camera.jolt.v += 0.5;
      camera.pitch.v -= 0.1;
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
        const toward = Math.atan2(source.y - player.y, source.x - player.x);
        feedback.damageIndicator(toward);
        // The frame rocks away from the blow.
        camera.jolt.v += Math.sin(toward - player.angle) * Math.min(amount, 24) * 0.012;
      }
    });

    const MARK_SIDES = ["left", "right", "bottom", "top"];
    const marks = Object.fromEntries(MARK_SIDES.map((side) => [side, { level: 0, urgent: false }]));
    const markPoint = [0, 0, 0];
    function raiseMark(side, level, urgent) {
      marks[side].level = Math.max(marks[side].level, level);
      marks[side].urgent = marks[side].urgent || urgent;
    }

    // The marks at the picture's edges. In the frame's own view the sim's sides are the
    // picture's, with what is behind marked at the bottom. Seen from overhead a threat is marked
    // on the edge it is off, and one on the picture needs no mark.
    function readMarks(overhead) {
      for (const side of MARK_SIDES) {
        marks[side].level = 0;
        marks[side].urgent = false;
      }
      const { edges, threats } = sim.state;
      if (!overhead) {
        raiseMark("left", edges.left.level, edges.left.urgent);
        raiseMark("right", edges.right.level, edges.right.urgent);
        raiseMark("bottom", edges.behind.level, edges.behind.urgent);
        return marks;
      }
      for (const { at, level, urgent } of threats) {
        renderer.projectToScreen(markPoint, at.x, OVERHEAD_RULES.aimHeight, at.y);
        const [across, up] = markPoint;
        if (Math.abs(across) <= 1 && Math.abs(up) <= 1) {
          continue;
        }
        raiseMark(Math.abs(across) >= Math.abs(up) ? (across > 0 ? "right" : "left") : up > 0 ? "top" : "bottom", level, urgent);
      }
      return marks;
    }

    function updateCamera(dt, alpha, live) {
      const state = sim.state;
      const player = state.player;
      const x = lerp(prevPlayer.x, player.x, alpha);
      const y = lerp(prevPlayer.y, player.y, alpha);
      // Mouse turn not yet consumed by a sim step is shown at once, so aim never lags a frame.
      const yaw = player.angle + (live ? sim.pendingTurn() : 0);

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
      stepSpring(camera.jolt, 0, 150, 14, dt);
      const shake = draw.shakeAmount;
      const shakeX = (Math.random() - 0.5) * shake * 0.05;
      const shakeY = (Math.random() - 0.5) * shake * 0.05;
      renderer.setCamera({
        x: x + shakeX,
        y: EYE_HEIGHT - Math.abs(Math.sin(camera.bobPhase)) * 0.02 * camera.bobAmount + shakeY - death.fall * SLUMP_DROP,
        z: y + shakeX,
        yaw,
        pitch: camera.pitch.x - death.fall * SLUMP_PITCH,
        roll: camera.roll + camera.jolt.x + Math.sin(camera.bobPhase) * 0.004 * camera.bobAmount + death.fall * SLUMP_ROLL,
      });
    }

    // Behind the menus the view only looks slowly from side to side.
    // The picture's look in first person, kept to go back to, and the look the overhead view
    // takes in its place: its own lens, fog measured from the player, walls cut open round it.
    const EYE_LOOK = { fogDensity: renderer.look.fogDensity, chromatic: renderer.look.chromatic };
    const playerAt = new Float32Array(3);
    function lookFrom(overhead, x = 0, z = 0) {
      const { look } = renderer;
      playerAt[0] = x;
      playerAt[1] = OVERHEAD_RULES.aimHeight;
      playerAt[2] = z;
      renderer.setLens(overhead ? OVERHEAD_RULES.fov : undefined);
      look.fogDensity = overhead ? OVERHEAD_RULES.fogDensity : EYE_LOOK.fogDensity;
      look.chromatic = overhead ? OVERHEAD_RULES.chromatic : EYE_LOOK.chromatic;
      look.voidColor = overhead ? OVERHEAD_RULES.voidColor : null;
      look.fogFrom = overhead ? playerAt : null;
      look.ghostLine = OVERHEAD_RULES.ghost.line;
      look.cut.radius = overhead ? OVERHEAD_RULES.cutRadius : 0;
      look.cut.x = x;
      look.cut.y = OVERHEAD_RULES.aimHeight;
      look.cut.z = z;
    }

    // The overhead view: the lens hangs over the player and follows it exactly, and the player
    // is a figure on the floor.
    function overheadCamera(dt, alpha, live) {
      const { player } = sim.state;
      const x = lerp(prevPlayer.x, player.x, alpha);
      const y = lerp(prevPlayer.y, player.y, alpha);
      const { pitch, yaw, distance, aimHeight } = OVERHEAD_RULES;
      const level = Math.cos(pitch) * distance;
      const shake = draw.shakeAmount * OVERHEAD_SHAKE;
      const shakeX = (Math.random() - 0.5) * shake;
      const shakeY = (Math.random() - 0.5) * shake;
      lookFrom(true, x, y);
      renderer.setCamera({
        x: x - Math.cos(yaw) * level + shakeX,
        y: aimHeight + Math.sin(pitch) * distance + shakeY,
        z: y - Math.sin(yaw) * level + shakeX,
        yaw,
        pitch: -pitch,
        roll: 0,
      });
      if (api.figureShown) {
        figure.draw(dt, time, x, y, player.angle + (live ? sim.pendingTurn() : 0));
      }
    }

    function menuCamera(x, y, yaw) {
      renderer.setCamera({ x, y: EYE_HEIGHT, z: y, yaw: yaw + Math.sin(time * 0.11) * 0.42, pitch: 0, roll: 0 });
    }

    // frameDt: real seconds since the last frame. alpha: how far between the last two sim steps.
    function frame(frameDt, alpha) {
      const state = sim.state;
      const live = state.running && !state.paused;
      // Effects run on sim time, so they freeze with the sim (pause, refit) as v1's did.
      const dt = live ? frameDt : 0;
      // While the frame dies the world stands still, but what falls from its hands, the shake
      // and the flash of the killing hit still move.
      const ownDt = death.active ? frameDt : dt;
      time += frameDt;
      const hasArena = world.hasArena;

      // Back at the menus after a run: the last arena stays as the backdrop, without the weapon.
      const menu = !state.running && state.overlayMode !== "gameover";
      if (hasArena) {
        const blend = live ? alpha : 1;
        draw.update(ownDt);
        if (menu) {
          lookFrom(false);
          menuCamera(state.player.x, state.player.y, state.player.angle);
        } else if (sim.overhead) {
          overheadCamera(ownDt, blend, live);
        } else {
          lookFrom(false);
          updateCamera(ownDt, blend, live);
          if (api.weaponShown) {
            viewmodel.draw(ownDt, time, camera);
          }
        }
        actors.draw(dt, blend, time);
        props.draw(dt, blend, time);
        impacts.draw(dt);
      } else {
        lookFrom(false);
        menuCamera(world.BACKDROP_VIEW.x, world.BACKDROP_VIEW.y, 0.14);
      }
      if (showcase.active) {
        showcase.draw(frameDt);
      }
      // The air is the district's the eye is in, and changes over a moment on the way through a door.
      const air = DISTRICTS[hasArena && state.running ? sim.zoneAt(state.player.x, state.player.y) : 0].look;
      for (let channel = 0; channel < 3; channel += 1) {
        renderer.look.ambient[channel] = damp(renderer.look.ambient[channel], air.ambient[channel], 2.4, frameDt);
        renderer.look.fogColor[channel] = damp(renderer.look.fogColor[channel], air.fog[channel], 2.4, frameDt);
      }
      // A blackout takes the site's lights down over a moment, and gives them back the same way.
      const blackout = state.running && state.twists.active.includes("blackout");
      renderer.look.siteLight = damp(renderer.look.siteLight, blackout ? BLACKOUT_LIGHT : 1, 3.2, frameDt);
      world.draw(dt, frameDt, time);
      renderer.worldParticles.update(hasArena ? dt : frameDt);
      renderer.viewParticles.update(dt);

      hitFlash = Math.max(0, hitFlash - ownDt * 1.8);
      // Seen from overhead, "ahead" for the marks of a hit is up the picture.
      const overhead = sim.overhead && hasArena && !menu;
      feedback.update(dt, {
        project: renderer.projectToScreen,
        playerAngle: overhead ? OVERHEAD_RULES.yaw : state.player.angle,
        spread: viewmodel.spread,
        visible: live,
        marks: readMarks(overhead),
      });

      return renderer.render({
        time,
        flash: [1, 0.38, 0.38, (hitFlash / HIT_FLASH) * 0.16],
        chromatic: draw.shakeAmount * 0.25,
        derez: death.derez,
        black: death.black,
      });
    }

    // weaponShown: the Archive's district pictures are taken with the weapon out of the view.
    // ghostOf(enemy): how far a hostile shows through walls in the overhead view, for dev tools.
    // figureShown: dev/runs/iso.js draws a frame without the figure, to find what of it a wall hides.
    const api = { beforeStep, frame, showcase: showcase.set, weaponShown: true, figureShown: true, ghostOf: actors.ghostOf };
    return api;
  }

  RC.render.createScene = createScene;
})();
