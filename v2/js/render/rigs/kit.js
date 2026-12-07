(function () {
  "use strict";
  const RC = globalThis.RC;

  const HALF_PI = Math.PI / 2;
  // [joint suffix, z side, gait sign]. Left and right legs run half a cycle apart.
  const SIDES = [["L", -1, 1], ["R", 1, -1]];

  // Rig space: +X forward, +Y up, +Z right. Limbs pitch about Z (positive swings a hanging limb forward).
  // A two-segment leg. o: { parent, hip: [x, y, zSpread], thigh, shin, bulk, foot: [length, height, width], toe? }
  function leg(side, z, o) {
    const b = o.bulk;
    const [footLength, footHeight, footWidth] = o.foot;
    const parts = [
      { joint: `thigh${side}`, shape: "cube", size: [b, o.thigh + 0.02, b * 0.9], offset: [0, -o.thigh / 2, 0], color: "armor" },
      { joint: `shin${side}`, shape: "hex", size: [b * 0.85, b * 1.1, b * 0.85], rot: [HALF_PI, 0, 0], color: "steel" },
      { joint: `shin${side}`, shape: "cube", size: [b * 0.58, o.shin, b * 0.64], offset: [0, -o.shin / 2, 0], color: "frame" },
      { joint: `shin${side}`, shape: "wedge", size: [b * 0.7, o.shin * 0.7, b * 0.76], offset: [b * 0.44, -o.shin * 0.42, 0], color: "armor" },
      { joint: `foot${side}`, shape: "cube", size: [footLength, footHeight, footWidth], offset: [footLength * 0.22, -footHeight * 0.45, 0], color: "steel" },
    ];
    if (o.toe) {
      parts.push({
        joint: `foot${side}`, shape: "spike", size: [footHeight * 0.9, footLength * 0.6, footWidth * 0.5],
        offset: [footLength * 1.0, -footHeight * 0.45, 0], rot: [0, 0, -HALF_PI], color: "blade",
      });
    }
    return {
      joints: [
        { name: `thigh${side}`, parent: o.parent, pos: [o.hip[0], o.hip[1], z * o.hip[2]] },
        { name: `shin${side}`, parent: `thigh${side}`, pos: [0, -o.thigh, 0] },
        { name: `foot${side}`, parent: `shin${side}`, pos: [0, -o.shin, 0] },
      ],
      parts,
    };
  }

  // How far the hip sits above the floor with the leg at rest.
  function standHeight(o, rest) {
    return o.thigh * Math.cos(rest.thigh) + o.shin * Math.cos(rest.thigh + rest.shin) + o.foot[1] * 0.95 - o.hip[1];
  }

  // How far the hip sinks when stepLegs folds the legs by `crouch`.
  function crouchDrop(o, rest, crouch) {
    const fold = crouch * Math.sign(rest.thigh || 1) * 0.3;
    const shin = rest.thigh + rest.shin;
    return o.thigh * (Math.cos(rest.thigh) - Math.cos(rest.thigh + fold)) + o.shin * (Math.cos(shin) - Math.cos(shin - fold));
  }

  // rest: { thigh, shin, foot } angles. amp: { swing, lift, foot }. crouch folds both legs (0..1).
  function stepLegs(pose, anim, rest, amp, crouch = 0) {
    const s = Math.sin(anim.gait);
    const c = Math.cos(anim.gait);
    for (const [side, , sign] of SIDES) {
      const swing = s * sign * anim.walk;
      const lift = Math.max(0, c * sign) * anim.walk;
      const fold = crouch * Math.sign(rest.thigh || 1);
      pose[`thigh${side}`].rz = rest.thigh + swing * amp.swing + fold * 0.3;
      pose[`shin${side}`].rz = rest.shin - Math.sign(rest.thigh || 1) * lift * amp.lift - fold * 0.6;
      pose[`foot${side}`].rz = rest.foot - swing * amp.foot + lift * amp.foot + fold * 0.3;
    }
  }

  // Segments of a horizontal ring around a joint.
  function ring(joint, radius, count, size, part) {
    const parts = [];
    for (let i = 0; i < count; i += 1) {
      const angle = (i / count) * Math.PI * 2;
      parts.push({
        joint,
        shape: "cube",
        size,
        offset: [Math.cos(angle) * radius, 0, Math.sin(angle) * radius],
        rot: [0, -angle - HALF_PI, 0],
        ...part(i),
      });
    }
    return parts;
  }

  function mix(rest, target, amount) {
    return rest + (target - rest) * amount;
  }

  RC.render.rigs = RC.render.rigs || {};
  RC.render.rigs.kit = { HALF_PI, SIDES, leg, standHeight, crouchDrop, stepLegs, ring, mix };
})();
