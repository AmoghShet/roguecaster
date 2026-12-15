(function () {
  "use strict";
  const RC = globalThis.RC;
  const { defineRig, resetPose } = RC.render.rig;
  const { ring } = RC.render.rigs.kit;

  // Support chassis: a hovering lattice node. No limbs; it says everything with its rings.
  const PRONG_ANGLES = [0, (Math.PI * 2) / 3, (Math.PI * 4) / 3];

  function prongs() {
    const joints = [];
    const parts = [];
    PRONG_ANGLES.forEach((angle, i) => {
      const name = `prong${i + 1}`;
      joints.push({ name, parent: "crown", pos: [Math.cos(angle) * 0.06, 0.02, Math.sin(angle) * 0.06] });
      parts.push(
        { joint: name, shape: "cube", size: [0.04, 0.04, 0.04], color: "steel" },
        { joint: name, shape: "spike", size: [0.026, 0.17, 0.026], offset: [0, 0.09, 0], color: "blade" },
        { joint: name, shape: "cube", size: [0.02, 0.02, 0.02], offset: [0, 0.18, 0], color: "glow", emissive: 1.2, channel: "link" },
      );
    });
    return { joints, parts };
  }
  const crown = prongs();

  function nodes() {
    return [0.5, 2.6, 4.7].map((angle) => ({
      joint: "ringA", shape: "cube", size: [0.05, 0.05, 0.05], offset: [Math.cos(angle) * 0.25, 0, Math.sin(angle) * 0.25],
      rot: [0.6, angle, 0.6], color: "glow", emissive: 1.1, channel: "link",
    }));
  }

  function plates() {
    return [0.8, 2.4, 3.9, 5.5].map((angle) => ({
      joint: "core", shape: "cube", size: [0.04, 0.17, 0.13], offset: [Math.cos(angle) * 0.115, 0, Math.sin(angle) * 0.115],
      rot: [0, -angle, 0], color: "steel", when: "armored",
    }));
  }

  const relayRig = defineRig({
    joints: [
      { name: "root", pos: [0, 0, 0] },
      { name: "core", parent: "root", pos: [0, 0.62, 0] },
      { name: "ringA", parent: "core", pos: [0, 0, 0] },
      { name: "ringB", parent: "core", pos: [0, 0, 0] },
      { name: "crown", parent: "core", pos: [0, 0.15, 0] },
      ...crown.joints,
      { name: "tether1", parent: "core", pos: [0, -0.16, 0] },
      { name: "tether2", parent: "tether1", pos: [0, -0.13, 0] },
    ],
    parts: [
      { joint: "core", shape: "hex", size: [0.2, 0.22, 0.2], color: "armor" },
      { joint: "core", shape: "hex", size: [0.215, 0.045, 0.215], color: "glow", emissive: 1, channel: "core" },
      { joint: "core", shape: "spike", size: [0.16, 0.1, 0.16], offset: [0, 0.16, 0], color: "steel" },
      { joint: "core", shape: "spike", size: [0.16, 0.13, 0.16], offset: [0, -0.175, 0], rot: [0, 0, Math.PI], color: "steel" },
      { joint: "core", shape: "cube", size: [0.03, 0.05, 0.09], offset: [0.1, 0.06, 0], color: "glow", emissive: 1, channel: "eye" },
      ...ring("ringA", 0.25, 6, [0.2, 0.03, 0.035], () => ({ color: "steel" })),
      ...nodes(),
      ...ring("ringB", 0.31, 8, [0.19, 0.022, 0.03], (i) => (i % 2 ? { color: "armor" } : { color: "plate" })),
      ...crown.parts,
      { joint: "tether1", shape: "cube", size: [0.03, 0.13, 0.03], offset: [0, -0.065, 0], color: "frame" },
      { joint: "tether2", shape: "cube", size: [0.024, 0.13, 0.024], offset: [0, -0.065, 0], color: "steel" },
      { joint: "tether2", shape: "hex", size: [0.07, 0.06, 0.07], offset: [0, -0.15, 0], color: "steel" },
      { joint: "tether2", shape: "cube", size: [0.03, 0.03, 0.03], offset: [0, -0.195, 0], color: "glow", emissive: 0.8, channel: "core" },
      { joint: "core", shape: "hex", size: [0.24, 0.02, 0.24], offset: [0, 0.085, 0], color: "accent", emissive: 1, when: "elite" },
      { joint: "core", shape: "hex", size: [0.24, 0.02, 0.24], offset: [0, -0.085, 0], color: "accent", emissive: 1, when: "elite" },
      { joint: "ringB", shape: "spike", size: [0.035, 0.14, 0.035], offset: [0.38, 0, 0], rot: [0, 0, -Math.PI / 2], color: "accent", emissive: 0.8, when: "frenzied" },
      { joint: "ringB", shape: "spike", size: [0.035, 0.14, 0.035], offset: [-0.38, 0, 0], rot: [0, 0, Math.PI / 2], color: "accent", emissive: 0.8, when: "frenzied" },
      ...plates(),
    ],
  });

  // raise = rings level and spin up, prongs open; strike = the charge is thrown forward.
  function animateRelay(instance, anim, channels) {
    resetPose(instance);
    const p = instance.pose;
    const { walk, raise, strike, time } = anim;
    channels.eye = 0.8 + raise * 1.2;
    channels.core = 0.6 + 0.15 * Math.sin(time * 4) + anim.links * 0.3 + raise * 0.9 + strike * 1.1;
    channels.link = 0.4 + anim.links * 0.5 + raise * 0.8;

    p.core.ty = Math.sin(time * 2.2) * 0.03 - raise * 0.05 + strike * 0.04;
    p.core.tx = strike * 0.14 - Math.abs(anim.flinchPitch) * 0.1;
    p.core.rz = -walk * 0.2 + raise * 0.15 - strike * 0.45 + anim.flinchPitch;
    p.core.rx = anim.flinchYaw * 0.7 + walk * Math.sin(time * 3) * 0.04;
    p.ringA.ry = time * 1.4 + anim.gait * 0.25 + raise * raise * 4;
    p.ringA.rx = Math.sin(time * 0.9) * 0.12 * (1 - raise);
    p.ringB.ry = -time * 1.0 - raise * raise * 3;
    p.ringB.rx = 0.9 * (1 - raise) + strike * 1.3;
    p.ringB.rz = 0.3 * (1 - raise);
    p.crown.ry = time * 0.5;
    PRONG_ANGLES.forEach((angle, i) => {
      const prong = p[`prong${i + 1}`];
      prong.ry = -angle;
      prong.rz = -0.12 - raise * 0.95 + strike * 0.5;
    });
    p.tether1.rz = -walk * 0.5 - strike * 0.5 + raise * 0.2 + Math.sin(time * 1.7) * 0.06;
    p.tether2.rz = -walk * 0.35 + Math.sin(time * 2.6) * 0.12 - strike * 0.3;
  }

  RC.render.rigs.relay = {
    rig: relayRig,
    animate: animateRelay,
    stride: 0.5,
    strikeTime: 0.1,
    core: 0.62,
    height: 1.0,
    shadow: 0.24,
  };
})();
