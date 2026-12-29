(function () {
  "use strict";
  const RC = globalThis.RC;
  const { clamp } = RC.core.math;
  const { defineRig, resetPose } = RC.render.rig;
  const { HALF_PI, leg, standHeight, crouchDrop, stepLegs, ring } = RC.render.rigs.kit;

  // Control chassis: a thin reverse-kneed walker carrying a mast, and on the mast the hoop it
  // throws its ring from.
  const LEG = { parent: "pelvis", hip: [0, -0.02, 0.13], thigh: 0.26, shin: 0.34, bulk: 0.08, foot: [0.17, 0.045, 0.1], toe: true };
  const REST = { thigh: -0.5, shin: 1.1, foot: -0.6 };
  const left = leg("L", -1, LEG);
  const right = leg("R", 1, LEG);
  const HOOP = 0.23;

  function coils() {
    return [0.27, 0.36, 0.45].map((y, i) => ({
      joint: "mast", shape: "hex", size: [0.125, 0.03, 0.125], offset: [0, y, 0], color: "glow", emissive: 1, channel: `coil${i + 1}`,
    }));
  }

  const arrestorRig = defineRig({
    joints: [
      { name: "root", pos: [0, 0, 0] },
      { name: "pelvis", parent: "root", pos: [0, standHeight(LEG, REST), 0] },
      { name: "mast", parent: "pelvis", pos: [0, 0.03, 0] },
      // The yoke tips the hoop at the frame; the hoop turns on its own axis inside it.
      { name: "yoke", parent: "mast", pos: [0, 0.58, 0] },
      { name: "hoop", parent: "yoke", pos: [0, 0, 0] },
      ...left.joints,
      ...right.joints,
    ],
    parts: [
      { joint: "pelvis", shape: "cube", size: [0.13, 0.09, 0.2], color: "frame" },
      { joint: "pelvis", shape: "hex", size: [0.1, 0.28, 0.1], rot: [HALF_PI, 0, 0], color: "steel" },
      { joint: "mast", shape: "cube", size: [0.2, 0.17, 0.2], offset: [0, 0.11, 0], color: "armor" },
      { joint: "mast", shape: "wedge", size: [0.11, 0.17, 0.18], offset: [0.155, 0.11, 0], color: "armor" },
      { joint: "mast", shape: "cube", size: [0.1, 0.13, 0.15], offset: [-0.15, 0.12, 0], color: "plate" },
      { joint: "mast", shape: "cube", size: [0.024, 0.03, 0.09], offset: [0.17, 0.15, 0], color: "glow", emissive: 0.8, channel: "eye" },
      { joint: "mast", shape: "hex", size: [0.075, 0.4, 0.075], offset: [0, 0.38, 0], color: "steel" },
      { joint: "mast", shape: "hex", size: [0.14, 0.035, 0.14], offset: [0, 0.2, 0], color: "frame" },
      ...coils(),
      { joint: "mast", shape: "cube", size: [0.022, 0.32, 0.022], offset: [-0.06, 0.36, 0.05], color: "frame" },
      { joint: "mast", shape: "cube", size: [0.022, 0.32, 0.022], offset: [-0.06, 0.36, -0.05], color: "frame" },
      { joint: "yoke", shape: "hex", size: [0.11, 0.06, 0.11], color: "plate" },
      { joint: "yoke", shape: "spike", size: [0.045, 0.14, 0.045], offset: [0, 0.1, 0], color: "steel" },
      { joint: "hoop", shape: "cube", size: [HOOP * 2, 0.014, 0.022], color: "steel" },
      { joint: "hoop", shape: "cube", size: [0.022, 0.014, HOOP * 2], color: "steel" },
      ...ring("hoop", HOOP, 8, [0.15, 0.034, 0.034], () => ({ color: "glow", emissive: 1, channel: "hoop" })),
      ...left.parts,
      ...right.parts,
    ],
  });

  // raise = planted and throwing: the hoop lifts off the mast and tips at the frame, coil by coil.
  // It stays raised for as long as the ring holds. strike = the ring closing.
  function animateArrestor(instance, anim, channels) {
    resetPose(instance);
    const p = instance.pose;
    const { walk, raise, strike } = anim;
    const idle = 1 - walk;
    const breath = Math.sin(anim.time * 1.7);
    const plant = raise * 0.9 + strike * 0.2;
    channels.eye = 0.9 + raise * 1.4 + idle * breath * 0.1;
    channels.coil1 = 0.12 + clamp(raise * 3, 0, 1) * 0.5;
    channels.coil2 = 0.12 + clamp(raise * 3 - 1, 0, 1) * 0.5;
    channels.coil3 = 0.12 + clamp(raise * 3 - 2, 0, 1) * 0.5;
    channels.hoop = 0.35 + 0.1 * Math.sin(anim.time * 3) + raise * 0.45 + strike * 0.5;

    p.pelvis.ty = -crouchDrop(LEG, REST, plant) + walk * 0.028 * Math.cos(anim.gait * 2) + idle * breath * 0.005;
    p.pelvis.tx = -strike * 0.04 - Math.abs(anim.flinchPitch) * 0.05;
    p.pelvis.ry = walk * Math.sin(anim.gait) * 0.07;
    p.mast.rz = 0.03 + walk * Math.cos(anim.gait * 2) * 0.025 + idle * breath * 0.01 - raise * 0.09 + strike * 0.1 + anim.flinchPitch;
    p.mast.ry = anim.flinchYaw;
    p.yoke.ty = raise * 0.14;
    p.yoke.rz = -raise * 1.05 - strike * 0.3 + idle * breath * 0.03;
    p.hoop.ry = anim.time * 2.4;
    stepLegs(p, anim, LEG, REST, { stride: 0.42, lift: 0.45, foot: 0.25 }, plant);
  }

  RC.render.rigs.arrestor = {
    rig: arrestorRig,
    animate: animateArrestor,
    stride: 0.42,
    strikeTime: 0.12,
    core: 0.7,
    height: 1.3,
    shadow: 0.3,
    muzzle: { joint: "hoop", offset: [0, 0, 0] },
  };
})();
