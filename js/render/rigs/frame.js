(function () {
  "use strict";
  const RC = globalThis.RC;
  const { clamp, lerp, smoothstep } = RC.core.math;
  const { defineRig, resetPose } = RC.render.rig;
  const { HALF_PI, SIDES, leg, standHeight } = RC.render.rigs.kit;
  const TAU = Math.PI * 2;

  // The player's frame, as the overhead view sees it (first person has only its weapon and hands).
  // Lean, hunched forward on long legs, plates down its back, one antenna. Its face is the
  // game's icon: an ember oval, a dark core, a pale slit, stepped like pixels. It is trimmed and
  // lit in ember along its spine and stands in an ember ring, so that it is not lost among
  // hostiles, which are built from the same parts.
  // Rig space: +X forward, +Y up, +Z right.
  const LEGS = { parent: "pelvis", hip: [0, -0.01, 0.095], thigh: 0.26, shin: 0.3, bulk: 0.095, foot: [0.17, 0.045, 0.095], toe: true };
  const REST = { thigh: 0.55, shin: -1.0, foot: 0.45 };
  const limbs = SIDES.map(([side, z]) => leg(side, z, LEGS));
  // Where the ankle is at rest: ahead of the hip and below it.
  const STAND = {
    x: LEGS.thigh * Math.sin(REST.thigh) + LEGS.shin * Math.sin(REST.thigh + REST.shin),
    drop: LEGS.thigh * Math.cos(REST.thigh) + LEGS.shin * Math.cos(REST.thigh + REST.shin),
  };
  // The frame's gait, each pair a crawl's value and a run's (pace 0 and 1).
  //   step     cells one step covers: with the speed it sets how many steps a second
  //   duty     the share of a stride a foot is on the floor; under half, both are off it between
  //            steps, which is a run
  //   lift     how high a foot is carried forward
  //   bob      the hips' rise and fall. Walking they are highest over the planted foot, running
  //            lowest: `tide` is the pace across which that turns over.
  //   crouch   how much lower the hips ride at a run; sway: how far they shift over the planted
  //            foot; counter: how far the shoulders turn against the stride, in radians
  //   back     a backward step's length, as a share of a forward one
  const GAIT = { step: [0.42, 0.74], duty: [0.6, 0.38], lift: [0.06, 0.15], bob: [0.01, 0.024], tide: [0.4, 0.75], crouch: 0.035, sway: 0.012, counter: 0.09, back: 0.75 };

  // What the weapon does to the body that holds it: radians the shoulders are thrown back for
  // each unit of recoil; how far the hips sink, and the shoulders come over, for a full charge.
  const CARRY = { kick: 0.9, sink: 0.025, over: 0.1 };

  function stepLength(pace, backing) {
    return lerp(GAIT.step[0], GAIT.step[1], pace) * (backing ? GAIT.back : 1);
  }

  // Bends a leg so that its ankle is `x` ahead of the hip and `drop` below it, knee forward.
  // Returns the shin's lean from straight down, which the foot is levelled against.
  function reachLeg(pose, side, x, drop) {
    const a = LEGS.thigh;
    const b = LEGS.shin;
    const d = clamp(Math.hypot(x, drop), Math.abs(a - b) + 0.01, a + b - 0.004);
    const knee = Math.acos(clamp((a * a + b * b - d * d) / (2 * a * b), -1, 1));
    const thigh = Math.atan2(x, drop) + Math.acos(clamp((a * a + d * d - b * b) / (2 * a * d), -1, 1));
    pose[`thigh${side}`].rz = thigh;
    pose[`shin${side}`].rz = knee - Math.PI;
    return thigh + knee - Math.PI;
  }

  // Each foot is put where the step has it and its leg bent to reach it, so that a planted foot
  // stays where it was planted while the body passes over it. The legs step the way the hips
  // face, which is the way the frame is going (render/figure.js turns them); `backing` steps
  // them backwards.
  function strideLegs(p, anim) {
    const { walk, pace, gait } = anim;
    const duty = lerp(GAIT.duty[0], GAIT.duty[1], pace);
    const travel = 2 * stepLength(pace, anim.backing) * duty;
    const height = lerp(GAIT.lift[0], GAIT.lift[1], pace);
    const way = anim.backing ? -1 : 1;
    for (const [side, , sign] of SIDES) {
      const phase = (((gait / TAU + (sign > 0 ? 0 : 0.5)) % 1) + 1) % 1;
      let along;
      let lift = 0;
      let pitch;
      if (phase < duty) {
        const u = phase / duty;
        along = (0.5 - u) * travel;
        pitch = lerp(0.1, -0.3, u * u);
      } else {
        const u = (phase - duty) / (1 - duty);
        along = (smoothstep(0, 1, u) - 0.5) * travel;
        lift = Math.sin(Math.PI * u) * height;
        pitch = -0.4 * Math.sin(TAU * u);
      }
      const shin = reachLeg(p, side, lerp(STAND.x, along * way, walk), STAND.drop + p.pelvis.ty - lift * walk);
      p[`foot${side}`].rz = -shin + pitch * walk * way;
    }
  }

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

  // anim: { time, gait, walk 0..1: how much it is walking at all, pace 0..1: a crawl to a run,
  // hip: how far the hips are turned from the aim toward the way it is going, in radians to the
  // right, backing: it is stepping backwards, lean: [ahead, right] how far the body is thrown,
  // in radians, knock: [ahead, right] how far a blow has tipped it, in radians, kick: recoil
  // travel, brace 0..1: how far a charge it is holding has been wound up, twist: how far the
  // shoulders are turned after the weapon hand, in radians to the right }
  function animateFrame(instance, anim) {
    resetPose(instance);
    const p = instance.pose;
    const { walk, pace } = anim;
    const idle = 1 - walk;
    const breath = Math.sin(anim.time * 2.1);
    // The right foot is planted squarely under the hip at this point of the stride.
    const planted = anim.gait - Math.PI * lerp(GAIT.duty[0], GAIT.duty[1], pace);
    const tide = lerp(1, -1, smoothstep(GAIT.tide[0], GAIT.tide[1], pace));
    // It sinks into a charge it is winding up, and leans over it.
    p.pelvis.ty = walk * (lerp(GAIT.bob[0], GAIT.bob[1], pace) * tide * Math.cos(planted * 2) - GAIT.crouch * pace) + idle * breath * 0.005 - anim.brace * CARRY.sink;
    p.pelvis.tz = walk * GAIT.sway * Math.cos(planted);
    // A positive turn about Y carries +X toward -Z, which is to the left.
    p.pelvis.ry = -anim.hip;
    strideLegs(p, anim);
    p.torso.rz = -0.3 + idle * breath * 0.012 + anim.kick * CARRY.kick - anim.brace * CARRY.over - anim.lean[0] - anim.knock[0];
    p.torso.rx = anim.lean[1] + anim.knock[1];
    p.torso.tx = -anim.kick * 0.25;
    // The shoulders stay with the aim while the hips turn under them, and swing a little
    // against each step.
    p.torso.ry = anim.hip - anim.twist + walk * GAIT.counter * Math.sin(planted);
    // The head comes after the body.
    p.head.rz = 0.26 - anim.kick * 0.3 + (anim.lean[0] + anim.knock[0]) * 0.6;
    // The head keeps to the aim while the shoulders turn.
    p.head.ry = anim.twist * 0.7;
  }

  RC.render.rigs.frame = {
    rig: frameRig,
    animate: animateFrame,
    stepLength,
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
