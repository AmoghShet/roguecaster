(function () {
  "use strict";
  const RC = globalThis.RC;
  const { clamp, damp, stepSpring, mat4 } = RC.core.math;
  const { createRigInstance, updateRig, emitRig } = RC.render.rig;
  const { rgb, scaled, fx } = RC.render.draw;
  const { MELEE_SWING_DURATION, ARMAMENT_FAMILY } = RC.data.constants;

  // Per weapon: gun springs (kick, climb, twist), camera (pitch, shake), muzzle flash.
  const FEEL = {
    rifle: { kick: 1.35, climb: 2.3, twist: 1.1, pitch: 0.5, shake: 0.028, shakeCap: 0.2, flash: 0.12, light: [5.2, 3.4, 1.5] },
    shotgun: { kick: 3.2, climb: 5.4, twist: 2.4, pitch: 1.5, shake: 0.04, shakeCap: 0.28, flash: 0.18, light: [5.6, 2.4, 3.6] },
  };

  // The player's frame as seen from inside it: the weapon in hand, its recoil and its muzzle.
  function createViewmodel(renderer, sim, draw) {
    const rifleRig = RC.render.rigs.rifle;
    const rifleInstance = createRigInstance(rifleRig.rig);
    const point = new Float32Array(3);
    const gun = { kick: { x: 0, v: 0 }, climb: { x: 0, v: 0 }, twist: { x: 0, v: 0 }, swayX: 0 };
    const style = {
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
      tags: {},
      flash: 0,
      rim: 0.1,
      heat: 0,
    };
    const PAINT = { rifle: [0.72, 0.6, 0.44], shotgun: scaled(rgb(ARMAMENT_FAMILY.accent), 0.8) };
    let heat = 0;
    let muzzleFlash = 0;
    let muzzleFeel = FEEL.rifle;
    let meleeTimer = 0;

    function muzzleWorld() {
      const m = rifleInstance.world[rifleRig.rig.index.get("gun")];
      mat4.transformPoint(point, m, rifleRig.muzzle[0], rifleRig.muzzle[1], rifleRig.muzzle[2]);
      return renderer.viewmodelToScene(point, point[0], point[1], point[2]);
    }

    sim.on("shotFired", ({ weaponId }) => {
      const feel = FEEL[weaponId];
      muzzleFeel = feel;
      muzzleFlash = feel.flash;
      heat = Math.min(1, heat + (weaponId === "shotgun" ? 0.5 : 0.24));
      gun.kick.v += feel.kick;
      gun.climb.v += feel.climb;
      gun.twist.v += fx(-feel.twist, feel.twist);
      const muzzle = muzzleWorld();
      const { angle } = sim.state.player;
      renderer.viewParticles.spawn({
        x: muzzle[0], y: muzzle[1], z: muzzle[2], life: 0.07, size: weaponId === "shotgun" ? 0.1 : 0.07,
        color: scaled(feel.light, 0.2), intensity: 5,
      });
      draw.sparks(renderer.viewParticles, muzzle[0], muzzle[1], muzzle[2], scaled(feel.light, 0.2), 6, 2.2, Math.cos(angle), 0.1, Math.sin(angle));
    });

    sim.on("meleeSwing", () => {
      meleeTimer = MELEE_SWING_DURATION;
    });

    return {
      muzzleWorld,

      get spread() {
        return muzzleFlash * 3 + gun.kick.x * 4;
      },

      reset() {
        heat = 0;
        muzzleFlash = 0;
        meleeTimer = 0;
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
        style.colors.paint = PAINT[weapon.id];
        style.channels.heat = heat * heat * 1.4;
        style.channels.charge = cooldown > 0 ? 0.15 + 0.6 * (1 - clamp(cooldown / cycle, 0, 1)) : 1;
        emitRig(rifleInstance, renderer.viewBatch, style);

        if (muzzleFlash > 0) {
          const k = muzzleFlash / muzzleFeel.flash;
          const muzzle = muzzleWorld();
          renderer.addLight(muzzle[0], muzzle[1], muzzle[2], scaled(muzzleFeel.light, k * k), 6);
        }
      },
    };
  }

  RC.render.viewmodel = { FEEL, createViewmodel };
})();
