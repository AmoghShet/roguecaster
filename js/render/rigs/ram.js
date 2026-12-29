(function () {
  "use strict";
  const RC = globalThis.RC;
  const { defineRig, resetPose } = RC.render.rig;
  const { HALF_PI, leg, standHeight, crouchDrop, stepLegs } = RC.render.rigs.kit;

  // Line breaker: a low engine block on two legs, carried behind a wedge prow with two tusks.
  const LEG = { parent: "pelvis", hip: [-0.04, -0.04, 0.2], thigh: 0.22, shin: 0.22, bulk: 0.16, foot: [0.24, 0.07, 0.17] };
  const REST = { thigh: 0.5, shin: -0.95, foot: 0.45 };
  const left = leg("L", -1, LEG);
  const right = leg("R", 1, LEG);

  function stacks() {
    const parts = [];
    for (const z of [-0.13, 0.13]) {
      parts.push(
        { joint: "torso", shape: "hex", size: [0.08, 0.2, 0.08], offset: [-0.24, 0.4, z], color: "steel" },
        { joint: "torso", shape: "cube", size: [0.05, 0.02, 0.05], offset: [-0.24, 0.505, z], color: "hot", emissive: 1.6, channel: "furnace" },
      );
    }
    return parts;
  }

  function tusks() {
    return [-0.2, 0.2].map((z) => ({
      joint: "prow", shape: "spike", size: [0.07, 0.3, 0.07], offset: [0.46, -0.06, z], rot: [0, 0, -HALF_PI], color: "blade", emissive: 0.1,
    }));
  }

  const ramRig = defineRig({
    joints: [
      { name: "root", pos: [0, 0, 0] },
      { name: "pelvis", parent: "root", pos: [0, standHeight(LEG, REST), 0] },
      { name: "torso", parent: "pelvis", pos: [0.02, 0.08, 0] },
      { name: "prow", parent: "torso", pos: [0.3, 0.14, 0] },
      ...left.joints,
      ...right.joints,
    ],
    parts: [
      { joint: "pelvis", shape: "cube", size: [0.3, 0.16, 0.4], color: "frame" },
      { joint: "torso", shape: "cube", size: [0.46, 0.3, 0.5], offset: [0.02, 0.17, 0], color: "armor" },
      { joint: "torso", shape: "cube", size: [0.2, 0.22, 0.38], offset: [-0.27, 0.16, 0], color: "plate" },
      { joint: "torso", shape: "cube", size: [0.3, 0.03, 0.03], offset: [0.02, 0.33, -0.2], color: "glow", emissive: 0.5 },
      { joint: "torso", shape: "cube", size: [0.3, 0.03, 0.03], offset: [0.02, 0.33, 0.2], color: "glow", emissive: 0.5 },
      ...stacks(),
      { joint: "prow", shape: "cube", size: [0.2, 0.32, 0.58], offset: [0.04, 0, 0], color: "steel" },
      { joint: "prow", shape: "wedge", size: [0.26, 0.36, 0.62], offset: [0.27, 0, 0], color: "armor" },
      { joint: "prow", shape: "cube", size: [0.03, 0.05, 0.46], offset: [0.15, 0.13, 0], color: "glow", emissive: 1, channel: "eye" },
      { joint: "prow", shape: "cube", size: [0.34, 0.035, 0.6], offset: [0.18, -0.19, 0], color: "glow", emissive: 0.9, channel: "charge" },
      ...tusks(),
      ...left.parts,
      ...right.parts,
      { joint: "torso", shape: "cube", size: [0.47, 0.03, 0.51], offset: [0.02, 0.3, 0], color: "accent", emissive: 0.9, when: "elite" },
      { joint: "prow", shape: "spike", size: [0.05, 0.2, 0.05], offset: [0, 0.26, 0], color: "accent", emissive: 0.8, when: "elite" },
      { joint: "prow", shape: "cube", size: [0.1, 0.4, 0.66], offset: [0.1, 0, 0], color: "steel", when: "armored" },
      { joint: "torso", shape: "cube", size: [0.3, 0.08, 0.56], offset: [0.02, 0.36, 0], color: "steel", when: "armored" },
    ],
  });

  // raise = planted: down on its legs with the prow lowered. strike = the run: prow level, body thrown forward.
  function animateRam(instance, anim, channels) {
    resetPose(instance);
    const p = instance.pose;
    const { walk, raise, strike } = anim;
    const s = Math.sin(anim.gait);
    const idle = 1 - walk;
    const breath = Math.sin(anim.time * 1.4);
    const crouch = raise * 0.7 + strike * 0.35;
    channels.eye = 0.8 + raise * 1.6 + idle * breath * 0.1;
    channels.charge = 0.2 + raise * 2.2 + strike * 1.6;
    channels.furnace = 0.6 + 0.2 * Math.sin(anim.time * 6) + raise * 1.2 + strike;

    p.pelvis.ty = -crouchDrop(LEG, REST, crouch) + walk * 0.03 * Math.cos(anim.gait * 2) + idle * breath * 0.005;
    p.pelvis.tx = -raise * 0.1 + strike * 0.2 - Math.abs(anim.flinchPitch) * 0.05;
    p.pelvis.rx = walk * s * 0.06;
    p.torso.rz = -0.1 - raise * 0.26 - strike * 0.08 + idle * breath * 0.01 + anim.flinchPitch * 0.5;
    p.torso.ry = -walk * s * 0.08 + anim.flinchYaw * 0.5;
    p.prow.rz = 0.04 - raise * 0.2 + strike * 0.22;
    stepLegs(p, anim, LEG, REST, { stride: 0.5, lift: 0.6, foot: 0.25 }, crouch);
  }

  RC.render.rigs.ram = {
    rig: ramRig,
    animate: animateRam,
    stride: 0.5,
    strikeTime: 0.2,
    core: 0.62,
    height: 1.02,
    shadow: 0.44,
    flinch: 0.4,
  };
})();
