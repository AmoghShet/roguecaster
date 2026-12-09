(function () {
  "use strict";
  const RC = globalThis.RC;
  const { defineRig, resetPose } = RC.render.rig;
  const { HALF_PI } = RC.render.rigs.kit;

  // Area-denial chassis: a squat four-legged mortar carriage with a pod drum behind the tube.
  const UPPER = 0.2;
  const LOWER = 0.36;
  const ELEVATION = 0.55;
  const KNEE = -1.95;
  const BODY_Y = 0.28;
  const SQUAT = 0.25;
  // [name, base yaw (local +X points outward), side sign, gait sign]. Diagonal pairs step together.
  const LEGS = [
    ["FL", 0.9, 1, 1],
    ["FR", -0.9, -1, -1],
    ["BL", Math.PI - 0.9, 1, -1],
    ["BR", -(Math.PI - 0.9), -1, 1],
  ];
  const HIP = { FL: [0.15, 0.02, -0.15], FR: [0.15, 0.02, 0.15], BL: [-0.15, 0.02, -0.15], BR: [-0.15, 0.02, 0.15] };

  function legs() {
    const joints = [];
    const parts = [];
    for (const [name] of LEGS) {
      joints.push(
        { name: `hip${name}`, parent: "body", pos: HIP[name] },
        { name: `knee${name}`, parent: `hip${name}`, pos: [UPPER, 0, 0] },
      );
      parts.push(
        { joint: `hip${name}`, shape: "hex", size: [0.11, 0.09, 0.11], color: "steel" },
        { joint: `hip${name}`, shape: "cube", size: [UPPER + 0.02, 0.07, 0.08], offset: [UPPER / 2, 0, 0], color: "armor" },
        { joint: `knee${name}`, shape: "hex", size: [0.09, 0.1, 0.09], rot: [HALF_PI, 0, 0], color: "steel" },
        { joint: `knee${name}`, shape: "cube", size: [LOWER, 0.05, 0.055], offset: [LOWER / 2, 0, 0], color: "frame" },
        { joint: `knee${name}`, shape: "wedge", size: [0.2, 0.05, 0.07], offset: [0.12, 0.04, 0], color: "armor" },
        { joint: `knee${name}`, shape: "spike", size: [0.05, 0.1, 0.05], offset: [LOWER + 0.04, 0, 0], rot: [0, 0, -HALF_PI], color: "blade" },
      );
    }
    return { joints, parts };
  }
  const carriage = legs();

  function pods() {
    return [0, 1, 2, 3].map((i) => {
      const angle = (i / 4) * Math.PI * 2;
      return {
        joint: "drum", shape: "cube", size: [0.055, 0.055, 0.17], offset: [Math.cos(angle) * 0.07, Math.sin(angle) * 0.07, 0],
        color: "glow", emissive: 0.45, channel: "store",
      };
    });
  }

  const seederRig = defineRig({
    joints: [
      { name: "root", pos: [0, 0, 0] },
      { name: "body", parent: "root", pos: [0, BODY_Y, 0] },
      ...carriage.joints,
      { name: "tube", parent: "body", pos: [0.02, 0.13, 0] },
      { name: "drum", parent: "body", pos: [-0.2, 0.12, 0] },
    ],
    parts: [
      { joint: "body", shape: "hex", size: [0.44, 0.13, 0.44], offset: [0, 0.02, 0], color: "armor" },
      { joint: "body", shape: "hex", size: [0.26, 0.06, 0.26], offset: [0, -0.07, 0], color: "frame" },
      { joint: "body", shape: "cube", size: [0.26, 0.07, 0.3], offset: [0.02, 0.11, 0], color: "frame" },
      { joint: "body", shape: "wedge", size: [0.12, 0.12, 0.28], offset: [0.26, 0.02, 0], color: "armor" },
      { joint: "body", shape: "cube", size: [0.03, 0.028, 0.16], offset: [0.215, 0.06, 0], color: "glow", emissive: 0.6, channel: "eye" },
      ...carriage.parts,
      { joint: "tube", shape: "hex", size: [0.2, 0.06, 0.2], offset: [0, 0.02, 0], color: "steel" },
      { joint: "tube", shape: "hex", size: [0.15, 0.34, 0.15], offset: [0, 0.2, 0], color: "plate" },
      { joint: "tube", shape: "cube", size: [0.165, 0.03, 0.165], offset: [0, 0.14, 0], color: "steel" },
      { joint: "tube", shape: "cube", size: [0.165, 0.03, 0.165], offset: [0, 0.26, 0], color: "steel" },
      { joint: "tube", shape: "hex", size: [0.18, 0.04, 0.18], offset: [0, 0.37, 0], color: "steel" },
      { joint: "tube", shape: "hex", size: [0.11, 0.03, 0.11], offset: [0, 0.385, 0], color: "glow", emissive: 1.5, channel: "pod" },
      { joint: "drum", shape: "hex", size: [0.2, 0.16, 0.2], rot: [HALF_PI, 0, 0], color: "armor" },
      ...pods(),
      { joint: "body", shape: "hex", size: [0.46, 0.02, 0.46], offset: [0, 0.09, 0], color: "accent", emissive: 0.9, when: "elite" },
      { joint: "tube", shape: "cube", size: [0.17, 0.02, 0.17], offset: [0, 0.32, 0], color: "accent", emissive: 1, when: "elite" },
      { joint: "body", shape: "spike", size: [0.04, 0.18, 0.04], offset: [-0.1, 0.18, -0.16], rot: [0.4, 0, 0.3], color: "accent", emissive: 0.8, when: "frenzied" },
      { joint: "body", shape: "spike", size: [0.04, 0.18, 0.04], offset: [-0.1, 0.18, 0.16], rot: [-0.4, 0, 0.3], color: "accent", emissive: 0.8, when: "frenzied" },
      { joint: "body", shape: "cube", size: [0.1, 0.16, 0.36], offset: [0.24, 0.04, 0], color: "steel", when: "armored" },
      { joint: "tube", shape: "hex", size: [0.2, 0.14, 0.2], offset: [0, 0.12, 0], color: "steel", when: "armored" },
      { joint: "body", shape: "hex", size: [0.56, 0.05, 0.56], offset: [0, -0.06, 0], color: "steel", when: "siegebound" },
      { joint: "body", shape: "spike", size: [0.07, 0.2, 0.07], offset: [0.2, -0.16, 0.2], rot: [0, 0, Math.PI], color: "accent", emissive: 0.7, when: "siegebound" },
      { joint: "body", shape: "spike", size: [0.07, 0.2, 0.07], offset: [0.2, -0.16, -0.2], rot: [0, 0, Math.PI], color: "accent", emissive: 0.7, when: "siegebound" },
      { joint: "body", shape: "spike", size: [0.07, 0.2, 0.07], offset: [-0.24, -0.16, 0], rot: [0, 0, Math.PI], color: "accent", emissive: 0.7, when: "siegebound" },
    ],
  });

  // raise = carriage squats, tube elevates, a pod climbs into the muzzle; strike = the tube thumps down.
  function animateSeeder(instance, anim, channels) {
    resetPose(instance);
    const p = instance.pose;
    const { walk, raise, strike, time } = anim;
    const s = Math.sin(anim.gait);
    const c = Math.cos(anim.gait);
    const squat = raise * 0.8 + strike * 0.7;
    channels.eye = 0.8 + raise * 1.2;
    channels.pod = raise * raise * 1.5 * (1 - strike) + strike * 0.4;
    channels.store = 0.6 + 0.2 * Math.sin(time * 2) + raise * 0.6;

    p.body.ty = -UPPER * (Math.sin(ELEVATION + SQUAT * squat) - Math.sin(ELEVATION)) + walk * 0.012 * Math.cos(anim.gait * 2)
      + (1 - walk) * Math.sin(time * 1.6) * 0.004;
    p.body.tx = -strike * 0.04 - Math.abs(anim.flinchPitch) * 0.05;
    p.body.rx = walk * s * 0.05 + anim.flinchYaw * 0.5;
    p.body.rz = anim.flinchPitch * 0.8 + strike * 0.06;
    for (const [name, yaw, side, sign] of LEGS) {
      const swing = s * sign * walk;
      const lift = Math.max(0, c * sign) * walk;
      p[`hip${name}`].ry = yaw - side * swing * 0.36;
      p[`hip${name}`].rz = ELEVATION + SQUAT * squat + lift * 0.3;
      p[`knee${name}`].rz = KNEE - SQUAT * squat;
    }
    p.tube.rz = -0.8 + raise * 0.52 + strike * 0.05;
    p.tube.ty = -strike * 0.09;
    p.drum.rz = time * 0.5 + raise * 1.57;
  }

  RC.render.rigs.seeder = {
    rig: seederRig,
    animate: animateSeeder,
    stride: 0.3,
    strikeTime: 0.08,
    core: 0.38,
    height: 0.82,
    shadow: 0.36,
    flinch: 0.7,
    muzzle: { joint: "tube", offset: [0, 0.4, 0] },
  };
})();
