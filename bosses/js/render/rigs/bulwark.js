(function () {
  "use strict";
  const RC = globalThis.RC;
  const { defineRig, resetPose } = RC.render.rig;
  const { HALF_PI, leg, standHeight, crouchDrop, stepLegs, mix } = RC.render.rigs.kit;

  // Shielded frontliner: a tower slab on the left arm, a breaching ram on the right.
  const LEG = { parent: "pelvis", hip: [0, -0.04, 0.19], thigh: 0.23, shin: 0.24, bulk: 0.17, foot: [0.26, 0.08, 0.18] };
  const REST = { thigh: 0.3, shin: -0.6, foot: 0.3 };
  const left = leg("L", -1, LEG);
  const right = leg("R", 1, LEG);

  // Shield poses relative to the torso: carried at the side, braced in front, thrown open for the ram.
  const CARRIED = { tx: 0.04, ty: -0.14, tz: -0.46, ry: 1.0 };
  const BRACED = { tx: 0.4, ty: -0.2, tz: -0.02, ry: 0 };
  const OPEN = { tx: -0.08, ty: -0.12, tz: -0.5, ry: 1.75 };

  function shieldParts() {
    const parts = [
      { joint: "shield", shape: "cube", size: [0.05, 0.72, 0.6], color: "armor" },
      { joint: "shield", shape: "cube", size: [0.07, 0.08, 0.5], offset: [0, 0.4, 0], color: "steel" },
      { joint: "shield", shape: "cube", size: [0.065, 0.74, 0.045], offset: [0, 0, -0.3], color: "steel" },
      { joint: "shield", shape: "cube", size: [0.065, 0.74, 0.045], offset: [0, 0, 0.3], color: "steel" },
      { joint: "shield", shape: "cube", size: [0.06, 0.03, 0.26], offset: [0.002, 0.25, 0], color: "frame" },
      { joint: "shield", shape: "hex", size: [0.22, 0.05, 0.22], offset: [0.04, 0.02, 0], rot: [0, 0, HALF_PI], color: "steel" },
      { joint: "shield", shape: "cube", size: [0.02, 0.1, 0.1], offset: [0.07, 0.02, 0], color: "brace", emissive: 1, channel: "brace" },
      { joint: "shield", shape: "cube", size: [0.014, 0.58, 0.03], offset: [0.03, 0, -0.22], color: "brace", emissive: 1, channel: "brace" },
      { joint: "shield", shape: "cube", size: [0.014, 0.58, 0.03], offset: [0.03, 0, 0.22], color: "brace", emissive: 1, channel: "brace" },
      { joint: "shield", shape: "cube", size: [0.05, 0.1, 0.12], offset: [-0.05, 0.02, 0], color: "frame" },
    ];
    for (const z of [-0.2, 0, 0.2]) {
      parts.push({ joint: "shield", shape: "spike", size: [0.05, 0.12, 0.1], offset: [0, -0.42, z], rot: [0, 0, Math.PI], color: "steel" });
    }
    return parts;
  }

  const bulwarkRig = defineRig({
    joints: [
      { name: "root", pos: [0, 0, 0] },
      { name: "pelvis", parent: "root", pos: [0, standHeight(LEG, REST), 0] },
      { name: "torso", parent: "pelvis", pos: [0, 0.1, 0] },
      { name: "head", parent: "torso", pos: [0.14, 0.42, 0] },
      ...left.joints,
      ...right.joints,
      { name: "armL", parent: "torso", pos: [0.06, 0.3, -0.31] },
      { name: "shield", parent: "torso", pos: [0, 0.3, 0] },
      { name: "armR", parent: "torso", pos: [0.04, 0.3, 0.31] },
      { name: "ram", parent: "armR", pos: [0, -0.24, 0] },
    ],
    parts: [
      { joint: "pelvis", shape: "cube", size: [0.26, 0.16, 0.4], color: "frame" },
      { joint: "pelvis", shape: "cube", size: [0.08, 0.2, 0.3], offset: [0.15, -0.04, 0], color: "steel" },
      { joint: "torso", shape: "cube", size: [0.36, 0.36, 0.54], offset: [0.02, 0.2, 0], color: "armor" },
      { joint: "torso", shape: "cube", size: [0.26, 0.1, 0.38], offset: [0, 0, 0], color: "frame" },
      { joint: "torso", shape: "wedge", size: [0.12, 0.3, 0.48], offset: [0.26, 0.2, 0], color: "armor" },
      { joint: "torso", shape: "cube", size: [0.3, 0.1, 0.44], offset: [0, 0.41, 0], color: "steel" },
      { joint: "torso", shape: "cube", size: [0.12, 0.3, 0.36], offset: [-0.22, 0.22, 0], color: "plate" },
      { joint: "torso", shape: "cube", size: [0.02, 0.2, 0.22], offset: [-0.285, 0.22, 0], color: "glow", emissive: 0.6 },
      { joint: "head", shape: "cube", size: [0.16, 0.1, 0.2], offset: [0, 0.02, 0], color: "frame" },
      { joint: "head", shape: "wedge", size: [0.18, 0.05, 0.2], offset: [0, 0.095, 0], color: "armor" },
      { joint: "head", shape: "cube", size: [0.02, 0.025, 0.16], offset: [0.085, 0.035, 0], color: "glow", emissive: 1, channel: "eye" },
      { joint: "head", shape: "cube", size: [0.02, 0.06, 0.025], offset: [0.085, 0.005, 0], color: "glow", emissive: 1, channel: "eye" },
      ...left.parts,
      ...right.parts,
      { joint: "armL", shape: "cube", size: [0.2, 0.15, 0.2], offset: [0, 0.03, -0.02], color: "armor" },
      { joint: "armL", shape: "cube", size: [0.12, 0.3, 0.12], offset: [0, -0.14, 0], color: "frame" },
      ...shieldParts(),
      { joint: "armR", shape: "cube", size: [0.2, 0.15, 0.2], offset: [0, 0.03, 0.02], color: "armor" },
      { joint: "armR", shape: "cube", size: [0.13, 0.24, 0.13], offset: [0, -0.12, 0], color: "frame" },
      { joint: "ram", shape: "hex", size: [0.14, 0.16, 0.14], rot: [HALF_PI, 0, 0], color: "steel" },
      { joint: "ram", shape: "cube", size: [0.15, 0.16, 0.15], offset: [0, -0.09, 0], color: "armor" },
      { joint: "ram", shape: "hex", size: [0.17, 0.26, 0.17], offset: [0, -0.26, 0], color: "steel" },
      { joint: "ram", shape: "cube", size: [0.19, 0.025, 0.19], offset: [0, -0.2, 0], color: "glow", emissive: 0.9, channel: "charge" },
      { joint: "ram", shape: "cube", size: [0.21, 0.09, 0.21], offset: [0, -0.42, 0], color: "plate" },
      { joint: "torso", shape: "cube", size: [0.37, 0.03, 0.55], offset: [0.02, 0.3, 0], color: "accent", emissive: 0.9, when: "elite" },
      { joint: "shield", shape: "cube", size: [0.056, 0.03, 0.6], offset: [0.002, -0.2, 0], color: "accent", emissive: 1, when: "elite" },
      { joint: "shield", shape: "spike", size: [0.05, 0.16, 0.05], offset: [0.05, 0.3, -0.18], rot: [0, 0, -HALF_PI], color: "accent", emissive: 0.8, when: "frenzied" },
      { joint: "shield", shape: "spike", size: [0.05, 0.16, 0.05], offset: [0.05, 0.3, 0.18], rot: [0, 0, -HALF_PI], color: "accent", emissive: 0.8, when: "frenzied" },
      { joint: "shield", shape: "cube", size: [0.03, 0.5, 0.36], offset: [0.035, -0.06, 0], color: "steel", when: "armored" },
      { joint: "torso", shape: "cube", size: [0.34, 0.06, 0.6], offset: [0, 0.37, 0], color: "steel", when: "armored" },
      { joint: "pelvis", shape: "cube", size: [0.34, 0.07, 0.54], offset: [0, -0.02, 0], color: "steel", when: "siegebound" },
      { joint: "footL", shape: "spike", size: [0.075, 0.17, 0.075], offset: [-0.07, 0.03, 0], rot: [0, 0, 2.6], color: "accent", emissive: 0.7, when: "siegebound" },
      { joint: "footR", shape: "spike", size: [0.075, 0.17, 0.075], offset: [-0.07, 0.03, 0], rot: [0, 0, 2.6], color: "accent", emissive: 0.7, when: "siegebound" },
      { joint: "shield", shape: "spike", size: [0.06, 0.2, 0.06], offset: [0.02, -0.42, 0], rot: [0, 0, Math.PI], color: "accent", emissive: 0.7, when: "siegebound" },
    ],
  });

  // brace = shield planted in front; raise = shield thrown open, ram drawn back; strike = ram driven out.
  function animateBulwark(instance, anim, channels) {
    resetPose(instance);
    const p = instance.pose;
    const { walk, raise, strike } = anim;
    const brace = anim.brace * (1 - raise);
    const open = Math.max(raise, strike * 0.8);
    const s = Math.sin(anim.gait);
    const idle = 1 - walk;
    const breath = Math.sin(anim.time * 1.3);
    const crouch = brace * 0.25 + raise * 0.3 + strike * 0.4;
    channels.eye = 0.8 + raise * 1.3;
    channels.brace = 0.1 + brace * 0.8 + 0.12 * brace * Math.sin(anim.time * 7);
    channels.charge = 0.25 + raise * 1.5 + strike * 1.1;

    p.pelvis.ty = -crouchDrop(LEG, REST, crouch) + walk * 0.022 * Math.cos(anim.gait * 2) - walk * 0.015 + idle * breath * 0.005;
    p.pelvis.tx = strike * 0.16 - raise * 0.05 - Math.abs(anim.flinchPitch) * 0.03;
    p.pelvis.rx = walk * s * 0.07;
    p.pelvis.ry = walk * s * 0.08;
    p.torso.rz = -0.1 - brace * 0.14 - walk * 0.04 + raise * 0.12 - strike * 0.4 + anim.flinchPitch * 0.4;
    p.torso.ry = -walk * s * 0.1 - raise * 0.55 + strike * 0.45 + anim.flinchYaw * 0.4;
    p.head.rz = 0.06 + brace * 0.1 - anim.flinchPitch * 0.3;
    p.head.ry = idle * Math.sin(anim.time * 0.6) * 0.2 * (1 - raise) + raise * 0.4 - strike * 0.3;
    stepLegs(p, anim, LEG, REST, { stride: 0.42, lift: 0.45, foot: 0.2 }, crouch);

    const shield = p.shield;
    for (const key of ["tx", "ty", "tz", "ry"]) {
      shield[key] = mix(mix(CARRIED[key], BRACED[key], brace), OPEN[key], open);
    }
    shield.ty += walk * 0.012 * Math.cos(anim.gait * 2);
    shield.rz = -brace * 0.08 + anim.flinchPitch * 0.5 * brace;
    p.armL.rz = mix(mix(0.35, 1.25, brace), 0.1, open);
    p.armL.rx = mix(mix(0.5, -0.5, brace), 0.9, open);

    p.armR.rz = mix(mix(0.15 - walk * s * 0.25, -0.95, raise), 1.45, strike);
    p.armR.rx = -0.1 - raise * 0.15;
    p.ram.rz = mix(mix(0.7, 2.05, raise), 0.1, strike);
  }

  RC.render.rigs.bulwark = {
    rig: bulwarkRig,
    animate: animateBulwark,
    stride: 0.42,
    strikeTime: 0.16,
    core: 0.84,
    height: 1.18,
    shadow: 0.44,
    flinch: 0.35,
  };
})();
