(function () {
  "use strict";
  const RC = globalThis.RC;
  const { clamp, lerp, damp, smoothstep, normalizeAngle, createSpring, stepSpring } = RC.core.math;
  const { rgb, fx, createDraw } = RC.render.draw;
  const { FEEL, createViewmodel } = RC.render.viewmodel;

  // Draws the simulation: owns the camera and the arena, and hands enemies, props and the
  // weapon to their own presenters.

  const EYE_HEIGHT = RC.data.v3.VIEW_RULES.eye;
  // A frag is felt in the view out to this many cells.
  const BLAST_FELT = 13;
  const AIM_HEIGHT = 0.56;
  const HIT_FLASH = 0.28;
  // Being hurt is shown by its weight: 0 for a blow of `from` of full health or less, 1 for one of
  // `full` or more. The bands that point at it last longer and stand deeper the heavier it is
  // (ui/feedback.js); the red wash runs from `graze` of the full wash to all of it, and the view
  // is rocked from once to `rock` times as much. Hurt with nothing to point at (burning ground)
  // washes by `burn` of the full wash at the least. A blow within `again` seconds of the last
  // adds its direction and no more.
  const HURT = { from: 0.05, full: 0.2, rock: 1.5, graze: 0.2, burn: 0.4, again: 0.15 };
  // Where the eye ends up when the frame dies: lower, nose down, fallen to one side.
  const SLUMP_DROP = 0.34;
  const SLUMP_PITCH = 0.2;
  const SLUMP_ROLL = 0.38;
  // As it falls the eye turns toward what broke the frame, by this much at the most (radians):
  // about 190 degrees a second at its quickest, as the dying view turns in the first shooters.
  const SLUMP_TURN = 2;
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
    const showcase = RC.render.createShowcase(renderer, (id) => bosses.portrait(id));

    let time = 0;
    let hitFlash = 0;
    // How far the dying eye turns from the way the frame faced, toward what broke it.
    let slumpTurn = 0;
    // When the frame was last hurt, by the sim's clock.
    let hurtAt = -1;

    const prevPlayer = { x: 0, y: 0 };
    const camera = {
      bobPhase: 0, bobAmount: 0, roll: 0, pitch: createSpring(), jolt: createSpring(), yawRate: 0, lastX: 0, lastY: 0, lastYaw: 0,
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
      slumpTurn = 0;
      impacts.reset();
      draw.reset();
      actors.reset();
      props.reset();
      viewmodel.reset();
      figure.reset();
      corridor.back = 0;
      corridor.ahead = 0;
      move = null;
      feedback.reset();
      hitFlash = 0;
    });
    sim.on("runEnded", () => {
      const { lastHurt, player } = sim.state;
      // What has no place of its own (the floor under the frame) turns the eye nowhere.
      const placed = lastHurt.x !== null && Math.hypot(lastHurt.x - player.x, lastHurt.y - player.y) > 0.05;
      slumpTurn = placed ? clamp(normalizeAngle(Math.atan2(lastHurt.y - player.y, lastHurt.x - player.x) - player.angle), -SLUMP_TURN, SLUMP_TURN) : 0;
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

    // Seen from overhead, a hostile can begin an attack from beyond the picture's edge. Whether
    // that is where the frame's hits come from decides whether those hostiles need changing for
    // this view, so it is counted: for each hit, whether its attacker was on the picture when the
    // attack began. Read through overheadTally(), which the page's readout prints.
    const tally = { hits: 0, unseen: 0, byType: {} };
    const begunOff = new Map();
    const tallyPoint = [0, 0, 0];
    function offPicture(x, y) {
      renderer.projectToScreen(tallyPoint, x, OVERHEAD_RULES.aimHeight, y);
      return Math.abs(tallyPoint[0]) > 1 || Math.abs(tallyPoint[1]) > 1;
    }
    sim.on("enemyAttackStarted", ({ enemy }) => {
      if (sim.overhead) {
        begunOff.set(`hostile ${enemy.id}`, offPicture(enemy.x, enemy.y));
      }
    });
    sim.on("projectileSpawned", ({ projectile, enemy }) => {
      if (sim.overhead) {
        begunOff.set(`shot ${projectile.id}`, { off: begunOff.get(`hostile ${enemy.id}`) ?? offPicture(enemy.x, enemy.y), type: enemy.type });
      }
    });
    // Counted: a hostile's strike, charge or beam, and its shot. Not counted: what the frame
    // does to itself, and ground that burns.
    sim.on("playerDamaged", ({ source }) => {
      if (!sim.overhead || !source) {
        return;
      }
      const hostile = source.sighter ?? (source.attackState === undefined ? null : source);
      const shot = begunOff.get(`shot ${source.id}`);
      if (!hostile && (source.vx === undefined || !shot)) {
        return;
      }
      const off = hostile ? begunOff.get(`hostile ${hostile.id}`) ?? offPicture(hostile.x, hostile.y) : shot.off;
      const type = hostile ? hostile.type : shot.type;
      tally.hits += 1;
      if (off) {
        tally.unseen += 1;
        tally.byType[type] = (tally.byType[type] ?? 0) + 1;
      }
    });
    sim.on("runReset", () => {
      // A new descent's clock starts again.
      hurtAt = -1;
      tally.hits = 0;
      tally.unseen = 0;
      tally.byType = {};
      begunOff.clear();
    });

    sim.on("playerDamaged", ({ amount, source }) => {
      const { player } = sim.state;
      const weight = clamp((amount / player.maxHealth - HURT.from) / (HURT.full - HURT.from), 0, 1);
      const again = sim.state.time - hurtAt < HURT.again;
      hurtAt = sim.state.time;
      draw.shake(amount * 0.008, 0.3);
      if (!again) {
        hitFlash = Math.max(hitFlash, HIT_FLASH * Math.max(weight, source ? HURT.graze : HURT.burn));
      }
      if (source) {
        const toward = Math.atan2(source.y - player.y, source.x - player.x);
        feedback.damageIndicator(toward, weight);
        // The frame rocks away from the blow.
        if (!again) {
          camera.jolt.v += Math.sin(toward - player.angle) * Math.min(amount, 24) * 0.012 * lerp(1, HURT.rock, weight);
        }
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
      renderer.setCamera(eyePose(dt, alpha, live));
    }

    // Where the frame's own eye is and looks this frame.
    function eyePose(dt, alpha, live) {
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
      return {
        x: x + shakeX,
        y: EYE_HEIGHT - Math.abs(Math.sin(camera.bobPhase)) * 0.02 * camera.bobAmount + shakeY - death.fall * SLUMP_DROP,
        z: y + shakeX,
        yaw: yaw + death.fall * slumpTurn,
        pitch: camera.pitch.x - death.fall * SLUMP_PITCH,
        roll: camera.roll + camera.jolt.x + Math.sin(camera.bobPhase) * 0.004 * camera.bobAmount + death.fall * SLUMP_ROLL,
      };
    }

    // Behind the menus the view only looks slowly from side to side.
    // The picture's look in first person, kept to go back to, and the look the overhead view
    // takes in its place: its own lens, fog measured from the player, walls cut open round it.
    const EYE_LOOK = { fogDensity: renderer.look.fogDensity, chromatic: renderer.look.chromatic };
    const playerAt = new Float32Array(3);
    // Bosses and their films (render/bosses.js).
    const bosses = RC.render.createBosses(renderer, sim, renderer.lens.authored, draw);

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
      look.cut.from[0] = x - corridor.dx * corridor.back;
      look.cut.from[1] = OVERHEAD_RULES.aimHeight;
      look.cut.from[2] = z - corridor.dy * corridor.back;
      look.cut.to[0] = x + corridor.dx * corridor.ahead;
      look.cut.to[1] = OVERHEAD_RULES.aimHeight;
      look.cut.to[2] = z + corridor.dy * corridor.ahead;
    }

    // The corridor the figure stands in: the straight run of floor with wall to both sides of
    // it, as [dx, dy] and how many cells of it lie behind and ahead along that. Null in a room.
    // The wall on the lens's side of such a run hides its whole floor, so the cut that shows
    // the figure is carried along the run: what a first-person eye would see down the hall, and
    // no side passage.
    function corridorAt(x, y) {
      const cx = Math.floor(x);
      const cy = Math.floor(y);
      let best = null;
      for (const [dx, dy] of [[1, 0], [0, 1]]) {
        const walled = (step) =>
          sim.isFloorCell(cx + dx * step, cy + dy * step) &&
          !sim.isFloorCell(cx + dx * step + dy, cy + dy * step + dx) &&
          !sim.isFloorCell(cx + dx * step - dy, cy + dy * step - dx);
        if (!walled(0)) {
          continue;
        }
        let ahead = 0;
        while (ahead < OVERHEAD_RULES.run.reach && walled(ahead + 1)) {
          ahead += 1;
        }
        let back = 0;
        while (back < OVERHEAD_RULES.run.reach && walled(-back - 1)) {
          back += 1;
        }
        if (!best || ahead + back > best.ahead + best.back) {
          // From the figure to the far edge of the last cell each way.
          const within = dx ? x - cx - 0.5 : y - cy - 0.5;
          best = { dx, dy, ahead: ahead + 0.5 - within, back: back + 0.5 + within };
        }
      }
      return best;
    }

    // The run the cut follows, eased so that a wall opens and closes over a moment. A run in a
    // new direction waits for the old one to close.
    const corridor = { dx: 1, dy: 0, back: 0, ahead: 0 };
    function followCorridor(dt, x, y) {
      const at = corridorAt(x, y);
      const same = at && at.dx === corridor.dx && at.dy === corridor.dy;
      corridor.back = damp(corridor.back, same ? at.back : 0, OVERHEAD_RULES.run.ease, dt);
      corridor.ahead = damp(corridor.ahead, same ? at.ahead : 0, OVERHEAD_RULES.run.ease, dt);
      if (at && !same && corridor.back + corridor.ahead < 0.05) {
        corridor.dx = at.dx;
        corridor.dy = at.dy;
      }
    }

    // The overhead view: the lens hangs over the player and follows it exactly, and the player
    // is a figure on the floor.
    function overheadCamera(dt, alpha, live) {
      const { player } = sim.state;
      const x = lerp(prevPlayer.x, player.x, alpha);
      const y = lerp(prevPlayer.y, player.y, alpha);
      followCorridor(dt, x, y);
      lookFrom(true, x, y);
      renderer.setCamera(overheadPose(x, y));
      if (api.figureShown) {
        figure.draw(dt, time, x, y, player.angle + (live ? sim.pendingTurn() : 0));
      }
    }

    // Where the overhead lens hangs and looks, over a player at (x, y).
    function overheadPose(x, y) {
      const { pitch, yaw, distance, aimHeight, drop } = OVERHEAD_RULES;
      // The lens looks at a point `drop` cells down the picture from the figure, and hangs back
      // from there. A pitched view shows far more floor above the figure than below it.
      const level = Math.cos(pitch) * distance + drop;
      const shake = draw.shakeAmount * OVERHEAD_SHAKE;
      const shakeX = (Math.random() - 0.5) * shake;
      const shakeY = (Math.random() - 0.5) * shake;
      return {
        x: x - Math.cos(yaw) * level + shakeX,
        y: aimHeight + Math.sin(pitch) * distance + shakeY,
        z: y - Math.sin(yaw) * level + shakeX,
        yaw,
        pitch: -pitch,
        roll: 0,
      };
    }

    // A switch of view under way (sim/views.js): the lens travels between the eye and its place
    // overhead. { to, age, time }: the view it is going to, and the seconds of it gone and in all.
    let move = null;
    sim.on("viewSwitch", ({ to, seconds }) => {
      move = { to, age: 0, time: seconds };
    });
    const moveFog = new Float32Array(3);
    const moveVoid = [0, 0, 0];

    // The lens part way between the two views. `out`: how far out it is, 0 at the eye and 1
    // overhead. It rises faster than it draws back, so it leaves through the top of the frame's
    // head and arrives from above, and all the way it looks at a point that travels from ahead
    // of the eye to the figure. The lens narrows, the fog thins and the walls open as it goes.
    function switchCamera(dt, alpha, live) {
      move.age += dt;
      const gone = smoothstep(0, 1, clamp(move.age / move.time, 0, 1));
      const out = move.to ? gone : 1 - gone;
      const { player } = sim.state;
      const x = lerp(prevPlayer.x, player.x, alpha);
      const y = lerp(prevPlayer.y, player.y, alpha);
      const eye = eyePose(dt, alpha, live);
      const over = overheadPose(x, y);
      const { aimHeight, drop, yaw, fov, fogDensity, chromatic, voidColor, cutRadius, ghost } = OVERHEAD_RULES;
      const { clear, ahead } = OVERHEAD_RULES.switch;
      const rise = 1 - (1 - out) * (1 - out);
      const back = out * out;
      const px = lerp(eye.x, over.x, back);
      const py = lerp(eye.y, over.y, rise);
      const pz = lerp(eye.z, over.z, back);
      const tx = lerp(eye.x + Math.cos(eye.yaw) * ahead, x - Math.cos(yaw) * drop, out);
      const ty = lerp(eye.y, aimHeight, out);
      const tz = lerp(eye.z + Math.sin(eye.yaw) * ahead, y - Math.sin(yaw) * drop, out);
      followCorridor(dt, x, y);
      lookFrom(true, x, y);
      const { look } = renderer;
      renderer.setLens(lerp(renderer.lens.eye, fov, out));
      look.fogDensity = lerp(EYE_LOOK.fogDensity, fogDensity, out);
      look.chromatic = lerp(EYE_LOOK.chromatic, chromatic, out);
      for (let channel = 0; channel < 3; channel += 1) {
        moveVoid[channel] = lerp(look.fogColor[channel], voidColor[channel], out);
      }
      look.voidColor = moveVoid;
      moveFog[0] = lerp(px, x, out);
      moveFog[1] = lerp(py, aimHeight, out);
      moveFog[2] = lerp(pz, y, out);
      look.fogFrom = moveFog;
      look.ghostLine = ghost.line;
      look.cut.radius = cutRadius * smoothstep(clear, 0.6, out);
      renderer.setCamera({
        x: px,
        y: py,
        z: pz,
        yaw: Math.atan2(tz - pz, tx - px),
        pitch: Math.atan2(ty - py, Math.hypot(tx - px, tz - pz)),
        roll: eye.roll * (1 - out),
      });
      // The lens leaves the frame's body and returns to it. What is seen on the way is the
      // figure standing where it stood, weapon in its hands, and never the weapon first person
      // holds up to the lens.
      if (out >= clear && api.figureShown) {
        figure.draw(dt, time, x, y, player.angle + (live ? sim.pendingTurn() : 0));
      }
      if (move.age >= move.time) {
        move = null;
      }
    }

    function menuCamera(x, y, yaw) {
      renderer.setCamera({ x, y: EYE_HEIGHT, z: y, yaw: yaw + (renderer.look.still ? 0 : Math.sin(time * 0.11) * 0.42), pitch: 0, roll: 0 });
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
      // A film stands still with the rest when the descent is paused.
      bosses.update(state.paused ? 0 : frameDt);
      if (hasArena) {
        const blend = live ? alpha : 1;
        draw.update(ownDt);
        // A boss's film is seen through its own lens, whichever view the game is in.
        if (bosses.filming) {
          lookFrom(false);
          bosses.aim();
        } else if (menu) {
          lookFrom(false);
          menuCamera(state.player.x, state.player.y, state.player.angle);
        } else if (move) {
          switchCamera(ownDt, blend, live);
        } else if (sim.overhead) {
          overheadCamera(ownDt, blend, live);
        } else {
          lookFrom(false);
          updateCamera(ownDt, blend, live);
          if (api.weaponShown) {
            viewmodel.draw(ownDt, time, camera, death.lowered);
          }
        }
        // The hostiles go on moving where they stand while the frame dies.
        actors.draw(ownDt, blend, time);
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
      // And for as long as the Black Heat lives (sim/bosses/blackheat.js).
      const blackout = state.running && (state.twists.active.includes("blackout") || Boolean(state.boss && state.boss.dark && state.boss.phase !== "film"));
      renderer.look.siteLight = damp(renderer.look.siteLight, blackout ? BLACKOUT_LIGHT : 1, 3.2, frameDt);
      if (hasArena) {
        bosses.draw(dt, time);
      }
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
        visible: live && !bosses.filming,
        marks: readMarks(overhead),
      });

      return renderer.render({
        time,
        flash: [1, 0.38, 0.38, (hitFlash / HIT_FLASH) * 0.16 * renderer.look.flashes],
        chromatic: draw.shakeAmount * 0.25,
        derez: death.derez,
        black: Math.max(death.black, bosses.black),
      });
    }

    // weaponShown: the Archive's district pictures are taken with the weapon out of the view.
    // ghostOf(enemy): how far a hostile shows through walls in the overhead view, for dev tools.
    // figureShown: dev/runs/iso.js draws a frame without the figure, to find what of it a wall hides.
    // overheadTally(): hits taken this descent from overhead, and how many of them began off the picture.
    const api = { beforeStep, frame, showcase: showcase.set, weaponShown: true, figureShown: true, ghostOf: actors.ghostOf, overheadTally: () => tally, bosses };
    return api;
  }

  RC.render.createScene = createScene;
})();
