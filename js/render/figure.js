(function () {
  "use strict";
  const RC = globalThis.RC;
  const { clamp, damp, stepSpring, mat4 } = RC.core.math;
  const { createRigInstance, updateRig, emitRig, resetPose, createDebrisField } = RC.render.rig;
  const { scaled } = RC.render.draw;
  const { FEEL, createWeaponStyle } = RC.render.viewmodel;
  const { OVERHEAD_RULES } = RC.data.v3;
  const HALF_PI = Math.PI / 2;
  // The first-person rifle's own grip (rigs/rifle.js, its "gun" joint), which is where the figure
  // holds it. Its model is in view space: -Z forward, +X right.
  const RIFLE_GRIP = [0.115, -0.118, -0.3];
  const RING = { radius: 0.4, segments: 40, width: 0.016, glow: 0.55 };

  // The player's frame in the overhead view: the figure, the weapon in its hands, the ring it
  // stands in. First person draws none of this (render/viewmodel.js is the frame seen from
  // inside). It is told where the player is and animates from what the sim says happened.
  function createFigure(renderer, sim, draw) {
    const { frame, rifle } = RC.render.rigs;
    const body = createRigInstance(frame.rig);
    const gun = createRigInstance(rifle.rig);
    const gunJoint = rifle.rig.index.get("gun");
    const gripJoint = frame.rig.index.get(frame.grip.joint);
    const style = { colors: frame.colors, channels: { base: 1, eye: 1, trim: 1 }, tags: {}, flash: 0, rim: 0.22, heat: 0 };
    const gunStyle = createWeaponStyle("rifle", {});
    const wreck = createDebrisField();
    const wreckRng = RC.core.rngFromSource(Math.random);
    const root = mat4.create();
    const hand = mat4.create();
    const muzzle = new Float32Array(3);
    const kick = { x: 0, v: 0 };
    const flinch = { x: 0, v: 0 };
    let gait = 0;
    let walk = 0;
    let last = null;
    let flash = 0;
    let flashFeel = FEEL.rifle;
    let broken = false;

    function reset() {
      wreck.clear();
      broken = false;
      last = null;
      gait = 0;
      walk = 0;
      flash = 0;
      kick.x = 0;
      kick.v = 0;
      flinch.x = 0;
      flinch.v = 0;
    }

    sim.on("shotFired", ({ weaponId }) => {
      if (!sim.overhead) {
        return;
      }
      flashFeel = FEEL[weaponId];
      flash = flashFeel.flash;
      kick.v += 1.6;
    });
    sim.on("playerDamaged", ({ amount }) => {
      if (sim.overhead) {
        flinch.v += Math.min(amount, 24) * 0.5;
      }
    });
    sim.on("arenaChanged", ({ reason, offsetX, offsetY }) => {
      if (reason === "stage") {
        wreck.shift(offsetX, offsetY);
        last = null;
      }
    });

    // Where the weapon in its hands ends, as of the last draw.
    function muzzleWorld() {
      return muzzle;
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
      wreck.shatter(gun, gunStyle, wreckRng, burst);
    }

    // x, z: where the player stands this frame. facing: the way it aims.
    function drawFigure(dt, time, x, z, facing) {
      if (broken) {
        wreck.update(dt);
        wreck.emit(renderer.worldBatch);
        return;
      }
      if (dt > 0 && last) {
        const moved = Math.hypot(x - last.x, z - last.z);
        gait += (moved / frame.stride) * Math.PI;
        walk = damp(walk, clamp(moved / dt / 2.2, 0, 1), 10, dt);
        stepSpring(kick, 0, 260, 22, dt);
        stepSpring(flinch, 0, 240, 17, dt);
        flash = Math.max(0, flash - dt);
      }
      last = { x, z };

      mat4.identity(root);
      mat4.translate(root, root, x, 0, z);
      mat4.rotateY(root, root, -facing);
      frame.animate(body, { time, gait, walk, kick: clamp(kick.x * 0.03, -0.1, 0.25), flinch: clamp(flinch.x * 0.03, -1, 1) });
      updateRig(body, root);
      emitRig(body, renderer.worldBatch, style);

      const [gx, gy, gz] = frame.grip.at;
      mat4.translate(hand, body.world[gripJoint], gx, gy, gz);
      mat4.rotateY(hand, hand, -HALF_PI);
      mat4.translate(hand, hand, -RIFLE_GRIP[0], -RIFLE_GRIP[1], -RIFLE_GRIP[2]);
      resetPose(gun);
      updateRig(gun, hand);
      emitRig(gun, renderer.worldBatch, gunStyle);
      mat4.transformPoint(muzzle, gun.world[gunJoint], rifle.muzzle[0], rifle.muzzle[1], rifle.muzzle[2]);

      renderer.shadows.add(x, z, frame.shadow, 0.6);
      draw.floorRing(x, z, RING.radius, style.colors.glow, RING.glow, 0, RING.segments, RING.width);
      if (flash > 0) {
        const k = flash / flashFeel.flash;
        renderer.addLight(muzzle[0], muzzle[1], muzzle[2], scaled(flashFeel.light, k * k), 6);
      }
    }

    return { draw: drawFigure, muzzleWorld, shatter, reset, aimHeight: OVERHEAD_RULES.aimHeight };
  }

  RC.render.createFigure = createFigure;
})();
