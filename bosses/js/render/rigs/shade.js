(function () {
  "use strict";
  const RC = globalThis.RC;
  const { defineRig, resetPose } = RC.render.rig;
  const { leg, standHeight, crouchDrop, stepLegs } = RC.render.rigs.kit;

  // Stalker: a stooped frame under a long back shroud, with two hooked arms held low.
  const LEG = { parent: "pelvis", hip: [0, -0.02, 0.11], thigh: 0.26, shin: 0.28, bulk: 0.09, foot: [0.17, 0.045, 0.1], toe: true };
  const REST = { thigh: 0.7, shin: -1.25, foot: 0.55 };
  const left = leg("L", -1, LEG);
  const right = leg("R", 1, LEG);

  function arm(side, z) {
    return {
      joints: [
        { name: `arm${side}`, parent: "torso", pos: [0.08, 0.14, z * 0.17] },
        { name: `hook${side}`, parent: `arm${side}`, pos: [0, -0.26, 0] },
      ],
      parts: [
        { joint: `arm${side}`, shape: "cube", size: [0.06, 0.26, 0.06], offset: [0, -0.13, 0], color: "frame" },
        { joint: `arm${side}`, shape: "cube", size: [0.1, 0.08, 0.1], offset: [0, 0.02, z * 0.01], color: "armor" },
        { joint: `hook${side}`, shape: "spike", size: [0.05, 0.34, 0.02], offset: [0.02, -0.17, 0], rot: [0, 0, Math.PI], color: "blade", emissive: 0.1 },
      ],
    };
  }
  const armL = arm("L", -1);
  const armR = arm("R", 1);

  const shadeRig = defineRig({
    joints: [
      { name: "root", pos: [0, 0, 0] },
      { name: "pelvis", parent: "root", pos: [0, standHeight(LEG, REST), 0] },
      { name: "torso", parent: "pelvis", pos: [0.02, 0.04, 0] },
      { name: "head", parent: "torso", pos: [0.2, 0.2, 0] },
      ...left.joints,
      ...right.joints,
      ...armL.joints,
      ...armR.joints,
    ],
    parts: [
      { joint: "pelvis", shape: "cube", size: [0.14, 0.09, 0.2], color: "frame" },
      { joint: "torso", shape: "cube", size: [0.26, 0.2, 0.28], offset: [0.04, 0.12, 0], color: "plate" },
      { joint: "torso", shape: "wedge", size: [0.36, 0.14, 0.34], offset: [-0.14, 0.18, 0], rot: [0, Math.PI, 0], color: "armor" },
      { joint: "torso", shape: "cube", size: [0.2, 0.3, 0.02], offset: [-0.16, 0.02, -0.15], color: "plate" },
      { joint: "torso", shape: "cube", size: [0.2, 0.3, 0.02], offset: [-0.16, 0.02, 0.15], color: "plate" },
      { joint: "head", shape: "wedge", size: [0.2, 0.12, 0.2], offset: [0.02, 0.02, 0], color: "armor" },
      { joint: "head", shape: "cube", size: [0.02, 0.025, 0.14], offset: [0.1, -0.02, 0], color: "glow", emissive: 1.2, channel: "eye" },
      ...left.parts,
      ...right.parts,
      ...armL.parts,
      ...armR.parts,
    ],
  });

  // brace = watched: sunk low and still, its eye wide. raise = hooks back, strike = both swept through.
  function animateShade(instance, anim, channels) {
    resetPose(instance);
    const p = instance.pose;
    const { walk, raise, strike, brace } = anim;
    const s = Math.sin(anim.gait);
    const loose = 1 - brace;
    const crouch = brace * 0.8 + raise * 0.3;
    channels.eye = 0.5 + brace * 2.6 + raise * 1.2;

    p.pelvis.ty = -crouchDrop(LEG, REST, crouch) + walk * loose * 0.03 * Math.cos(anim.gait * 2);
    p.pelvis.tx = strike * 0.16 - Math.abs(anim.flinchPitch) * 0.06;
    p.pelvis.ry = walk * loose * s * 0.14;
    p.torso.rz = -0.45 - brace * 0.25 + raise * 0.3 - strike * 0.45 + anim.flinchPitch;
    p.torso.ry = -walk * loose * s * 0.2 + anim.flinchYaw;
    p.head.rz = 0.4 + brace * 0.2 - raise * 0.2;
    p.head.ry = loose * Math.sin(anim.time * 1.3) * 0.25;
    for (const [side, sign] of [["L", 1], ["R", -1]]) {
      p[`arm${side}`].rz = 0.5 - walk * loose * s * sign * 0.5 - raise * 1.5 + strike * 1.7 - brace * 0.3;
      p[`arm${side}`].rx = (side === "L" ? -1 : 1) * (0.1 + raise * 0.4);
      p[`hook${side}`].rz = 0.9 - raise * 0.6 + strike * 0.5;
    }
    stepLegs(p, anim, LEG, REST, { stride: 0.4, lift: 0.7, foot: 0.3 }, crouch);
  }

  RC.render.rigs.shade = {
    rig: shadeRig,
    animate: animateShade,
    stride: 0.4,
    strikeTime: 0.1,
    core: 0.55,
    height: 0.86,
    shadow: 0.28,
  };
})();
