(function () {
  "use strict";
  const RC = globalThis.RC;
  const { clamp, smoothstep } = RC.core.math;
  const { defineRig, resetPose } = RC.render.rig;

  const BLADE = 0.38;
  const GUARD = 0.05;
  const ARM = 0.56;
  // Where the forearm runs back to: below and behind the eye on the right, so it always leaves
  // the frame through its lower right and never shows a loose end.
  const ELBOW = [0.32, -0.5, 0.14];

  function unit(v) {
    const length = Math.hypot(v[0], v[1], v[2]);
    return [v[0] / length, v[1] / length, v[2] / length];
  }

  // View space: -Z forward, +X right, +Y up. A katana in the right hand. In the hand's own space
  // the blade runs up +Y from the guard, its flat toward the eye and its edge toward -X.
  // The hand is the joint named "gun", which is the name the viewmodel looks for.
  const katanaRig = defineRig({
    joints: [
      { name: "root", pos: [0, 0, 0] },
      { name: "gun", parent: "root", pos: [0, 0, 0] },
      { name: "blade", parent: "gun", pos: [0, 0, 0] },
      { name: "arm", parent: "root", pos: [0, 0, 0] },
    ],
    parts: [
      { joint: "gun", shape: "cube", size: [0.062, 0.074, 0.066], color: "glove", when: "hand" },
      { joint: "blade", shape: "cube", size: [0.03, 0.18, 0.034], offset: [0, -0.04, 0], color: "dark" },
      { joint: "blade", shape: "hex", size: [0.04, 0.02, 0.04], offset: [0, -0.135, 0], color: "steel" },
      { joint: "blade", shape: "cube", size: [0.09, 0.012, 0.07], offset: [0, GUARD, 0], color: "steel" },
      { joint: "blade", shape: "cube", size: [0.034, BLADE, 0.008], offset: [0, GUARD + BLADE / 2, 0], color: "blade" },
      { joint: "blade", shape: "cube", size: [0.01, BLADE * 0.9, 0.01], offset: [0.012, GUARD + BLADE * 0.47, 0], color: "dark" },
      { joint: "blade", shape: "cube", size: [0.005, BLADE, 0.009], offset: [-0.0185, GUARD + BLADE / 2, 0], color: "hot", emissive: 1, channel: "edge" },
      { joint: "blade", shape: "spike", size: [0.034, 0.05, 0.008], offset: [0, GUARD + BLADE + 0.025, 0], color: "blade" },
      { joint: "arm", shape: "cube", size: [0.056, ARM, 0.056], offset: [0, ARM / 2 + 0.03, 0], color: "plate", when: "hand" },
      { joint: "arm", shape: "cube", size: [0.064, 0.05, 0.064], offset: [0, 0.11, 0], color: "steel", when: "hand" },
      { joint: "arm", shape: "cube", size: [0.064, 0.05, 0.064], offset: [0, 0.27, 0], color: "steel", when: "hand" },
    ],
  });

  // A pose is where the hand is (p), which way the blade points (d), and the blade's turn about
  // its own length (roll: 0 shows its flat to the eye with the edge on the left).
  const REST = { p: [0.17, -0.2, -0.36], d: unit([-0.45, 0.85, -0.3]), roll: 0 };

  // The four cuts, by number. Which one plays is the edge left: a full edge is always cut 1, and
  // the last of it is always cut 4. Each goes rest -> from (the wind-up) -> to (the sweep) -> rest.
  // `time` is the whole move in seconds; windUp and sweep are shares of it.
  //   1  rising, from where the blade rests at the lower right up to the upper left
  //   2  flat, left to right, back across from where cut 1 left it
  //   3  overhead, straight down the middle
  //   4  the breaker: cocked over the right shoulder, then right to left across the whole view
  const CUTS = [
    null,
    {
      time: 0.3, windUp: 0.07, sweep: 0.5,
      from: { p: [0.17, -0.2, -0.28], d: unit([0.35, -0.15, -0.92]), roll: 0 },
      to: { p: [-0.03, 0.04, -0.36], d: unit([-0.78, 0.52, -0.35]), roll: 0 },
    },
    {
      time: 0.32, windUp: 0.16, sweep: 0.5,
      from: { p: [-0.07, -0.03, -0.34], d: unit([-0.9, 0.12, -0.42]), roll: Math.PI },
      to: { p: [0.13, -0.06, -0.34], d: unit([0.88, 0.1, -0.46]), roll: Math.PI },
    },
    {
      time: 0.36, windUp: 0.2, sweep: 0.46,
      from: { p: [0.03, 0.11, -0.3], d: unit([-0.04, 0.9, 0.43]), roll: 0 },
      to: { p: [0.02, -0.15, -0.4], d: unit([-0.05, -0.18, -0.98]), roll: 0 },
    },
    {
      time: 0.44, windUp: 0.23, sweep: 0.5,
      from: { p: [0.21, 0.0, -0.26], d: unit([0.72, 0.38, 0.58]), roll: 0 },
      to: { p: [-0.15, -0.1, -0.37], d: unit([-0.93, -0.06, -0.37]), roll: 0 },
    },
  ];

  function mix(a, b, k) {
    return {
      p: [a.p[0] + (b.p[0] - a.p[0]) * k, a.p[1] + (b.p[1] - a.p[1]) * k, a.p[2] + (b.p[2] - a.p[2]) * k],
      d: unit([a.d[0] + (b.d[0] - a.d[0]) * k, a.d[1] + (b.d[1] - a.d[1]) * k, a.d[2] + (b.d[2] - a.d[2]) * k]),
      roll: a.roll + (b.roll - a.roll) * k,
    };
  }

  // t: 0..1 through the whole move.
  function cutPose(number, t) {
    const cut = CUTS[number];
    if (t < cut.windUp) {
      return mix(REST, cut.from, smoothstep(0, 1, t / cut.windUp));
    }
    const swept = (t - cut.windUp) / cut.sweep;
    if (swept < 1) {
      // Fast out of the gate, easing as it arrives.
      return mix(cut.from, cut.to, 1 - (1 - swept) ** 2.4);
    }
    return mix(cut.to, REST, smoothstep(0, 1, clamp((t - cut.windUp - cut.sweep) / (1 - cut.windUp - cut.sweep), 0, 1)));
  }

  // Turns a joint so its +Y lies along d. updateRig turns about Z, then X.
  function aim(pose, d) {
    pose.rx = Math.asin(clamp(d[2], -1, 1));
    pose.rz = Math.atan2(-d[0], d[1]);
  }

  // anim: the common weapon contract (see viewmodel.js), plus cut: { number, t } while a cut plays.
  function animateKatana(instance, anim) {
    resetPose(instance);
    const p = instance.pose;
    const pose = anim.cut ? cutPose(anim.cut.number, anim.cut.t) : REST;
    const breath = Math.sin(anim.time * 1.7);
    const hand = [
      pose.p[0] + anim.swayX + Math.sin(anim.bobPhase) * 0.006 * anim.bobAmount,
      pose.p[1] - Math.abs(Math.cos(anim.bobPhase)) * 0.005 * anim.bobAmount + breath * 0.0016 - anim.lower * 0.24,
      pose.p[2],
    ];
    p.gun.tx = hand[0];
    p.gun.ty = hand[1];
    p.gun.tz = hand[2];
    aim(p.gun, pose.d);
    p.blade.ry = pose.roll;
    p.arm.tx = hand[0];
    p.arm.ty = hand[1];
    p.arm.tz = hand[2];
    aim(p.arm, unit([ELBOW[0] - hand[0], ELBOW[1] - hand[1], ELBOW[2] - hand[2]]));
  }

  RC.render.rigs.katana = {
    rig: katanaRig,
    animate: animateKatana,
    muzzle: [0, GUARD + BLADE, 0],
    port: [0, 0, 0],
    blade: "blade",
    tip: [0, GUARD + BLADE + 0.04, 0],
    root: [-0.0185, GUARD + 0.03, 0],
    cutTime: (number) => CUTS[number].time,
    // The shares of a cut's time at which its sweep starts and ends.
    sweepFrom: (number) => CUTS[number].windUp,
    sweepTo: (number) => CUTS[number].windUp + CUTS[number].sweep,
  };
})();
