(function () {
  "use strict";
  const RC = globalThis.RC;
  const { defineRig, resetPose } = RC.render.rig;
  const { holdingHand, forearmBands } = RC.render.rigs.kit;

  const HALF_PI = Math.PI / 2;
  const BORE_Y = 0.026;

  function ventSlots() {
    const parts = [];
    for (const z of [-0.14, -0.185, -0.23]) {
      parts.push({
        joint: "gun", shape: "cube", size: [0.043, 0.009, 0.024], offset: [0, 0.03, z],
        color: "vent", emissive: 1, channel: "heat",
      });
    }
    return parts;
  }

  // View space: -Z forward, +X right, +Y up. The rig hangs off the camera's world matrix.
  // The stock and both forearms run off the bottom of the frame by design.
  const rifleRig = defineRig({
    joints: [
      { name: "root", pos: [0, 0, 0] },
      { name: "gun", parent: "root", pos: [0.115, -0.118, -0.3] },
      { name: "armR", parent: "gun", pos: [0.002, -0.07, 0.07] },
      { name: "armL", parent: "gun", pos: [-0.004, -0.02, -0.17] },
    ],
    parts: [
      { joint: "gun", shape: "cube", size: [0.04, 0.05, 0.17], color: "dark" },
      { joint: "gun", shape: "cube", size: [0.044, 0.026, 0.19], offset: [0, 0.036, -0.01], color: "paint" },
      { joint: "gun", shape: "cube", size: [0.016, 0.008, 0.17], offset: [0, 0.053, -0.01], color: "steel" },
      { joint: "gun", shape: "cube", size: [0.006, 0.016, 0.01], offset: [-0.011, 0.064, 0.065], color: "dark" },
      { joint: "gun", shape: "cube", size: [0.006, 0.016, 0.01], offset: [0.011, 0.064, 0.065], color: "dark" },
      { joint: "gun", shape: "cube", size: [0.04, 0.042, 0.15], offset: [0, 0.022, -0.185], color: "paint" },
      ...ventSlots(),
      { joint: "gun", shape: "hex", size: [0.011, 0.13, 0.011], offset: [0, -0.004, -0.2], rot: [HALF_PI, 0, 0], color: "steel" },
      { joint: "gun", shape: "hex", size: [0.017, 0.13, 0.017], offset: [0, BORE_Y, -0.32], rot: [HALF_PI, 0, 0], color: "steel" },
      { joint: "gun", shape: "cube", size: [0.027, 0.027, 0.04], offset: [0, BORE_Y, -0.385], color: "dark" },
      { joint: "gun", shape: "cube", size: [0.031, 0.008, 0.012], offset: [0, BORE_Y, -0.385], color: "steel" },
      { joint: "gun", shape: "cube", size: [0.005, 0.022, 0.006], offset: [0, 0.058, -0.29], color: "dark" },
      { joint: "gun", shape: "cube", size: [0.004, 0.004, 0.004], offset: [0, 0.071, -0.29], color: "glow", emissive: 0.9 },
      { joint: "gun", shape: "cube", size: [0.003, 0.004, 0.075], offset: [-0.0235, 0.036, -0.01], color: "glow", emissive: 0.22, channel: "charge" },
      { joint: "gun", shape: "cube", size: [0.026, 0.085, 0.045], offset: [0, -0.062, -0.04], rot: [0.18, 0, 0], color: "steel" },
      { joint: "gun", shape: "cube", size: [0.028, 0.075, 0.036], offset: [0, -0.058, 0.065], rot: [-0.3, 0, 0], color: "dark" },
      { joint: "gun", shape: "cube", size: [0.006, 0.006, 0.07], offset: [0, -0.034, 0.015], color: "dark" },
      { joint: "gun", shape: "cube", size: [0.034, 0.04, 0.09], offset: [0, 0.012, 0.13], color: "dark" },
      { joint: "armR", shape: "cube", size: [0.046, 0.05, 0.06], offset: [0, 0.006, -0.008], color: "glove", when: "hand" },
      { joint: "armR", shape: "cube", size: [0.052, 0.052, 0.34], offset: [0, 0, 0.19], color: "plate", when: "hand" },
      ...forearmBands("armR", "hand", 0, 0.052),
      { joint: "armL", shape: "cube", size: [0.054, 0.034, 0.07], color: "glove", when: "grip" },
      { joint: "armL", shape: "cube", size: [0.05, 0.05, 0.38], offset: [0, -0.012, 0.21], color: "plate", when: "grip" },
      ...forearmBands("armL", "grip", -0.012, 0.05),
      // The left hand's fingers, up the near face of the handguard.
      ...holdingHand("gun", { x: -0.02, low: -0.006, high: 0.021, z: -0.185, span: 0.078, thumb: [-0.013, 0.048], when: "grip" }),
    ],
  });

  const MUZZLE = [0, BORE_Y, -0.42];

  // anim: the common weapon contract (see viewmodel.js).
  //   kick = recoil travel toward the camera, climb = muzzle rise, twist = roll; all spring-driven by the caller.
  //   lower = dropped out of view for a swap, stow = rolled aside while the left hand cuts.
  function animateRifle(instance, anim) {
    resetPose(instance);
    const p = instance.pose;
    const { breath } = anim;
    p.root.tx = anim.swayX + Math.sin(anim.bobPhase) * 0.006 * anim.bobAmount + anim.stow * 0.06;
    p.root.ty = anim.swayY - Math.abs(Math.cos(anim.bobPhase)) * 0.005 * anim.bobAmount + breath * 0.0014
      - anim.lower * 0.15 - anim.stow * 0.035;
    p.root.tz = anim.stow * 0.05;
    p.gun.tz = anim.kick;
    p.gun.ty = anim.climb * 0.03;
    p.gun.rx = anim.climb + breath * 0.004 - anim.lower * 0.5 + anim.stow * 0.12;
    p.gun.ry = -anim.swayX * 2.2 + 0.06 - anim.stow * 0.55;
    p.gun.rz = anim.twist - anim.swayX * 1.4 - anim.stow * 0.7;
    p.armR.rx = 0.62;
    p.armR.ry = 0.42;
    p.armL.rx = 0.5;
    p.armL.ry = -0.8;
  }

  RC.render.rigs = RC.render.rigs || {};
  RC.render.rigs.rifle = { rig: rifleRig, animate: animateRifle, muzzle: MUZZLE, port: [0.03, 0.04, 0.02], rest: [1, 1],
    // The turn that shows its side (render/viewmodel.js CHECK).
    check: [["gun", "ry", 0.7], ["gun", "rz", 0.3], ["gun", "rx", 0.1], ["root", "tx", -0.05], ["root", "ty", 0.02]],
  };
})();
