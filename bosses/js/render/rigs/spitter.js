(function () {
  "use strict";
  const RC = globalThis.RC;
  const { clamp } = RC.core.math;
  const { defineRig, resetPose } = RC.render.rig;
  const { HALF_PI, leg, standHeight, crouchDrop, stepLegs } = RC.render.rigs.kit;

  // Ranged breach chassis: a reverse-kneed walker slung around a cast lance.
  const LEG = { parent: "pelvis", hip: [0, -0.02, 0.16], thigh: 0.22, shin: 0.3, bulk: 0.1, foot: [0.2, 0.05, 0.12], toe: true };
  const REST = { thigh: -0.6, shin: 1.3, foot: -0.7 };
  const left = leg("L", -1, LEG);
  const right = leg("R", 1, LEG);

  function coils() {
    return [0.16, 0.25, 0.34].map((x, i) => ({
      joint: "lance", shape: "cube", size: [0.03, 0.115, 0.115], offset: [x, 0, 0], color: "glow", emissive: 1, channel: `coil${i + 1}`,
    }));
  }

  function tanks() {
    const parts = [];
    for (const z of [-0.075, 0.075]) {
      parts.push(
        { joint: "hull", shape: "hex", size: [0.11, 0.2, 0.11], offset: [-0.22, 0.17, z], rot: [0, 0, HALF_PI], color: "glow", emissive: 0.3, channel: "tank" },
        { joint: "hull", shape: "hex", size: [0.125, 0.03, 0.125], offset: [-0.33, 0.17, z], rot: [0, 0, HALF_PI], color: "steel" },
        { joint: "hull", shape: "hex", size: [0.125, 0.03, 0.125], offset: [-0.2, 0.17, z], rot: [0, 0, HALF_PI], color: "steel" },
      );
    }
    return parts;
  }

  const spitterRig = defineRig({
    joints: [
      { name: "root", pos: [0, 0, 0] },
      { name: "pelvis", parent: "root", pos: [0, standHeight(LEG, REST), 0] },
      { name: "hull", parent: "pelvis", pos: [0, 0.02, 0] },
      { name: "lance", parent: "hull", pos: [0.14, 0.04, 0] },
      ...left.joints,
      ...right.joints,
    ],
    parts: [
      { joint: "pelvis", shape: "cube", size: [0.14, 0.1, 0.24], color: "frame" },
      { joint: "pelvis", shape: "hex", size: [0.12, 0.34, 0.12], rot: [HALF_PI, 0, 0], color: "steel" },
      { joint: "hull", shape: "cube", size: [0.36, 0.2, 0.26], offset: [0, 0.16, 0], color: "armor" },
      { joint: "hull", shape: "wedge", size: [0.16, 0.2, 0.24], offset: [0.26, 0.16, 0], color: "armor" },
      { joint: "hull", shape: "wedge", size: [0.3, 0.08, 0.2], offset: [-0.03, 0.3, 0], color: "plate" },
      { joint: "hull", shape: "cube", size: [0.3, 0.06, 0.2], offset: [0, 0.04, 0], color: "frame" },
      { joint: "hull", shape: "cube", size: [0.09, 0.07, 0.12], offset: [0.15, 0.285, 0], color: "frame" },
      { joint: "hull", shape: "cube", size: [0.024, 0.03, 0.08], offset: [0.2, 0.285, 0], color: "glow", emissive: 0.8, channel: "eye" },
      { joint: "hull", shape: "spike", size: [0.02, 0.2, 0.02], offset: [-0.1, 0.4, 0.09], rot: [0, 0, 0.4], color: "steel" },
      ...tanks(),
      { joint: "lance", shape: "cube", size: [0.16, 0.12, 0.13], offset: [0.04, 0, 0], color: "frame" },
      { joint: "lance", shape: "hex", size: [0.085, 0.44, 0.085], offset: [0.2, 0, 0], rot: [0, 0, -HALF_PI], color: "steel" },
      ...coils(),
      { joint: "lance", shape: "cube", size: [0.04, 0.11, 0.11], offset: [0.42, 0, 0], color: "plate" },
      { joint: "lance", shape: "cube", size: [0.012, 0.06, 0.06], offset: [0.445, 0, 0], color: "glow", emissive: 1.4, channel: "muzzle" },
      ...left.parts,
      ...right.parts,
      { joint: "hull", shape: "cube", size: [0.37, 0.025, 0.27], offset: [0, 0.2, 0], color: "accent", emissive: 0.9, when: "elite" },
      { joint: "hull", shape: "spike", size: [0.035, 0.18, 0.035], offset: [-0.14, 0.4, 0], rot: [0, 0, 0.5], color: "accent", emissive: 0.8, when: "frenzied" },
      { joint: "hull", shape: "spike", size: [0.035, 0.14, 0.035], offset: [-0.02, 0.38, 0], rot: [0, 0, 0.5], color: "accent", emissive: 0.8, when: "frenzied" },
      { joint: "hull", shape: "cube", size: [0.3, 0.16, 0.3], offset: [0.02, 0.17, 0], color: "steel", when: "armored" },
      { joint: "lance", shape: "hex", size: [0.06, 0.34, 0.06], offset: [0.17, -0.085, 0], rot: [0, 0, -HALF_PI], color: "steel", when: "burstfire" },
      { joint: "hull", shape: "hex", size: [0.17, 0.17, 0.17], offset: [-0.1, 0.4, 0], rot: [0, 0, HALF_PI], color: "accent", emissive: 0.55, when: "splitfeed" },
      { joint: "hull", shape: "hex", size: [0.2, 0.035, 0.2], offset: [-0.18, 0.4, 0], rot: [0, 0, HALF_PI], color: "steel", when: "splitfeed" },
      { joint: "lance", shape: "cube", size: [0.012, 0.045, 0.045], offset: [0.345, -0.085, 0], color: "accent", emissive: 1.4, channel: "muzzle", when: "burstfire" },
    ],
  });

  // raise = braced and charging, coil by coil; strike = the lance kicks back as the cast leaves.
  function animateSpitter(instance, anim, channels) {
    resetPose(instance);
    const p = instance.pose;
    const { walk, raise, strike } = anim;
    const idle = 1 - walk;
    const breath = Math.sin(anim.time * 1.9);
    const crouch = raise * 0.8 + strike * 0.3;
    channels.eye = 0.9 + raise * 1.2;
    channels.coil1 = 0.15 + clamp(raise * 3, 0, 1) * 1.3;
    channels.coil2 = 0.15 + clamp(raise * 3 - 1, 0, 1) * 1.3;
    channels.coil3 = 0.15 + clamp(raise * 3 - 2, 0, 1) * 1.3;
    channels.muzzle = raise * raise * 1.6 + strike * 1.6;
    channels.tank = 0.7 + 0.2 * Math.sin(anim.time * 3) - raise * 0.35 + strike * 0.8;

    p.pelvis.ty = -crouchDrop(LEG, REST, crouch) + walk * 0.03 * Math.cos(anim.gait * 2) + idle * breath * 0.005;
    p.pelvis.tx = -strike * 0.07 - Math.abs(anim.flinchPitch) * 0.06;
    p.pelvis.ry = walk * Math.sin(anim.gait) * 0.08;
    p.hull.tx = walk * Math.sin(anim.gait * 2) * 0.018;
    p.hull.rz = 0.05 + walk * Math.cos(anim.gait * 2) * 0.03 + idle * breath * 0.012 - raise * 0.08 + strike * 0.3 + anim.flinchPitch;
    p.hull.ry = idle * Math.sin(anim.time * 0.7) * 0.25 * (1 - raise) + anim.flinchYaw;
    p.lance.tx = -raise * 0.03 - strike * 0.13;
    p.lance.rz = -strike * 0.1;
    stepLegs(p, anim, LEG, REST, { stride: 0.4, lift: 0.5, foot: 0.25 }, crouch);
  }

  RC.render.rigs.spitter = {
    rig: spitterRig,
    animate: animateSpitter,
    stride: 0.4,
    strikeTime: 0.07,
    core: 0.62,
    height: 0.98,
    shadow: 0.34,
    muzzle: { joint: "lance", offset: [0.46, 0, 0] },
  };
})();
