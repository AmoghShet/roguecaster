(function () {
  "use strict";
  const RC = globalThis.RC;
  const { smoothstep } = RC.core.math;
  const { defineRig, resetPose } = RC.render.rig;
  const { forearmBands } = RC.render.rigs.kit;

  const HALF_PI = Math.PI / 2;
  const BORE_Y = 0.024;

  function bands() {
    const parts = [];
    for (const z of [-0.13, -0.21, -0.29]) {
      parts.push({ joint: "tube", shape: "hex", size: [0.08, 0.014, 0.08], offset: [0, 0, z], rot: [HALF_PI, 0, 0], color: "paint" });
    }
    return parts;
  }

  // View space: -Z forward, +X right, +Y up. A short, wide tube over a shell drum. The tube
  // recoils into the body on the shot and is run back out over the cycle.
  const mortarRig = defineRig({
    joints: [
      { name: "root", pos: [0, 0, 0] },
      { name: "gun", parent: "root", pos: [0.12, -0.13, -0.27] },
      { name: "tube", parent: "gun", pos: [0, BORE_Y, 0] },
      { name: "drum", parent: "gun", pos: [0, -0.05, -0.1] },
      { name: "armR", parent: "gun", pos: [0.002, -0.07, 0.07] },
      { name: "armL", parent: "gun", pos: [-0.006, -0.1, -0.1] },
    ],
    parts: [
      { joint: "gun", shape: "cube", size: [0.07, 0.074, 0.18], offset: [0, 0.012, 0.03], color: "dark" },
      { joint: "gun", shape: "cube", size: [0.074, 0.016, 0.15], offset: [0, 0.056, 0.03], color: "paint" },
      { joint: "gun", shape: "cube", size: [0.082, 0.05, 0.05], offset: [0, BORE_Y, -0.07], color: "steel" },
      { joint: "gun", shape: "cube", size: [0.004, 0.008, 0.05], offset: [-0.0375, 0.04, 0.03], color: "glow", emissive: 0.14, channel: "charge" },
      { joint: "gun", shape: "cube", size: [0.03, 0.09, 0.046], offset: [0, -0.066, 0.05], rot: [-0.28, 0, 0], color: "dark" },
      { joint: "gun", shape: "cube", size: [0.044, 0.05, 0.1], offset: [0, 0.008, 0.16], color: "dark" },
      { joint: "tube", shape: "hex", size: [0.07, 0.3, 0.07], offset: [0, 0, -0.2], rot: [HALF_PI, 0, 0], color: "steel" },
      { joint: "tube", shape: "hex", size: [0.084, 0.03, 0.084], offset: [0, 0, -0.345], rot: [HALF_PI, 0, 0], color: "dark" },
      { joint: "tube", shape: "hex", size: [0.052, 0.006, 0.052], offset: [0, 0, -0.361], rot: [HALF_PI, 0, 0], color: "vent", emissive: 1.4, channel: "heat" },
      ...bands(),
      { joint: "drum", shape: "hex", size: [0.092, 0.07, 0.092], rot: [HALF_PI, 0, 0], color: "paint" },
      { joint: "drum", shape: "hex", size: [0.1, 0.012, 0.1], offset: [0, 0, -0.03], rot: [HALF_PI, 0, 0], color: "dark" },
      { joint: "drum", shape: "hex", size: [0.1, 0.012, 0.1], offset: [0, 0, 0.03], rot: [HALF_PI, 0, 0], color: "dark" },
      { joint: "drum", shape: "cube", size: [0.02, 0.02, 0.074], offset: [0.03, 0.02, 0], color: "vent", emissive: 0.3, channel: "charge" },
      { joint: "armR", shape: "cube", size: [0.046, 0.05, 0.06], offset: [0, 0.006, -0.008], color: "glove", when: "hand" },
      { joint: "armR", shape: "cube", size: [0.052, 0.052, 0.34], offset: [0, 0, 0.19], color: "plate", when: "hand" },
      ...forearmBands("armR", "hand", 0, 0.052),
      { joint: "armL", shape: "cube", size: [0.062, 0.036, 0.075], color: "glove", when: "grip" },
      { joint: "armL", shape: "cube", size: [0.05, 0.05, 0.38], offset: [0, -0.012, 0.21], color: "plate", when: "grip" },
      ...forearmBands("armL", "grip", -0.012, 0.05),
    ],
  });

  const MUZZLE = [0, BORE_Y, -0.37];
  // The tube points this far above the aim, so the shell leaves on a lob.
  const ELEVATION = 0.16;

  // anim: the common weapon contract (see viewmodel.js), plus cycled 0..1 = how far through its
  // cycle it is since the shot.
  function animateMortar(instance, anim) {
    resetPose(instance);
    const p = instance.pose;
    const { breath } = anim;
    // The tube is driven home by the shot and run out again; the drum turns a place round as it
    // does. Both end as the mortar can fire again and not before: the tube stands a little
    // proud until it seats, and the drum comes to its stop at that moment.
    const runOut = Math.min(1, anim.cycled / 0.6);
    const proud = 1 - smoothstep(0.86, 1, anim.cycled);
    const home = (1 - runOut) * (1 - runOut) + proud * 0.17;
    p.root.tx = anim.swayX + Math.sin(anim.bobPhase) * 0.006 * anim.bobAmount + anim.stow * 0.06;
    p.root.ty = anim.swayY - Math.abs(Math.cos(anim.bobPhase)) * 0.005 * anim.bobAmount + breath * 0.0014
      - anim.lower * 0.15 - anim.stow * 0.035;
    p.root.tz = anim.stow * 0.05;
    p.gun.tz = anim.kick;
    p.gun.ty = anim.climb * 0.03;
    p.gun.rx = ELEVATION + anim.climb + breath * 0.004 - anim.lower * 0.5 + anim.stow * 0.12;
    p.gun.ry = -anim.swayX * 2.2 + 0.06 - anim.stow * 0.55;
    p.gun.rz = anim.twist - anim.swayX * 1.4 - anim.stow * 0.7;
    p.tube.tz = home * 0.07;
    p.drum.rz = smoothstep(0.3, 1, anim.cycled) * (Math.PI / 3);
    p.armR.rx = 0.62 - ELEVATION;
    p.armR.ry = 0.42;
    p.armL.rx = 0.5 - ELEVATION;
    p.armL.ry = -0.8;
  }

  RC.render.rigs.mortar = { rig: mortarRig, animate: animateMortar, muzzle: MUZZLE, port: [0.04, 0.03, 0.03], rest: [0.7, 0.8],
    check: [["gun", "ry", 0.7], ["gun", "rz", 0.3], ["gun", "rx", 0.1], ["root", "tx", -0.05], ["root", "ty", 0.02]],
  };
})();
