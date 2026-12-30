(function () {
  "use strict";
  const RC = globalThis.RC;
  const { defineRig, resetPose } = RC.render.rig;
  const { forearmBands } = RC.render.rigs.kit;

  const HALF_PI = Math.PI / 2;
  const RAIL_GAP = 0.021;
  const RAIL_LENGTH = 0.4;

  // One of the two rails the charge runs between. side: 1 upper, -1 lower.
  function rail(name, side) {
    return [
      { joint: name, shape: "cube", size: [0.016, 0.013, RAIL_LENGTH], offset: [0, 0, -RAIL_LENGTH / 2], color: "steel" },
      { joint: name, shape: "cube", size: [0.022, 0.006, RAIL_LENGTH * 0.62], offset: [0, side * 0.008, -RAIL_LENGTH * 0.36], color: "paint" },
      { joint: name, shape: "cube", size: [0.006, 0.003, RAIL_LENGTH * 0.94], offset: [0, -side * 0.0072, -RAIL_LENGTH / 2], color: "glow", emissive: 1.7, channel: "wind" },
      { joint: name, shape: "wedge", size: [0.016, 0.013, 0.03], offset: [0, 0, -RAIL_LENGTH - 0.012], rot: [side > 0 ? 0 : Math.PI, HALF_PI, 0], color: "dark" },
    ];
  }

  function yokes() {
    const parts = [];
    for (const z of [-0.07, -0.2, -0.33]) {
      for (const x of [-0.017, 0.017]) {
        parts.push({ joint: "gun", shape: "cube", size: [0.005, 0.064, 0.014], offset: [x, 0.012, z], color: "dark" });
      }
    }
    return parts;
  }

  function coolingFins() {
    const parts = [];
    for (const z of [0.02, 0.045, 0.07]) {
      for (const x of [-0.031, 0.031]) {
        parts.push({ joint: "gun", shape: "cube", size: [0.006, 0.034, 0.012], offset: [x, 0.014, z], color: "vent", emissive: 0.4, channel: "heat" });
      }
    }
    return parts;
  }

  // View space: -Z forward, +X right, +Y up. A long two-rail line armament: the charge gathers in
  // the gap between the rails, which part as it winds up.
  const lanceRig = defineRig({
    joints: [
      { name: "root", pos: [0, 0, 0] },
      { name: "gun", parent: "root", pos: [0.116, -0.126, -0.27] },
      { name: "railT", parent: "gun", pos: [0, 0.012 + RAIL_GAP, -0.03] },
      { name: "railB", parent: "gun", pos: [0, 0.012 - RAIL_GAP, -0.03] },
      { name: "armR", parent: "gun", pos: [0.002, -0.07, 0.08] },
      { name: "armL", parent: "gun", pos: [-0.004, -0.04, -0.13] },
    ],
    parts: [
      { joint: "gun", shape: "cube", size: [0.05, 0.066, 0.19], offset: [0, 0.01, 0.05], color: "dark" },
      { joint: "gun", shape: "cube", size: [0.054, 0.016, 0.17], offset: [0, 0.05, 0.05], color: "paint" },
      { joint: "gun", shape: "hex", size: [0.058, 0.07, 0.058], offset: [0, 0.012, 0.15], rot: [HALF_PI, 0, 0], color: "steel" },
      { joint: "gun", shape: "hex", size: [0.062, 0.012, 0.062], offset: [0, 0.012, 0.15], rot: [HALF_PI, 0, 0], color: "glow", emissive: 0.16, channel: "charge" },
      { joint: "gun", shape: "cube", size: [0.03, 0.024, 0.05], offset: [0, 0.012, -0.045], color: "steel" },
      { joint: "gun", shape: "hex", size: [0.007, RAIL_LENGTH * 0.9, 0.007], offset: [0, 0.012, -0.03 - RAIL_LENGTH * 0.45], rot: [HALF_PI, 0, 0], color: "glow", emissive: 2.6, channel: "wind" },
      { joint: "gun", shape: "cube", size: [0.006, 0.014, 0.008], offset: [0, 0.064, -0.02], color: "steel" },
      ...yokes(),
      ...coolingFins(),
      { joint: "gun", shape: "cube", size: [0.028, 0.09, 0.044], offset: [0, -0.062, 0.055], rot: [-0.28, 0, 0], color: "dark" },
      { joint: "gun", shape: "cube", size: [0.04, 0.03, 0.12], offset: [0, -0.034, -0.13], color: "steel" },
      ...rail("railT", 1),
      ...rail("railB", -1),
      { joint: "armR", shape: "cube", size: [0.046, 0.05, 0.06], offset: [0, 0.006, -0.008], color: "glove", when: "hand" },
      { joint: "armR", shape: "cube", size: [0.052, 0.052, 0.34], offset: [0, 0, 0.19], color: "plate", when: "hand" },
      ...forearmBands("armR", "hand", 0, 0.052),
      { joint: "armL", shape: "cube", size: [0.058, 0.036, 0.075], offset: [0, -0.024, 0], color: "glove", when: "grip" },
      { joint: "armL", shape: "cube", size: [0.05, 0.05, 0.38], offset: [0, -0.036, 0.21], color: "plate", when: "grip" },
      ...forearmBands("armL", "grip", -0.036, 0.05),
    ],
  });

  const MUZZLE = [0, 0.012, -0.46];

  // anim: the common weapon contract (see viewmodel.js), plus wind 0..1 = how far it has wound up.
  function animateLance(instance, anim) {
    resetPose(instance);
    const p = instance.pose;
    const { breath } = anim;
    const wind = anim.wind;
    // The rails stand open from the shot until the lance can fire again, and the muzzle hangs
    // low for as long: a spent lance looks spent.
    const { spent } = anim;
    const open = Math.max(wind, spent);
    // The charge fights the frame's grip harder the fuller it is.
    const tremor = wind * wind * 0.0022;
    p.root.tx = anim.swayX + Math.sin(anim.bobPhase) * 0.006 * anim.bobAmount + anim.stow * 0.06 + Math.sin(anim.time * 71) * tremor;
    p.root.ty = anim.swayY - Math.abs(Math.cos(anim.bobPhase)) * 0.005 * anim.bobAmount + breath * 0.0014
      - anim.lower * 0.15 - anim.stow * 0.035 + Math.sin(anim.time * 89) * tremor;
    p.root.tz = anim.stow * 0.05;
    // It is drawn back into the shoulder as it winds up, and thrown forward by the shot's kick.
    p.gun.tz = anim.kick + wind * 0.028;
    p.gun.ty = anim.climb * 0.03 - wind * 0.004 - spent * 0.006;
    p.gun.rx = anim.climb + breath * 0.004 - anim.lower * 0.5 + anim.stow * 0.12 - wind * 0.02 - spent * 0.045;
    p.gun.ry = -anim.swayX * 2.2 + 0.05 - anim.stow * 0.55;
    p.gun.rz = anim.twist - anim.swayX * 1.4 - anim.stow * 0.7;
    p.railT.ty = open * 0.011;
    p.railT.rx = open * 0.035;
    p.railB.ty = -open * 0.011;
    p.railB.rx = -open * 0.035;
    p.armR.rx = 0.62;
    p.armR.ry = 0.42;
    p.armL.rx = 0.5;
    p.armL.ry = -0.8;
  }

  RC.render.rigs.lance = { rig: lanceRig, animate: animateLance, muzzle: MUZZLE, port: [0.034, 0.03, 0.05], rest: [1, 1],
    check: [["gun", "ry", 0.7], ["gun", "rz", 0.3], ["gun", "rx", 0.1], ["root", "tx", -0.05], ["root", "ty", 0.02]],
  };
})();
