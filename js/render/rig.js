(function () {
  "use strict";
  const RC = globalThis.RC;
  const { mat4 } = RC.core.math;
  const { SHAPES, MATERIALS } = RC.render.primitives;

  const GRAVITY = 7.5;
  const MAX_PIECES = 720;
  // How long a loose piece lies before it is gone, in seconds: somewhere between these.
  const PIECE_LIFE = [1.5, 2.4];
  // What a part is made of, by the colour it is painted with (a colour's trailing number is a
  // variant of it). A part that glows has no surface: it is drawn plain.
  const MADE_OF = {
    armor: "paint", plate: "paint", paint: "paint", slab: "paint", block: "paint", trim: "paint", crust: "paint",
    accent: "paint", glow: "paint", hot: "paint", vent: "paint", vein: "paint", eye: "paint", lamp: "paint",
    steel: "steel", frame: "steel", iron: "steel", blade: "steel", roll: "steel", brace: "steel", scale: "steel",
    dark: "dark", ink: "dark", glove: "dark", visor: "dark", floor: "dark", core: "dark",
    bone: "bone",
  };
  const IDENTITY = mat4.create();
  // Where the space off a part's side is tried, on the side (in the part's own half-units) and
  // out from it (in the world's units).
  const PROBES = [[0, 0], [0.3, 0.3], [0.3, -0.3], [-0.3, 0.3], [-0.3, -0.3]];
  const PROBE_REACH = [0.03, 0.09];

  function materialOf(part) {
    if (part.emissive > 0) {
      return MATERIALS.none;
    }
    const made = MADE_OF[String(part.color).replace(/\d+$/, "")];
    if (!made) {
      throw new Error(`A rig part is painted "${part.color}", and nothing says what that is made of.`);
    }
    return MATERIALS[made];
  }

  // spec.joints: [{ name, parent, pos: [x, y, z] }] with parents listed before children.
  // spec.parts:  [{ joint, shape, size, offset?, rot?, color, emissive?, channel?, when? }]
  // A part with `when` is only drawn for a style that carries that tag (elite trims).
  // A joint carries rotation and translation only; size lives on the part, so child joints never inherit scale.
  function defineRig(spec) {
    const index = new Map();
    const joints = spec.joints.map((joint, i) => {
      if (joint.parent !== undefined && !index.has(joint.parent)) {
        throw new Error(`Rig joint "${joint.name}" names unknown parent "${joint.parent}".`);
      }
      index.set(joint.name, i);
      return { name: joint.name, parent: joint.parent === undefined ? -1 : index.get(joint.parent), pos: joint.pos };
    });
    const parts = spec.parts.map((part) => {
      if (!index.has(part.joint)) {
        throw new Error(`Rig part names unknown joint "${part.joint}".`);
      }
      if (!(part.shape in SHAPES)) {
        throw new Error(`Rig part uses unknown shape "${part.shape}".`);
      }
      return {
        joint: index.get(part.joint),
        shape: SHAPES[part.shape],
        size: part.size,
        offset: part.offset || [0, 0, 0],
        rot: part.rot || null,
        color: part.color,
        emissive: part.emissive || 0,
        channel: part.channel || "base",
        when: part.when || null,
      };
    });
    const def = { joints, parts, index, channels: [...new Set(parts.map((part) => part.channel))] };
    bakeSurfaces(def);
    return def;
  }

  // Each part's `surface`, as the primitive batch takes it: its material, plus eight times its
  // shade. The shade is how much of the space just off each of its six sides is filled by the
  // other parts on its own joint: 0 to 3 a side, two bits a side, in the order +x -x +y -y +z -z.
  // Parts on one joint move as one, so what they keep off each other is the same in every pose
  // and is worked out once here: the picture is asked nothing. (Parts on other joints are left
  // out: as a rig is defined, before it is posed, its limbs lie inside its body.) A part that
  // glows, or is only there for some styles, or is a spike, shades nothing.
  function bakeSurfaces(def) {
    const instance = createRigInstance(def);
    updateRig(instance, IDENTITY);
    const boxes = def.parts.map((part) => {
      const m = partWorldMatrix(mat4.create(), instance, part);
      const axes = [0, 4, 8].map((o) => [m[o], m[o + 1], m[o + 2]]);
      return { m, axes, joint: part.joint, size2: axes.map((axis) => axis[0] ** 2 + axis[1] ** 2 + axis[2] ** 2), solid: !part.when && !(part.emissive > 0) && part.shape !== SHAPES.spike };
    });
    const inside = (box, x, y, z) => box.axes.every((axis, i) => (
      Math.abs((x - box.m[12]) * axis[0] + (y - box.m[13]) * axis[1] + (z - box.m[14]) * axis[2]) <= box.size2[i] * 0.5
    ));
    def.parts.forEach((part, index) => {
      const material = materialOf(part);
      let code = 0;
      if (material !== MATERIALS.none) {
        const { m, axes, size2 } = boxes[index];
        for (let side = 0; side < 6; side += 1) {
          const axis = side >> 1;
          const sign = side & 1 ? -1 : 1;
          const u = (axis + 1) % 3;
          const v = (axis + 2) % 3;
          const length = Math.sqrt(size2[axis]);
          let filled = 0;
          for (const [pu, pv] of PROBES) {
            for (const reach of PROBE_REACH) {
              const out = sign * (0.5 + reach / length);
              const x = m[12] + axes[axis][0] * out + axes[u][0] * pu + axes[v][0] * pv;
              const y = m[13] + axes[axis][1] * out + axes[u][1] * pu + axes[v][1] * pv;
              const z = m[14] + axes[axis][2] * out + axes[u][2] * pu + axes[v][2] * pv;
              filled += boxes.some((box, other) => other !== index && box.solid && box.joint === part.joint && inside(box, x, y, z)) ? 1 : 0;
            }
          }
          code += Math.round(Math.min(1, (filled / (PROBES.length * PROBE_REACH.length)) * 1.4) * 3) * 4 ** side;
        }
      }
      part.surface = material + 8 * code;
    });
  }

  function createRigInstance(def) {
    const pose = {};
    const poseList = def.joints.map((joint) => {
      const entry = { tx: 0, ty: 0, tz: 0, rx: 0, ry: 0, rz: 0 };
      pose[joint.name] = entry;
      return entry;
    });
    return {
      def,
      pose,
      poseList,
      world: def.joints.map(() => mat4.create()),
      partMatrix: mat4.create(),
    };
  }

  function resetPose(instance) {
    for (const entry of instance.poseList) {
      entry.tx = 0;
      entry.ty = 0;
      entry.tz = 0;
      entry.rx = 0;
      entry.ry = 0;
      entry.rz = 0;
    }
  }

  function updateRig(instance, rootMatrix) {
    const { joints } = instance.def;
    for (let i = 0; i < joints.length; i += 1) {
      const joint = joints[i];
      const pose = instance.poseList[i];
      const world = instance.world[i];
      mat4.translate(world, joint.parent < 0 ? rootMatrix : instance.world[joint.parent],
        joint.pos[0] + pose.tx, joint.pos[1] + pose.ty, joint.pos[2] + pose.tz);
      if (pose.ry !== 0) {
        mat4.rotateY(world, world, pose.ry);
      }
      if (pose.rz !== 0) {
        mat4.rotateZ(world, world, pose.rz);
      }
      if (pose.rx !== 0) {
        mat4.rotateX(world, world, pose.rx);
      }
    }
  }

  function partWorldMatrix(out, instance, part) {
    mat4.translate(out, instance.world[part.joint], part.offset[0], part.offset[1], part.offset[2]);
    if (part.rot) {
      mat4.rotateY(out, out, part.rot[1]);
      mat4.rotateZ(out, out, part.rot[2]);
      mat4.rotateX(out, out, part.rot[0]);
    }
    return mat4.scale(out, out, part.size[0], part.size[1], part.size[2]);
  }

  // style: { colors: { key: [r, g, b] }, channels: { base, ... }, tags: { name: true }, flash, rim, heat }
  // A part's emissive is scaled by its channel, so one rig can drive several independent glows.
  // sheen: SHEEN (render/primitives.js) to draw it with its materials' full highlight, as a
  // boss is drawn; left out, their highlight is dulled.
  function emitRig(instance, batch, style, sheen = 0) {
    for (const part of instance.def.parts) {
      if (part.when && !style.tags[part.when]) {
        continue;
      }
      partWorldMatrix(instance.partMatrix, instance, part);
      batch.add(
        part.shape,
        instance.partMatrix,
        style.colors[part.color],
        part.emissive * style.channels[part.channel],
        style.flash,
        style.rim,
        style.heat,
        part.surface && part.surface + sheen,
      );
    }
  }

  // The rig's parts in one flat colour, for the pass that shows a shape through a wall
  // (render/renderer.js, ghostBatch). The strength rides where a part's glow does.
  function emitRigFlat(instance, batch, tags, color, strength) {
    for (const part of instance.def.parts) {
      if (part.when && !tags[part.when]) {
        continue;
      }
      partWorldMatrix(instance.partMatrix, instance, part);
      batch.add(part.shape, instance.partMatrix, color, strength, 0, 0, 0);
    }
  }

  // How high each of a rig's parts is as it stands, for whoever has to tell its low parts from
  // its high ones: [{ part, y }].
  function partHeights(instance, style) {
    const matrix = mat4.create();
    return instance.def.parts
      .filter((part) => !part.when || style.tags[part.when])
      .map((part) => ({ part, y: partWorldMatrix(matrix, instance, part)[13] }));
  }

  // A light that is going out catches `rate` times a second for `seconds` before it does, and
  // is at `dim` of itself in each catch. How lit it is, `left` seconds before it goes out:
  const GUTTER = { rate: 18, seconds: 0.35, dim: 0.2 };
  function guttering(left) {
    if (left <= 0) {
      return 0;
    }
    return left < GUTTER.seconds && Math.floor(left * GUTTER.rate) % 2 === 0 ? GUTTER.dim : 1;
  }

  // A loose body under gravity: { pos, vel, angle, spin, rest }, rest being the height at which
  // it lies on the floor.
  function fall(body, dt) {
    body.vel[1] -= GRAVITY * dt;
    body.pos[0] += body.vel[0] * dt;
    body.pos[1] += body.vel[1] * dt;
    body.pos[2] += body.vel[2] * dt;
    if (body.pos[1] < body.rest && body.vel[1] < 0) {
      body.pos[1] = body.rest;
      body.vel[1] *= -0.34;
      body.vel[0] *= 0.6;
      body.vel[2] *= 0.6;
      for (let axis = 0; axis < 3; axis += 1) {
        body.spin[axis] *= 0.5;
      }
    }
    for (let axis = 0; axis < 3; axis += 1) {
      body.angle[axis] += body.spin[axis] * dt;
    }
  }

  // Debris: a destroyed rig's parts carry on as loose bodies. Each keeps its orientation-and-size
  // matrix (translation removed) and tumbles under gravity until it cools and shrinks away.
  function createDebrisField() {
    const pieces = [];
    // Parts of a rig that came away whole (shatter, stay): each is one body that its pieces
    // ride. `lit` is how much of its light is left, 0 to 1, and `tint` that light's colour.
    const wholes = [];

    // burst: { x, z, pushX, pushZ, force } - parts fly outward from (x, z) plus a shared push.
    // burst.stay(part, pos), if given, may say a part does not go as the rest do:
    //   { hold, slack }    it stands where it was for `hold` seconds, and then falls with
    //                      `slack` of the throw the rest had
    //   { whole, linger, out, tint }
    //                      it stays joined to every other part given the same `whole`, and
    //                      they fall as one body; that lies `linger` seconds longer than any
    //                      piece otherwise would, and its light, of colour `tint`, gutters and
    //                      goes out `out` seconds before it is gone
    function shatter(instance, style, rng, burst) {
      const joined = new Map();
      for (const part of instance.def.parts) {
        if (part.when && !style.tags[part.when]) {
          continue;
        }
        const m = partWorldMatrix(mat4.create(), instance, part);
        const pos = [m[12], m[13], m[14]];
        m[12] = 0;
        m[13] = 0;
        m[14] = 0;
        const awayX = pos[0] - burst.x;
        const awayZ = pos[2] - burst.z;
        const away = Math.hypot(awayX, awayZ) || 1;
        const stay = (burst.stay && burst.stay(part, pos)) || {};
        const throwOf = stay.hold ? stay.slack : 1;
        const piece = {
          base: m,
          pos,
          vel: [
            ((awayX / away) * rng.range(0.4, 1.6) * burst.force + burst.pushX * rng.range(0.6, 1.5)) * throwOf,
            rng.range(1.2, 3.4) * burst.force * throwOf,
            ((awayZ / away) * rng.range(0.4, 1.6) * burst.force + burst.pushZ * rng.range(0.6, 1.5)) * throwOf,
          ],
          angle: [0, 0, 0],
          spin: [rng.range(-9, 9), rng.range(-9, 9), rng.range(-9, 9)],
          rest: Math.max(0.02, Math.min(part.size[0], part.size[1], part.size[2]) * 0.5),
          shape: part.shape,
          color: style.colors[part.color],
          emissive: part.emissive * style.channels[part.channel],
          surface: part.surface,
          life: rng.range(PIECE_LIFE[0], PIECE_LIFE[1]) + (stay.hold || 0),
          hold: stay.hold || 0,
          whole: null,
          age: 0,
          matrix: mat4.create(),
        };
        pieces.push(piece);
        if (stay.whole !== undefined) {
          if (!joined.has(stay.whole)) {
            joined.set(stay.whole, { stay, members: [] });
          }
          joined.get(stay.whole).members.push(piece);
        }
      }
      for (const { stay, members } of joined.values()) {
        const centre = [0, 1, 2].map((axis) => members.reduce((sum, piece) => sum + piece.pos[axis], 0) / members.length);
        const whole = {
          pos: centre,
          vel: [...members[0].vel],
          angle: [0, 0, 0],
          spin: [rng.range(-3, 3), rng.range(-3, 3), rng.range(-3, 3)],
          rest: Math.max(...members.map((piece) => Math.abs(piece.pos[1] - centre[1]) + piece.rest)),
          life: PIECE_LIFE[1] + stay.linger,
          out: stay.out,
          tint: stay.tint,
          lit: 1,
          age: 0,
        };
        wholes.push(whole);
        for (const piece of members) {
          piece.offset = [piece.pos[0] - centre[0], piece.pos[1] - centre[1], piece.pos[2] - centre[2]];
          piece.whole = whole;
          piece.life = whole.life;
        }
      }
      if (pieces.length > MAX_PIECES) {
        pieces.splice(0, pieces.length - MAX_PIECES);
      }
    }

    // One loose body that is not part of a rig (a spent cell, a chip of plating).
    function add(shape, size, pos, vel, spin, color, emissive, life) {
      const base = mat4.create();
      mat4.scale(base, base, size[0], size[1], size[2]);
      pieces.push({
        base, pos, vel, angle: [0, 0, 0], spin, rest: Math.max(0.01, Math.min(size[0], size[1], size[2]) * 0.5),
        shape, color, emissive, surface: MATERIALS.none, life, hold: 0, whole: null, age: 0, matrix: mat4.create(),
      });
    }

    function update(dt) {
      for (let i = wholes.length - 1; i >= 0; i -= 1) {
        const whole = wholes[i];
        whole.age += dt;
        if (whole.age >= whole.life) {
          wholes.splice(i, 1);
          continue;
        }
        fall(whole, dt);
        whole.lit = guttering(whole.life - whole.age - whole.out);
      }
      for (let i = pieces.length - 1; i >= 0; i -= 1) {
        const piece = pieces[i];
        piece.age += dt;
        if (piece.age >= piece.life) {
          pieces.splice(i, 1);
          continue;
        }
        if (!piece.whole && piece.age >= piece.hold) {
          fall(piece, dt);
        }
      }
    }

    function emit(batch) {
      for (const piece of pieces) {
        const remaining = piece.life - piece.age;
        const shrink = Math.min(1, remaining / 0.45);
        const heat = Math.max(0, 1 - piece.age / 0.3) * 0.4;
        const body = piece.whole || piece;
        const m = piece.matrix;
        mat4.identity(m);
        mat4.translate(m, m, body.pos[0], body.pos[1], body.pos[2]);
        mat4.rotateY(m, m, body.angle[1]);
        mat4.rotateZ(m, m, body.angle[2]);
        mat4.rotateX(m, m, body.angle[0]);
        if (piece.whole) {
          mat4.translate(m, m, piece.offset[0], piece.offset[1], piece.offset[2]);
        }
        mat4.scale(m, m, shrink, shrink, shrink);
        mat4.multiply(m, m, piece.base);
        batch.add(piece.shape, m, piece.color, piece.emissive * shrink * (piece.whole ? piece.whole.lit : 1), 0, 0.15, heat, piece.surface);
      }
    }

    function shift(dx, dz) {
      for (const body of [...pieces.filter((piece) => !piece.whole), ...wholes]) {
        body.pos[0] += dx;
        body.pos[2] += dz;
      }
    }

    function clear() {
      pieces.length = 0;
      wholes.length = 0;
    }

    return { shatter, add, update, emit, shift, clear, wholes };
  }

  RC.render.rig = { defineRig, createRigInstance, resetPose, updateRig, emitRig, emitRigFlat, partHeights, createDebrisField };
})();
