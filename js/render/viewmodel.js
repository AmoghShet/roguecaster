(function () {
  "use strict";
  const RC = globalThis.RC;
  const { clamp, damp, smoothstep, stepSpring, mat4 } = RC.core.math;
  const { createRigInstance, updateRig, emitRig, createDebrisField } = RC.render.rig;
  const { SHAPES } = RC.render.primitives;
  const { rgb, scaled, fx } = RC.render.draw;
  const { ARMAMENT_FAMILY } = RC.data.constants;

  const EMBER = [1.0, 0.42, 0.1];
  // The sim lands a melee hit the instant it is asked for, so the drive is front-loaded and the
  // rest of this time is the arm coming back. Shorter than the melee cooldown (0.48 s).
  const STRIKE_TIME = 0.36;

  // Per weapon: gun springs (kick, climb, twist), camera (pitch, shake), muzzle flash and flare,
  // spent cell [width, length, width].
  const FEEL = {
    rifle: {
      kick: 1.35, climb: 2.3, twist: 1.1, pitch: 0.5, shake: 0.028, shakeCap: 0.2, flash: 0.12,
      light: [5.2, 3.4, 1.5], heat: 0.24, flare: [0.035, 0.13], cell: [0.009, 0.026, 0.009],
    },
    shotgun: {
      kick: 3.2, climb: 5.4, twist: 2.4, pitch: 1.5, shake: 0.04, shakeCap: 0.28, flash: 0.18,
      light: [5.6, 2.4, 3.6], heat: 0.5, flare: [0.075, 0.17], cell: [0.016, 0.034, 0.016],
    },
  };

  const SHARED_COLORS = { glove: [0.1, 0.095, 0.11], plate: [0.5, 0.26, 0.16] };
  const WEAPON_COLORS = {
    rifle: {
      dark: [0.13, 0.125, 0.14], steel: [0.5, 0.48, 0.5], paint: [0.72, 0.6, 0.44], vent: [1.0, 0.36, 0.08], glow: [1.0, 0.62, 0.3],
    },
    shotgun: {
      dark: [0.11, 0.105, 0.125], steel: scaled(rgb(ARMAMENT_FAMILY.steel), 0.6), paint: [0.36, 0.15, 0.26],
      vent: [1.0, 0.3, 0.3], glow: rgb(ARMAMENT_FAMILY.accent),
    },
  };

  // tags: hand = the firing arm, grip = the support arm. The Archive shows a weapon with neither.
  function createWeaponStyle(id, tags) {
    return {
      colors: { ...SHARED_COLORS, ...WEAPON_COLORS[id] },
      channels: { base: 1, heat: 0, charge: 1 },
      tags,
      flash: 0,
      rim: 0.1,
      heat: 0,
    };
  }

  // Common weapon animation contract, passed to a weapon rig's animate(instance, anim):
  //   time, bobPhase, bobAmount, swayX, swayY, kick, climb, twist (springs), lower 0..1 (swap),
  //   stow 0..1 (rolled aside for the frame strike), pump 0..1 (shotgun fore-grip).

  // The player's frame as seen from inside it: the weapon in hand, the striking arm, the muzzle.
  function createViewmodel(renderer, sim, draw) {
    const weapons = {};
    for (const id of ["rifle", "shotgun"]) {
      const model = RC.render.rigs[id];
      weapons[id] = {
        id,
        model,
        instance: createRigInstance(model.rig),
        gun: model.rig.index.get("gun"),
        style: createWeaponStyle(id, { hand: true, grip: true }),
      };
    }
    const striker = RC.render.rigs.striker;
    const strikerInstance = createRigInstance(striker.rig);
    const strikerStyle = {
      colors: { ...SHARED_COLORS, dark: [0.13, 0.125, 0.14], steel: [0.5, 0.48, 0.5], hot: EMBER },
      channels: { base: 1, strike: 0 },
      tags: {},
      flash: 0,
      rim: 0.1,
      heat: 0,
    };
    const cells = createDebrisField();
    const point = new Float32Array(3);
    const flare = mat4.create();
    const gun = { kick: { x: 0, v: 0 }, climb: { x: 0, v: 0 }, twist: { x: 0, v: 0 }, swayX: 0 };
    const anim = { time: 0, bobPhase: 0, bobAmount: 0, swayX: 0, swayY: 0, kick: 0, climb: 0, twist: 0, lower: 0, stow: 0, pump: 0 };

    let shown = weapons.rifle;
    let lastActiveId = "rifle";
    let swapFrom = weapons.rifle;
    let heat = 0;
    let muzzleFlash = 0;
    let muzzleFeel = FEEL.rifle;
    let flareRoll = 0;
    let strikeTimer = -1;
    let strikeLanded = false;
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

    sim.on("shotFired", ({ weaponId }) => {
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
        x: muzzle[0], y: muzzle[1], z: muzzle[2], life: 0.07, size: weaponId === "shotgun" ? 0.1 : 0.07,
        color: scaled(feel.light, 0.2), intensity: 5,
      });
      draw.sparks(renderer.viewParticles, muzzle[0], muzzle[1], muzzle[2], scaled(feel.light, 0.2), weaponId === "shotgun" ? 12 : 6, 2.2, Math.cos(angle), 0.1, Math.sin(angle));
      if (weaponId === "shotgun") {
        pumpPending = true;
      } else {
        eject(feel);
      }
    });

    sim.on("meleeSwing", () => {
      strikeTimer = 0;
      strikeLanded = false;
    });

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

    function drawStrike(dt) {
      strikeTimer += dt;
      const t = strikeTimer / STRIKE_TIME;
      if (t >= 1) {
        strikeTimer = -1;
        return 0;
      }
      striker.animate(strikerInstance, t, strikerStyle.channels);
      updateRig(strikerInstance, renderer.cameraWorld);
      emitRig(strikerInstance, renderer.viewBatch, strikerStyle);
      const face = striker.face;
      mat4.transformPoint(point, strikerInstance.world[striker.rig.index.get(face.joint)], face.offset[0], face.offset[1], face.offset[2]);
      const at = renderer.viewmodelToScene(point, point[0], point[1], point[2]);
      const glow = strikerStyle.channels.strike;
      renderer.addLight(at[0], at[1], at[2], scaled(EMBER, glow * 1.4), 2.6);
      if (!strikeLanded && t >= striker.impactAt) {
        strikeLanded = true;
        const { angle } = sim.state.player;
        draw.sparks(renderer.viewParticles, at[0], at[1], at[2], EMBER, 12, 2.6, Math.cos(angle), 0.15, Math.sin(angle));
        draw.shake(0.03, 0.24);
      }
      return smoothstep(0, 0.2, t) * (1 - smoothstep(0.62, 1, t));
    }

    return {
      FEEL,
      muzzleWorld,

      get spread() {
        return muzzleFlash * 3 + gun.kick.x * 4;
      },

      reset() {
        heat = 0;
        muzzleFlash = 0;
        strikeTimer = -1;
        pumpPending = false;
        cells.clear();
        shown = weapons[sim.state.activeWeaponId];
        swapFrom = shown;
        lastActiveId = shown.id;
      },

      // camera: { bobPhase, bobAmount, yawRate }
      draw(dt, time, camera) {
        const state = sim.state;
        const weapon = sim.getCurrentWeapon();
        stepSpring(gun.kick, 0, 260, 22, dt);
        stepSpring(gun.climb, 0, 230, 19, dt);
        stepSpring(gun.twist, 0, 210, 16, dt);
        gun.swayX = damp(gun.swayX, clamp(-camera.yawRate * 0.0035, -0.014, 0.014), 9, dt);
        heat = Math.max(0, heat - dt * 0.45);
        muzzleFlash = Math.max(0, muzzleFlash - dt);

        // The old weapon drops out for the first half of a swap, the new one rises for the second.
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

        const cycle = sim.getWeaponCycleTime();
        const cooldown = state.player.fireCooldown;
        const cycled = cooldown > 0 ? 1 - clamp(cooldown / cycle, 0, 1) : 1;
        let pump = 0;
        if (shown.id === "shotgun" && cycled > 0.16 && cycled < 0.5) {
          pump = Math.sin(((cycled - 0.16) / 0.34) * Math.PI);
        }
        if (pumpPending && (cycled >= 0.22 || shown.id !== "shotgun")) {
          pumpPending = false;
          if (shown.id === "shotgun") {
            eject(FEEL.shotgun);
          }
        }

        const stow = strikeTimer >= 0 && dt > 0 ? drawStrike(dt) : 0;
        if (strikeTimer >= 0 && dt === 0) {
          emitRig(strikerInstance, renderer.viewBatch, strikerStyle);
        }

        anim.time = time;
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
        shown.model.animate(shown.instance, anim);
        updateRig(shown.instance, renderer.cameraWorld);
        shown.style.channels.heat = heat * heat * 1.4;
        shown.style.channels.charge = cooldown > 0 ? 0.15 + 0.6 * cycled : 1;
        shown.style.tags.grip = strikeTimer < 0;
        emitRig(shown.instance, renderer.viewBatch, shown.style);

        if (muzzleFlash > 0) {
          const k = muzzleFlash / muzzleFeel.flash;
          const muzzle = muzzleWorld();
          renderer.addLight(muzzle[0], muzzle[1], muzzle[2], scaled(muzzleFeel.light, k * k), 6);
          drawFlare(k);
        }

        cells.update(dt);
        cells.emit(renderer.worldBatch);
      },
    };
  }

  RC.render.viewmodel = { FEEL, createViewmodel, createWeaponStyle };
})();
