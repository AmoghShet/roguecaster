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

  // Bends a leg so that its ankle is `x` ahead of the hip and `drop` below it. `knee` is 1 for a
  // knee that points forward, -1 for one that points back. Returns the shin's lean from straight
  // down, which a foot is levelled against.
  function bendLeg(pose, side, o, knee, x, drop) {
    const a = o.thigh;
    const b = o.shin;
    const d = Math.min(Math.max(Math.hypot(x, drop), Math.abs(a - b) + 0.01), a + b - 0.004);
    const inside = Math.acos(Math.min(1, Math.max(-1, (a * a + b * b - d * d) / (2 * a * b))));
    const thigh = Math.atan2(x, drop) + knee * Math.acos(Math.min(1, Math.max(-1, (a * a + d * d - b * b) / (2 * a * d))));
    pose[`thigh${side}`].rz = thigh;
    pose[`shin${side}`].rz = knee * (inside - Math.PI);
    return thigh + knee * (inside - Math.PI);
  }

  // Walks a pair of legs. Each ankle is put where the step has it and its leg bent to reach it,
  // so that a planted foot stays where it was planted while the body passes over it: swung by
  // an angle, as these legs used to be, a planted foot slid by about half of each step.
  // o: the leg, for its lengths. rest: { thigh, shin, foot } angles. amp: { stride: the cells the
  // body covers in a step, which is the rig's own `stride`; lift: how high a foot is carried, as
  // a share of half the shin; foot: how far the foot pitches as it is carried }. crouch folds
  // both legs (0..1). The hips must already be at their height for the frame (pose.pelvis.ty):
  // they are sunk further here, by up to `SINK`, when a planted foot is past the leg's reach.
  const SINK = 0.08;
  function stepLegs(pose, anim, o, rest, amp, crouch = 0) {
    const knee = Math.sign(rest.thigh || 1);
    const fold = crouch * knee;
    const thigh = rest.thigh + fold * 0.3;
    const shin = rest.shin - fold * 0.6;
    const ahead = o.thigh * Math.sin(thigh) + o.shin * Math.sin(thigh + shin);
    const level = rest.thigh + rest.shin + rest.foot;
    const reach = o.thigh + o.shin - 0.004;
    // How far the hip is above the ankles' floor: its height at rest and what the rig has added.
    const height = o.thigh * Math.cos(rest.thigh) + o.shin * Math.cos(rest.thigh + rest.shin) + pose.pelvis.ty;
    const steps = SIDES.map(([side, , sign]) => {
      // The foot is carried forward through the half of the stride round gait 0 (for the left)
      // and planted through the other half, as these legs have always been timed.
      const phase = (((anim.gait / (Math.PI * 2) + 0.25 + (sign > 0 ? 0 : 0.5)) % 1) + 1) % 1;
      const carried = phase < 0.5;
      const u = carried ? phase * 2 : phase * 2 - 1;
      const along = (carried ? u * u * (3 - 2 * u) - 0.5 : 0.5 - u) * amp.stride * anim.walk;
      return {
        side,
        x: ahead + along,
        lift: carried ? Math.sin(Math.PI * u) * amp.lift * o.shin * 0.5 * anim.walk : 0,
        pitch: carried ? -Math.sin(Math.PI * 2 * u) * amp.foot * anim.walk : 0,
      };
    });
    let sink = 0;
    for (const step of steps) {
      if (step.lift === 0) {
        sink = Math.max(sink, height - Math.sqrt(Math.max(reach * reach - step.x * step.x, 0)));
      }
    }
    sink = Math.min(sink, SINK);
    pose.pelvis.ty -= sink;
    for (const step of steps) {
      const lean = bendLeg(pose, step.side, o, knee, step.x, height - sink - step.lift);
      pose[`foot${step.side}`].rz = level - lean + step.pitch;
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
  // The fingers of the frame's gloved hand closed round something it holds, as parts on the
  // joint of what is held (so the hand goes where that goes): four fingers side by side along
  // `span` of the held part's length about z, each standing on its face at x from `low` to
  // `high`, a plate across their knuckles, and a thumb laid along its top at `thumb` ([x, y]).
  function holdingHand(joint, { x, low, high, z, span, thumb, when }) {
    const thick = 0.009;
    const pitch = span / 4;
    const out = Math.sign(x);
    const parts = [];
    for (let i = 0; i < 4; i += 1) {
      parts.push({ joint, shape: "cube", size: [thick, high - low, pitch * 0.8], offset: [x + out * thick / 2, (low + high) / 2, z + (i - 1.5) * pitch], color: "glove", when });
    }
    parts.push({ joint, shape: "cube", size: [0.004, 0.009, span * 0.96], offset: [x + out * (thick + 0.002), high - 0.009, z], color: "steel", when });
    parts.push({ joint, shape: "cube", size: [0.013, 0.009, span * 0.5], offset: [thumb[0], thumb[1], z + span * 0.3], color: "glove", when });
    return parts;
  }

  // Two bands round the frame's forearm, as parts on the arm's joint, in place of a plate laid
  // on top of it. `y`: where the forearm's middle hangs from the joint; `width`: the forearm's.
  function forearmBands(joint, when, y, width) {
    return [0.075, 0.2].map((z) => ({ joint, shape: "cube", size: [width + 0.008, width + 0.008, 0.012], offset: [0, y, z], color: "steel", when }));
  }

  RC.render.rigs.kit = { HALF_PI, SIDES, leg, standHeight, crouchDrop, bendLeg, stepLegs, ring, mix, holdingHand, forearmBands };
})();
