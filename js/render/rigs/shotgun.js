(function () {
  "use strict";
  const RC = globalThis.RC;
  const { defineRig, resetPose } = RC.render.rig;
  const { holdingHand, forearmBands } = RC.render.rigs.kit;

  const HALF_PI = Math.PI / 2;
  const BORE_Y = 0.02;
  const BORE_X = 0.015;

  function barrels() {
    const parts = [];
    for (const x of [-BORE_X, BORE_X]) {
      parts.push(
        { joint: "gun", shape: "hex", size: [0.027, 0.3, 0.027], offset: [x, BORE_Y, -0.25], rot: [HALF_PI, 0, 0], color: "steel" },
        { joint: "gun", shape: "cube", size: [0.013, 0.013, 0.004], offset: [x, BORE_Y, -0.418], color: "vent", emissive: 1.2, channel: "heat" },
      );
    }
    return parts;
  }

  function ventSlots() {
    const parts = [];
    for (const z of [-0.12, -0.16, -0.2]) {
      for (const x of [-0.0315, 0.0315]) {
        parts.push({
          joint: "gun", shape: "cube", size: [0.004, 0.012, 0.022], offset: [x, 0.022, z], color: "vent", emissive: 1, channel: "heat",
        });
      }
    }
    return parts;
  }

  // View space: -Z forward, +X right, +Y up. A twin-bore scatter armament with a sliding fore-grip.
  const shotgunRig = defineRig({
    joints: [
      { name: "root", pos: [0, 0, 0] },
      { name: "gun", parent: "root", pos: [0.118, -0.122, -0.29] },
      { name: "pump", parent: "gun", pos: [0, -0.02, -0.25] },
      { name: "armR", parent: "gun", pos: [0.002, -0.07, 0.07] },
      { name: "armL", parent: "pump", pos: [-0.004, -0.012, 0.02] },
    ],
    parts: [
      { joint: "gun", shape: "cube", size: [0.052, 0.062, 0.2], color: "dark" },
      { joint: "gun", shape: "cube", size: [0.056, 0.02, 0.2], offset: [0, 0.041, -0.01], color: "paint" },
      { joint: "gun", shape: "cube", size: [0.06, 0.032, 0.17], offset: [0, 0.022, -0.16], color: "paint" },
      { joint: "gun", shape: "cube", size: [0.02, 0.008, 0.3], offset: [0, 0.042, -0.24], color: "steel" },
      ...barrels(),
      ...ventSlots(),
      { joint: "gun", shape: "cube", size: [0.066, 0.04, 0.03], offset: [0, BORE_Y, -0.4], color: "dark" },
      { joint: "gun", shape: "cube", size: [0.07, 0.008, 0.012], offset: [0, BORE_Y, -0.4], color: "steel" },
      { joint: "gun", shape: "cube", size: [0.006, 0.014, 0.008], offset: [0, 0.053, -0.385], color: "glow", emissive: 0.9 },
      { joint: "gun", shape: "cube", size: [0.003, 0.005, 0.09], offset: [-0.0285, 0.041, -0.01], color: "glow", emissive: 0.22, channel: "charge" },
      { joint: "gun", shape: "hex", size: [0.012, 0.2, 0.012], offset: [0, -0.012, -0.22], rot: [HALF_PI, 0, 0], color: "steel" },
      { joint: "gun", shape: "cube", size: [0.03, 0.09, 0.046], offset: [0, -0.068, 0.045], rot: [-0.28, 0, 0], color: "dark" },
      { joint: "gun", shape: "cube", size: [0.04, 0.05, 0.1], offset: [0, 0.006, 0.14], color: "dark" },
      { joint: "gun", shape: "cube", size: [0.044, 0.012, 0.06], offset: [0, 0.036, 0.13], color: "steel" },
      { joint: "pump", shape: "cube", size: [0.056, 0.04, 0.12], color: "steel" },
      { joint: "pump", shape: "cube", size: [0.06, 0.006, 0.014], offset: [0, -0.012, -0.03], color: "dark" },
      { joint: "pump", shape: "cube", size: [0.06, 0.006, 0.014], offset: [0, -0.012, 0], color: "dark" },
      { joint: "pump", shape: "cube", size: [0.06, 0.006, 0.014], offset: [0, -0.012, 0.03], color: "dark" },
      { joint: "armR", shape: "cube", size: [0.046, 0.05, 0.06], offset: [0, 0.006, -0.008], color: "glove", when: "hand" },
      { joint: "armR", shape: "cube", size: [0.052, 0.052, 0.34], offset: [0, 0, 0.19], color: "plate", when: "hand" },
      ...forearmBands("armR", "hand", 0, 0.052),
      { joint: "armL", shape: "cube", size: [0.058, 0.036, 0.075], color: "glove", when: "grip" },
      { joint: "armL", shape: "cube", size: [0.05, 0.05, 0.38], offset: [0, -0.012, 0.21], color: "plate", when: "grip" },
      ...forearmBands("armL", "grip", -0.012, 0.05),
      // The left hand's fingers, up the near face of the pump: they go where it goes.
      ...holdingHand("pump", { x: -0.028, low: -0.016, high: 0.014, z: 0, span: 0.085, thumb: [-0.018, 0.0245], when: "grip" }),
    ],
  });

  const MUZZLE = [0, BORE_Y, -0.43];

  // anim: the common weapon contract (see viewmodel.js), plus pump 0..1 = fore-grip racked back.
  function animateShotgun(instance, anim) {
    resetPose(instance);
    const p = instance.pose;
    const { breath } = anim;
    p.root.tx = anim.swayX + Math.sin(anim.bobPhase) * 0.006 * anim.bobAmount + anim.stow * 0.06;
    p.root.ty = anim.swayY - Math.abs(Math.cos(anim.bobPhase)) * 0.005 * anim.bobAmount + breath * 0.0014
      - anim.lower * 0.15 - anim.stow * 0.035;
    p.root.tz = anim.stow * 0.05;
    p.gun.tz = anim.kick;
    p.gun.ty = anim.climb * 0.03 - anim.pump * 0.006;
    p.gun.rx = anim.climb + breath * 0.004 - anim.lower * 0.5 + anim.stow * 0.12 + anim.pump * 0.05;
    p.gun.ry = -anim.swayX * 2.2 + 0.06 - anim.stow * 0.55;
    p.gun.rz = anim.twist - anim.swayX * 1.4 - anim.stow * 0.7 + anim.pump * 0.08;
    p.pump.tz = anim.pump * 0.075;
    p.armR.rx = 0.62;
    p.armR.ry = 0.42;
    p.armL.rx = 0.5;
    p.armL.ry = -0.8;
  }

  RC.render.rigs.shotgun = { rig: shotgunRig, animate: animateShotgun, muzzle: MUZZLE, port: [0.034, 0.03, 0.03], rest: [0.85, 1],
    check: [["gun", "ry", 0.7], ["gun", "rz", 0.3], ["gun", "rx", 0.1], ["root", "tx", -0.05], ["root", "ty", 0.02]],
  };
})();
