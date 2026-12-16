(function () {
  "use strict";
  const RC = globalThis.RC;
  const { defineRig, resetPose } = RC.render.rig;
  const { HALF_PI, SIDES, leg, standHeight, stepLegs } = RC.render.rigs.kit;

  // The player's frame, as the overhead view sees it (first person has only its weapon and hands).
  // Lean, hunched forward on long legs, plates down its back, one antenna. Its face is the
  // game's icon: an ember oval, a dark core, a pale slit, stepped like pixels. It is trimmed and
  // lit in ember along its spine and stands in an ember ring, so that it is not lost among
  // hostiles, which are built from the same parts.
  // Rig space: +X forward, +Y up, +Z right.
  const LEGS = { parent: "pelvis", hip: [0, -0.01, 0.095], thigh: 0.26, shin: 0.3, bulk: 0.095, foot: [0.17, 0.045, 0.095], toe: true };
  const REST = { thigh: 0.55, shin: -1.0, foot: 0.45 };
  const STEP = { swing: 0.6, lift: 0.6, foot: 0.25 };
  const limbs = SIDES.map(([side, z]) => leg(side, z, LEGS));

  // The icon's oval is 42 by 50 with a core 20 by 28 and a slit 22 by 4 a little above centre.
  function mask(joint, x, height, width) {
    const slab = (tall, wide, forward, color, emissive = 0) => ({ joint, shape: "cube", size: [0.03, height * tall, width * wide], offset: [x + forward, 0, 0], color, emissive, channel: "eye" });
    return [
      slab(1, 0.5, 0, "mask", 0.09), slab(0.82, 0.82, 0, "mask", 0.09), slab(0.5, 1, 0, "mask", 0.09),
      slab(0.56, 0.26, 0.006, "core"), slab(0.4, 0.48, 0.006, "core"),
      { joint, shape: "cube", size: [0.03, height * 0.085, width * 0.56], offset: [x + 0.012, height * 0.07, 0], color: "visor", emissive: 0.4, channel: "eye" },
    ];
  }

  // Only the shoulders are in the rig. Each arm is drawn from its shoulder to wherever the hand
  // is on the weapon that frame (render/figure.js), so it follows a cut or a swing wherever it goes.
  function shoulder(side, z) {
    const bulk = 0.07;
    return {
      joints: [{ name: `arm${side}`, parent: "torso", pos: [0.12, 0.15, z * 0.17] }],
      parts: [{ joint: `arm${side}`, shape: "hex", size: [bulk * 1.35, bulk * 1.2, bulk * 1.35], rot: [HALF_PI, 0, 0], color: "steel" }],
    };
  }
  const arms = SIDES.map(([side, z]) => shoulder(side, z));

  const frameRig = defineRig({
    joints: [
      { name: "root", pos: [0, 0, 0] },
      { name: "pelvis", parent: "root", pos: [0, standHeight(LEGS, REST), 0] },
      { name: "torso", parent: "pelvis", pos: [0.02, 0.05, 0] },
      { name: "head", parent: "torso", pos: [0.22, 0.2, 0] },
      ...limbs.flatMap((limb) => limb.joints),
      ...arms.flatMap((each) => each.joints),
    ],
    parts: [
      { joint: "pelvis", shape: "cube", size: [0.15, 0.09, 0.2], color: "frame" },
      // The coat: three plates down the back, the middle one longest, each edged in ember.
      ...[-0.085, 0, 0.085].flatMap((z, index) => {
        const length = 0.3 + (index === 1 ? 0.06 : 0);
        return [
          { joint: "pelvis", shape: "cube", size: [0.028, length, 0.08], offset: [-0.13, -0.15, z], rot: [0, 0, -0.3], color: "plate" },
          { joint: "pelvis", shape: "cube", size: [0.03, 0.014, 0.07], offset: [-0.13 - Math.sin(0.3) * (length / 2), -0.15 - Math.cos(0.3) * (length / 2), z], rot: [0, 0, -0.3], color: "glow", emissive: 0.8, channel: "trim" },
        ];
      }),
      { joint: "torso", shape: "cube", size: [0.3, 0.17, 0.25], offset: [0.05, 0.09, 0], color: "armor" },
      { joint: "torso", shape: "wedge", size: [0.14, 0.17, 0.21], offset: [0.26, 0.09, 0], color: "armor" },
      { joint: "torso", shape: "cube", size: [0.2, 0.05, 0.3], offset: [-0.02, 0.16, 0], color: "plate" },
      { joint: "torso", shape: "wedge", size: [0.22, 0.16, 0.24], offset: [0.1, 0.26, 0], rot: [0, Math.PI, 0], color: "plate" },
      // The spine: what the lens sees of it from behind, which is half the time.
      { joint: "torso", shape: "cube", size: [0.3, 0.014, 0.04], offset: [0.02, 0.19, 0], color: "glow", emissive: 1.5, channel: "trim" },
      { joint: "torso", shape: "cube", size: [0.014, 0.1, 0.04], offset: [-0.105, 0.14, 0], color: "glow", emissive: 1.5, channel: "trim" },
      { joint: "head", shape: "cube", size: [0.15, 0.16, 0.17], color: "frame" },
      { joint: "head", shape: "spike", size: [0.016, 0.26, 0.016], offset: [-0.05, 0.17, 0.06], rot: [0, 0, 0.45], color: "steel" },
      ...mask("head", 0.082, 0.23, 0.19),
      ...limbs.flatMap((limb) => limb.parts),
      ...arms.flatMap((each) => each.parts),
    ],
  });

  // anim: { time, gait, walk 0..1, kick: recoil travel, flinch: -1..1, twist: how far the
  // shoulders are turned after the weapon hand, in radians to the right }
  function animateFrame(instance, anim) {
    resetPose(instance);
    const p = instance.pose;
    stepLegs(p, anim, REST, STEP);
    const idle = 1 - anim.walk;
    const breath = Math.sin(anim.time * 2.1);
    p.pelvis.ty = anim.walk * 0.02 * Math.cos(anim.gait * 2) - 0.012 * anim.walk + idle * breath * 0.005;
    p.torso.rz = -0.3 + idle * breath * 0.012 + anim.kick * 0.5 + anim.flinch * 0.25;
    p.torso.tx = -anim.kick * 0.25;
    // A positive turn about Y carries +X toward -Z, which is to the left.
    p.torso.ry = -anim.twist;
    p.head.rz = 0.26 - anim.kick * 0.3;
    // The head keeps to the aim while the shoulders turn.
    p.head.ry = anim.twist * 0.7;
  }

  RC.render.rigs.frame = {
    rig: frameRig,
    animate: animateFrame,
    stride: 0.5,
    shadow: 0.4,
    // Where a weapon hangs from: the point that is the eye to a first-person weapon's model, at
    // the base of the figure's neck. With it there, a weapon at rest sits in front of the chest.
    // `hold`: how much larger than first person's the weapon and its motion are drawn, since
    // they are seen from seventeen cells and not from a hand's length.
    carry: [0.005, 0.59, -0.064],
    hold: 1.25,
    // The shoulder joints, right then left, and each arm's two lengths.
    shoulders: ["armR", "armL"],
    arm: { upper: 0.2, fore: 0.24 },
    // Where a hand with nothing to hold hangs: forward, up, right of the root.
    idleHand: [0.1, 0.4, -0.24],
    colors: {
      frame: [0.1, 0.095, 0.115], steel: [0.36, 0.35, 0.38], blade: [0.9, 0.87, 0.82],
      armor: [0.44, 0.36, 0.34], plate: [0.2, 0.165, 0.19], glow: [1.0, 0.46, 0.13],
      mask: [1.0, 0.44, 0.22], core: [0.05, 0.045, 0.07], visor: [1.0, 0.95, 0.77],
    },
  };
})();
