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

  // Where the hook turns about, and how far out the fist rides. View space: -Z forward, +X right,
  // +Y up; the pivot sits at the body, a little behind and below the eye.
  const PIVOT = [-0.02, -0.13, 0.1];
  const RADIUS = 0.52;

  // The forearm trails the fist, the elbow a touch nearer the body and lower than the fist.
  const FOREARM_YAW = -1.35;
  const FOREARM_PITCH = 0.14;
  const FOREARM_LENGTH = 0.44;
  // Where the upper arm meets the body, in the swing's space: below and behind the eye, so the upper
  // arm always leaves the frame through its bottom edge and the arm never shows a loose end.
  const SHOULDER = [-0.2, -0.06, 0.05];

  // Where a joint's +Z ends up after its pitch and yaw, in the order updateRig applies them.
  function along(pitch, yaw, length) {
    return [Math.cos(pitch) * Math.sin(yaw) * length, -Math.sin(pitch) * length, Math.cos(pitch) * Math.cos(yaw) * length];
  }
  // The elbow as seen from the wrist, and the upper arm's run from there to the shoulder.
  const ELBOW = along(FOREARM_PITCH, FOREARM_YAW, FOREARM_LENGTH);
  const TO_SHOULDER = [SHOULDER[0] - ELBOW[0], SHOULDER[1] - ELBOW[1], SHOULDER[2] + RADIUS - ELBOW[2]];
  const UPPER_LENGTH = Math.hypot(TO_SHOULDER[0], TO_SHOULDER[1], TO_SHOULDER[2]);
  const UPPER_PITCH = -Math.asin(TO_SHOULDER[1] / UPPER_LENGTH);
  const UPPER_YAW = Math.atan2(TO_SHOULDER[0], TO_SHOULDER[2]);

  // The frame's blade: a short forge knife in the left hand, its cutting edge kept hot, held in a
  // reverse grip the way a hand that also steadies a gun carries one: a balled fist, pommel at the
  // thumb end, blade out of the little-finger end.
  // The arm is one rigid piece that turns about `swing`, as a hook punch does. In the swing's own
  // space the fist sits straight out along -Z, +X is the way it is travelling, the forearm trails
  // back along -X to the elbow, the upper arm runs from there back to the body, and the blade points
  // on outward, away from the body. In the grip's own space the
  // blade runs down -Y from the fist with its edge toward +X, so the edge leads.
  // Parts tagged "arm" are the arm first person sees; the overhead figure has its own.
  const bladeRig = defineRig({
    joints: [
      { name: "root", pos: [0, 0, 0] },
      { name: "swing", parent: "root", pos: PIVOT },
      { name: "wrist", parent: "swing", pos: [0, 0, -RADIUS] },
      { name: "forearm", parent: "wrist", pos: [0, 0, 0] },
      { name: "upper", parent: "wrist", pos: ELBOW },
      { name: "grip", parent: "wrist", pos: [0, 0, 0] },
    ],
    parts: [
      { joint: "forearm", shape: "cube", size: [0.058, 0.058, 0.4], offset: [0, 0, 0.24], color: "plate", when: "arm" },
      { joint: "forearm", shape: "cube", size: [0.066, 0.014, 0.06], offset: [0, 0.03, 0.13], color: "steel", when: "arm" },
      { joint: "forearm", shape: "cube", size: [0.066, 0.014, 0.06], offset: [0, 0.03, 0.28], color: "steel", when: "arm" },
      { joint: "forearm", shape: "hex", size: [0.074, 0.036, 0.074], offset: [0, 0, 0.045], rot: [HALF_PI, 0, 0], color: "steel", when: "arm" },
      { joint: "upper", shape: "cube", size: [0.066, 0.066, UPPER_LENGTH], offset: [0, 0, UPPER_LENGTH / 2], color: "plate", when: "arm" },
      { joint: "upper", shape: "cube", size: [0.08, 0.08, 0.08], color: "steel", when: "arm" },
      { joint: "upper", shape: "cube", size: [0.074, 0.014, 0.07], offset: [0, 0.034, 0.16], color: "steel", when: "arm" },
      { joint: "grip", shape: "cube", size: [0.062, 0.078, 0.07], color: "glove" },
      { joint: "grip", shape: "hex", size: [0.032, 0.03, 0.032], offset: [0, 0.052, 0], color: "steel" },
      { joint: "grip", shape: "cube", size: [0.088, 0.016, 0.03], offset: [0.004, -GUARD_Y, 0], color: "steel" },
      { joint: "grip", shape: "cube", size: [0.046, BLADE_LENGTH, 0.011], offset: [-0.003, -GUARD_Y - BLADE_LENGTH / 2, 0], color: "blade" },
      { joint: "grip", shape: "cube", size: [0.012, BLADE_LENGTH * 0.78, 0.013], offset: [-0.012, -GUARD_Y - BLADE_LENGTH * 0.45, 0], color: "dark" },
      { joint: "grip", shape: "cube", size: [0.009, BLADE_LENGTH, 0.012], offset: [0.0245, -GUARD_Y - BLADE_LENGTH / 2, 0], color: "hot", emissive: 1, channel: "edge" },
      { joint: "grip", shape: "spike", size: [0.055, POINT_LENGTH, 0.011], offset: [0.0015, -GUARD_Y - BLADE_LENGTH - POINT_LENGTH / 2, 0], rot: [Math.PI, 0, 0], color: "blade" },
    ],
  });

  // A hook punch. The fist comes round a flat curve from the left, across the front and off to the
  // right; the blade is fixed in it, pointing away, so its edge is carried through whatever stands
  // ahead. Nothing turns in the hand and the point never leads. The sim lands a melee hit the instant
  // it is asked for, so the arm is already moving when it comes into frame.
  const SWING_FROM = -0.95;
  const SWING_TO = 1.2;
  // The fist reaches a little further as it passes the front.
  const REACH = 0.03;
  // How far the point is lifted above level. Dead level, a blade pointing away is all but edge-on
  // to the eye above it.
  const BLADE_LIFT = 0.5;
  // The share of the whole move the fist spends in frame.
  const CUT_SHARE = 0.7;

  // t: 0..1 through the whole move. Fast out of the gate, easing as it leaves.
  function poseBlade(instance, t) {
    resetPose(instance);
    const swept = 1 - (1 - t) ** 1.5;
    const p = instance.pose;
    // rotateY turns -Z toward -X for a positive angle, so a swing to the right is negative.
    p.swing.ry = -lerp(SWING_FROM, SWING_TO, swept);
    p.wrist.tz = -Math.sin(Math.PI * swept) * REACH;
    p.forearm.ry = FOREARM_YAW;
    p.forearm.rx = FOREARM_PITCH;
    p.upper.ry = UPPER_YAW;
    p.upper.rx = UPPER_PITCH;
    p.grip.rx = HALF_PI + BLADE_LIFT;
  }

  RC.render.rigs.blade = {
    rig: bladeRig,
    pose: poseBlade,
    duration: MELEE_SWING_DURATION / CUT_SHARE,
    grip: "grip",
    point: [0.0015, -GUARD_Y - BLADE_LENGTH - POINT_LENGTH * 0.4, 0],
    belly: [0.0245, -GUARD_Y - BLADE_LENGTH * 0.55, 0],
  };
})();
