(function () {
  "use strict";
  const RC = globalThis.RC;
  const { smoothstep } = RC.core.math;
  const { defineRig, resetPose } = RC.render.rig;

  const HALF_PI = Math.PI / 2;

  function studs() {
    const parts = [];
    for (const x of [-0.024, 0.024]) {
      for (const y of [-0.02, 0.02]) {
        parts.push({
          joint: "ram", shape: "spike", size: [0.016, 0.03, 0.016], offset: [x, y, -0.05], rot: [-HALF_PI, 0, 0], color: "steel",
        });
      }
    }
    return parts;
  }

  // The frame strike: the left forearm, plated, with a piston ram at the wrist.
  // View space: -Z forward, +X right, +Y up. The forearm runs back along +Z from the wrist.
  const strikerRig = defineRig({
    joints: [
      { name: "root", pos: [0, 0, 0] },
      { name: "arm", parent: "root", pos: [0, 0, 0] },
      { name: "ram", parent: "arm", pos: [0, 0, -0.1] },
    ],
    parts: [
      { joint: "arm", shape: "cube", size: [0.072, 0.072, 0.4], offset: [0, 0, 0.2], color: "plate" },
      { joint: "arm", shape: "cube", size: [0.08, 0.014, 0.08], offset: [0, 0.037, 0.1], color: "steel" },
      { joint: "arm", shape: "cube", size: [0.08, 0.014, 0.08], offset: [0, 0.037, 0.24], color: "steel" },
      { joint: "arm", shape: "cube", size: [0.012, 0.012, 0.2], offset: [0.038, 0.01, 0.16], color: "hot", emissive: 1, channel: "strike" },
      { joint: "arm", shape: "cube", size: [0.012, 0.012, 0.2], offset: [-0.038, 0.01, 0.16], color: "hot", emissive: 1, channel: "strike" },
      { joint: "arm", shape: "hex", size: [0.09, 0.05, 0.09], offset: [0, 0, -0.01], rot: [HALF_PI, 0, 0], color: "steel" },
      { joint: "arm", shape: "cube", size: [0.086, 0.078, 0.07], offset: [0, 0, -0.06], color: "dark" },
      { joint: "arm", shape: "hex", size: [0.022, 0.16, 0.022], offset: [0.024, 0, -0.1], rot: [HALF_PI, 0, 0], color: "steel" },
      { joint: "arm", shape: "hex", size: [0.022, 0.16, 0.022], offset: [-0.024, 0, -0.1], rot: [HALF_PI, 0, 0], color: "steel" },
      { joint: "ram", shape: "cube", size: [0.094, 0.084, 0.05], color: "steel" },
      { joint: "ram", shape: "cube", size: [0.078, 0.068, 0.012], offset: [0, 0, -0.03], color: "hot", emissive: 1.4, channel: "strike" },
      ...studs(),
    ],
  });

  // Arm placement for each beat: out of frame, cocked, driven home.
  const REST = { tx: -0.3, ty: -0.34, tz: 0.06, ry: -0.2, rx: -0.5 };
  const COCKED = { tx: -0.15, ty: -0.13, tz: 0.04, ry: -0.5, rx: 0.1 };
  const DRIVEN = { tx: -0.015, ty: -0.085, tz: -0.3, ry: -0.3, rx: 0.06 };
  const WIND_END = 0.2;
  const DRIVE_END = 0.38;
  const HOLD_END = 0.56;

  function blend(pose, from, to, k) {
    for (const key of ["tx", "ty", "tz", "ry", "rx"]) {
      pose[key] = from[key] + (to[key] - from[key]) * k;
    }
  }

  // t: 0..1 through the strike. Returns how far the ram is thrown (0..1), for the impact flash.
  function animateStriker(instance, t, channels) {
    resetPose(instance);
    const p = instance.pose;
    let thrown = 0;
    if (t < WIND_END) {
      blend(p.arm, REST, COCKED, smoothstep(0, 1, t / WIND_END));
    } else if (t < DRIVE_END) {
      const k = (t - WIND_END) / (DRIVE_END - WIND_END);
      blend(p.arm, COCKED, DRIVEN, k * k);
      thrown = k * k;
    } else if (t < HOLD_END) {
      blend(p.arm, COCKED, DRIVEN, 1);
      thrown = 1;
    } else {
      const k = smoothstep(0, 1, (t - HOLD_END) / (1 - HOLD_END));
      blend(p.arm, DRIVEN, REST, k);
      thrown = 1 - k;
    }
    p.ram.tz = -thrown * 0.075;
    const heat = t < DRIVE_END ? smoothstep(WIND_END * 0.5, DRIVE_END, t) : 1 - smoothstep(DRIVE_END, 1, t);
    channels.strike = heat * 2.4;
    return thrown;
  }

  RC.render.rigs.striker = { rig: strikerRig, animate: animateStriker, face: { joint: "ram", offset: [0, 0, -0.05] }, impactAt: DRIVE_END };
})();
