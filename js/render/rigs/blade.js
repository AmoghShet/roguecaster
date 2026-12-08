(function () {
  "use strict";
  const RC = globalThis.RC;
  const { lerp, smoothstep } = RC.core.math;
  const { defineRig, resetPose } = RC.render.rig;
  const { MELEE_SWING_DURATION } = RC.data.constants;

  const HALF_PI = Math.PI / 2;
  const BLADE_LENGTH = 0.17;
  const POINT_LENGTH = 0.06;
  const GUARD_Y = 0.05;

  // The frame's blade: a short forge knife in the left hand, its cutting edge kept hot.
  // View space: -Z forward, +X right, +Y up. The forearm runs back along +Z from the wrist. In the
  // grip's own space the blade stands up +Y with its edge toward +X, the way the cut travels.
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
      { joint: "grip", shape: "hex", size: [0.032, 0.03, 0.032], offset: [0, -0.052, 0], color: "steel" },
      { joint: "grip", shape: "cube", size: [0.088, 0.016, 0.03], offset: [0.004, GUARD_Y, 0], color: "steel" },
      { joint: "grip", shape: "cube", size: [0.046, BLADE_LENGTH, 0.011], offset: [-0.003, GUARD_Y + BLADE_LENGTH / 2, 0], color: "blade" },
      { joint: "grip", shape: "cube", size: [0.012, BLADE_LENGTH * 0.78, 0.013], offset: [-0.012, GUARD_Y + BLADE_LENGTH * 0.45, 0], color: "dark" },
      { joint: "grip", shape: "cube", size: [0.009, BLADE_LENGTH, 0.012], offset: [0.0245, GUARD_Y + BLADE_LENGTH / 2, 0], color: "hot", emissive: 1, channel: "edge" },
      { joint: "grip", shape: "spike", size: [0.055, POINT_LENGTH, 0.011], offset: [0.0015, GUARD_Y + BLADE_LENGTH + POINT_LENGTH / 2, 0], color: "blade" },
    ],
  });

  // The hand crosses left to right on a shallow arc that reaches forward in the middle, while the
  // blade whips from leaning back over the left side to leaning right, so the point draws a crescent.
  // Both ends are outside the frame.
  const START = [-0.36, -0.04, -0.25];
  const END = [0.4, -0.2, -0.25];
  const REACH = 0.17;
  const LIFT = 0.03;
  const LEAN_START = 0.95;
  const LEAN_END = -1.2;
  // The share of the whole move the blade spends in frame. The sim lands a melee hit the instant it
  // is asked for, so the cut starts at once and that share lasts MELEE_SWING_DURATION.
  const CUT_SHARE = 0.6;

  // sweep: 0..1 along the cut.
  function poseBlade(instance, sweep) {
    resetPose(instance);
    const p = instance.pose;
    const arc = Math.sin(Math.PI * sweep);
    p.wrist.tx = lerp(START[0], END[0], sweep);
    p.wrist.ty = lerp(START[1], END[1], sweep) + arc * LIFT;
    p.wrist.tz = lerp(START[2], END[2], sweep) - arc * REACH;
    p.forearm.rx = 1.05 - arc * 0.2;
    p.forearm.ry = lerp(-0.15, -0.95, sweep);
    p.grip.rz = lerp(LEAN_START, LEAN_END, smoothstep(0.1, 0.9, sweep));
    p.grip.rx = -0.45 - arc * 0.3;
  }

  // t: 0..1 through the whole move. Fast out of the gate, easing as the arm leaves the frame.
  function sweepAt(t) {
    return 1 - (1 - t) * (1 - t);
  }

  RC.render.rigs.blade = {
    rig: bladeRig,
    pose: poseBlade,
    sweepAt,
    duration: MELEE_SWING_DURATION / CUT_SHARE,
    grip: "grip",
    point: [0.0015, GUARD_Y + BLADE_LENGTH + POINT_LENGTH * 0.4, 0],
    belly: [0.0245, GUARD_Y + BLADE_LENGTH * 0.55, 0],
  };
})();
