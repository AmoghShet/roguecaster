(function () {
  "use strict";
  const RC = globalThis.RC;

  // The Salamander: its model, and its film as the owner approved it. Both are drawn with the stage
  // kit (render/stage.js), on the stage of its own ground. How it is drawn in a fight is added
  // below the film.
  RC.render.bossParts = RC.render.bossParts || {};
  RC.render.bossParts.salamander = function (kit) {
    const {
      stage, W, heading, at, way, side, ease, mix, clamp, INK, IRON, STEEL, BONE, EMBER, TEAL, PALE, WALL, style, ring,
      stand, slab, shade, outline, line, light, lamp, beam, dart, take, jolt, shaken, mood, drift, glide, settle, through, wander, ripple,
      mat4, SHAPES, HALF_PI, TAU, defineRig, createRigInstance, updateRig, emitRig, renderer,
    } = kit;
    const salamander = (() => {
      const K = [0.9, 1.0, 1.0, 0.92, 0.78, 0.6, 0.42];
      const length = (k, legs, last) => defineRig({
        joints: [{ name: "root", pos: [0, 0, 0] }, { name: "body", parent: "root", pos: [0, 0, 0] }],
        parts: [
          { joint: "body", shape: "hex", size: [0.4 * k, 0.44, 0.64 * k], offset: [0, 0.2 * k, 0], rot: [0, 0, HALF_PI], color: "crust" },
          { joint: "body", shape: "cube", size: [0.36, 0.06, 0.4 * k], offset: [0, 0.4 * k, 0], color: "scale" },
          ...[-1, 1].map((z) => ({ joint: "body", shape: "cube", size: [0.36, 0.06, 0.3 * k], offset: [0, 0.3 * k, z * 0.27 * k], rot: [z * 0.85, 0, 0], color: "scale" })),
          { joint: "body", shape: "wedge", size: [0.34, 0.2 * k, 0.05], offset: [0, 0.52 * k, 0], color: "iron" },
          { joint: "body", shape: "hex", size: [0.36 * k, 0.05, 0.6 * k], offset: [0.21, 0.2 * k, 0], rot: [0, 0, HALF_PI], color: "hot", emissive: 1, channel: "seam" },
          { joint: "body", shape: "cube", size: [0.36, 0.03, 0.34 * k], offset: [0, 0.012, 0], color: "hot", emissive: 1, channel: "belly" },
          ...(legs ? [-1, 1].flatMap((z) => [
            { joint: "body", shape: "cube", size: [0.13, 0.13, 0.36], offset: [0, 0.15, z * 0.44], rot: [z * 0.35, 0, 0], color: "crust" },
            { joint: "body", shape: "wedge", size: [0.3, 0.08, 0.22], offset: [0.08, 0.04, z * 0.62], color: "iron" },
            ...[-0.07, 0, 0.07].map((d) => ({ joint: "body", shape: "spike", size: [0.04, 0.14, 0.04], offset: [0.27, 0.03, z * 0.62 + d], rot: [0, 0, -HALF_PI], color: "bone" })),
          ]) : []),
          ...(last ? [{ joint: "body", shape: "wedge", size: [0.5, 0.26, 0.04], offset: [-0.4, 0.13, 0], color: "iron" }] : []),
        ],
      });
      const head = defineRig({
        joints: [{ name: "root", pos: [0, 0, 0] }, { name: "body", parent: "root", pos: [0, 0, 0] }, { name: "jaw", parent: "body", pos: [-0.05, 0.1, 0] }],
        parts: [
          { joint: "body", shape: "cube", size: [0.34, 0.3, 0.7], offset: [-0.02, 0.27, 0], color: "crust" },
          { joint: "body", shape: "wedge", size: [0.58, 0.3, 0.66], offset: [0.44, 0.27, 0], color: "crust" },
          { joint: "body", shape: "cube", size: [0.3, 0.05, 0.76], offset: [0, 0.44, 0], color: "scale" },
          { joint: "body", shape: "cube", size: [0.3, 0.05, 0.4], offset: [0.36, 0.36, 0], rot: [0, 0, -0.48], color: "scale" },
          ...[-1, 1].map((z) => ({ joint: "body", shape: "cube", size: [0.08, 0.06, 0.05], offset: [0.2, 0.36, z * 0.335], color: "eye", emissive: 1.5, channel: "eye" })),
          ...[-1, 1].map((z) => ({ joint: "body", shape: "spike", size: [0.08, 0.3, 0.08], offset: [-0.22, 0.5, z * 0.24], rot: [0, 0, 0.95], color: "iron" })),
          ...[0.14, 0.28, 0.42, 0.56].flatMap((x) => [-1, 1].map((z) => ({ joint: "body", shape: "spike", size: [0.045, 0.11, 0.045], offset: [x, 0.09, z * (0.3 - x * 0.08)], rot: [Math.PI, 0, 0], color: "bone" }))),
          { joint: "body", shape: "cube", size: [0.52, 0.03, 0.46], offset: [0.3, 0.125, 0], color: "hot", emissive: 1, channel: "maw" },
          { joint: "jaw", shape: "cube", size: [0.66, 0.07, 0.6], offset: [0.36, -0.04, 0], color: "iron" },
          { joint: "jaw", shape: "wedge", size: [0.2, 0.07, 0.56], offset: [0.79, -0.04, 0], color: "iron" },
        ],
      });
      const look = () => style({ crust: [0.125, 0.105, 0.095], scale: [0.27, 0.225, 0.19], hot: [1.0, 0.66, 0.14], eye: [1, 0.95, 0.7] }, { seam: 0.4, belly: 0, maw: 0.3, eye: 0.22 });
      return {
        pieces: [
          { instance: createRigInstance(head), style: look(), back: 0 },
          ...K.map((k, i) => ({ instance: createRigInstance(length(k, i === 1 || i === 3, i === K.length - 1)), style: look(), back: 0.56 + 0.4 * i })),
        ],
      };
    })();

    // What the film and the fight both draw it with. `place(back)` is where the part of it that
    // far behind its lead is and which way it heads; `strike` how far it has reared (`rear`),
    // come down (`bite`) and reached for the shore (`reach`), and how bright it warns; `shore`
    // the step from its head to the ground it strikes at; `under(back)` how far below its level
    // that part is; `nod` and `pitch(back)` how its head and each part tip.
    function body(time, place, strike, shore, under, nod, pitch, dim, seam) {
      const SHARE = [1, 0.62, 0.3, 0.1];
      const LIFT = [0.8, 0.52, 0.25, 0.07];
      const NOSE = [0.62, 0.5, 0.36, 0.15];
      const REST = [0.02, 0, -0.07, -0.15];
      salamander.pieces.forEach((piece, n) => {
        const spot = place(piece.back);
        const part = n < 4 ? SHARE[n] : 0;
        const sway = 0.06 * Math.sin(time * 7 - n * 0.9) * (n ? 1 : 0.4);
        const x = spot.x + shore.x * 1.12 * strike.reach * part - Math.sin(spot.angle) * sway;
        const z = spot.y + shore.y * 1.12 * strike.reach * part + Math.cos(spot.angle) * sway;
        const toShore = Math.atan2(shore.y, shore.x) - spot.angle;
        const angle = spot.angle + clamp(Math.atan2(Math.sin(toShore), Math.cos(toShore)), -0.6, 0.6) * strike.reach * part;
        const sunk = under(piece.back);
        let y = -(n ? 0.2 : 0.13) - sunk + (n < 4 ? LIFT[n] * strike.rear : 0);
        if (n < 4) {
          y = mix(y, REST[n], strike.bite);
        }
        const p = piece.instance.pose;
        p.body.rz = (n < 4 ? NOSE[n] * strike.rear : 0) - (n ? 0 : 0.06 * strike.bite + nod) + pitch(piece.back);
        if (n === 0) {
          p.jaw.rz = -0.55 * strike.rear - 0.08;
        }
        piece.style.channels.seam = (0.22 + 0.3 * strike.warn) * seam;
        piece.style.channels.belly = 0.28 * strike.rear * dim;
        piece.style.channels.maw = 0.15 + 0.4 * strike.rear;
        stand(piece.instance, piece.style, x, z, angle, y);
        if (n % 2 === 0 && sunk < 0.3) {
          shade(x, z, 0.4, 0.35 * (1 - sunk / 0.3));
        }
      });
      // Its wake: the slag stands up along its flanks and lies down again behind it.
      for (let n = 0; n < 7; n += 1) {
        const awash = clamp(1 - under(0.2 + n * 0.55) / 0.35, 0, 1);
        if (awash <= 0) {
          continue;
        }
        const here = place(0.2 + n * 0.55);
        const wide = 0.44 + 0.07 * n;
        for (const flank of [-1, 1]) {
          slab(here.x - Math.sin(here.angle) * wide * flank, 0.008, here.y + Math.cos(here.angle) * wide * flank, 0.5, 0.008, 0.05, [1, 0.8, 0.32], 0.55 * (1 - n / 7) * dim * awash, -here.angle - flank * 0.2);
        }
      }
      const head = place(0);
      lamp(head.x + shore.x * strike.reach, 0.5, head.y + shore.y * strike.reach, [1.3 * (0.4 + strike.warn) * dim, 0.8 * (0.4 + strike.warn) * dim, 0.15 * dim], 4.5);
    }

    // The way it swims in its film: `WAY` smoothed, as points a sixtieth of a second apart with
    // how far it has gone by each; and where a part of it is on that.
    const act = {
      course() {
        const way2 = this.WAY;
        let points = [];
        for (let i = 0; i <= (way2[way2.length - 1][0] - this.T0) * 60; i += 1) {
          const t = this.T0 + i / 60;
          const k = Math.max(1, way2.findIndex((key) => t <= key[0]));
          const u = clamp((t - way2[k - 1][0]) / (way2[k][0] - way2[k - 1][0]), 0, 1);
          points.push([mix(way2[k - 1][1], way2[k][1], u), mix(way2[k - 1][2], way2[k][2], u)]);
        }
        for (let pass = 0; pass < 2; pass += 1) {
          points = points.map((_, i) => {
            const near = points.slice(Math.max(0, i - 9), i + 10);
            return [near.reduce((sum, each) => sum + each[0], 0) / near.length, near.reduce((sum, each) => sum + each[1], 0) / near.length];
          });
        }
        let gone = 0;
        return points.map(([f, s2], i) => {
          gone += i ? Math.hypot(f - points[i - 1][0], s2 - points[i - 1][1]) : 0;
          const here = W(f, s2);
          return { x: here.x, y: here.y, gone };
        });
      },
      along(t, back) {
        const track = this.track;
        const i = clamp(Math.round((t - this.T0) * 60), 0, track.length - 1);
        const want = track[i].gone - back;
        let j = i;
        while (j > 0 && track[j].gone > want) {
          j -= 1;
        }
        const a = track[j];
        const b = track[Math.min(track.length - 1, j + 1)];
        const u = b.gone > a.gone ? clamp((want - a.gone) / (b.gone - a.gone), 0, 1) : 0;
        const ahead = track[Math.min(track.length - 1, j + 7)];
        const behind = track[Math.max(0, j - 7)];
        return { x: mix(a.x, b.x, u), y: mix(a.y, b.y, u), angle: Math.atan2(ahead.y - behind.y, ahead.x - behind.x) };
      },
    };

    const film = {
      __proto__: act,
      length: 9.0,
      T0: -1.5,
      DIM: 0.3,
      SEAM: 0.5,
      WAY: [[-1.5, 11, -3.4], [0, 7.5, -3.2], [1.5, 4.2, -2.9], [3.0, 1.2, -2.45], [4.2, -1.6, -2.3], [5.4, -4.4, -2.4], [5.9, -5.2, -3.3], [6.3, -4.2, -4.2], [6.8, -2.2, -3.9], [7.2, -1.1, -2.9], [7.6, -1.0, -1.8], [9.5, -1.0, -1.4]],
      STRIKES: [{ rear: 8.6, slam: 8.6, drag: 8.8, back: 9.6, cells: [[-1, 0]] }],
      LAND: [-3, -2, -1, 0, 1].flatMap((f) => [0, 1, 2, 3].map((s2) => [f, s2])),
      track: null,
      toward: () => [0, 1],
      // The one change from the first draft: it starts lower, comes up to its level, and goes
      // down again slowly where it used to drop. Each part follows the one ahead through the
      // same rise and fall, so all of it comes up and goes over in one arc.
      under(t, back = 0) {
        const then = t - back / 3.2;
        return 0.75 * (1 - glide(then, 0.6, 3.6)) + 0.8 * glide(then, 4.5, 6.3) - 0.8 * ease(t, 7.0, 7.5);
      },
      pitch(t, back) {
        return Math.atan2(this.under(t, back + 0.2) - this.under(t, back - 0.2), 0.4) * (1 - ease(t, 6.9, 7.2));
      },
      strike(t) {
        const up = ease(t, 7.2, 8.35);
        const down = ease(t, 8.48, 8.6);
        return { rear: up * (1 - down), bite: down, reach: 0.2 * up * (1 - down) + down, warn: ease(t, 7.6, 8.5) };
      },
      // Its head comes level as it rises, and then looks down at the lens.
      nod(t) {
        return 0.62 * ease(t, 7.2, 8.35) * (1 - ease(t, 8.48, 8.6)) + 0.3 * ease(t, 7.9, 8.4) * (1 - ease(t, 8.48, 8.6));
      },
      // Its course is laid on the stage as it stands: a ground is not laid in one place.
      cast() {
        const laid = `${at.x},${at.y},${way.dx},${way.dy}`;
        if (this.laid !== laid) {
          this.laid = laid;
          this.track = this.course();
        }
      },
      draw(t) {
        mood({ site: 0.2, ambient: [0.012, 0.009, 0.006], fog: 0.1, haze: [0.045, 0.022, 0.005], exposure: 1.1 });
        salamander.pieces[0].style.channels.eye = 0.16 + 0.2 * ease(t, 7.5, 8.2);
        body(t, (back) => this.along(t, back), this.strike(t), { x: side.dx, y: side.dy }, (back) => this.under(t, back), this.nod(t), (back) => this.pitch(t, back), this.DIM, this.SEAM);
        for (const [f, s2] of [[-2, 3.2], [3, 2.6], [7, 3.4], [2.5, -1.9]]) {
          light(f, s2, 0.25, [0.55, 0.36, 0.06], 4.4);
        }
        drift(-1, -1.5, 5, 1.2, 46, [1, 0.6, 0.15], 0.8, t);
        // Where it will come up, the crust lights from underneath first.
        const coming = ease(t, 6.0, 7.0) * (1 - ease(t, 7.3, 8.0));
        if (coming > 0) {
          light(-1, -1.7, 0.12, [1.8 * coming, 0.9 * coming, 0.12 * coming], 3.2);
        }
      },
      shot(t) {
        return shaken(take(t, [
          { until: 3.0, eye: [[-2.9, 0.3, -0.35], [-2.6, 0.34, -0.3]], at: [[4.5, 0.12, -3.2], [1.6, 0.12, -2.8]] },
          { until: 5.8, eye: [[-0.4, 0.14, -0.85], [-0.7, 0.16, -0.8]], at: [[2.6, 0.2, -2.4], [-3.6, 0.22, -2.45]], lens: 0.85, steady: true },
          { until: 7.05, eye: [[-1.0, 0.4, 2.2], [-1.0, 0.4, 1.9]], at: [-1.0, 0.3, -1.6] },
          { until: 9.5, eye: [[0.4, 0.2, 0.12], [0.22, 0.25, 0.3]], at: [[-1.0, 0.5, -1.5], [-1.0, 0.95, -1.42]] },
        ]), jolt(t, 8.6, 0.05));
      },
    };

    // In a fight (sim/bosses/salamander.js): it where its trail is, down when it is dived; the
    // cells it has marked; and every cell it has taken, drawn as slag over the floor that is
    // still there underneath.
    const RULES = RC.data.bosses.SALAMANDER_RULES;
    const still = () => 0;
    function fight(sim, boss, time) {
      const { state } = sim;
      const own = boss.own;
      const { along } = RC.sim.bosses.salamander;
      let strike = { rear: 0, bite: 0, reach: 0, warn: 0 };
      if (own.mode === "rear") {
        const up = ease(own.clock, 0, RULES.warn - 0.14);
        const down = ease(own.clock, RULES.warn - 0.14, RULES.warn);
        strike = { rear: up * (1 - down), bite: down, reach: 0.3 * up * (1 - down) + down, warn: up };
      } else if (own.mode === "slam") {
        const out = ease(own.clock, RULES.drag, RULES.drag + RULES.back);
        strike = { rear: 0, bite: 1 - out, reach: 1 - out, warn: 1 - out };
      }
      const mark = own.marks[0];
      const shore = mark ? { x: mark.x + 0.5 - own.head.x, y: mark.y + 0.5 - own.head.y } : { x: 0, y: 0 };
      for (const piece of salamander.pieces) {
        piece.style.flash = 0.6 * kit.hit;
      }
      salamander.pieces[0].style.channels.eye = 0.3 + 0.7 * strike.warn;
      body(time, (back) => along(boss, back), strike, shore, () => 0.8 * own.depth, 0.3 * strike.rear, still, 1, 1 + 3 * kit.hit);
      own.marks.slice(own.taken).forEach((cell) => {
        const lit = own.mode === "rear" ? 0.3 + 0.9 * ease(own.clock, 0, RULES.warn) : own.mode === "slam" ? 1.2 : 0.18;
        outline(cell.x + 0.5, cell.y + 0.5, 0.94, [1, 0.7, 0.2], lit * (0.75 + 0.25 * Math.sin(time * 22)));
      });
      taken(state, time);
    }

    // Every cell it has taken, drawn as slag over the floor that is still there underneath.
    function taken(state, time) {
      state.bites.forEach((bite, n) => {
        const age = state.time - bite.at;
        const x = bite.x + 0.5;
        const z = bite.y + 0.5;
        // As the lake's own slag is: dark crust, and one bright bar to a cell.
        slab(x, 0.008, z, 1, 0.016, 1, [0.07, 0.035, 0.01], 0.1);
        slab(x, 0.018, z, 0.56, 0.004, 0.16, [1, 0.7, 0.1], 0.9 + 0.1 * Math.sin(time * 2 + n));
        if (age > 1.1) {
          return;
        }
        // What is left of its floor breaks up on top.
        const left = 1 - ease(age, 0.05, 0.6);
        for (const [qx, qz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) {
          slab(x + qx * (0.25 + 0.1 * (1 - left)), 0.03, z + qz * (0.25 + 0.1 * (1 - left)), 0.48 * left, 0.02, 0.48 * left, [0.13, 0.125, 0.14], 0, age * qx * 0.6);
        }
        for (let k = 0; k < 5; k += 1) {
          const out = 0.2 + age * (1.2 + k * 0.35);
          const round = k * 1.3 + n;
          slab(x + Math.cos(round) * out * 0.6, Math.max(0.04, 0.2 + 1.6 * age - 4 * age * age), z + Math.sin(round) * out * 0.6, 0.06, 0.16, 0.06, [1, 0.72, 0.2], 0.8 * (1 - age / 1.1), round, SHAPES.spike);
        }
        if (age < 0.12) {
          lamp(x, 0.5, z, [3, 2.2, 0.7], 6);
        }
      });
    }

    // Dying (sim/bosses.js): it comes up out of the slag as far as it can, every seam of it
    // blazing, thrashes, and goes over and down for good. The slag closes on it.
    const LENGTH = RC.data.bosses.BOSSES.salamander.death;
    function death(sim, boss, t, time) {
      const { state } = sim;
      const own = boss.own;
      const { along } = RC.sim.bosses.salamander;
      const up = glide(t, 0, 0.5);
      const thrash = clamp(1 - (t - 0.4) / 1.5, 0, 1) * up;
      const fall = glide(t, 1.9, 2.5);
      const under = glide(t, 2.3, LENGTH - 0.2);
      const dim = 1 - glide(t, 2.0, LENGTH - 0.3);
      // Down flat on the slag, and then under it: what lays it flat lets go as it sinks.
      const strike = { rear: up * (1 - fall), bite: fall * (1 - under), reach: 0, warn: dim };
      for (const piece of salamander.pieces) {
        piece.style.flash = 0.85 * clamp(1 - t / 0.22, 0, 1) * renderer.look.flashes;
      }
      salamander.pieces[0].style.channels.eye = 2.2 * dim * (0.6 + 0.4 * Math.sin(time * 43));
      const depth = own.depth;
      body(time, (back) => along(boss, back), strike, { x: 0, y: 0 }, (back) => 0.8 * depth * (1 - up) + (1.3 + 0.1 * back) * under, 0.3 * up + 0.5 * thrash * Math.sin(t * 15), (back) => 0.35 * thrash * Math.sin(t * 13 - back * 1.4), dim, 1 + 5 * dim);
      taken(state, time);
      const head = along(boss, 0);
      if (kit.crossed(0.02)) {
        kit.sparks(head.x, 0.6, head.y, [1, 0.92, 0.7], 44, 4.6);
        kit.flash(head.x, 0.7, head.y, [3.6, 2.4, 0.9], 8, 0.4);
      }
      for (const when of [0.6, 1.0, 1.4, 1.8]) {
        if (kit.crossed(when)) {
          const at = along(boss, 0.6 + 2.2 * ((when * 3.7) % 1));
          kit.sparks(at.x, 0.4, at.y, [1, 0.7, 0.2], 16, 2.8);
          kit.shake(0.14, 0.5);
        }
      }
      // It goes in: slag thrown up all along it, and rings going out.
      if (kit.crossed(2.45)) {
        for (const back of [0, 0.9, 1.8, 2.7]) {
          const at = along(boss, back);
          kit.sparks(at.x, 0.1, at.y, [1, 0.75, 0.25], 22, 3.6, 1.4);
        }
        kit.shake(0.6, 1.0);
      }
      for (const [back, lag] of [[0, 0], [1.4, 0.15], [2.8, 0.3]]) {
        const at = along(boss, back);
        ripple(at.x, at.y, (t - 2.45 - lag) * 1.6, [1, 0.7, 0.2], 0.9, 2.2);
      }
    }

    return { model: salamander, film, fight, death, portrait: null };
  };
})();
