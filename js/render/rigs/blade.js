(function () {
  "use strict";
  const RC = globalThis.RC;
  const { lerp } = RC.core.math;
  const { defineRig, resetPose } = RC.render.rig;
  const { MELEE_SWING_DURATION } = RC.data.constants;

  const HALF_PI = Math.PI / 2;
  const BLADE_LENGTH = 0.17;
  const POINT_LENGTH = 0.06;
  const GUARD_Y = 0.05;

  // The frame's blade: a short forge knife in the left hand, its cutting edge kept hot, held in a
  // reverse grip the way a hand that also steadies a gun carries one: pommel at the thumb, blade out
  // of the bottom of the fist.
  // View space: -Z forward, +X right, +Y up. The forearm runs back along +Z from the wrist. In the
  // grip's own space the blade runs down -Y from the fist with its edge toward +X.
  const bladeRig = defineRig({
    joints: [
      { name: "root", pos: [0, 0, 0] },
      { name: "wrist", parent: "root", pos: [0, 0, 0] },
      { name: "forearm", parent: "wrist", pos: [0, 0, 0] },
      { name: "grip", parent: "wrist", pos: [0, 0, 0] },
    ],
    parts: [
      { joint: "forearm", shape: "cube", size: [0.058, 0.058, 0.4], offset: [0, 0, 0.24], color: "plate" },
      { joint: "forearm", shape: "cube", size: [0.066, 0.014, 0.06], offset: [0, 0.03, 0.13], color: "steel" },
      { joint: "forearm", shape: "cube", size: [0.066, 0.014, 0.06], offset: [0, 0.03, 0.28], color: "steel" },
      { joint: "forearm", shape: "hex", size: [0.074, 0.036, 0.074], offset: [0, 0, 0.045], rot: [HALF_PI, 0, 0], color: "steel" },
      { joint: "grip", shape: "cube", size: [0.062, 0.078, 0.07], color: "glove" },
      { joint: "grip", shape: "hex", size: [0.032, 0.03, 0.032], offset: [0, 0.052, 0], color: "steel" },
      { joint: "grip", shape: "cube", size: [0.088, 0.016, 0.03], offset: [0.004, -GUARD_Y, 0], color: "steel" },
      { joint: "grip", shape: "cube", size: [0.046, BLADE_LENGTH, 0.011], offset: [-0.003, -GUARD_Y - BLADE_LENGTH / 2, 0], color: "blade" },
      { joint: "grip", shape: "cube", size: [0.012, BLADE_LENGTH * 0.78, 0.013], offset: [-0.012, -GUARD_Y - BLADE_LENGTH * 0.45, 0], color: "dark" },
      { joint: "grip", shape: "cube", size: [0.009, BLADE_LENGTH, 0.012], offset: [0.0245, -GUARD_Y - BLADE_LENGTH / 2, 0], color: "hot", emissive: 1, channel: "edge" },
      { joint: "grip", shape: "spike", size: [0.055, POINT_LENGTH, 0.011], offset: [0.0015, -GUARD_Y - BLADE_LENGTH - POINT_LENGTH / 2, 0], rot: [Math.PI, 0, 0], color: "blade" },
    ],
  });

  // A reverse stab, not a swing: the fist punches out on the left with the blade lying across the
  // view, point toward the middle, then hooks sideways and drives the point in. The blade never
  // stands up out of the top of the fist and never fans. The sim lands a melee hit the instant it is
  // asked for, so the punch out starts at once; out, in and the beat it stays buried together last
  // MELEE_SWING_DURATION, and the rest is the arm coming back the way it went.
  const OUT_SHARE = 0.14;
  const IN_SHARE = 0.38;
  const CUT_SHARE = 0.6;
  const easeOut = (k) => 1 - (1 - k) * (1 - k);
  const easeIn = (k) => k * k;
  // The hook gathers speed and stops dead where it lands.
  const drive = (k) => k ** 1.5;
  const steady = (k) => k;
  // wrist: where the hand is. blade: [yaw, roll]. A roll of HALF_PI lays the blade level, pointing
  // right, with its flat to the eye; more lifts the point. Yaw swings the point away into the
  // target. arm: forearm pitch and yaw. ease: how the move arrives at this pose.
  const POSES = [
    { at: 0, wrist: [-0.42, -0.36, -0.14], blade: [0.1, HALF_PI - 0.55], arm: [0.7, -0.6] },
    { at: OUT_SHARE, wrist: [-0.36, -0.05, -0.42], blade: [0.05, HALF_PI - 0.14], arm: [0.5, -0.7], ease: easeOut },
    { at: IN_SHARE, wrist: [-0.1, -0.06, -0.52], blade: [0.5, HALF_PI + 0.04], arm: [0.45, -1.0], ease: drive },
    { at: CUT_SHARE, wrist: [-0.09, -0.062, -0.53], blade: [0.53, HALF_PI + 0.05], arm: [0.45, -1.02], ease: steady },
    { at: 1, wrist: [-0.42, -0.38, -0.16], blade: [0.2, HALF_PI - 0.5], arm: [0.7, -0.6], ease: easeIn },
  ];

  // t: 0..1 through the whole move.
  function poseBlade(instance, t) {
    resetPose(instance);
    const next = POSES.findIndex((pose) => pose.at >= t && pose.at > 0);
    const from = POSES[next - 1];
    const to = POSES[next];
    const k = to.ease((t - from.at) / (to.at - from.at));
    const p = instance.pose;
    p.wrist.tx = lerp(from.wrist[0], to.wrist[0], k);
    p.wrist.ty = lerp(from.wrist[1], to.wrist[1], k);
    p.wrist.tz = lerp(from.wrist[2], to.wrist[2], k);
    p.grip.ry = lerp(from.blade[0], to.blade[0], k);
    p.grip.rz = lerp(from.blade[1], to.blade[1], k);
    p.forearm.rx = lerp(from.arm[0], to.arm[0], k);
    p.forearm.ry = lerp(from.arm[1], to.arm[1], k);
  }

  RC.render.rigs.blade = {
    rig: bladeRig,
    pose: poseBlade,
    duration: MELEE_SWING_DURATION / CUT_SHARE,
    outShare: OUT_SHARE,
    inShare: IN_SHARE,
    cutShare: CUT_SHARE,
    grip: "grip",
    point: [0.0015, -GUARD_Y - BLADE_LENGTH - POINT_LENGTH * 0.4, 0],
    belly: [0.0245, -GUARD_Y - BLADE_LENGTH * 0.55, 0],
  };
})();
