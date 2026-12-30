(function () {
  "use strict";
  const RC = globalThis.RC;
  const { clamp, lerp, damp, smoothstep, createSpring, stepSpring, mat4 } = RC.core.math;
  const { createRigInstance, updateRig, emitRig, createDebrisField } = RC.render.rig;
  const { SHAPES } = RC.render.primitives;
  const { rgb, scaled, fx } = RC.render.draw;
  const { ARMAMENT_FAMILY } = RC.data.constants;

  const EMBER = [1.0, 0.42, 0.1];
  // The streak the blade's edge leaves: the rig is posed at this many earlier moments of the move,
  // this far apart (as a share of it), and the points are joined.
  const TRAIL_STEPS = 5;
  const TRAIL_SPACING = 0.05;
  const TRAIL_COLOR = [1.0, 0.5, 0.2];
  const FLARE_FALLOFF = 2.5;
  // The katana's streak: the blade as it stood at this many earlier moments of the cut, each this
  // share of the cut apart, drawn fading. It reads as a fan swept through the air.
  const KATANA_TRAIL_STEPS = 9;
  const KATANA_TRAIL_SPACING = 0.022;

  // Per weapon: gun springs (kick, climb, twist), camera (pitch, shake), muzzle flash, flare and
  // puff, spent cell [width, length, width] (null: it spends none).
  // spring: [stiffness, damping] of the spring the weapon recoils on. Each gun has its own, so
  // that they differ in how they move and not only in how far: the rifle snaps back in under a
  // fifth of a second, the lance and the mortar heave and take half a second to come home.
  // kick and climb are set against that spring, since a softer one travels further for the same
  // push. pump (shotgun): the share of its cycle over which the fore-grip is worked (from, to)
  // and the share at which the spent cell is thrown clear (eject). The stroke is over by half
  // way through the cycle. It was tried ending as the weapon became ready, and the owner found
  // the shotgun then played slower: a press made when the pump looks done comes a reaction
  // late, where a press made in the old rhythm does not.
  const FEEL = {
    rifle: {
      spring: [420, 30],
      kick: 2.21, climb: 4.52, twist: 1.1, pitch: 0.5, shake: 0.028, shakeCap: 0.2, flash: 0.12,
      light: [5.2, 3.4, 1.5], heat: 0.24, flare: [0.035, 0.13], puff: 0.07, cell: [0.009, 0.026, 0.009],
    },
    shotgun: {
      spring: [300, 22], pump: { from: 0.16, to: 0.5, eject: 0.22 },
      kick: 3.63, climb: 6.7, twist: 2.4, pitch: 1.5, shake: 0.04, shakeCap: 0.28, flash: 0.18,
      light: [5.6, 2.4, 3.6], heat: 0.5, flare: [0.075, 0.17], puff: 0.1, cell: [0.016, 0.034, 0.016],
    },
    lance: {
      spring: [70, 11],
      kick: 2.68, climb: 1.97, twist: 1.3, pitch: 1.9, shake: 0.05, shakeCap: 0.3, flash: 0.16,
      light: [2.0, 4.4, 5.6], heat: 1, flare: [0.034, 0.2], puff: 0.1, cell: null,
    },
    // The katana fires nothing, so none of this is read; it is here so the katana is a weapon in hand.
    katana: {
      spring: [260, 22],
      kick: 0, climb: 0, twist: 0, pitch: 0, shake: 0, shakeCap: 0, flash: 0.1, light: [0, 0, 0], heat: 0, flare: [0, 0], puff: 0, cell: null,
    },
    mortar: {
      spring: [45, 9],
      kick: 1.41, climb: 2.22, twist: 1.6, pitch: 1.5, shake: 0.045, shakeCap: 0.28, flash: 0.13,
      light: [3.6, 1.9, 0.45], heat: 0.8, flare: [0.05, 0.07], puff: 0.1, cell: null,
    },
  };
  // How far the shotgun's fore-grip is drawn back, 0 to 1, `cycled` of the way through its cycle.
  function pumpAt(cycled) {
    const { from, to } = FEEL.shotgun.pump;
    return cycled > from && cycled < to ? Math.sin(((cycled - from) / (to - from)) * Math.PI) : 0;
  }

  // How fast the lance's rails close and its glow dies once the charge has gone.
  const WIND_RELEASE = 9;
  const LANCE_WIND_UP = RC.data.v3.ARMAMENTS.lance.windUp;

  const SHARED_COLORS = { glove: [0.1, 0.095, 0.11], plate: [0.5, 0.26, 0.16] };
  const WEAPON_COLORS = {
    rifle: {
      dark: [0.13, 0.125, 0.14], steel: [0.5, 0.48, 0.5], paint: [0.72, 0.6, 0.44], vent: [1.0, 0.36, 0.08], glow: [1.0, 0.62, 0.3],
    },
    shotgun: {
      dark: [0.11, 0.105, 0.125], steel: scaled(rgb(ARMAMENT_FAMILY.steel), 0.6), paint: [0.36, 0.15, 0.26],
      vent: [1.0, 0.3, 0.3], glow: rgb(ARMAMENT_FAMILY.accent),
    },
    lance: {
      dark: [0.095, 0.105, 0.125], steel: [0.44, 0.48, 0.52], paint: [0.2, 0.3, 0.36], vent: [0.1, 0.3, 0.46],
      glow: rgb(RC.data.v3.ARMAMENTS.lance.color),
    },
    katana: { dark: [0.07, 0.068, 0.08], steel: [0.5, 0.48, 0.5], blade: [0.36, 0.36, 0.4], hot: EMBER, glow: [1.0, 0.42, 0.29] },
    mortar: {
      dark: [0.115, 0.105, 0.1], steel: [0.42, 0.4, 0.38], paint: [0.42, 0.29, 0.1], vent: [1.0, 0.46, 0.08],
      glow: rgb(RC.data.v3.ARMAMENTS.mortar.color),
    },
  };

  // The knife's colours and lit edge. tags: arm = the arm that swings it, as first person sees it.
  function createBladeStyle(tags) {
    return {
      colors: { ...SHARED_COLORS, dark: [0.07, 0.068, 0.08], steel: [0.5, 0.48, 0.5], blade: [0.36, 0.36, 0.4], hot: EMBER },
      channels: { base: 1, edge: 1 },
      tags,
      flash: 0,
      rim: 0.1,
      heat: 0,
    };
  }

  // What a weapon's lit parts show of its state: heat 0..1, cycled 0..1, wind 0..1, cutting (a
  // katana cut is playing), broke (the katana broke on that cut).
  function lightWeapon(weapon, sim, now) {
    const { channels } = weapon.style;
    channels.heat = now.heat * now.heat * 1.4;
    channels.charge = now.cycled < 1 ? 0.15 + 0.6 * now.cycled : 1;
    channels.wind = 0.05 + now.wind * now.wind * 1.6;
    channels.edge = now.cutting ? 0.5 : 0.1;
    if (weapon.id !== "katana") {
      return;
    }
    // The blade glows a third further for each cut spent, hottest and unsteady with one
    // left, and a guard mark goes out with each.
    const most = RC.data.v3.ARMAMENTS.katana.edge;
    const left = now.broke ? 0 : sim.state.armament.katana.edge;
    const spent = most - left;
    const glow = spent >= most - 1 ? 1.1 + 0.4 * Math.sin(now.time * 31) : 0.55;
    for (let third = 1; third <= 3; third += 1) {
      channels[`seg${third}`] = spent >= third ? glow : 0;
    }
    for (let mark = 1; mark <= most; mark += 1) {
      channels[`pip${mark}`] = mark <= left ? 1 : 0.03;
    }
  }

  // tags: hand = the firing arm, grip = the support arm. The Archive shows a weapon with neither.
  function createWeaponStyle(id, tags) {
    return {
      colors: { ...SHARED_COLORS, ...WEAPON_COLORS[id] },
      // seg1..3 and pip1..4 are the katana's: how far its blade glows and which guard marks are lit.
      channels: { base: 1, heat: 0, charge: 1, wind: 0, edge: 0.1, seg1: 0, seg2: 0, seg3: 0, pip1: 1, pip2: 1, pip3: 1, pip4: 1 },
      tags,
      flash: 0,
      rim: 0.1,
      heat: 0,
    };
  }

  // Common weapon animation contract, passed to a weapon rig's animate(instance, anim):
  //   time, bobPhase, bobAmount, swayX, swayY, kick, climb, twist (springs), lower 0..1 (swap),
  //   stow 0..1 (rolled aside while the left hand cuts), pump 0..1 (shotgun fore-grip),
  //   wind 0..1 (lance wound up), cycled 0..1 (how far through its cycle since the shot),
  //   cut { number, t } while a katana cut plays (t 0..1 through it), else null.

  // The player's frame as seen from inside it: the weapon in hand, the blade, the muzzle.
  // The weapon at rest (see draw): the breath's rate in radians a second at ease and at the
  // most, how much deeper it is at the most, what a shot and a second of running add to the
  // exertion behind it, and the seconds in which that halves.
  const REST = { rate: 1.7, most: 4, grow: 0.5, shot: 0.1, run: 0.3, half: 3 };
  // The weapon check: in a lull, with nothing alive and nothing being cast in, a frame that has
  // not moved, turned or used anything for `after` seconds turns what it holds to show its side,
  // holds it there, and brings it back: `seconds` in all, of which `held` is the turn out and
  // the hold. Once a lull. Anything the frame does ends it. Each weapon's turn is its own
  // (model.check: [joint, field, amount] for each part of the pose). `ease` is how fast the
  // pose is come to and left. A frame whose walk has died away to `still` of a walk or less,
  // and that turns at `still` radians a second or less, is doing neither: both die away and
  // never quite reach nothing.
  const CHECK = { after: 6, seconds: 0.8, held: 0.52, ease: 13, still: 0.02 };

  function createViewmodel(renderer, sim, draw) {
    const weapons = {};
    for (const id of Object.keys(FEEL)) {
      const model = RC.render.rigs[id];
      weapons[id] = {
        id,
        model,
        instance: createRigInstance(model.rig),
        gun: model.rig.index.get("gun"),
        style: createWeaponStyle(id, { hand: true, grip: true }),
      };
    }
    const blade = RC.render.rigs.blade;
    const bladeInstance = createRigInstance(blade.rig);
    const bladeGrip = blade.rig.index.get(blade.grip);
    const bladeStyle = createBladeStyle({ arm: true });
    const trailPoint = new Float32Array((TRAIL_STEPS + 1) * 3);
    const trailBelly = new Float32Array((TRAIL_STEPS + 1) * 3);
    const cells = createDebrisField();
    // What the gun becomes when the frame dies: its own blocks, loose.
    const wreck = createDebrisField();
    const wreckRng = RC.core.rngFromSource(Math.random);
    let wrecked = false;
    const point = new Float32Array(3);
    const flare = mat4.create();
    const gun = { kick: createSpring(), climb: createSpring(), twist: createSpring(), swayX: 0 };
    const anim = { time: 0, breath: 0, bobPhase: 0, bobAmount: 0, swayX: 0, swayY: 0, kick: 0, climb: 0, twist: 0, lower: 0, stow: 0, pump: 0, wind: 0, spent: 0, cycled: 1, cut: null };
    const katana = RC.render.rigs.katana;
    const katanaBlade = katana.rig.index.get(katana.blade);
    const katanaTip = new Float32Array((KATANA_TRAIL_STEPS + 1) * 3);
    const katanaRoot = new Float32Array((KATANA_TRAIL_STEPS + 1) * 3);
    // What is left of a katana that broke on its last cut.
    const shards = createDebrisField();
    // The cut being played: { number, age, broke }, or null.
    let katanaCut = null;

    let wind = 0;
    let shown = weapons.rifle;
    let lastActiveId = "rifle";
    // How hard the frame has just worked, 0 to 1, and where its breath is in its cycle.
    let exertion = 0;
    let breathPhase = 0;
    // The weapon check: seconds the frame has done nothing, seconds into the check (-1: none
    // is playing), whether this lull has had its one, and how far the weapon is turned, 0 to 1.
    let idle = 0;
    let checking = -1;
    let checked = false;
    let turned = 0;
    function busy() {
      idle = 0;
      checking = -1;
    }
    // What the frame does with the weapon finds it at the ready: it is not eased back first, and
    // it is put back as it was before whatever is about to ask where its muzzle is.
    function used() {
      busy();
      if (turned > 0) {
        turned = 0;
        shown.model.animate(shown.instance, anim);
        updateRig(shown.instance, renderer.cameraWorld);
      }
    }
    for (const act of ["meleeSwing", "katanaCut", "grenadeThrown", "armamentWindUp"]) {
      sim.on(act, used);
    }
    sim.on("playerDamaged", busy);
    let swapFrom = weapons.rifle;
    let heat = 0;
    let muzzleFlash = 0;
    let muzzleFeel = FEEL.rifle;
    let flareRoll = 0;
    let swipeTimer = -1;
    let pumpPending = false;

    function gunPoint(offset) {
      mat4.transformPoint(point, shown.instance.world[shown.gun], offset[0], offset[1], offset[2]);
      return renderer.viewmodelToScene(point, point[0], point[1], point[2]);
    }

    function muzzleWorld() {
      return gunPoint(shown.model.muzzle);
    }

    function eject(feel) {
      const port = gunPoint(shown.model.port);
      const { angle } = sim.state.player;
      const rightX = -Math.sin(angle);
      const rightZ = Math.cos(angle);
      const out = fx(0.9, 1.5);
      const along = fx(-0.2, 0.3);
      cells.add(
        SHAPES.hex, feel.cell, [port[0], port[1], port[2]],
        [rightX * out + Math.cos(angle) * along, fx(1.1, 1.8), rightZ * out + Math.sin(angle) * along],
        [fx(-14, 14), fx(-14, 14), fx(-14, 14)], scaled(feel.light, 0.16), 1.6, fx(1.1, 1.6),
      );
    }

    // Seen from overhead there is no weapon held up to the lens: the figure (render/figure.js)
    // answers the sim's shots and swings, and this does not.
    sim.on("shotFired", ({ weaponId }) => {
      used();
      if (sim.overhead) {
        return;
      }
      exertion = Math.min(1, exertion + REST.shot);
      const feel = FEEL[weaponId];
      muzzleFeel = feel;
      muzzleFlash = feel.flash;
      flareRoll = fx(0, Math.PI);
      heat = Math.min(1, heat + feel.heat);
      gun.kick.v += feel.kick;
      gun.climb.v += feel.climb;
      gun.twist.v += fx(-feel.twist, feel.twist);
      const muzzle = muzzleWorld();
      const { angle } = sim.state.player;
      renderer.viewParticles.spawn({
        x: muzzle[0], y: muzzle[1], z: muzzle[2], life: 0.07, size: feel.puff,
        color: scaled(feel.light, 0.2), intensity: 5,
      });
      draw.sparks(renderer.viewParticles, muzzle[0], muzzle[1], muzzle[2], scaled(feel.light, 0.2), 6, 2.2, Math.cos(angle), 0.1, Math.sin(angle));
      if (weaponId === "shotgun") {
        pumpPending = true;
      } else if (feel.cell) {
        eject(feel);
      }
    });

    sim.on("meleeSwing", () => {
      if (!sim.overhead) {
        swipeTimer = 0;
      }
    });

    sim.on("katanaCut", ({ number, broke }) => {
      if (sim.overhead) {
        return;
      }
      // A cut made while the last is still playing starts from where that one has the blade.
      katanaCut = { number, age: 0, broke, start: katanaCut ? weapons.katana.instance.katanaPose : null };
    });

    function katanaPoint(out, index, offset) {
      mat4.transformPoint(point, weapons.katana.instance.world[katanaBlade], offset[0], offset[1], offset[2]);
      out.set(point, index * 3);
    }

    // Advances the cut being played and poses the katana for it, leaving the streak its edge has
    // drawn. Returns whether the katana is still to be shown.
    function playKatanaCut(dt) {
      const { number, broke } = katanaCut;
      katanaCut.age += dt;
      const t = katanaCut.age / katana.cutTime(number);
      const from = katana.sweepFrom(number);
      const to = katana.sweepTo(number);
      const { instance, style } = weapons.katana;
      // A blade that broke on this cut comes apart as it crosses the middle of the view; one that
      // did not is carried back to rest.
      const breakAt = katana.crossing(number);
      if (t >= (broke ? breakAt : 1)) {
        if (broke) {
          anim.cut = { number, t: breakAt, start: katanaCut.start };
          katana.animate(instance, anim);
          updateRig(instance, renderer.cameraWorld);
          const { x, y, angle } = sim.state.player;
          shards.shatter(instance, style, wreckRng, { x, z: y, pushX: -Math.sin(angle) * -0.9, pushZ: Math.cos(angle) * -0.9, force: 0.5 });
        }
        katanaCut = null;
        anim.cut = null;
        return !broke;
      }
      anim.cut = { number, t, start: katanaCut.start };
      if (t > from && t < to + 0.12) {
        // Oldest first, so the rig is left standing at the present moment for the draw.
        for (let i = KATANA_TRAIL_STEPS; i >= 0; i -= 1) {
          anim.cut.t = Math.max(from, t - i * KATANA_TRAIL_SPACING);
          katana.animate(instance, anim);
          updateRig(instance, renderer.cameraWorld);
          katanaPoint(katanaTip, i, katana.tip);
          katanaPoint(katanaRoot, i, katana.root);
        }
        anim.cut.t = t;
        const heat = Math.sin(Math.PI * clamp((t - from) / (to + 0.12 - from), 0, 1));
        for (let i = 1; i <= KATANA_TRAIL_STEPS; i += 1) {
          const fade = (1 - i / (KATANA_TRAIL_STEPS + 1)) * heat;
          if (fade < 0.03) {
            continue;
          }
          // The blade where it was, and the path its point has drawn.
          const a = i * 3;
          draw.beam(
            katanaRoot[a], katanaRoot[a + 1], katanaRoot[a + 2], katanaTip[a], katanaTip[a + 1], katanaTip[a + 2],
            0.003 + 0.006 * fade, TRAIL_COLOR, 0.7 * fade * fade, renderer.viewBatch,
          );
          trailBeam(katanaTip, i - 1, 0.002 + 0.004 * fade, 1.1 * fade * fade);
        }
        const at = renderer.viewmodelToScene(point, katanaTip[0], katanaTip[1], katanaTip[2]);
        renderer.addLight(at[0], at[1], at[2], scaled(EMBER, 0.15 + heat * 0.45), 2.4, renderer.LIGHT.weapon);
      }
      return true;
    }

    sim.on("arenaChanged", ({ reason, offsetX, offsetY }) => {
      if (reason === "stage") {
        cells.shift(offsetX, offsetY);
      }
    });

    function drawFlare(k) {
      const [width, length] = muzzleFeel.flare;
      const muzzle = shown.model.muzzle;
      const color = scaled(muzzleFeel.light, 0.22);
      mat4.translate(flare, shown.instance.world[shown.gun], muzzle[0], muzzle[1], muzzle[2] - length * 0.5 * k);
      mat4.rotateZ(flare, flare, flareRoll);
      mat4.rotateX(flare, flare, -Math.PI / 2);
      mat4.scale(flare, flare, width * k, length * k, width * k);
      renderer.viewBatch.add(SHAPES.spike, flare, color, 6 * k, 0, 0, 0);
      for (const turn of [0, Math.PI / 2]) {
        mat4.translate(flare, shown.instance.world[shown.gun], muzzle[0], muzzle[1], muzzle[2] - 0.012);
        mat4.rotateZ(flare, flare, flareRoll + turn);
        mat4.scale(flare, flare, width * 2.6 * k, width * 0.22 * k, 0.012);
        renderer.viewBatch.add(SHAPES.cube, flare, color, 5 * k, 0, 0, 0);
      }
    }

    function bladePoint(out, index, offset) {
      mat4.transformPoint(point, bladeInstance.world[bladeGrip], offset[0], offset[1], offset[2]);
      out.set(point, index * 3);
    }

    function trailBeam(points, index, width, emissive) {
      const a = index * 3;
      draw.beam(
        points[a], points[a + 1], points[a + 2], points[a + 3], points[a + 4], points[a + 5],
        width, TRAIL_COLOR, emissive, renderer.viewBatch,
      );
    }

    // Returns how far the gun is rolled aside (0..1) while the left hand is away from it.
    function drawSwipe(dt) {
      swipeTimer += dt;
      const t = swipeTimer / blade.duration;
      if (t >= 1) {
        swipeTimer = -1;
        return 0;
      }
      // Oldest first, so the rig is left standing at the present moment for the draw below.
      for (let i = TRAIL_STEPS; i >= 0; i -= 1) {
        blade.pose(bladeInstance, Math.max(0, t - i * TRAIL_SPACING));
        updateRig(bladeInstance, renderer.cameraWorld);
        bladePoint(trailPoint, i, blade.point);
        bladePoint(trailBelly, i, blade.belly);
      }
      const heat = Math.sin(Math.PI * t);
      bladeStyle.channels.edge = 0.3 + heat * 0.5;
      emitRig(bladeInstance, renderer.viewBatch, bladeStyle);
      for (let i = 0; i < TRAIL_STEPS; i += 1) {
        const fade = (1 - i / TRAIL_STEPS) * heat;
        if (fade < 0.02) {
          continue;
        }
        trailBeam(trailPoint, i, 0.002 + 0.005 * fade, 1.5 * fade * fade);
        trailBeam(trailBelly, i, 0.0015 + 0.003 * fade, 0.8 * fade * fade);
      }
      const at = renderer.viewmodelToScene(point, trailBelly[0], trailBelly[1], trailBelly[2]);
      renderer.addLight(at[0], at[1], at[2], scaled(EMBER, 0.25 + heat * 0.7), 2.4, renderer.LIGHT.weapon);
      return smoothstep(0, 0.15, t) * (1 - smoothstep(0.6, 1, t));
    }

    return {
      FEEL,
      muzzleWorld,

      get spread() {
        return muzzleFlash * 3 + gun.kick.x * 4;
      },

      reset() {
        heat = 0;
        wind = 0;
        exertion = 0;
        busy();
        checked = false;
        turned = 0;
        muzzleFlash = 0;
        swipeTimer = -1;
        pumpPending = false;
        cells.clear();
        shards.clear();
        katanaCut = null;
        wreck.clear();
        wrecked = false;
        shown = weapons[sim.state.activeWeaponId];
        swapFrom = shown;
        lastActiveId = shown.id;
      },

      // The frame fails: what it holds comes apart and falls. Nothing is held again until reset().
      shatter() {
        if (wrecked) {
          return;
        }
        wrecked = true;
        const { x, y, angle } = sim.state.player;
        wreck.shatter(shown.instance, shown.style, wreckRng, {
          x,
          z: y,
          pushX: Math.cos(angle) * 0.4,
          pushZ: Math.sin(angle) * 0.4,
          force: 0.4,
        });
      },

      // camera: { bobPhase, bobAmount, yawRate }
      draw(dt, time, camera) {
        if (wrecked) {
          wreck.update(dt);
          wreck.emit(renderer.viewBatch);
          return;
        }
        const state = sim.state;
        const weapon = sim.getCurrentWeapon();
        // The spring of the weapon that fired last.
        const [stiffness, damping] = muzzleFeel.spring;
        stepSpring(gun.kick, 0, stiffness, damping, dt);
        stepSpring(gun.climb, 0, stiffness, damping, dt);
        stepSpring(gun.twist, 0, 210, 16, dt);
        gun.swayX = damp(gun.swayX, clamp(-camera.yawRate * 0.0035, -0.014, 0.014), 9, dt);
        heat = Math.max(0, heat - dt * 0.45);
        muzzleFlash = Math.max(0, muzzleFlash - dt);

        // The old weapon drops out for the first half of a swap, the new one rises for the second.
        if (weapon.id !== lastActiveId) {
          swapFrom = weapons[lastActiveId];
          lastActiveId = weapon.id;
          busy();
        }
        const swap = clamp(1 - state.weaponSwapTimer / weapon.swapTime, 0, 1);
        shown = swap < 0.5 ? swapFrom : weapons[weapon.id];
        if (swap >= 1) {
          swapFrom = shown;
        }
        // A cut carries on to its end, even when the blade broke on it and the other weapon is
        // already the one in hand.
        anim.cut = null;
        if (katanaCut) {
          if (playKatanaCut(dt)) {
            shown = weapons.katana;
          } else if (shown === weapons.katana) {
            shown = weapons[weapon.id];
          }
        }
        const lower = swap >= 1 ? 0 : 1 - Math.abs(swap * 2 - 1);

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

        const stow = swipeTimer >= 0 ? drawSwipe(dt) : 0;

        const { windUp } = state.armament;
        wind = windUp === null ? damp(wind, 0, WIND_RELEASE, dt) : 1 - clamp(windUp / LANCE_WIND_UP, 0, 1);

        anim.time = time;
        // The weapon's rest: its breath is quicker and deeper after firing and running, and comes
        // back down by half every REST.half seconds. Each weapon breathes at its own rate and
        // size (model.rest). A device that asks for less motion has none.
        exertion = clamp(exertion + camera.bobAmount * REST.run * dt, 0, 1) * 0.5 ** (dt / REST.half);
        breathPhase += dt * lerp(REST.rate, REST.most, exertion) * shown.model.rest[0];
        anim.breath = renderer.look.still ? 0 : Math.sin(breathPhase) * (1 + REST.grow * exertion) * shown.model.rest[1];
        anim.bobPhase = camera.bobPhase;
        anim.bobAmount = camera.bobAmount;
        anim.swayX = gun.swayX;
        anim.swayY = 0;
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
        // The weapon check (CHECK).
        const lull = state.enemies.length === 0 && state.arriving.hostiles.length === 0 && !state.boss && !sim.isFilmPlaying();
        if (!lull) {
          checked = false;
        }
        if (!lull || camera.bobAmount > CHECK.still || Math.abs(camera.yawRate) > CHECK.still || swap < 1 || renderer.look.still) {
          busy();
        }
        idle += dt;
        if (checking < 0 && idle >= CHECK.after && !checked) {
          checking = 0;
          checked = true;
        }
        if (checking >= 0) {
          checking += dt;
          if (checking >= CHECK.seconds) {
            checking = -1;
          }
        }
        turned = damp(turned, checking >= 0 && checking < CHECK.held ? 1 : 0, CHECK.ease, dt);
        if (turned > 0.001) {
          for (const [joint, field, amount] of shown.model.check) {
            shown.instance.pose[joint][field] += amount * turned;
          }
        }
        updateRig(shown.instance, renderer.cameraWorld);
        lightWeapon(shown, sim, { heat, cycled: anim.cycled, wind, cutting: Boolean(anim.cut), broke: Boolean(katanaCut && katanaCut.broke), time });
        shown.style.tags.grip = swipeTimer < 0;
        emitRig(shown.instance, renderer.viewBatch, shown.style);

        if (windUp !== null) {
          const muzzle = muzzleWorld();
          renderer.addLight(muzzle[0], muzzle[1], muzzle[2], scaled(FEEL.lance.light, wind * wind * 0.5), 3.2, renderer.LIGHT.weapon);
          // Motes are drawn in toward the gap as it fills.
          if (fx(0, 1) < wind * 0.6) {
            const from = [fx(-0.2, 0.2), fx(-0.2, 0.2), fx(-0.2, 0.2)];
            renderer.viewParticles.spawn({
              x: muzzle[0] + from[0], y: muzzle[1] + from[1], z: muzzle[2] + from[2],
              vx: -from[0] * 7, vy: -from[1] * 7, vz: -from[2] * 7,
              life: 0.13, size: 0.012, color: scaled(FEEL.lance.light, 0.2), intensity: 4, gravity: 0, drag: 0,
            });
          }
        }

        if (muzzleFlash > 0) {
          const k = muzzleFlash / muzzleFeel.flash;
          const muzzle = muzzleWorld();
          renderer.addLight(muzzle[0], muzzle[1], muzzle[2], scaled(muzzleFeel.light, k * k * renderer.look.flashes), 6, renderer.LIGHT.weapon);
          // The flare is at full size on the first frame and nearly gone a few frames later: it sits
          // right over where a shot goes, and what it hides is the shot.
          drawFlare(k ** FLARE_FALLOFF);
        }

        cells.update(dt);
        cells.emit(renderer.worldBatch);
        shards.update(dt);
        shards.emit(renderer.viewBatch);
      },
    };
  }

  RC.render.viewmodel = { FEEL, EMBER, TRAIL_COLOR, WIND_RELEASE, LANCE_WIND_UP, pumpAt, createViewmodel, createWeaponStyle, createBladeStyle, lightWeapon };
})();
