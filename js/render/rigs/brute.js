(function () {
  "use strict";
  const RC = globalThis.RC;
  const { defineRig, resetPose } = RC.render.rig;
  const { HALF_PI, leg, standHeight, crouchDrop, stepLegs, mix } = RC.render.rigs.kit;

  // Heavy pressure chassis: a walking furnace with a piston maul for a right arm.
  const LEG = { parent: "pelvis", hip: [0, -0.04, 0.17], thigh: 0.25, shin: 0.26, bulk: 0.15, foot: [0.25, 0.07, 0.16] };
  const REST = { thigh: 0.38, shin: -0.76, foot: 0.38 };
  // The cells it covers in a step: long for legs this short, so it steps seldom for the ground
  // it covers. To reach that far it walks low, on bent knees (the pelvis's drop in animateBrute).
  const STRIDE = 0.76;
  const left = leg("L", -1, LEG);
  const right = leg("R", 1, LEG);

  function furnaceSlots() {
    return [0.14, 0.22, 0.3].map((y) => ({
      joint: "torso", shape: "cube", size: [0.03, 0.045, 0.24], offset: [-0.285, y, 0], color: "hot", emissive: 1.2, channel: "furnace",
    }));
  }

  function stacks() {
    const parts = [];
    for (const z of [-0.12, 0.12]) {
      parts.push(
        { joint: "torso", shape: "hex", size: [0.075, 0.18, 0.075], offset: [-0.2, 0.42, z], color: "steel" },
        { joint: "torso", shape: "cube", size: [0.045, 0.02, 0.045], offset: [-0.2, 0.515, z], color: "hot", emissive: 1.6, channel: "furnace" },
      );
    }
    return parts;
  }

  const bruteRig = defineRig({
    joints: [
      { name: "root", pos: [0, 0, 0] },
      { name: "pelvis", parent: "root", pos: [0, standHeight(LEG, REST), 0] },
      { name: "torso", parent: "pelvis", pos: [0, 0.1, 0] },
      { name: "head", parent: "torso", pos: [0.2, 0.3, 0] },
      ...left.joints,
      ...right.joints,
      { name: "armR", parent: "torso", pos: [0.04, 0.33, 0.31] },
      { name: "maul", parent: "armR", pos: [0, -0.27, 0] },
      { name: "armL", parent: "torso", pos: [0.04, 0.33, -0.31] },
      { name: "fist", parent: "armL", pos: [0, -0.25, 0] },
    ],
    parts: [
      { joint: "pelvis", shape: "cube", size: [0.24, 0.16, 0.36], color: "frame" },
      { joint: "pelvis", shape: "wedge", size: [0.1, 0.16, 0.2], offset: [0.17, -0.02, 0], color: "steel" },
      { joint: "torso", shape: "cube", size: [0.38, 0.34, 0.54], offset: [0.03, 0.2, 0], color: "armor" },
      { joint: "torso", shape: "cube", size: [0.26, 0.12, 0.36], offset: [0, 0.01, 0], color: "frame" },
      { joint: "torso", shape: "wedge", size: [0.14, 0.3, 0.44], offset: [0.29, 0.2, 0], color: "armor" },
      { joint: "torso", shape: "cube", size: [0.14, 0.26, 0.34], offset: [-0.2, 0.22, 0], color: "plate" },
      { joint: "torso", shape: "cube", size: [0.03, 0.2, 0.03], offset: [0.225, 0.2, -0.12], color: "glow", emissive: 0.5 },
      { joint: "torso", shape: "cube", size: [0.03, 0.2, 0.03], offset: [0.225, 0.2, 0.12], color: "glow", emissive: 0.5 },
      ...furnaceSlots(),
      ...stacks(),
      { joint: "head", shape: "cube", size: [0.15, 0.12, 0.18], offset: [0.02, 0, 0], color: "frame" },
      { joint: "head", shape: "wedge", size: [0.17, 0.06, 0.2], offset: [0.02, 0.085, 0], color: "armor" },
      { joint: "head", shape: "cube", size: [0.02, 0.03, 0.13], offset: [0.1, 0.005, 0], color: "glow", emissive: 1, channel: "eye" },
      { joint: "head", shape: "cube", size: [0.1, 0.04, 0.14], offset: [0.06, -0.07, 0], color: "steel" },
      ...left.parts,
      ...right.parts,
      { joint: "armR", shape: "cube", size: [0.2, 0.14, 0.19], offset: [0, 0.03, 0.02], color: "armor" },
      { joint: "armR", shape: "cube", size: [0.13, 0.27, 0.13], offset: [0, -0.13, 0], color: "frame" },
      { joint: "maul", shape: "hex", size: [0.14, 0.15, 0.14], rot: [HALF_PI, 0, 0], color: "steel" },
      { joint: "maul", shape: "cube", size: [0.15, 0.2, 0.15], offset: [0, -0.11, 0], color: "armor" },
      { joint: "maul", shape: "hex", size: [0.07, 0.16, 0.07], offset: [0, -0.27, 0], color: "steel" },
      { joint: "maul", shape: "cube", size: [0.25, 0.03, 0.25], offset: [0, -0.335, 0], color: "glow", emissive: 0.9, channel: "charge" },
      { joint: "maul", shape: "cube", size: [0.24, 0.19, 0.24], offset: [0, -0.44, 0], color: "steel" },
      { joint: "maul", shape: "cube", size: [0.2, 0.04, 0.2], offset: [0, -0.55, 0], color: "plate" },
      { joint: "armL", shape: "cube", size: [0.2, 0.14, 0.19], offset: [0, 0.03, -0.02], color: "armor" },
      { joint: "armL", shape: "cube", size: [0.12, 0.25, 0.12], offset: [0, -0.12, 0], color: "frame" },
      { joint: "fist", shape: "cube", size: [0.14, 0.2, 0.14], offset: [0, -0.1, 0], color: "armor" },
      { joint: "fist", shape: "cube", size: [0.16, 0.13, 0.16], offset: [0, -0.26, 0], color: "steel" },
      { joint: "torso", shape: "cube", size: [0.39, 0.03, 0.55], offset: [0.03, 0.33, 0], color: "accent", emissive: 0.9, when: "elite" },
      { joint: "head", shape: "spike", size: [0.04, 0.16, 0.04], offset: [-0.02, 0.17, 0], rot: [0, 0, 0.3], color: "accent", emissive: 0.8, when: "elite" },
      { joint: "armR", shape: "spike", size: [0.05, 0.2, 0.05], offset: [0, 0.18, 0.04], color: "accent", emissive: 0.8, when: "frenzied" },
      { joint: "armL", shape: "spike", size: [0.05, 0.2, 0.05], offset: [0, 0.18, -0.04], color: "accent", emissive: 0.8, when: "frenzied" },
      { joint: "torso", shape: "cube", size: [0.1, 0.36, 0.5], offset: [0.26, 0.2, 0], color: "steel", when: "armored" },
      { joint: "pelvis", shape: "cube", size: [0.34, 0.07, 0.5], offset: [0, -0.02, 0], color: "steel", when: "siegebound" },
      { joint: "footL", shape: "spike", size: [0.07, 0.17, 0.07], offset: [-0.07, 0.03, 0], rot: [0, 0, 2.6], color: "accent", emissive: 0.7, when: "siegebound" },
      { joint: "footR", shape: "spike", size: [0.07, 0.17, 0.07], offset: [-0.07, 0.03, 0], rot: [0, 0, 2.6], color: "accent", emissive: 0.7, when: "siegebound" },
      { joint: "torso", shape: "hex", size: [0.17, 0.32, 0.17], offset: [-0.1, 0.46, 0], rot: [HALF_PI, 0, 0], color: "accent", emissive: 0.55, when: "splitfeed" },
      { joint: "torso", shape: "hex", size: [0.2, 0.035, 0.2], offset: [-0.1, 0.46, 0.17], rot: [HALF_PI, 0, 0], color: "steel", when: "splitfeed" },
      { joint: "torso", shape: "hex", size: [0.2, 0.035, 0.2], offset: [-0.1, 0.46, -0.17], rot: [HALF_PI, 0, 0], color: "steel", when: "splitfeed" },
      { joint: "armR", shape: "cube", size: [0.24, 0.06, 0.23], offset: [0, 0.12, 0.02], color: "steel", when: "armored" },
      { joint: "armL", shape: "cube", size: [0.24, 0.06, 0.23], offset: [0, 0.12, -0.02], color: "steel", when: "armored" },
    ],
  });

  // raise = maul hauled overhead, strike = maul driven down and forward.
  function animateBrute(instance, anim, channels) {
    resetPose(instance);
    const p = instance.pose;
    const { walk, raise, strike } = anim;
    const s = Math.sin(anim.gait);
    const idle = 1 - walk;
    const breath = Math.sin(anim.time * 1.5);
    const crouch = raise * 0.3 + strike * 0.55;
    channels.eye = 0.8 + raise * 1.3;
    channels.charge = 0.25 + raise * 1.5 + strike * 1.1;
    channels.furnace = 0.6 + 0.2 * Math.sin(anim.time * 5) + raise * 0.9;

    // A foot lands at gait = pi / 2 and 3 pi / 2. Its weight comes down after each: the body
    // is lowest a moment later, the chest dips after that, and the head after the chest.
    p.pelvis.ty = -crouchDrop(LEG, REST, crouch) + walk * 0.02 * Math.cos(anim.gait * 2 - 0.5) - walk * 0.07 + idle * breath * 0.006;
    p.pelvis.tx = strike * 0.2 - raise * 0.06 - Math.abs(anim.flinchPitch) * 0.05;
    // It walks as a heavy thing does: the shoulder and the arm across from the leading foot come
    // forward, and it leans over the foot that is carrying it (s is 1 with the left foot fully
    // forward; the left is planted, and carrying, about gait = pi). The hips stay square: the
    // legs hang from them and are planted on their own (stepLegs), so a hip that turned or
    // rolled would drag a planted foot across the floor.
    p.torso.rz = -0.2 - walk * 0.1 + walk * 0.03 * Math.cos(anim.gait * 2 - 0.6) + idle * breath * 0.012 + raise * 0.34 - strike * 0.75 + anim.flinchPitch * 0.6;
    p.torso.ry = walk * s * 0.16 - raise * 0.45 + strike * 0.55 + anim.flinchYaw * 0.6;
    p.torso.rx = walk * Math.cos(anim.gait) * 0.09;
    p.head.rz = 0.16 + walk * 0.04 * Math.cos(anim.gait * 2 - 1) - raise * 0.25 + strike * 0.4 - anim.flinchPitch * 0.4;
    p.head.ry = idle * Math.sin(anim.time * 0.7) * 0.25 * (1 - raise);
    stepLegs(p, anim, LEG, REST, { stride: STRIDE, lift: 0.85, foot: 0.22 }, crouch);

    // Its arms are heavy: they swing behind the legs' time, and the maul behind its arm.
    const swing = walk * Math.sin(anim.gait - 0.45);
    p.armR.rz = mix(mix(0.2 + swing * 0.22, 3.05, raise), 1.3, strike);
    p.armR.rx = -0.12 - raise * 0.25 * (1 - strike);
    p.maul.rz = mix(mix(0.5 + walk * 0.1 * Math.sin(anim.gait - 1.3), -0.55, raise), 0.2, strike);
    p.armL.rz = 0.25 - swing * 0.3 + raise * 0.8 - strike * 1.1;
    p.armL.rx = 0.14 + raise * 0.2;
    p.fist.rz = 0.6 + raise * 0.4 - strike * 0.3;
  }

  RC.render.rigs.brute = {
    rig: bruteRig,
    animate: animateBrute,
    stride: STRIDE,
    strikeTime: 0.16,
    core: 0.86,
    height: 1.22,
    shadow: 0.4,
    flinch: 0.5,
  };
})();
