(function () {
  "use strict";
  const RC = globalThis.RC;
  const { defineRig, resetPose } = RC.render.rig;
  const { HALF_PI } = RC.render.rigs.kit;

  // Swarm unit: a plated body no higher than a shin, four pin legs, a lit back.
  const LEGS = [["FL", 0.06, -0.085, 1], ["FR", 0.06, 0.085, -1], ["BL", -0.07, -0.085, -1], ["BR", -0.07, 0.085, 1]];

  const miteRig = defineRig({
    joints: [
      { name: "root", pos: [0, 0, 0] },
      { name: "body", parent: "root", pos: [0, 0.15, 0] },
      { name: "head", parent: "body", pos: [0.12, 0.01, 0] },
      ...LEGS.map(([name, x, z]) => ({ name: `leg${name}`, parent: "body", pos: [x, -0.01, z] })),
    ],
    parts: [
      { joint: "body", shape: "cube", size: [0.2, 0.09, 0.17], color: "armor" },
      { joint: "body", shape: "wedge", size: [0.1, 0.09, 0.15], offset: [-0.14, 0, 0], rot: [0, Math.PI, 0], color: "plate" },
      { joint: "body", shape: "cube", size: [0.13, 0.02, 0.11], offset: [-0.01, 0.055, 0], color: "glow", emissive: 1.1, channel: "eye" },
      { joint: "head", shape: "cube", size: [0.08, 0.07, 0.12], color: "frame" },
      { joint: "head", shape: "cube", size: [0.015, 0.02, 0.09], offset: [0.042, 0.015, 0], color: "glow", emissive: 1.2, channel: "eye" },
      { joint: "head", shape: "spike", size: [0.025, 0.1, 0.025], offset: [0.08, -0.015, -0.04], rot: [0, 0, -HALF_PI], color: "blade" },
      { joint: "head", shape: "spike", size: [0.025, 0.1, 0.025], offset: [0.08, -0.015, 0.04], rot: [0, 0, -HALF_PI], color: "blade" },
      ...LEGS.map(([name, , z]) => ({
        joint: `leg${name}`, shape: "spike", size: [0.03, 0.16, 0.03], offset: [0, -0.07, Math.sign(z) * 0.02], rot: [0, 0, Math.PI], color: "steel",
      })),
    ],
  });

  // raise = reared back on its hind legs, strike = thrown forward at the frame.
  function animateMite(instance, anim, channels) {
    resetPose(instance);
    const p = instance.pose;
    const { walk, raise, strike } = anim;
    const s = Math.sin(anim.gait);
    channels.eye = 0.8 + raise * 1.4 + 0.2 * Math.sin(anim.time * 9);
    p.body.ty = walk * 0.012 * Math.cos(anim.gait * 2) + raise * 0.03;
    p.body.tx = -raise * 0.03 + strike * 0.12 - Math.abs(anim.flinchPitch) * 0.04;
    p.body.rz = raise * 0.45 - strike * 0.3 + anim.flinchPitch;
    p.body.ry = walk * s * 0.12 + anim.flinchYaw;
    p.head.rz = -raise * 0.3 + strike * 0.3;
    for (const [name, , , sign] of LEGS) {
      p[`leg${name}`].rz = walk * s * sign * 0.7 - raise * 0.25;
    }
  }

  RC.render.rigs.mite = {
    rig: miteRig,
    animate: animateMite,
    stride: 0.16,
    strikeTime: 0.08,
    core: 0.15,
    height: 0.26,
    shadow: 0.14,
  };
})();
