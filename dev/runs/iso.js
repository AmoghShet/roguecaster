"use strict";

// A spike, for pictures only: the game as it is, seen from above. Nothing here is the build.
//   dev/shot.html?run=iso&ui=off[&figure=a|b|c][&pitch=42][&yaw=135][&dist=17][&fov=20][&fog=0.009]
//                 [&dark=1][&lamp=0][&glow=1][&shoot=1][&types=...][&frames=95][&face=<degrees the player faces>]
//                 [&spot=room|corridor|pillar][&wave=<n>][&seed=<n>]
//   &dark=<0..1> turns the site's own lights down; &lamp=<cells> gives the player a pool of light
//   &spot: where the fight is staged. pillar puts a block between the lens and the player.
//   &pre=1&cut=<pixels>  walls between the lens and the player are cut open round the player
//                        (dev/runs/iso.pre.js adds the cut to the shaders as they compile)
//   &lineup=1[&out=2]  the three player designs side by side, close, with no fight
// It swaps the renderer's camera for one that hangs over the player, leaves the first-person
// weapon out, and stands a player figure where the player is.
RCDEV.runs.iso = async function (api, params) {
  const { RC, sim, state } = api;

  const { renderer, scene } = RC.debug;
  const { mat4 } = RC.core.math;
  const { defineRig, createRigInstance, updateRig, emitRig, resetPose } = RC.render.rig;
  const { leg, standHeight, stepLegs } = RC.render.rigs.kit;
  const HALF_PI = Math.PI / 2;
  const SIDES = [["L", -1], ["R", 1]];
  const radians = (degrees) => (degrees * Math.PI) / 180;
  const pitch = -radians(Number(params.pitch || 42));
  const yaw = radians(Number(params.yaw || 135));
  const dist = Number(params.dist || 17);

  // A long lens from far off, for the flat look of an isometric game.
  const perspective = mat4.perspective;
  const fov = radians(Number(params.fov || 20));
  mat4.perspective = (out, fovy, aspect, near, far) => perspective(out, Math.abs(fovy - 0.628) < 0.01 ? fov : fovy, aspect, near, far);
  renderer.lens.aspect = 0;

  // The icon's oval as a stepped, pixel oval: an ember ring of three slabs, a dark core, a pale slit.
  function mask(joint, x, y, h, w, t = 0.03) {
    const slab = (hs, ws, dx, color) => ({ joint, shape: "cube", size: [t, h * hs, w * ws], offset: [x + dx, y, 0], color, emissive: color === "mask" ? 0.07 : 0 });
    return [
      slab(1, 0.5, 0, "mask"), slab(0.82, 0.82, 0, "mask"), slab(0.5, 1, 0, "mask"),
      slab(0.56, 0.26, 0.006, "core"), slab(0.4, 0.48, 0.006, "core"),
      { joint, shape: "cube", size: [t, h * 0.085, w * 0.56], offset: [x + 0.012, y + h * 0.07, 0], color: "visor", emissive: 0.3, channel: "eye" },
    ];
  }

  function arms(o) {
    const joints = [];
    const parts = [];
    for (const [side, z] of SIDES) {
      joints.push({ name: `arm${side}`, parent: "torso", pos: [o.at[0], o.at[1], z * o.at[2]] }, { name: `fore${side}`, parent: `arm${side}`, pos: [0, -o.upper, 0] });
      parts.push(
        { joint: `arm${side}`, shape: "hex", size: [o.bulk * 1.35, o.bulk * 1.2, o.bulk * 1.35], rot: [HALF_PI, 0, 0], color: "steel" },
        { joint: `arm${side}`, shape: "cube", size: [o.bulk * 0.8, o.upper, o.bulk * 0.8], offset: [0, -o.upper / 2, 0], color: "frame" },
        { joint: `fore${side}`, shape: "cube", size: [o.bulk, o.fore, o.bulk], offset: [0, -o.fore / 2, 0], color: "armor" },
        { joint: `fore${side}`, shape: "cube", size: [o.bulk * 0.75, o.bulk * 0.6, o.bulk * 0.75], offset: [0, -o.fore - o.bulk * 0.2, 0], color: "steel" },
      );
      if (o.pauldron) {
        parts.push(
          { joint: `arm${side}`, shape: "cube", size: [o.pauldron[0], o.pauldron[1], o.pauldron[2]], offset: [0, o.bulk * 0.75, z * 0.02], color: "armor" },
          { joint: `arm${side}`, shape: "cube", size: [o.pauldron[0] * 0.8, 0.014, o.pauldron[2] * 0.3], offset: [0, o.bulk * 0.75 + o.pauldron[1] / 2, z * 0.02], color: "glow", emissive: 0.7 },
        );
      }
    }
    return { joints, parts };
  }

  // A: the armoured frame. Upright, broad, pale plate over a dark body, a reactor on its back.
  function designA() {
    const legs = { parent: "pelvis", hip: [0, -0.02, 0.105], thigh: 0.25, shin: 0.26, bulk: 0.115, foot: [0.19, 0.055, 0.115] };
    const rest = { thigh: 0.22, shin: -0.44, foot: 0.22 };
    const limbs = SIDES.map(([side, z]) => leg(side, z, legs));
    const arm = arms({ at: [0.03, 0.27, 0.235], upper: 0.19, fore: 0.2, bulk: 0.095, pauldron: [0.2, 0.08, 0.17] });
    return {
      rig: defineRig({
        joints: [
          { name: "root", pos: [0, 0, 0] },
          { name: "pelvis", parent: "root", pos: [0, standHeight(legs, rest), 0] },
          { name: "torso", parent: "pelvis", pos: [0, 0.07, 0] },
          { name: "head", parent: "torso", pos: [0.03, 0.39, 0] },
          ...limbs.flatMap((limb) => limb.joints),
          ...arm.joints,
        ],
        parts: [
          { joint: "pelvis", shape: "cube", size: [0.17, 0.11, 0.25], color: "frame" },
          { joint: "pelvis", shape: "cube", size: [0.19, 0.04, 0.27], offset: [0, 0.05, 0], color: "steel" },
          { joint: "torso", shape: "cube", size: [0.16, 0.1, 0.22], offset: [0, 0.03, 0], color: "frame" },
          { joint: "torso", shape: "cube", size: [0.23, 0.2, 0.34], offset: [0.01, 0.17, 0], color: "armor" },
          { joint: "torso", shape: "wedge", size: [0.11, 0.18, 0.28], offset: [0.165, 0.17, 0], color: "plate" },
          { joint: "torso", shape: "cube", size: [0.18, 0.05, 0.26], offset: [0, 0.29, 0], color: "steel" },
          { joint: "torso", shape: "cube", size: [0.11, 0.24, 0.24], offset: [-0.16, 0.17, 0], color: "steel" },
          { joint: "torso", shape: "cube", size: [0.012, 0.15, 0.03], offset: [-0.22, 0.17, -0.06], color: "glow", emissive: 1.3 },
          { joint: "torso", shape: "cube", size: [0.012, 0.15, 0.03], offset: [-0.22, 0.17, 0.06], color: "glow", emissive: 1.3 },
          { joint: "torso", shape: "cube", size: [0.1, 0.012, 0.16], offset: [-0.16, 0.295, 0], color: "glow", emissive: 1.1 },
          { joint: "head", shape: "hex", size: [0.21, 0.19, 0.21], color: "frame" },
          { joint: "head", shape: "wedge", size: [0.2, 0.05, 0.08], offset: [-0.02, 0.115, 0], color: "armor" },
          ...mask("head", 0.112, 0, 0.27, 0.225),
          ...limbs.flatMap((limb) => limb.parts),
          ...arm.parts,
        ],
      }),
      colors: { armor: [0.74, 0.69, 0.62], plate: [0.5, 0.46, 0.42], glow: [1.0, 0.48, 0.14] },
      pose(p, anim) {
        stepLegs(p, anim, rest, { swing: 0.55, lift: 0.7, foot: 0.3 });
        p.torso.rz = -0.07;
        p.armR.rz = 0.55;
        p.armR.ry = 0.12;
        p.foreR.rz = 0.95;
        p.armL.rz = 0.95;
        p.armL.ry = -0.42;
        p.foreL.rz = 0.5;
      },
      gun: { joint: "torso", at: [0.33, 0.1, 0.1] },
      shadow: 0.46,
    };
  }

  // B: the runner. Lean, hunched on long legs, dark, a coat of plates down its back.
  function designB() {
    const legs = { parent: "pelvis", hip: [0, -0.01, 0.095], thigh: 0.26, shin: 0.3, bulk: 0.095, foot: [0.17, 0.045, 0.095], toe: true };
    const rest = { thigh: 0.55, shin: -1.0, foot: 0.45 };
    const limbs = SIDES.map(([side, z]) => leg(side, z, legs));
    const arm = arms({ at: [0.12, 0.15, 0.17], upper: 0.18, fore: 0.2, bulk: 0.07 });
    return {
      rig: defineRig({
        joints: [
          { name: "root", pos: [0, 0, 0] },
          { name: "pelvis", parent: "root", pos: [0, standHeight(legs, rest), 0] },
          { name: "torso", parent: "pelvis", pos: [0.02, 0.05, 0] },
          { name: "head", parent: "torso", pos: [0.22, 0.2, 0] },
          ...limbs.flatMap((limb) => limb.joints),
          ...arm.joints,
        ],
        parts: [
          { joint: "pelvis", shape: "cube", size: [0.15, 0.09, 0.2], color: "frame" },
          ...[-0.085, 0, 0.085].map((z, i) => ({ joint: "pelvis", shape: "cube", size: [0.028, 0.3 + (i === 1 ? 0.06 : 0), 0.08], offset: [-0.13, -0.15, z], rot: [0, 0, -0.3], color: "plate" })),
          { joint: "torso", shape: "cube", size: [0.3, 0.17, 0.25], offset: [0.05, 0.09, 0], color: "armor" },
          { joint: "torso", shape: "wedge", size: [0.14, 0.17, 0.21], offset: [0.26, 0.09, 0], color: "armor" },
          { joint: "torso", shape: "cube", size: [0.26, 0.012, 0.03], offset: [0.03, 0.182, 0], color: "glow", emissive: 1.2 },
          { joint: "torso", shape: "cube", size: [0.2, 0.05, 0.3], offset: [-0.02, 0.16, 0], color: "plate" },
          { joint: "torso", shape: "wedge", size: [0.22, 0.16, 0.24], offset: [0.1, 0.26, 0], rot: [0, Math.PI, 0], color: "plate" },
          { joint: "head", shape: "cube", size: [0.15, 0.16, 0.17], color: "frame" },
          { joint: "head", shape: "spike", size: [0.016, 0.26, 0.016], offset: [-0.05, 0.17, 0.06], rot: [0, 0, 0.45], color: "steel" },
          ...mask("head", 0.082, 0, 0.23, 0.19),
          ...limbs.flatMap((limb) => limb.parts),
          ...arm.parts,
        ],
      }),
      colors: { armor: [0.25, 0.2, 0.25], plate: [0.15, 0.125, 0.16], glow: [1.0, 0.48, 0.14] },
      pose(p, anim) {
        stepLegs(p, anim, rest, { swing: 0.6, lift: 0.6, foot: 0.25 });
        p.torso.rz = -0.3;
        p.head.rz = 0.26;
        p.armR.rz = 0.85;
        p.armR.ry = 0.1;
        p.foreR.rz = 0.9;
        p.armL.rz = 1.15;
        p.armL.ry = -0.4;
        p.foreL.rz = 0.45;
      },
      gun: { joint: "torso", at: [0.38, 0.0, 0.08] },
      shadow: 0.4,
    };
  }

  // C: the mask. Small, on short legs, and most of it the icon's oval carried like a shield for a face.
  function designC() {
    const legs = { parent: "pelvis", hip: [0, -0.01, 0.1], thigh: 0.16, shin: 0.18, bulk: 0.12, foot: [0.19, 0.055, 0.12] };
    const rest = { thigh: 0.4, shin: -0.8, foot: 0.4 };
    const limbs = SIDES.map(([side, z]) => leg(side, z, legs));
    const arm = arms({ at: [0.04, 0.09, 0.2], upper: 0.11, fore: 0.14, bulk: 0.08 });
    return {
      rig: defineRig({
        joints: [
          { name: "root", pos: [0, 0, 0] },
          { name: "pelvis", parent: "root", pos: [0, standHeight(legs, rest), 0] },
          { name: "torso", parent: "pelvis", pos: [0, 0.05, 0] },
          { name: "head", parent: "torso", pos: [0.0, 0.3, 0] },
          ...limbs.flatMap((limb) => limb.joints),
          ...arm.joints,
        ],
        parts: [
          { joint: "pelvis", shape: "cube", size: [0.16, 0.1, 0.24], color: "frame" },
          { joint: "torso", shape: "cube", size: [0.2, 0.15, 0.3], offset: [0, 0.07, 0], color: "steel" },
          { joint: "torso", shape: "cube", size: [0.08, 0.1, 0.2], offset: [-0.14, 0.09, 0], color: "frame" },
          { joint: "torso", shape: "cube", size: [0.012, 0.07, 0.14], offset: [-0.185, 0.09, 0], color: "glow", emissive: 1.3 },
          { joint: "head", shape: "hex", size: [0.26, 0.44, 0.34], offset: [-0.03, 0, 0], color: "frame" },
          { joint: "head", shape: "cube", size: [0.16, 0.012, 0.2], offset: [-0.03, 0.226, 0], color: "glow", emissive: 0.9 },
          ...mask("head", 0.105, 0, 0.52, 0.44, 0.045),
          ...limbs.flatMap((limb) => limb.parts),
          ...arm.parts,
        ],
      }),
      colors: { armor: [0.3, 0.26, 0.3], plate: [0.18, 0.15, 0.19], glow: [1.0, 0.48, 0.14] },
      pose(p, anim) {
        stepLegs(p, anim, rest, { swing: 0.6, lift: 0.7, foot: 0.3 });
        p.armR.rz = 1.1;
        p.foreR.rz = 0.5;
        p.armL.rz = 1.25;
        p.armL.ry = -0.5;
        p.foreL.rz = 0.3;
      },
      gun: { joint: "torso", at: [0.3, 0.02, 0.14] },
      shadow: 0.42,
    };
  }

  const shared = { frame: [0.1, 0.095, 0.115], steel: [0.36, 0.35, 0.38], blade: [0.9, 0.87, 0.82], mask: [1.0, 0.44, 0.22], core: [0.05, 0.045, 0.07], visor: [1.0, 0.95, 0.77] };
  const figures = Object.fromEntries(
    Object.entries({ a: designA, b: designB, c: designC }).map(([id, design]) => {
      const made = design();
      return [id, { ...made, instance: createRigInstance(made.rig), style: { colors: { ...shared, ...made.colors }, channels: { base: 1, eye: 1 }, tags: {}, flash: 0, rim: 0.22, heat: 0 } }];
    }),
  );
  // The rifle is the first-person one, with neither arm, turned from view space to the figure's.
  const rifle = createRigInstance(RC.render.rigs.rifle.rig);
  const rifleStyle = {
    colors: { dark: [0.07, 0.068, 0.08], paint: [0.62, 0.6, 0.56], steel: [0.5, 0.48, 0.5], vent: [1.0, 0.42, 0.1], glow: [1.0, 0.42, 0.1], glove: [0, 0, 0], plate: [0, 0, 0] },
    channels: { base: 1, heat: 0.4, charge: 1 },
    tags: {},
    flash: 0,
    rim: 0.1,
    heat: 0,
  };
  const root = mat4.create();
  const hand = mat4.create();
  const cap = mat4.create();
  const WALL_TOP = 1.5;
  const CAP_COLOR = [0.03, 0.027, 0.036];
  const CUBE = RC.render.primitives.SHAPES.cube;
  let gait = 0;

  function stand(figure, x, z, facing, walk) {
    const { instance } = figure;
    resetPose(instance);
    figure.pose(instance.pose, { gait, walk });
    mat4.identity(root);
    mat4.translate(root, root, x, 0, z);
    mat4.rotateY(root, root, -facing);
    updateRig(instance, root);
    emitRig(instance, renderer.worldBatch, figure.style);
    mat4.translate(hand, instance.world[figure.rig.index.get(figure.gun.joint)], figure.gun.at[0], figure.gun.at[1], figure.gun.at[2]);
    mat4.rotateY(hand, hand, -HALF_PI);
    mat4.translate(hand, hand, -0.115, 0.118, 0.3);
    resetPose(rifle);
    updateRig(rifle, hand);
    emitRig(rifle, renderer.worldBatch, rifleStyle);
    renderer.shadows.add(x, z, figure.shadow, 0.6);
  }

  const lineup = Boolean(params.lineup);
  const chosen = figures[params.figure || "a"];
  const setCamera = renderer.setCamera;
  renderer.setCamera = (view) => {
    // &out=<cells>: the line-up stands that far out from the wall the fight is staged against.
    const camera = { x: view.x + Number(params.out || 0), z: view.z };
    const forward = [Math.cos(yaw) * Math.cos(pitch), Math.sin(pitch), Math.sin(yaw) * Math.cos(pitch)];
    setCamera({ x: camera.x - forward[0] * dist, y: 0.5 - forward[1] * dist, z: camera.z - forward[2] * dist, yaw, pitch, roll: 0 });
    if (!state.running) {
      return;
    }
    gait += 0.16;
    const facing = params.face === undefined ? state.player.angle : radians(Number(params.face));
    if (lineup) {
      // Side by side across the picture.
      Object.values(figures).forEach((figure, i) => {
        const across = (i - 1) * 1.15;
        stand(figure, camera.x - Math.sin(yaw) * across, camera.z + Math.cos(yaw) * across, facing, 0.5);
      });
    } else {
      stand(chosen, camera.x, camera.z, facing, 0.6);
    }
    if (Number(params.lamp || 0) > 0) {
      // The frame carries its own pool of light.
      const glow = Number(params.glow || 1);
      renderer.addLight(camera.x, 1.1, camera.z, [1.5 * glow, 1.05 * glow, 0.72 * glow], Number(params.lamp));
    }
    // The world's mesh has no tops to its walls (no first-person eye could see one): dark slabs
    // stand in for them here, over every solid cell near the player.
    const { map } = state;
    const reach = 18;
    const px = Math.floor(camera.x);
    const pz = Math.floor(camera.z);
    for (let z = pz - reach; z <= pz + reach; z += 1) {
      for (let x = px - reach; x <= px + reach; x += 1) {
        const inside = x >= 0 && z >= 0 && x < map.width && z < map.height;
        if (inside && map.cells[z * map.width + x] === 1) {
          continue;
        }
        mat4.identity(cap);
        mat4.translate(cap, cap, x + 0.5, WALL_TOP - 0.01, z + 0.5);
        mat4.scale(cap, cap, 1, 0.02, 1);
        renderer.worldBatch.add(CUBE, cap, CAP_COLOR, 0, 0, 0, 0);
      }
    }
  };
  // Shots leave from the figure's muzzle, not from a weapon held up to a camera that is in the sky.
  renderer.viewmodelToScene = (out) => {
    const { player } = state;
    out[0] = player.x + Math.cos(player.angle) * 0.6;
    out[1] = 0.62;
    out[2] = player.y + Math.sin(player.angle) * 0.6;
    return out;
  };
  scene.weaponShown = false;
  renderer.look.fogDensity = Number(params.fog || 0.009);
  const dark = Number(params.dark || 1);
  let site = renderer.look.siteLight;
  Object.defineProperty(renderer.look, "siteLight", { get: () => site * dark, set: (value) => { site = value; } });

  // The cut: each time a lit program is put to use, it is told where the player is.
  const canvas = document.getElementById("game");
  const gl = canvas.getContext("webgl2");
  const cutRadius = Number(params.cut || 0);
  const cutUniforms = new Map();
  const screen = [0, 0, 0];
  const useProgram = gl.useProgram.bind(gl);
  gl.useProgram = (program) => {
    useProgram(program);
    if (!program) {
      return;
    }
    if (!cutUniforms.has(program)) {
      cutUniforms.set(program, ["uCutScreen", "uCutAt", "uCutDir"].map((name) => gl.getUniformLocation(program, name)));
    }
    const [at, where, way] = cutUniforms.get(program);
    if (!at) {
      return;
    }
    const { player } = state;
    renderer.projectToScreen(screen, player.x, 0.55, player.y);
    gl.uniform3f(at, (screen[0] * 0.5 + 0.5) * canvas.width, (screen[1] * 0.5 + 0.5) * canvas.height, state.running ? (cutRadius * canvas.height) / 720 : 0);
    gl.uniform3f(where, player.x, 0.55, player.y);
    gl.uniform3f(way, Math.cos(yaw) * Math.cos(pitch), Math.sin(pitch), Math.sin(yaw) * Math.cos(pitch));
  };

  // The stage: a spot of the kind asked for, hostiles round it, and a fight for a while.
  const { player } = state;
  const hold = (frames) => {
    for (let i = 0; i < frames; i += 1) {
      player.health = player.maxHealth;
      api.pump(1);
    }
  };
  sim.beginRun();
  hold(3);
  while (state.wave < Number(params.wave || 1)) {
    for (let guard = 0; guard < 600 && !state.awaitingBuffPick; guard += 1) {
      for (const enemy of [...state.enemies]) {
        sim.applyAuxDamage(enemy, 1e6);
      }
      hold(1);
    }
    sim.skipBuffDraft();
    hold(30);
  }
  // Walls that a new stage of the arena has just dropped are still sinking.
  hold(Number(params.wave || 1) > 1 ? 200 : 0);
  state.enemies = [];

  const { map } = state;
  const open = (x, y) => x >= 0 && y >= 0 && x < map.width && y < map.height && map.cells[y * map.width + x] === 1;
  const room = (x, y, reach) => {
    let count = 0;
    for (let dy = -reach; dy <= reach; dy += 1) {
      for (let dx = -reach; dx <= reach; dx += 1) {
        count += open(x + dx, y + dy) ? 1 : 0;
      }
    }
    return count;
  };
  const run = (x, y, dx, dy) => {
    let length = 0;
    while (open(x + dx * (length + 1), y + dy * (length + 1))) {
      length += 1;
    }
    return length;
  };
  // One grid step toward the lens.
  const cx = Math.round(-Math.cos(yaw));
  const cy = Math.round(-Math.sin(yaw));
  const scores = {
    room: (x, y) => room(x, y, 4),
    corridor(x, y) {
      const across = [run(x, y, 0, 1) + run(x, y, 0, -1), run(x, y, 1, 0) + run(x, y, -1, 0)];
      const along = [run(x, y, 1, 0) + run(x, y, -1, 0), run(x, y, 0, 1) + run(x, y, 0, -1)];
      const way = across[0] <= across[1] ? 0 : 1;
      return across[way] <= 1 && Math.min(run(x, y, way ? 0 : 1, way ? 1 : 0), run(x, y, way ? 0 : -1, way ? -1 : 0)) >= 3 ? along[way] : -1;
    },
    // A block between the lens and the spot, with floor on its other sides and room to fight.
    pillar: (x, y) => (!open(x + cx, y + cy) && open(x + cx, y) && open(x, y + cy) && open(x + 2 * cx, y + 2 * cy) ? room(x, y, 3) : -1),
  };
  const score = scores[params.spot || "room"];
  let best = null;
  for (let y = 2; y < map.height - 2; y += 1) {
    for (let x = 2; x < map.width - 2; x += 1) {
      const worth = open(x, y) ? score(x, y) : -1;
      if (worth >= 0 && (!best || worth > best.worth)) {
        best = { x: x + 0.5, y: y + 0.5, worth };
      }
    }
  }
  if (!best) {
    throw new Error(`This arena has no spot of the kind "${params.spot}". Try another &seed.`);
  }
  player.x = best.x;
  player.y = best.y;

  const types = lineup ? [] : (params.types || "scout,brute,spitter,skulker,relay,bulwark").split(",");
  types.forEach((type, i) => {
    // Round the player, the first of them where the lens sees the player's face.
    for (let turn = 0; turn < 16; turn += 1) {
      const angle = yaw + Math.PI + (i - (types.length - 1) / 2) * 0.75 + turn * 0.4;
      const reach = 2.4 + (i % 3) * 0.6;
      const x = player.x + Math.cos(angle) * reach;
      const y = player.y + Math.sin(angle) * reach;
      if (sim.canOccupyPoint(x, y, 0.3) && sim.hasClearPath(player.x, player.y, x, y)) {
        const enemy = sim.createEnemy(type, x, y, 8);
        enemy.health = enemy.maxHealth = 4000;
        enemy.attackTimer = 0.2 + i * 0.12;
        state.enemies.push(enemy);
        break;
      }
    }
  });
  player.angle = state.enemies.length ? Math.atan2(state.enemies[0].y - player.y, state.enemies[0].x - player.x) : yaw + Math.PI;

  const frames = Number(params.frames || (lineup ? 12 : 95));
  for (let i = 1; i <= frames; i += 1) {
    player.health = player.maxHealth;
    if (params.shoot && i % 9 === 0 && state.enemies.length) {
      const target = state.enemies[((i / 9) | 0) % state.enemies.length];
      player.angle = Math.atan2(target.y - player.y, target.x - player.x);
      sim.fireActiveWeapon();
    }
    api.pump(1);
  }
};
