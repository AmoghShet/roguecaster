(function () {
  "use strict";
  const RC = globalThis.RC;
  const { defineRig, resetPose } = RC.render.rig;
  const { HALF_PI, SIDES, leg, standHeight, crouchDrop, stepLegs, mix } = RC.render.rigs.kit;

  // Flanking breach chassis: low, long, folded blades carried like a mantis.
  const LEG = { parent: "pelvis", hip: [-0.04, -0.01, 0.12], thigh: 0.24, shin: 0.26, bulk: 0.085, foot: [0.16, 0.04, 0.09], toe: true };
  const REST = { thigh: 0.95, shin: -1.75, foot: 0.8 };
  const left = leg("L", -1, LEG);
  const right = leg("R", 1, LEG);

  // [upper arm pitch, outward splay, blade pitch] for each moment of the two attacks.
  const ARMS = {
    rest: [1.9, 0.1, -2.5],
    lungeRaise: [2.45, 0.55, -1.25],
    lungeStrike: [1.5, -0.12, 0.1],
    slashRaise: [2.7, 0.75, -0.7],
    slashStrike: [0.95, -0.3, 0.5],
  };

  function arm(side, z) {
    return {
      joints: [
        { name: `arm${side}`, parent: "spine", pos: [0.24, 0, z * 0.13] },
        { name: `blade${side}`, parent: `arm${side}`, pos: [0, -0.2, 0] },
      ],
      parts: [
        { joint: `arm${side}`, shape: "hex", size: [0.09, 0.08, 0.09], rot: [HALF_PI, 0, 0], color: "steel" },
        { joint: `arm${side}`, shape: "cube", size: [0.055, 0.2, 0.055], offset: [0, -0.1, 0], color: "frame" },
        { joint: `blade${side}`, shape: "cube", size: [0.07, 0.07, 0.07], color: "armor" },
        { joint: `blade${side}`, shape: "spike", size: [0.06, 0.46, 0.02], offset: [0.01, -0.25, 0], rot: [0, 0, Math.PI], color: "blade", emissive: 0.12 },
        { joint: `blade${side}`, shape: "cube", size: [0.012, 0.3, 0.012], offset: [-0.022, -0.18, 0], color: "glow", emissive: 0.8, channel: "edge" },
      ],
    };
  }
  const armL = arm("L", -1);
  const armR = arm("R", 1);

  function spines() {
    return [0.02, 0.14, 0.26].map((x, i) => ({
      joint: "spine", shape: "spike", size: [0.03, 0.13 - i * 0.02, 0.03], offset: [x, 0.14, 0], rot: [0, 0, 0.5], color: "blade",
    }));
  }

  const skulkerRig = defineRig({
    joints: [
      { name: "root", pos: [0, 0, 0] },
      { name: "pelvis", parent: "root", pos: [0, standHeight(LEG, REST), 0] },
      { name: "spine", parent: "pelvis", pos: [0.04, 0.03, 0] },
      { name: "head", parent: "spine", pos: [0.36, 0.02, 0] },
      { name: "tail1", parent: "pelvis", pos: [-0.1, 0.03, 0] },
      { name: "tail2", parent: "tail1", pos: [-0.18, 0, 0] },
      ...left.joints,
      ...right.joints,
      ...armL.joints,
      ...armR.joints,
    ],
    parts: [
      { joint: "pelvis", shape: "cube", size: [0.16, 0.1, 0.2], color: "frame" },
      { joint: "spine", shape: "cube", size: [0.4, 0.12, 0.2], offset: [0.14, 0.04, 0], color: "armor" },
      { joint: "spine", shape: "cube", size: [0.34, 0.06, 0.14], offset: [0.12, -0.04, 0], color: "frame" },
      { joint: "spine", shape: "cube", size: [0.34, 0.012, 0.012], offset: [0.14, 0.105, -0.08], color: "glow", emissive: 0.28 },
      { joint: "spine", shape: "cube", size: [0.34, 0.012, 0.012], offset: [0.14, 0.105, 0.08], color: "glow", emissive: 0.28 },
      ...spines(),
      { joint: "head", shape: "wedge", size: [0.2, 0.1, 0.16], offset: [0.06, 0, 0], color: "armor" },
      { joint: "head", shape: "cube", size: [0.14, 0.03, 0.12], offset: [0.04, -0.06, 0], color: "steel" },
      { joint: "head", shape: "cube", size: [0.05, 0.02, 0.02], offset: [0.05, 0.022, -0.06], color: "glow", emissive: 1, channel: "eye" },
      { joint: "head", shape: "cube", size: [0.05, 0.02, 0.02], offset: [0.05, 0.022, 0.06], color: "glow", emissive: 1, channel: "eye" },
      { joint: "tail1", shape: "cube", size: [0.2, 0.06, 0.08], offset: [-0.09, 0, 0], color: "frame" },
      { joint: "tail2", shape: "cube", size: [0.18, 0.045, 0.06], offset: [-0.08, 0, 0], color: "steel" },
      { joint: "tail2", shape: "spike", size: [0.04, 0.2, 0.02], offset: [-0.26, 0, 0], rot: [0, 0, HALF_PI], color: "blade" },
      ...left.parts,
      ...right.parts,
      ...armL.parts,
      ...armR.parts,
      { joint: "spine", shape: "cube", size: [0.41, 0.02, 0.21], offset: [0.14, 0.07, 0], color: "accent", emissive: 0.9, when: "elite" },
      { joint: "tail2", shape: "cube", size: [0.05, 0.05, 0.07], offset: [-0.14, 0, 0], color: "accent", emissive: 1, when: "elite" },
      { joint: "spine", shape: "spike", size: [0.035, 0.2, 0.035], offset: [0.08, 0.18, 0], rot: [0, 0, 0.5], color: "accent", emissive: 0.8, when: "frenzied" },
      { joint: "spine", shape: "spike", size: [0.035, 0.18, 0.035], offset: [0.2, 0.17, 0], rot: [0, 0, 0.5], color: "accent", emissive: 0.8, when: "frenzied" },
      { joint: "spine", shape: "cube", size: [0.3, 0.05, 0.26], offset: [0.12, 0.09, 0], color: "steel", when: "armored" },
      { joint: "head", shape: "cube", size: [0.12, 0.04, 0.18], offset: [0, 0.05, 0], color: "steel", when: "armored" },
      { joint: "spine", shape: "hex", size: [0.15, 0.16, 0.15], offset: [0.1, 0.15, 0], rot: [0, 0, HALF_PI], color: "accent", emissive: 0.5, when: "splitfeed" },
      { joint: "spine", shape: "hex", size: [0.18, 0.03, 0.18], offset: [0.02, 0.15, 0], rot: [0, 0, HALF_PI], color: "steel", when: "splitfeed" },
    ],
  });

  // Lunge: coil low and back, blades cocked; then spring out with both blades speared forward.
  // Standard: blades flung wide, then scissored shut.
  function animateSkulker(instance, anim, channels) {
    resetPose(instance);
    const p = instance.pose;
    const { walk, raise, strike } = anim;
    const lunge = anim.kind === "lunge" ? 1 : 0;
    const s = Math.sin(anim.gait);
    const idle = 1 - walk;
    const breath = Math.sin(anim.time * 2.4);
    const crouch = raise * (0.5 + lunge * 0.5) - strike * lunge * 0.6;
    channels.eye = 0.8 + raise * 1.4;
    channels.edge = 0.15 + raise * 1.4 + strike * 0.9;

    p.pelvis.ty = -crouchDrop(LEG, REST, Math.max(crouch, 0)) + strike * lunge * 0.05 + walk * 0.02 * Math.cos(anim.gait * 2) + idle * breath * 0.004;
    p.pelvis.tx = -raise * (0.05 + lunge * 0.07) + strike * (0.1 + lunge * 0.16) - Math.abs(anim.flinchPitch) * 0.08;
    p.pelvis.ry = walk * s * 0.14;
    p.spine.rz = idle * breath * 0.012 + raise * (0.08 + lunge * 0.12) - strike * 0.16 + anim.flinchPitch;
    p.spine.ry = -walk * s * 0.2 + anim.flinchYaw + (1 - lunge) * (raise * 0.35 - strike * 0.55);
    p.head.rz = -raise * 0.15 + strike * 0.1 - anim.flinchPitch * 0.5;
    p.head.ry = walk * s * 0.08 + idle * Math.sin(anim.time * 1.1) * 0.35 * (1 - raise);
    p.tail1.ry = walk * s * 0.35 + idle * Math.sin(anim.time * 1.3) * 0.2;
    p.tail2.ry = walk * Math.sin(anim.gait - 0.9) * 0.45 + idle * Math.sin(anim.time * 1.3 - 0.8) * 0.3;
    p.tail1.rz = -0.12 - raise * 0.5 + strike * 0.3;
    p.tail2.rz = -0.1 - raise * 0.4 + strike * 0.2;
    stepLegs(p, anim, LEG, REST, { stride: 0.46, lift: 0.6, foot: 0.25 }, Math.max(crouch, 0));
    if (lunge) {
      for (const [side] of SIDES) {
        p[`thigh${side}`].rz -= strike * 0.55;
        p[`shin${side}`].rz += strike * 0.7;
      }
    }

    const up = lunge ? ARMS.lungeRaise : ARMS.slashRaise;
    const out = lunge ? ARMS.lungeStrike : ARMS.slashStrike;
    for (const [side, z, sign] of SIDES) {
      const swing = walk * s * sign;
      p[`arm${side}`].rz = mix(mix(ARMS.rest[0] + swing * 0.12, up[0], raise), out[0], strike);
      p[`arm${side}`].rx = -z * mix(mix(ARMS.rest[1], up[1], raise), out[1], strike);
      p[`blade${side}`].rz = mix(mix(ARMS.rest[2] - swing * 0.08, up[2], raise), out[2], strike);
    }
  }

  RC.render.rigs.skulker = {
    rig: skulkerRig,
    animate: animateSkulker,
    stride: 0.46,
    strikeTime: 0.1,
    core: 0.42,
    height: 0.66,
    shadow: 0.32,
  };
})();
