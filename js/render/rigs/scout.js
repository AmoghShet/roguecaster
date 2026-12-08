(function () {
  "use strict";
  const RC = globalThis.RC;
  const { defineRig, resetPose } = RC.render.rig;

  const HALF_PI = Math.PI / 2;

  // Rig space: +X forward, +Y up, +Z right. Limbs pitch about Z (positive swings a hanging limb forward).
  function limb(side, z) {
    return {
      joints: [
        { name: `thigh${side}`, parent: "pelvis", pos: [0, -0.01, z * 0.13] },
        { name: `shin${side}`, parent: `thigh${side}`, pos: [0, -0.26, 0] },
        { name: `foot${side}`, parent: `shin${side}`, pos: [0, -0.28, 0] },
        { name: `arm${side}`, parent: "torso", pos: [0.1, 0.1, z * 0.2] },
        { name: `blade${side}`, parent: `arm${side}`, pos: [0, -0.2, 0] },
      ],
      parts: [
        { joint: `thigh${side}`, shape: "cube", size: [0.1, 0.27, 0.09], offset: [0, -0.13, 0], color: "armor" },
        { joint: `shin${side}`, shape: "hex", size: [0.085, 0.11, 0.085], rot: [HALF_PI, 0, 0], color: "steel" },
        { joint: `shin${side}`, shape: "cube", size: [0.055, 0.28, 0.06], offset: [0, -0.14, 0], color: "frame" },
        { joint: `shin${side}`, shape: "wedge", size: [0.07, 0.2, 0.07], offset: [0.045, -0.12, 0], color: "armor" },
        { joint: `foot${side}`, shape: "cube", size: [0.17, 0.045, 0.1], offset: [0.04, -0.02, 0], color: "steel" },
        { joint: `foot${side}`, shape: "spike", size: [0.04, 0.1, 0.05], offset: [0.165, -0.02, 0], rot: [0, 0, -HALF_PI], color: "blade" },
        { joint: `arm${side}`, shape: "hex", size: [0.1, 0.09, 0.1], rot: [HALF_PI, 0, 0], color: "steel" },
        { joint: `arm${side}`, shape: "cube", size: [0.06, 0.2, 0.06], offset: [0, -0.1, 0], color: "frame" },
        { joint: `arm${side}`, shape: "cube", size: [0.12, 0.07, 0.1], offset: [-0.01, 0.06, z * 0.02], color: "armor" },
        { joint: `blade${side}`, shape: "cube", size: [0.075, 0.11, 0.075], offset: [0, -0.05, 0], color: "armor" },
        { joint: `blade${side}`, shape: "spike", size: [0.07, 0.36, 0.022], offset: [0.012, -0.27, 0], rot: [0, 0, Math.PI], color: "blade", emissive: 0.12 },
      ],
    };
  }

  const left = limb("L", -1);
  const right = limb("R", 1);

  const scoutRig = defineRig({
    joints: [
      { name: "root", pos: [0, 0, 0] },
      { name: "pelvis", parent: "root", pos: [0, 0.515, 0] },
      { name: "torso", parent: "pelvis", pos: [0.02, 0.05, 0] },
      { name: "head", parent: "torso", pos: [0.21, 0.17, 0] },
      ...left.joints,
      ...right.joints,
    ],
    parts: [
      { joint: "pelvis", shape: "cube", size: [0.16, 0.1, 0.22], color: "frame" },
      { joint: "pelvis", shape: "wedge", size: [0.14, 0.08, 0.18], offset: [-0.13, 0.0, 0], rot: [0, Math.PI, 0], color: "steel" },
      { joint: "torso", shape: "cube", size: [0.3, 0.2, 0.3], offset: [0.05, 0.1, 0], color: "armor" },
      { joint: "torso", shape: "cube", size: [0.2, 0.08, 0.24], offset: [0.02, -0.03, 0], color: "frame" },
      { joint: "torso", shape: "wedge", size: [0.12, 0.2, 0.26], offset: [0.26, 0.1, 0], color: "armor" },
      { joint: "torso", shape: "wedge", size: [0.22, 0.12, 0.04], offset: [-0.07, 0.26, 0], color: "armor" },
      { joint: "torso", shape: "cube", size: [0.03, 0.07, 0.17], offset: [-0.112, 0.1, 0], color: "glow", emissive: 0.55 },
      { joint: "torso", shape: "cube", size: [0.2, 0.012, 0.012], offset: [0.06, 0.205, -0.1], color: "glow", emissive: 0.5 },
      { joint: "torso", shape: "cube", size: [0.2, 0.012, 0.012], offset: [0.06, 0.205, 0.1], color: "glow", emissive: 0.5 },
      { joint: "head", shape: "cube", size: [0.18, 0.12, 0.18], offset: [0.05, 0, 0], color: "frame" },
      { joint: "head", shape: "wedge", size: [0.2, 0.06, 0.12], offset: [0.03, 0.09, 0], color: "armor" },
      { joint: "head", shape: "cube", size: [0.022, 0.034, 0.15], offset: [0.142, 0.008, 0], color: "glow", emissive: 1, channel: "eye" },
      { joint: "head", shape: "cube", size: [0.09, 0.03, 0.12], offset: [0.1, -0.072, 0], color: "steel" },
      { joint: "head", shape: "spike", size: [0.02, 0.2, 0.02], offset: [-0.03, 0.15, 0.07], rot: [0, 0, 0.35], color: "steel" },
      ...left.parts,
      ...right.parts,
      { joint: "torso", shape: "cube", size: [0.31, 0.022, 0.31], offset: [0.05, 0.16, 0], color: "accent", emissive: 0.9, when: "elite" },
      { joint: "head", shape: "spike", size: [0.03, 0.16, 0.03], offset: [0.0, 0.14, 0], rot: [0, 0, 0.5], color: "accent", emissive: 0.8, when: "elite" },
      { joint: "torso", shape: "spike", size: [0.04, 0.2, 0.04], offset: [-0.08, 0.3, -0.08], rot: [0, 0, 0.7], color: "accent", emissive: 0.8, when: "frenzied" },
      { joint: "torso", shape: "spike", size: [0.04, 0.2, 0.04], offset: [-0.08, 0.3, 0.08], rot: [0, 0, 0.7], color: "accent", emissive: 0.8, when: "frenzied" },
      { joint: "torso", shape: "cube", size: [0.14, 0.16, 0.36], offset: [0.2, 0.12, 0], color: "steel", when: "armored" },
      { joint: "armL", shape: "cube", size: [0.15, 0.09, 0.12], offset: [-0.01, 0.09, -0.02], color: "steel", when: "armored" },
      { joint: "armR", shape: "cube", size: [0.15, 0.09, 0.12], offset: [-0.01, 0.09, 0.02], color: "steel", when: "armored" },
    ],
  });

  const REST = {
    torso: -0.3,
    head: 0.24,
    thigh: 0.6,
    shin: -1.1,
    foot: 0.5,
    arm: 0.5,
    blade: 0.9,
  };

  // anim: the common enemy contract (see actors.js). raise = blades up, strike = slam.
  function animateScout(instance, anim, channels) {
    resetPose(instance);
    const p = instance.pose;
    const lunge = anim.strike;
    channels.eye = 0.8 + anim.raise * 1.8;
    const walk = anim.walk;
    const s = Math.sin(anim.gait);
    const c = Math.cos(anim.gait);
    const idle = 1 - walk;
    const breath = Math.sin(anim.time * 2.1);

    p.pelvis.ty = -0.02 * walk + walk * 0.026 * Math.cos(anim.gait * 2) + idle * breath * 0.006
      - anim.raise * 0.07 - lunge * 0.05;
    p.pelvis.tx = lunge * 0.14 - Math.abs(anim.flinchPitch) * 0.08;
    p.pelvis.rx = walk * s * 0.07;
    p.pelvis.ry = walk * s * 0.1;

    p.torso.rz = REST.torso - walk * 0.1 + idle * breath * 0.015 + anim.raise * 0.3 - lunge * 0.5 + anim.flinchPitch;
    p.torso.ry = -walk * s * 0.2 + anim.flinchYaw;
    p.head.rz = REST.head + walk * 0.06 - anim.raise * 0.2 + lunge * 0.3 - anim.flinchPitch * 0.6;
    p.head.ry = walk * s * 0.1 + idle * Math.sin(anim.time * 0.9) * 0.4 * (1 - anim.raise);

    for (const [side, sign] of [["L", 1], ["R", -1]]) {
      const swing = s * sign;
      const lift = Math.max(0, c * sign);
      p[`thigh${side}`].rz = REST.thigh + walk * swing * 0.6 + anim.raise * 0.12;
      p[`shin${side}`].rz = REST.shin - walk * lift * 0.6 - anim.raise * 0.2 + lunge * 0.15;
      p[`foot${side}`].rz = REST.foot - walk * swing * 0.25 + walk * lift * 0.3 + anim.raise * 0.08;
      p[`arm${side}`].rz = REST.arm - walk * swing * 0.4 + anim.raise * 1.55 - lunge * 1.0;
      p[`arm${side}`].rx = (side === "L" ? -1 : 1) * (0.12 + anim.raise * 0.35);
      p[`blade${side}`].rz = REST.blade + walk * 0.08 - anim.raise * 0.75 + lunge * 0.55;
    }
  }

  RC.render.rigs = RC.render.rigs || {};
  RC.render.rigs.scout = {
    rig: scoutRig,
    animate: animateScout,
    stride: 0.44,
    strikeTime: 0.12,
    core: 0.62,
    height: 0.98,
    shadow: 0.3,
  };
})();
