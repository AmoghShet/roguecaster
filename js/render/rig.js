(function () {
  "use strict";
  const RC = globalThis.RC;
  const { mat4 } = RC.core.math;
  const { SHAPES } = RC.render.primitives;

  const GRAVITY = 7.5;
  const MAX_PIECES = 720;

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
    return { joints, parts, index, channels: [...new Set(parts.map((part) => part.channel))] };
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
  function emitRig(instance, batch, style) {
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

  // Debris: a destroyed rig's parts carry on as loose bodies. Each keeps its orientation-and-size
  // matrix (translation removed) and tumbles under gravity until it cools and shrinks away.
  function createDebrisField() {
    const pieces = [];

    // burst: { x, z, pushX, pushZ, force } - parts fly outward from (x, z) plus a shared push.
    function shatter(instance, style, rng, burst) {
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
        pieces.push({
          base: m,
          pos,
          vel: [
            (awayX / away) * rng.range(0.4, 1.6) * burst.force + burst.pushX * rng.range(0.6, 1.5),
            rng.range(1.2, 3.4) * burst.force,
            (awayZ / away) * rng.range(0.4, 1.6) * burst.force + burst.pushZ * rng.range(0.6, 1.5),
          ],
          angle: [0, 0, 0],
          spin: [rng.range(-9, 9), rng.range(-9, 9), rng.range(-9, 9)],
          rest: Math.max(0.02, Math.min(part.size[0], part.size[1], part.size[2]) * 0.5),
          shape: part.shape,
          color: style.colors[part.color],
          emissive: part.emissive * style.channels[part.channel],
          life: rng.range(1.5, 2.4),
          age: 0,
          matrix: mat4.create(),
        });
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
        shape, color, emissive, life, age: 0, matrix: mat4.create(),
      });
    }

    function update(dt) {
      for (let i = pieces.length - 1; i >= 0; i -= 1) {
        const piece = pieces[i];
        piece.age += dt;
        if (piece.age >= piece.life) {
          pieces.splice(i, 1);
          continue;
        }
        piece.vel[1] -= GRAVITY * dt;
        piece.pos[0] += piece.vel[0] * dt;
        piece.pos[1] += piece.vel[1] * dt;
        piece.pos[2] += piece.vel[2] * dt;
        if (piece.pos[1] < piece.rest && piece.vel[1] < 0) {
          piece.pos[1] = piece.rest;
          piece.vel[1] *= -0.34;
          piece.vel[0] *= 0.6;
          piece.vel[2] *= 0.6;
          for (let axis = 0; axis < 3; axis += 1) {
            piece.spin[axis] *= 0.5;
          }
        }
        for (let axis = 0; axis < 3; axis += 1) {
          piece.angle[axis] += piece.spin[axis] * dt;
        }
      }
    }

    function emit(batch) {
      for (const piece of pieces) {
        const remaining = piece.life - piece.age;
        const shrink = Math.min(1, remaining / 0.45);
        const heat = Math.max(0, 1 - piece.age / 0.3) * 0.4;
        const m = piece.matrix;
        mat4.identity(m);
        mat4.translate(m, m, piece.pos[0], piece.pos[1], piece.pos[2]);
        mat4.rotateY(m, m, piece.angle[1]);
        mat4.rotateZ(m, m, piece.angle[2]);
        mat4.rotateX(m, m, piece.angle[0]);
        mat4.scale(m, m, shrink, shrink, shrink);
        mat4.multiply(m, m, piece.base);
        batch.add(piece.shape, m, piece.color, piece.emissive * shrink, 0, 0.15, heat);
      }
    }

    function shift(dx, dz) {
      for (const piece of pieces) {
        piece.pos[0] += dx;
        piece.pos[2] += dz;
      }
    }

    function clear() {
      pieces.length = 0;
    }

    return { shatter, add, update, emit, shift, clear, pieces };
  }

  RC.render.rig = { defineRig, createRigInstance, resetPose, updateRig, emitRig, emitRigFlat, createDebrisField };
})();
