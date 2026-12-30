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
      // The blade tells how much edge is spent: it glows a third further for each cut made
      // (channels seg1..seg3, from the guard outward), and a mark on the guard goes out with
      // each (pip1..pip4).
      ...[0, 1, 2].map((third) => ({
        joint: "blade", shape: "cube", size: [0.026, BLADE / 3 - 0.008, 0.0095], offset: [0.002, GUARD + (BLADE * (third + 0.5)) / 3, 0],
        color: "hot", emissive: 0.9, channel: `seg${third + 1}`,
      })),
      ...[0, 1, 2, 3].map((mark) => ({
        joint: "blade", shape: "cube", size: [0.012, 0.008, 0.074], offset: [-0.03 + mark * 0.02, GUARD + 0.004, 0],
        color: "hot", emissive: 0.45, channel: `pip${mark + 1}`,
      })),
      { joint: "arm", shape: "cube", size: [0.056, ARM, 0.056], offset: [0, ARM / 2 + 0.03, 0], color: "plate", when: "hand" },
      { joint: "arm", shape: "cube", size: [0.064, 0.05, 0.064], offset: [0, 0.11, 0], color: "steel", when: "hand" },
      { joint: "arm", shape: "cube", size: [0.064, 0.05, 0.064], offset: [0, 0.27, 0], color: "steel", when: "hand" },
    ],
  });

  // A pose is where the hand is (p), which way the blade points (d), and the blade's turn about
  // its own length (roll: 0 shows its flat to the eye with the edge on the left).
  const REST = { p: [0.17, -0.2, -0.36], d: unit([-0.45, 0.85, -0.3]), roll: 0 };

  // The four cuts, by number. Which one plays is the edge left: a full edge is always cut 1, and
  // the last of it is always cut 4.
  //
  // A cut is a slash, not a swing: the blade keeps one angle from start to end and the arm carries
  // it across the view, the point trailing so that the edge arrives first. Nothing turns during
  // the sweep. `lean` is that angle; `from` and `to` are where the hand starts and ends. Before
  // the sweep the wrist turns the blade over to its lean as the hand goes to the start (windUp),
  // and after it the hand comes back to rest. `time` is the whole move in seconds; windUp and
  // sweep are shares of it.
  //   1  carried right to left and a little down, the blade pointing to the upper right
  //   2  carried back left to right and a little down, the blade pointing to the upper left
  //   3  carried from the upper right down to the lower left, steeper
  //   4  the breaker: carried from the lower left up to the upper right, the widest
  const LEAN_RIGHT = unit([0.65, 0.65, -0.3]);
  const LEAN_LEFT = unit([-0.65, 0.65, -0.3]);
  // Every sweep starts with the whole katana off one side of the view and ends with it off the
  // other: at the hand's depth the view is a little under one unit wide. After the sweep the
  // blade waits where it ended until `hold`, so a cut made straight after starts from there (the
  // next cut always starts on the side the last one ended), and only then comes back to rest.
  // The edge is on the blade's left; turned over (roll), it faces right, the way cuts 2 and 4 travel.
  const CUTS = [
    null,
    { time: 0.3, windUp: 0.13, sweep: 0.42, hold: 0.75, lean: LEAN_RIGHT, roll: 0, from: [0.54, -0.02, -0.38], to: [-0.8, -0.3, -0.38] },
    { time: 0.3, windUp: 0.13, sweep: 0.42, hold: 0.75, lean: LEAN_LEFT, roll: Math.PI, from: [-0.54, -0.02, -0.38], to: [0.8, -0.3, -0.38] },
    { time: 0.32, windUp: 0.14, sweep: 0.42, hold: 0.75, lean: unit([0.5, 0.8, -0.3]), roll: 0, from: [0.52, 0.14, -0.38], to: [-0.74, -0.5, -0.38] },
    { time: 0.36, windUp: 0.18, sweep: 0.42, hold: 0.78, lean: unit([-0.7, 0.6, -0.35]), roll: Math.PI, from: [-0.52, -0.5, -0.36], to: [0.82, 0.1, -0.38] },
  ];

  function mix(a, b, k) {
    return {
      p: [a.p[0] + (b.p[0] - a.p[0]) * k, a.p[1] + (b.p[1] - a.p[1]) * k, a.p[2] + (b.p[2] - a.p[2]) * k],
      d: unit([a.d[0] + (b.d[0] - a.d[0]) * k, a.d[1] + (b.d[1] - a.d[1]) * k, a.d[2] + (b.d[2] - a.d[2]) * k]),
      roll: a.roll + (b.roll - a.roll) * k,
    };
  }

  // t: 0..1 through the whole move. `start` is the pose the cut begins from: rest, or wherever
  // the last cut left the blade if this one follows straight on.
  function cutPose(number, t, start) {
    const cut = CUTS[number];
    const from = { p: cut.from, d: cut.lean, roll: cut.roll };
    const to = { p: cut.to, d: cut.lean, roll: cut.roll };
    if (t < cut.windUp) {
      return mix(start, from, smoothstep(0, 1, t / cut.windUp));
    }
    const swept = (t - cut.windUp) / cut.sweep;
    if (swept < 1) {
      // Fast out of the gate, easing as it arrives. Only the hand moves.
      return mix(from, to, 1 - (1 - swept) ** 2.4);
    }
    return mix(to, REST, smoothstep(0, 1, clamp((t - cut.hold) / (1 - cut.hold), 0, 1)));
  }

  // Turns a joint so its +Y lies along d. updateRig turns about Z, then X.
  function aim(pose, d) {
    pose.rx = Math.asin(clamp(d[2], -1, 1));
    pose.rz = Math.atan2(-d[0], d[1]);
  }

  // anim: the common weapon contract (see viewmodel.js), plus cut: { number, t, start } while a cut plays.
  function animateKatana(instance, anim) {
    resetPose(instance);
    const p = instance.pose;
    const pose = anim.cut ? cutPose(anim.cut.number, anim.cut.t, anim.cut.start || REST) : REST;
    // Kept so that a cut made straight after this one can start from here.
    instance.katanaPose = pose;
    const { breath } = anim;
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
    rest: [0.7, 1],
    // The turn that shows its side: the blade rolled flat to the eye (render/viewmodel.js CHECK).
    check: [["blade", "ry", 1.2]],
    blade: "blade",
    tip: [0, GUARD + BLADE + 0.04, 0],
    root: [-0.0185, GUARD + 0.03, 0],
    cutTime: (number) => CUTS[number].time,
    // The shares of a cut's time at which its sweep starts and ends.
    sweepFrom: (number) => CUTS[number].windUp,
    sweepTo: (number) => CUTS[number].windUp + CUTS[number].sweep,
    // The share of a cut's time at which the blade crosses the middle of the view, which is where
    // a blade that breaks on the cut comes apart.
    crossing: (number) => CUTS[number].windUp + CUTS[number].sweep * 0.27,
  };
})();
