(function () {
  "use strict";
  const RC = globalThis.RC;
  const { defineRig, resetPose } = RC.render.rig;
  const { HALF_PI, leg, standHeight, crouchDrop, stepLegs } = RC.render.rigs.kit;

  // Marksman: a narrow frame on long thin legs, carrying one long tube with a lit lens.
  const LEG = { parent: "pelvis", hip: [0, -0.02, 0.12], thigh: 0.3, shin: 0.32, bulk: 0.09, foot: [0.16, 0.05, 0.1] };
  const REST = { thigh: 0.3, shin: -0.6, foot: 0.3 };
  const left = leg("L", -1, LEG);
  const right = leg("R", 1, LEG);

  const sighterRig = defineRig({
    joints: [
      { name: "root", pos: [0, 0, 0] },
      { name: "pelvis", parent: "root", pos: [0, standHeight(LEG, REST), 0] },
      { name: "torso", parent: "pelvis", pos: [0, 0.06, 0] },
      { name: "scope", parent: "torso", pos: [0.06, 0.3, 0] },
      ...left.joints,
      ...right.joints,
    ],
    parts: [
      { joint: "pelvis", shape: "cube", size: [0.14, 0.1, 0.2], color: "frame" },
      { joint: "torso", shape: "cube", size: [0.18, 0.28, 0.22], offset: [0, 0.14, 0], color: "armor" },
      { joint: "torso", shape: "cube", size: [0.1, 0.2, 0.26], offset: [-0.13, 0.16, 0], color: "plate" },
      { joint: "torso", shape: "cube", size: [0.02, 0.2, 0.02], offset: [0.095, 0.14, 0], color: "glow", emissive: 0.5 },
      { joint: "scope", shape: "cube", size: [0.18, 0.15, 0.17], offset: [-0.06, 0, 0], color: "armor" },
      { joint: "scope", shape: "hex", size: [0.1, 0.52, 0.1], offset: [0.24, 0, 0], rot: [0, 0, -HALF_PI], color: "steel" },
      { joint: "scope", shape: "hex", size: [0.14, 0.06, 0.14], offset: [0.49, 0, 0], rot: [0, 0, -HALF_PI], color: "frame" },
      { joint: "scope", shape: "cube", size: [0.02, 0.08, 0.08], offset: [0.525, 0, 0], color: "glow", emissive: 1.3, channel: "eye" },
      { joint: "scope", shape: "cube", size: [0.34, 0.016, 0.016], offset: [0.22, 0.062, 0], color: "glow", emissive: 0.6, channel: "charge" },
      { joint: "scope", shape: "spike", size: [0.03, 0.24, 0.03], offset: [-0.1, 0.18, 0.05], color: "steel" },
      ...left.parts,
      ...right.parts,
      { joint: "torso", shape: "cube", size: [0.19, 0.025, 0.23], offset: [0, 0.26, 0], color: "accent", emissive: 0.9, when: "elite" },
      { joint: "scope", shape: "spike", size: [0.04, 0.16, 0.04], offset: [-0.06, 0.14, -0.05], color: "accent", emissive: 0.8, when: "elite" },
      { joint: "torso", shape: "cube", size: [0.08, 0.3, 0.28], offset: [0.1, 0.14, 0], color: "steel", when: "armored" },
    ],
  });

  // raise = braced, the tube levelled and still; strike = the tube kicks back.
  function animateSighter(instance, anim, channels) {
    resetPose(instance);
    const p = instance.pose;
    const { walk, raise, strike } = anim;
    const s = Math.sin(anim.gait);
    const idle = 1 - walk;
    const breath = Math.sin(anim.time * 1.7);
    const crouch = raise * 0.5;
    channels.eye = 0.7 + raise * 2.4 + strike * 2;
    channels.charge = 0.2 + raise * 2 + strike * 1.5;

    p.pelvis.ty = -crouchDrop(LEG, REST, crouch) + walk * 0.02 * Math.cos(anim.gait * 2) + idle * breath * 0.005;
    p.pelvis.tx = -strike * 0.08 - Math.abs(anim.flinchPitch) * 0.05;
    p.pelvis.ry = walk * s * 0.08;
    p.torso.rz = -0.06 + idle * breath * 0.012 + anim.flinchPitch * 0.7;
    p.torso.ry = -walk * s * 0.12 + anim.flinchYaw * 0.7;
    p.scope.rz = (1 - raise) * (0.16 + idle * Math.sin(anim.time * 0.8) * 0.06) + strike * 0.3;
    p.scope.ry = (1 - raise) * idle * Math.sin(anim.time * 0.6) * 0.5;
    p.scope.tx = -strike * 0.1;
    stepLegs(p, anim, LEG, REST, { stride: 0.42, lift: 0.5, foot: 0.2 }, crouch);
  }

  RC.render.rigs.sighter = {
    rig: sighterRig,
    animate: animateSighter,
    stride: 0.42,
    strikeTime: 0.08,
    core: 0.86,
    height: 1.12,
    shadow: 0.28,
    muzzle: { joint: "scope", offset: [0.53, 0, 0] },
  };
})();
