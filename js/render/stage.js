(function () {
  "use strict";
  const RC = globalThis.RC;
  const { mat4, clamp } = RC.core.math;
  const { defineRig, createRigInstance, updateRig, emitRig } = RC.render.rig;
  const { SHAPES, MATERIALS, SHEEN } = RC.render.primitives;
  const HALF_PI = Math.PI / 2;
  const TAU = Math.PI * 2;

  // What a boss is drawn and filmed with (render/bosses.js, render/bosses/<id>.js). Everything
  // is placed on a stage: `at` is the middle of the cell a boss's ground is staged from, `way`
  // the unit step its staging faces along, `side` the one to the right of that, and `facing`
  // the angle of `way`. W(f, s) is the point f cells along and s to the side. set() puts the
  // stage on a ground (sim.groundStage). The rest are the shapes, the lights and the camera
  // moves a boss and its film are made of.
  function createStage(renderer) {
    const stage = { at: { x: 0, y: 0 }, way: { dx: 1, dy: 0 }, side: { dx: 0, dy: 1 }, facing: 0 };
    const { at, way, side } = stage;
    const set = (ground) => {
      at.x = ground.x;
      at.y = ground.y;
      way.dx = ground.way.dx;
      way.dy = ground.way.dy;
      side.dx = ground.side.dx;
      side.dy = ground.side.dy;
      stage.facing = ground.facing;
    };
    const W = (f, s) => ({ x: at.x + way.dx * f + side.dx * s, y: at.y + way.dy * f + side.dy * s });
    const heading = () => stage.facing;
    const ease = (t, from, to) => {
      const k = clamp((t - from) / (to - from), 0, 1);
      return k * k * (3 - 2 * k);
    };
    const mix = (a, b, k) => a + (b - a) * k;

    // ---- Colours. Every boss has its own metal and its own light.
    const INK = [0.035, 0.032, 0.04];
    const IRON = [0.1, 0.095, 0.115];
    const STEEL = [0.36, 0.35, 0.38];
    const BONE = [0.9, 0.87, 0.82];
    const EMBER = [1.0, 0.42, 0.1];
    const TEAL = [0.35, 0.95, 0.9];
    const PALE = [0.78, 0.92, 1.0];
    const WALL = [0.21, 0.19, 0.2];
    const style = (colors, channels = {}) => ({ colors: { ink: INK, iron: IRON, steel: STEEL, bone: BONE, hot: EMBER, ...colors }, channels: { base: 1, ...channels }, tags: {}, flash: 0, rim: 0.2, heat: 0 });
    const ring = (count, each) => Array.from({ length: count }, (_, i) => each((i / count) * TAU, i)).flat().filter(Boolean);

    // ---- Drawing: added to the frame the game is about to draw.
    // A boss's metal keeps its full highlight: its rigs and its loose darts are drawn with sheen.
    // What a loose shape is made of: a dart is steel. A slab or a beam is drawn plain, as what
    // glows is: the largest of them are walls, and a wall keeps the plating a plain shape has.
    const surfaceOf = (shape, emissive) => (shape === SHAPES.spike && !(emissive > 0) ? MATERIALS.steel + SHEEN : MATERIALS.none);
    const root = mat4.create();
    const matrix = mat4.create();
    const BASE = mat4.create();
    mat4.identity(BASE);
    const point = new Float32Array(3);
    const stand = (instance, look, x, z, angle, y = 0) => {
      mat4.translate(root, BASE, x, y, z);
      mat4.rotateY(root, root, -angle);
      updateRig(instance, root);
      emitRig(instance, renderer.worldBatch, look, SHEEN);
    };
    const slab = (x, y, z, sx, sy, sz, color, emissive, turn = 0, shape = SHAPES.cube) => {
      mat4.translate(matrix, BASE, x, y, z);
      mat4.rotateY(matrix, matrix, turn);
      mat4.scale(matrix, matrix, sx, sy, sz);
      renderer.worldBatch.add(shape, matrix, color, emissive, 0, 0.2, 0, surfaceOf(shape, emissive));
    };
    const shade = (x, z, radius, strength) => {
      renderer.shadows.add(x, z, radius, strength);
    };
    const outline = (x, z, size, color, emissive) => {
      const half = size / 2;
      slab(x, 0.014, z - half, size, 0.012, 0.05, color, emissive);
      slab(x, 0.014, z + half, size, 0.012, 0.05, color, emissive);
      slab(x - half, 0.014, z, 0.05, 0.012, size, color, emissive);
      slab(x + half, 0.014, z, 0.05, 0.012, size, color, emissive);
    };
    const line = (x0, y0, z0, x1, y1, z1, width, color, emissive, tall = width) => {
      const length = Math.hypot(x1 - x0, z1 - z0);
      slab((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2, length, tall, width, color, emissive, -Math.atan2(z1 - z0, x1 - x0));
    };
    const light = (f, s, y, color, radius) => {
      const here = W(f, s);
      mat4.transformPoint(point, BASE, here.x, y, here.y);
      renderer.addLight(point[0], point[1], point[2], color, radius);
    };
    const lamp = (x, y, z, color, radius) => {
      mat4.transformPoint(point, BASE, x, y, z);
      renderer.addLight(point[0], point[1], point[2], color, radius);
    };
    // A bar from one point to another, at any slope.
    const beam = (x0, y0, z0, x1, y1, z1, width, color, emissive, deep = width) => {
      const flat = Math.hypot(x1 - x0, z1 - z0);
      mat4.translate(matrix, BASE, (x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2);
      mat4.rotateY(matrix, matrix, -Math.atan2(z1 - z0, x1 - x0));
      mat4.rotateZ(matrix, matrix, Math.atan2(y1 - y0, flat));
      mat4.scale(matrix, matrix, Math.hypot(flat, y1 - y0), width, deep);
      renderer.worldBatch.add(SHAPES.cube, matrix, color, emissive, 0, 0.2, 0, surfaceOf(SHAPES.cube, emissive));
    };
    // A spike lying from one point to another, point first, turned `twist` about its own length.
    const dart = (x0, y0, z0, x1, y1, z1, width, color, emissive, twist = 0) => {
      const flat = Math.hypot(x1 - x0, z1 - z0);
      mat4.translate(matrix, BASE, (x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2);
      mat4.rotateY(matrix, matrix, -Math.atan2(z1 - z0, x1 - x0));
      mat4.rotateZ(matrix, matrix, Math.atan2(y1 - y0, flat) - HALF_PI);
      mat4.rotateY(matrix, matrix, twist);
      mat4.scale(matrix, matrix, width, Math.hypot(flat, y1 - y0), width);
      renderer.worldBatch.add(SHAPES.spike, matrix, color, emissive, 0, 0.2, 0, surfaceOf(SHAPES.spike, emissive));
    };

    // ---- Filming.
    // take(t, shots): the shot that is running at t. Each is { until, eye, at, [lens] }; eye and
    // at are a point, or two points to move between. One shot cuts to the next.
    const take = (t, list) => {
      let from = 0;
      for (const each of list) {
        if (t < each.until || each === list[list.length - 1]) {
          const k = each.steady ? clamp((t - from) / (each.until - from), 0, 1) : ease(t, from, each.until);
          const blend = (pair) => (Array.isArray(pair[0]) ? pair[0].map((v, i) => mix(v, pair[1][i], k)) : pair);
          return { eye: blend(each.eye), at: blend(each.at), lens: each.lens || 1 };
        }
        from = each.until;
      }
      throw new Error("A film needs a shot.");
    };
    // A knock to the lens at `when`, dying away.
    const jolt = (t, when, size) => (t < when ? 0 : size * Math.exp(-(t - when) * 7) * Math.sin((t - when) * 61));
    const shaken = (shot, amount) => ({ ...shot, eye: [shot.eye[0], shot.eye[1] + amount, shot.eye[2]], roll: amount * 0.35 });
    // The picture's light for this frame. The scene sets its own look every frame, so a film's
    // draw calls this every frame too. site: the site's own lamps; haze: the colour distance fades to.
    const mood = ({ site = 0.1, ambient = [0.012, 0.012, 0.016], fog = 0.09, haze = [0.02, 0.014, 0.012], exposure = 1.15, vignette = 0.85 } = {}) => {
      const { look } = renderer;
      look.siteLight = site;
      look.ambient = ambient;
      look.fogDensity = fog;
      look.fogColor = haze;
      look.exposure = exposure;
      look.vignette = vignette;
    };
    // Sparks or dust hanging in the air round a point, rising slowly and going out.
    const drift = (f, s, wide, tall, count, color, emissive, t, pace = 0.1) => {
      for (let i = 0; i < count; i += 1) {
        const round = i * 2.399;
        const out = wide * Math.sqrt((i * 0.618) % 1);
        const here = W(f + Math.cos(round) * out + 0.12 * Math.sin(t * 0.7 + i), s + Math.sin(round) * out + 0.12 * Math.cos(t * 0.6 + i * 1.7));
        const high = (i * 0.377 + t * pace * (0.6 + (i % 5) * 0.2)) % 1;
        slab(here.x, high * tall, here.y, 0.016, 0.016, 0.016, color, emissive * Math.sin(high * Math.PI), i);
      }
    };
    // 0 to 1 between from and to, with no jerk at either end.
    const glide = (t, from, to) => {
      const k = clamp((t - from) / (to - from), 0, 1);
      return k * k * k * (k * (k * 6 - 15) + 10);
    };
    // What is left of a move after it stops at `when`: a wobble that dies away.
    const settle = (t, when, size, rate = 14, decay = 5) => (t < when ? 0 : size * Math.exp(-(t - when) * decay) * Math.sin((t - when) * rate));
    // A smooth way through keys [time, a, b, ...]: the values at t.
    const through = (keys, t) => {
      const n = keys.length;
      if (t <= keys[0][0]) {
        return keys[0].slice(1);
      }
      if (t >= keys[n - 1][0]) {
        return keys[n - 1].slice(1);
      }
      const i = keys.findIndex((key) => t < key[0]);
      const a = keys[i - 1];
      const b = keys[i];
      const before = keys[Math.max(0, i - 2)];
      const after = keys[Math.min(n - 1, i + 1)];
      const span = b[0] - a[0];
      const u = (t - a[0]) / span;
      return a.slice(1).map((_, k) => {
        const p0 = a[k + 1];
        const p1 = b[k + 1];
        const m0 = i >= 2 ? ((p1 - before[k + 1]) / (b[0] - before[0])) * span : p1 - p0;
        const m1 = i + 1 <= n - 1 ? ((after[k + 1] - p0) / (after[0] - a[0])) * span : p1 - p0;
        return (2 * u ** 3 - 3 * u * u + 1) * p0 + (u ** 3 - 2 * u * u + u) * m0 + (-2 * u ** 3 + 3 * u * u) * p1 + (u ** 3 - u * u) * m1;
      });
    };
    // A lens held in the hand: a slow wander, about -1 to 1.
    const wander = (t, seed) => Math.sin(t * 0.83 + seed) * 0.5 + Math.sin(t * 1.37 + seed * 2.1) * 0.3 + Math.sin(t * 2.9 + seed * 0.7) * 0.2;
    // A ring spreading on the slag or the floor, `age` seconds old.
    const ripple = (x, z, age, color, emissive, life = 2.2) => {
      if (age <= 0 || age >= life) {
        return;
      }
      const radius = 0.22 + age * 0.7;
      for (let i = 0; i < 16; i += 1) {
        const a = (i / 16) * TAU;
        const b = ((i + 0.7) / 16) * TAU;
        line(x + Math.cos(a) * radius, 0.012, z + Math.sin(a) * radius, x + Math.cos(b) * radius, 0.012, z + Math.sin(b) * radius, 0.016, color, emissive * (1 - age / life) ** 2);
      }
    };

    return {
      stage, set, W, heading, at, way, side, ease, mix, clamp, INK, IRON, STEEL, BONE, EMBER, TEAL, PALE, WALL, style, ring,
      stand, slab, shade, outline, line, light, lamp, beam, dart, take, jolt, shaken, mood, drift, glide, settle, through, wander, ripple,
      mat4, SHAPES, HALF_PI, TAU, defineRig, createRigInstance, updateRig, emitRig, renderer,
    };
  }

  RC.render.createStage = createStage;
})();
