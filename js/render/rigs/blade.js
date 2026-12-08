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
  // grip's own space the blade runs up +Y with its edge toward +X, the way the rip travels.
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

  // A stab that then tears sideways, not a swing: the hand drives the point straight out at what is
  // in front of it, rips across to the right with the edge leading, and drops away. The blade lies
  // down the line of the arm throughout and never fans over the top. The sim lands a melee hit the
  // instant it is asked for, so the stab starts at once and is over in JAB_SHARE of the move; stab
  // and rip together last MELEE_SWING_DURATION.
  const JAB_SHARE = 0.2;
  const CUT_SHARE = 0.6;
  const easeOut = (k) => 1 - (1 - k) * (1 - k);
  const easeIn = (k) => k * k;
  const easeBoth = (k) => smoothstep(0, 1, k);
  // wrist: where the hand is. blade: pitch (-pi/2 lies it flat, pointing away; it is held about 35
  // degrees above that, so its length shows and the point arrives at the crosshair), yaw (positive
  // trails the point to the left), roll. arm: forearm pitch and yaw. ease: how the move arrives here.
  const POSES = [
    { at: 0, wrist: [-0.2, -0.34, -0.1], blade: [-0.7, -0.1, 0], arm: [0.75, -0.45] },
    { at: JAB_SHARE, wrist: [-0.04, -0.15, -0.47], blade: [-1.0, 0.05, 0], arm: [0.42, -0.3], ease: easeOut },
    { at: CUT_SHARE, wrist: [0.3, -0.16, -0.42], blade: [-0.95, 0.45, -0.35], arm: [0.42, -0.85], ease: easeBoth },
    { at: 1, wrist: [0.5, -0.4, -0.16], blade: [-0.7, 0.7, -0.6], arm: [0.7, -1.1], ease: easeIn },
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
    p.grip.rx = lerp(from.blade[0], to.blade[0], k);
    p.grip.ry = lerp(from.blade[1], to.blade[1], k);
    p.grip.rz = lerp(from.blade[2], to.blade[2], k);
    p.forearm.rx = lerp(from.arm[0], to.arm[0], k);
    p.forearm.ry = lerp(from.arm[1], to.arm[1], k);
  }

  RC.render.rigs.blade = {
    rig: bladeRig,
    pose: poseBlade,
    duration: MELEE_SWING_DURATION / CUT_SHARE,
    cutShare: CUT_SHARE,
    grip: "grip",
    point: [0.0015, GUARD_Y + BLADE_LENGTH + POINT_LENGTH * 0.4, 0],
    belly: [0.0245, GUARD_Y + BLADE_LENGTH * 0.55, 0],
  };
})();
