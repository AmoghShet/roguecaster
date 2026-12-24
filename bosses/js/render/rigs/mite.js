(function () {
  "use strict";
  const RC = globalThis.RC;
  const { defineRig, resetPose } = RC.render.rig;
  const { HALF_PI } = RC.render.rigs.kit;

  // Swarm unit: a plated body the size of a fist, carried on two rotors with a pair of hooks
  // hanging under it. It flies at the eye's height because the view cannot look down: a Mite
  // that crawled was off the bottom of the screen at the range it bites from (VIEW_RULES).
  // A little under the eye, so a clutch at arm's length sits below the middle of the view and
  // does not hide what stands behind it.
  const HOVER = 0.5;
  const SIDES = [["L", -1], ["R", 1]];

  const miteRig = defineRig({
    joints: [
      { name: "root", pos: [0, 0, 0] },
      { name: "body", parent: "root", pos: [0, HOVER, 0] },
      { name: "head", parent: "body", pos: [0.12, 0.0, 0] },
      ...SIDES.map(([side, z]) => ({ name: `rotor${side}`, parent: "body", pos: [-0.03, 0.1, z * 0.1] })),
      ...SIDES.map(([side, z]) => ({ name: `hook${side}`, parent: "body", pos: [0.05, -0.04, z * 0.06] })),
    ],
    parts: [
      { joint: "body", shape: "cube", size: [0.2, 0.09, 0.17], color: "armor" },
      { joint: "body", shape: "wedge", size: [0.1, 0.09, 0.15], offset: [-0.14, 0, 0], rot: [0, Math.PI, 0], color: "plate" },
      { joint: "body", shape: "cube", size: [0.03, 0.05, 0.19], offset: [-0.05, 0, 0], color: "glow", emissive: 1.1, channel: "eye" },
      { joint: "body", shape: "cube", size: [0.12, 0.018, 0.1], offset: [-0.01, -0.052, 0], color: "glow", emissive: 0.9, channel: "eye" },
      { joint: "head", shape: "cube", size: [0.08, 0.07, 0.12], color: "frame" },
      { joint: "head", shape: "cube", size: [0.015, 0.022, 0.09], offset: [0.042, 0.012, 0], color: "glow", emissive: 1.3, channel: "eye" },
      { joint: "head", shape: "spike", size: [0.025, 0.1, 0.025], offset: [0.08, -0.02, -0.04], rot: [0, 0, -HALF_PI], color: "blade" },
      { joint: "head", shape: "spike", size: [0.025, 0.1, 0.025], offset: [0.08, -0.02, 0.04], rot: [0, 0, -HALF_PI], color: "blade" },
      ...SIDES.flatMap(([side]) => [
        { joint: "body", shape: "hex", size: [0.022, 0.07, 0.022], offset: [-0.03, 0.07, side === "L" ? -0.1 : 0.1], color: "steel" },
        { joint: `rotor${side}`, shape: "cube", size: [0.15, 0.008, 0.03], color: "steel" },
        { joint: `rotor${side}`, shape: "cube", size: [0.03, 0.008, 0.15], color: "steel" },
        { joint: `hook${side}`, shape: "spike", size: [0.028, 0.13, 0.028], offset: [0, -0.065, 0], rot: [0, 0, Math.PI], color: "blade" },
      ]),
    ],
  });

  // raise = pitched back with its hooks swung forward, strike = thrown at the frame. Its rotors
  // never stop, and it rides a little up and down on them.
  function animateMite(instance, anim, channels) {
    resetPose(instance);
    const p = instance.pose;
    const { walk, raise, strike } = anim;
    channels.eye = 0.8 + raise * 1.6 + 0.2 * Math.sin(anim.time * 9);
    p.body.ty = Math.sin(anim.time * 5.2) * 0.03 + raise * 0.04 - strike * 0.05;
    p.body.tx = -raise * 0.04 + strike * 0.14 - Math.abs(anim.flinchPitch) * 0.05;
    p.body.rz = -walk * 0.22 + raise * 0.4 - strike * 0.35 + anim.flinchPitch;
    p.body.rx = Math.sin(anim.time * 3.1) * 0.09;
    p.body.ry = anim.flinchYaw;
    p.head.rz = -raise * 0.3 + strike * 0.3;
    p.rotorL.ry = anim.time * 38;
    p.rotorR.ry = -anim.time * 38;
    p.hookL.rz = 0.2 + raise * 0.9 - strike * 0.5;
    p.hookR.rz = 0.2 + raise * 0.9 - strike * 0.5;
  }

  RC.render.rigs.mite = {
    rig: miteRig,
    animate: animateMite,
    stride: 0.16,
    strikeTime: 0.08,
    core: HOVER,
    height: 0.66,
    shadow: 0.14,
  };
})();
