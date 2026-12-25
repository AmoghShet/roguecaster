(function () {
  "use strict";
  const RC = globalThis.RC;

  // The Riser: its model, and its film as the owner approved it. Both are drawn with the stage
  // kit (render/stage.js), on the stage of its own ground. How it is drawn in a fight is added
  // below the film.
  RC.render.bossParts = RC.render.bossParts || {};
  RC.render.bossParts.riser = function (kit) {
    const {
      stage, W, heading, at, way, side, ease, mix, clamp, INK, IRON, STEEL, BONE, EMBER, TEAL, PALE, WALL, style, ring,
      stand, slab, shade, outline, line, light, lamp, beam, dart, take, jolt, shaken, mood, drift, glide, settle, through, wander, ripple,
      mat4, SHAPES, HALF_PI, TAU, defineRig, createRigInstance, updateRig, emitRig, renderer,
    } = kit;
    const riser = (() => {
      const SEGMENTS = [{ size: 0.66, tall: 0.3 }, { size: 0.58, tall: 0.28 }, { size: 0.5, tall: 0.26 }, { size: 0.44, tall: 0.24 }];
      const joints = [{ name: "root", pos: [0, 0, 0] }];
      const parts = [];
      let parent = "root";
      let rise = 0;
      SEGMENTS.forEach((segment, i) => {
        const name = `seg${i}`;
        joints.push({ name, parent, pos: [0, rise, 0] });
        parts.push(
          { joint: name, shape: "hex", size: [segment.size * 0.8, 0.05, segment.size * 0.8], offset: [0, 0.01, 0], color: "hot", emissive: 2.2, channel: "melt" },
          { joint: name, shape: "hex", size: [segment.size, segment.tall - 0.05, segment.size], offset: [0, segment.tall / 2 + 0.02, 0], color: "crust" },
          ...ring(6, (a) => ({
            joint: name, shape: "cube", size: [0.05, segment.tall * 0.7, segment.size * 0.34],
            offset: [Math.cos(a) * segment.size * 0.47, segment.tall / 2 + 0.02, Math.sin(a) * segment.size * 0.47], rot: [0, -a, 0], color: "scale",
          })),
          { joint: name, shape: "spike", size: [0.07, 0.2, 0.07], offset: [-segment.size * 0.5, segment.tall * 0.55, 0], rot: [0, 0, HALF_PI * 0.75], color: "bone" },
        );
        parent = name;
        rise = segment.tall;
      });
      // The head turns on a neck: a tilt put on the head itself would be carried round by its spin.
      joints.push({ name: "neck", parent, pos: [0, rise, 0] });
      joints.push({ name: "head", parent: "neck", pos: [0, 0, 0] });
      const TEETH = [0, 1, 2].map((i) => (i / 3) * TAU);
      TEETH.forEach((a, i) => joints.push({ name: `tooth${i}`, parent: "head", pos: [Math.cos(a) * 0.2, 0.2, Math.sin(a) * 0.2] }));
      parts.push(
        { joint: "head", shape: "hex", size: [0.56, 0.1, 0.56], offset: [0, 0.05, 0], color: "ink" },
        { joint: "head", shape: "hex", size: [0.4, 0.14, 0.4], offset: [0, 0.16, 0], color: "crust" },
        { joint: "head", shape: "hex", size: [0.3, 0.05, 0.3], offset: [0, 0.25, 0], color: "hot", emissive: 3.2, channel: "maw" },
        ...TEETH.flatMap((_, i) => [
          { joint: `tooth${i}`, shape: "spike", size: [0.2, 0.5, 0.24], offset: [0, 0.22, 0], color: "scale" },
          { joint: `tooth${i}`, shape: "cube", size: [0.03, 0.3, 0.05], offset: [0, 0.16, 0], color: "hot", emissive: 1.4, channel: "maw" },
        ]),
        ...ring(6, (a) => ({ joint: "head", shape: "spike", size: [0.05, 0.16, 0.05], offset: [Math.cos(a + 0.5) * 0.13, 0.3, Math.sin(a + 0.5) * 0.13], rot: [0, -a - 0.5, 0.25], color: "bone" })),
      );
      const hole = defineRig({
        joints: [{ name: "root", pos: [0, 0, 0] }],
        parts: [
          { joint: "root", shape: "hex", size: [1.25, 0.02, 1.25], offset: [0, 0.012, 0], color: "hot", emissive: 1.5, channel: "melt" },
          ...ring(8, (a, i) => ({
            joint: "root", shape: "cube", size: [0.34, 0.05, 0.3],
            offset: [Math.cos(a) * 0.6, 0.09 + (i % 2) * 0.04, Math.sin(a) * 0.6], rot: [0, -a, 0.55 + (i % 3) * 0.12], color: "floor",
          })),
        ],
      });
      const instance = createRigInstance(defineRig({ joints, parts }));
      // At rest the teeth lean out, as they did when they were part of the head.
      TEETH.forEach((a, i) => {
        instance.pose[`tooth${i}`].ry = -a;
        instance.pose[`tooth${i}`].rz = -0.5;
      });
      return {
        instance,
        teeth: TEETH.length,
        hole: createRigInstance(hole),
        segments: SEGMENTS.length,
        style: style({ crust: [0.17, 0.12, 0.1], scale: [0.26, 0.2, 0.17], floor: [0.085, 0.078, 0.085] }, { melt: 1, maw: 1 }),
        shadow: 0.7,
      };
    })();

    const film = {
      length: 10.0,
      OPEN: 3.7,
      PUNCH: [4.25, 4.6, 4.9],
      TALL: [0.3, 0.28, 0.26, 0.24],
      FREE: 5.9,
      BARE: 6.5,
      BEND: 7.4,
      SNAP: 8.95,
      glow(t) {
        const k = ease(t, 0, 2.8);
        return { f: mix(-8.5, 0, k), s: 1.3 * Math.sin(k * 5.2) * (1 - k) };
      },
      // 0 before `when`, 1 just after: a blow, a knock back, a settling.
      hit(t, when, long = 0.1) {
        if (t < when) {
          return 0;
        }
        return 1 - (1 - clamp((t - when) / long, 0, 1)) ** 3 + settle(t, when + long, 0.07, 34, 10);
      },
      // How far out each length is, how deep the whole of it still is, and how high its head stands.
      out(t) {
        const e = this.PUNCH.map((when) => this.hit(t, when));
        e[2] -= 0.55 * glide(t, this.FREE, this.FREE + 0.7);
        const base = -0.95 * (1 - this.hit(t, this.OPEN, 0.16));
        return { e, base, head: base + this.TALL[0] * e[0] + this.TALL[1] * e[1] + this.TALL[2] * e[2] + this.TALL[3] };
      },
      draw(t) {
        const since = t - this.OPEN;
        const roof = this.PUNCH[2];
        const { e, base, head } = this.out(t);
        const struck = [this.OPEN, ...this.PUNCH].reduce((most, when) => Math.max(most, t >= when ? clamp(1 - (t - when) / 0.35, 0, 1) : 0), 0);
        mood({ site: 0.2 * (1 - 0.75 * struck * Math.abs(Math.sin(t * 60))), ambient: [0.01, 0.013, 0.018], fog: 0.1, haze: [0.008, 0.012, 0.018] });
        const shut = clamp((t - this.SNAP) / 0.07, 0, 1);
        const bared = (glide(t, this.BARE, this.BARE + 0.9) + settle(t, this.BARE + 0.9, 0.06, 16, 6)) * (1 - shut);
        const bend = glide(t, this.BEND, this.SNAP - 0.1);
        const p = riser.instance.pose;
        for (let i = 0; i < riser.segments; i += 1) {
          p[`seg${i}`].rz = (i === 0 ? -0.02 : -0.03) - bend * 0.2;
          p[`seg${i}`].ry = 0;
          p[`seg${i}`].ty = i ? -this.TALL[i - 1] * (1 - e[i - 1]) : 0;
        }
        p.neck.rz = 0;
        p.head.rz = -0.06 - bend * 0.62;
        // The bit turns hard while it bores, and runs down once it is in the roof.
        const bore = since + 0.6;
        p.head.ry = bore < 0 ? 0 : bore < 1.8 ? 26 * bore : 26 * 1.8 + (26 / 2.4) * (1 - Math.exp(-(bore - 1.8) * 2.4));
        for (let i = 0; i < riser.teeth; i += 1) {
          p[`tooth${i}`].rz = mix(0.36, -0.85, bared) - 0.14 * bend * (1 - shut);
        }
        riser.style.channels.maw = 0.2 + 0.6 * bared + 0.9 * bend * (1 - shut);
        riser.style.channels.melt = 0.4 + 1.8 * struck + 0.15 * Math.sin(t * 2.4);
        if (since > -0.7) {
          stand(riser.instance, riser.style, at.x, at.y, heading() + 0.36, base);
          shade(at.x, at.y, riser.shadow, 0.6 * clamp(since * 4, 0, 1));
          const lit = clamp(since * 3, 0, 1);
          light(0.3, 0.1, clamp(head + 0.25, 0.25, 1.3), [(1.2 + 2.6 * struck + 0.6 * bared + 1.3 * bend) * lit, (0.45 + 0.95 * struck + 0.24 * bared + 0.5 * bend) * lit, 0.12 * lit], 4.6);
        }
        if (since > -0.02) {
          stand(riser.hole, { ...riser.style, channels: { ...riser.style.channels, melt: 0.16 } }, at.x, at.y, heading(), -0.17 * (1 - this.hit(t, this.OPEN, 0.12)));
        }
        if (since > 0) {
          // The floor blows out: plates thrown end over end, a flash, sparks, a ring, dust.
          if (since < 1.7) {
            for (let i = 0; i < 11; i += 1) {
              const round = i * 0.571 + 0.2;
              const out = 0.55 + since * (1.5 + (i % 3) * 0.75);
              const high = Math.max(0.04, 0.2 + (3.3 + (i % 4) * 0.55) * since - 4.7 * since * since);
              const tip = high > 0.05 ? since * (7 + i) : 0.3 * i;
              const x = at.x + Math.cos(round) * out;
              const z = at.y + Math.sin(round) * out;
              beam(x - Math.cos(round) * 0.17 * Math.cos(tip), high - 0.17 * Math.sin(tip), z - Math.sin(round) * 0.17 * Math.cos(tip), x + Math.cos(round) * 0.17 * Math.cos(tip), high + 0.17 * Math.sin(tip), z + Math.sin(round) * 0.17 * Math.cos(tip), 0.05, [0.085, 0.078, 0.085], 0, 0.3);
            }
          }
          if (since < 0.14) {
            light(0, 0, 0.5, [6, 3.6, 1.2], 8);
          }
          if (since < 0.9) {
            for (let i = 0; i < 24; i += 1) {
              const round = i * 0.83;
              const out = since * (1.4 + (i % 5) * 0.55);
              slab(at.x + Math.cos(round) * out, Math.max(0.02, (2.4 + (i % 4) * 0.7) * since - 4.4 * since * since), at.y + Math.sin(round) * out, 0.013, 0.013, 0.013, [1, 0.7, 0.3], 1.4 * (1 - since / 0.9));
            }
          }
          ripple(at.x, at.y, since * 2.4, [1, 0.5, 0.12], 0.5, 2.2);
        }
        // Each length comes out with a ring of sparks at its joint.
        this.PUNCH.forEach((when, i) => {
          const age = t - when;
          if (age > 0 && age < 0.32) {
            const high = this.TALL.slice(0, i + 1).reduce((sum, tall) => sum + tall, 0);
            for (let n = 0; n < 14; n += 1) {
              const round = n * 0.449 + i;
              slab(at.x + Math.cos(round) * (0.3 + age * 2.2), high - 1.5 * age * age, at.y + Math.sin(round) * (0.3 + age * 2.2), 0.014, 0.014, 0.014, [1, 0.72, 0.3], 1.5 * (1 - age / 0.32));
            }
          }
        });
        // The last drives the bit into the roof: dust and pieces come down, and it grinds there.
        const up = t - roof;
        if (up > 0 && up < 2.6) {
          for (let i = 0; i < 34; i += 1) {
            const round = i * 2.399;
            const fall = clamp((up - (i % 9) * 0.07) / 1.5, 0, 1);
            slab(at.x + Math.cos(round) * (0.15 + (i % 7) * 0.12), 1.47 - 1.47 * fall * fall, at.y + Math.sin(round) * (0.15 + (i % 7) * 0.12), 0.016, 0.03, 0.016, [0.45, 0.42, 0.4], 0.14 * (1 - fall));
          }
          for (let i = 0; i < 7; i += 1) {
            const round = i * 0.9 + 0.4;
            const fall = clamp((up - i * 0.05) / 0.62, 0, 1);
            if (fall < 1) {
              slab(at.x + Math.cos(round) * (0.3 + 0.3 * fall), 1.44 - 1.4 * fall * fall, at.y + Math.sin(round) * (0.3 + 0.3 * fall), 0.09, 0.05, 0.08, [0.12, 0.11, 0.12], 0, up * (5 + i));
            }
          }
        }
        if (up > 0 && t < this.FREE + 0.3) {
          const wear = 1 - glide(t, roof + 0.5, this.FREE + 0.3);
          for (let i = 0; i < 9; i += 1) {
            const k = (t * 4.3 + i * 0.31) % 1;
            const round = i * 0.7 + t * 9;
            slab(at.x + Math.cos(round) * (0.1 + k * 0.7), 1.46 - 0.9 * k * k, at.y + Math.sin(round) * (0.1 + k * 0.7), 0.012, 0.012, 0.012, [1, 0.75, 0.3], 1.6 * (1 - k) * wear);
          }
          light(0, 0, 1.3, [1.6 * wear, 0.8 * wear, 0.2 * wear], 3);
        }
        // Its glow under the grates lifts each plate it passes under; then it stops, and the
        // one plate over it will not lie still.
        if (t < this.OPEN + 0.3) {
          const fade = 1 - ease(t, this.OPEN - 0.1, this.OPEN + 0.3);
          const still = t > 2.8;
          for (let i = 0; i < 4; i += 1) {
            const then = this.glow(Math.min(t, 2.8) - i * 0.14);
            const here = W(then.f, then.s);
            const lift = still ? (i ? 0 : 0.02 + 0.02 * ease(t, 2.9, this.OPEN) * Math.abs(Math.sin(t * 43))) : 0.07 * (1 - i / 4);
            slab(here.x, 0.013, here.y, 0.5, 0.01, 0.5, EMBER, (still ? 0.3 : 0.6 - i * 0.12) * fade, 0, SHAPES.hex);
            if (lift > 0 && (!still || t < this.OPEN)) {
              slab(here.x, 0.02 + lift, here.y, 0.86, 0.03, 0.86, [0.085, 0.078, 0.085], 0, 0.05 * Math.sin(i + t * (still ? 30 : 0)));
            }
          }
          const lead = this.glow(Math.min(t, 2.8));
          light(lead.f, lead.s, 0.22, [1.6 * fade, 0.6 * fade, 0.13 * fade], 3.6);
        }
        const cracking = ease(t, 2.9, this.OPEN);
        if (cracking > 0 && since < 0) {
          for (let i = 0; i < 9; i += 1) {
            const a = i * 0.7 + 0.3;
            const reach = 0.42 + cracking * (0.3 + (i % 3) * 0.16);
            line(at.x + Math.cos(a) * 0.42, 0.014, at.y + Math.sin(a) * 0.42, at.x + Math.cos(a) * reach, 0.014, at.y + Math.sin(a) * reach, 0.018, EMBER, 0.2 + cracking * 0.35);
          }
        }
        // A cold light far down the hall, so that it stands dark against it.
        light(-4.5, -0.6, 1.0, [0.16, 0.24, 0.36], 6.5);
        drift(-0.3, -0.2, 1.05, 1.4, 30, [1, 0.55, 0.15], 0.7 * clamp(since * 2, 0, 1), t, 0.16);
      },
      shot(t) {
        let shot;
        if (t < this.OPEN) {
          shot = take(t, [
            { until: 2.85, eye: [[2.7, 0.17, 0.55], [2.5, 0.19, 0.5]], at: [[-3.5, 0.15, 0], [-1.5, 0.12, 0]] },
            { until: this.OPEN, eye: [[1.05, 0.34, 0.62], [0.95, 0.37, 0.55]], at: [[0, 0.03, 0], [0, 0.08, 0]], lens: 0.85 },
          ]);
        } else if (t < 5.7) {
          // Low and back: the lens goes up with each length as it comes.
          shot = { eye: [2.8, 0.13, 1.0], at: [0, 0.22 + 0.48 * Math.max(0, this.out(t - 0.03).head), 0], lens: 1.1 };
        } else {
          const k = glide(t, 5.7, this.SNAP);
          shot = { eye: [mix(1.82, 1.6, k), mix(0.13, 0.2, k), mix(0.63, 0.55, k)], at: [mix(0.05, 0.32, k), mix(1.22, 0.95, k), mix(0, 0.08, k)] };
        }
        const knock = jolt(t, this.OPEN, 0.06) + jolt(t, this.PUNCH[0], 0.025) + jolt(t, this.PUNCH[1], 0.03) + jolt(t, this.PUNCH[2], 0.055) + jolt(t, this.SNAP, 0.03);
        return shaken(shot, knock + 0.005 * ease(t, 1.2, this.OPEN) * (t < this.OPEN ? 1 : 0) * Math.sin(t * 47));
      },
    };

    // In a fight (sim/bosses/riser.js): the glow going along under the plates, the floor breaking
    // where it will come up, and the column out of the floor, turned toward the frame.
    const RULES = RC.data.bosses.RISER_RULES;
    const TALL = [0.3, 0.28, 0.26, 0.24];
    const PLATE = [0.085, 0.078, 0.085];
    // Where the glow has just been, newest first.
    const wake = [];
    // What the picture keeps of one time out of the floor: the way it faces (it turns at TURN
    // radians a second, and its hole does not turn at all), the sim's bend as it was last
    // frame, and when its bite landed.
    const TURN = 3.5;
    const seen = { facing: null, hole: 0, bend: null, bit: -Infinity };
    // 0 to 1, fastest at its start.
    const burst = (k) => 1 - (1 - clamp(k, 0, 1)) ** 3;
    // The floor broken round where it comes up: `open` 0 to 1 is how far the cracks have run.
    const cracks = (x, y, open, glow) => {
      for (let i = 0; i < 9; i += 1) {
        const a = i * 0.7 + 0.3;
        const reach = 0.42 + open * (0.3 + (i % 3) * 0.16);
        line(x + Math.cos(a) * 0.42, 0.014, y + Math.sin(a) * 0.42, x + Math.cos(a) * reach, 0.014, y + Math.sin(a) * reach, 0.018, EMBER, glow);
      }
    };
    function fight(sim, boss, time, dt) {
      const own = boss.own;
      const { player } = sim.state;
      if (own.mode === "under" || own.mode === "crack") {
        seen.facing = null;
        seen.bend = null;
        seen.bit = -Infinity;
        if (!wake.length || Math.hypot(wake[0].x - own.x, wake[0].y - own.y) > 0.35) {
          wake.unshift({ x: own.x, y: own.y });
          wake.length = Math.min(wake.length, 4);
        }
        const still = own.mode === "crack";
        // The crack is shorter once the Riser is quick (sim/bosses/riser.js).
        const quick = boss.health / boss.maxHealth < RULES.quickBelow ? RULES.quick : 1;
        const cracking = still ? clamp(own.clock / (RULES.crack * quick), 0, 1) : 0;
        wake.forEach((spot, i) => {
          if (still && i) {
            return;
          }
          // The glow's head is where the Riser is; what trails it is where it has been.
          const here = i ? spot : own;
          slab(here.x, 0.013, here.y, 0.5, 0.01, 0.5, EMBER, still ? 0.3 + 0.5 * cracking : 0.6 - i * 0.12, 0, SHAPES.hex);
          const lift = still ? 0.02 + 0.03 * cracking * Math.abs(Math.sin(time * 43)) : 0.07 * (1 - i / 4);
          slab(here.x, 0.02 + lift, here.y, 0.86, 0.03, 0.86, PLATE, 0, 0.05 * Math.sin(i + time * (still ? 30 : 0)));
        });
        lamp(own.x, 0.22, own.y, [1.6 + 1.6 * cracking, 0.6 + 0.6 * cracking, 0.13], 3.6 + cracking);
        if (still) {
          cracks(own.x, own.y, cracking, 0.2 + cracking * 0.5);
        }
        return;
      }
      wake.length = 0;
      const up = own.mode === "up";
      // It comes out a length at a time, as in its film: its head is through the floor in a
      // sixth of a second, and the column is driven up after it.
      const out = up ? 0.55 * burst(own.clock / 0.16) + 0.45 * burst((own.clock - 0.24) / 0.22) + settle(own.clock, 0.46, 0.05, 34, 10) : 1 - glide(own.clock, 0, RULES.sink);
      // The bite. It bends over the frame for as long as the sim winds it up; as the bite lands it
      // drives down and its teeth shut, it holds, and then it straightens. The sim's `bend` is
      // gone the moment the bite lands, so from there the picture keeps its own time.
      if (seen.bend !== null && own.bend === null) {
        seen.bit = time;
      }
      seen.bend = own.bend;
      const since = time - seen.bit;
      const winding = own.bend !== null;
      const bend = winding ? glide(own.bend, 0, RULES.biteWarn) : (1 + 0.22 * burst(since / 0.07)) * (1 - glide(since, 0.22, 0.7));
      const bared = winding ? bend : 1 - clamp(since / 0.07, 0, 1);
      const p = riser.instance.pose;
      for (let i = 0; i < riser.segments; i += 1) {
        p[`seg${i}`].rz = (i === 0 ? -0.02 : -0.03) - bend * 0.2;
        p[`seg${i}`].ry = 0;
        p[`seg${i}`].ty = i ? -TALL[i - 1] * (1 - out) : 0;
      }
      p.neck.rz = -0.06 - bend * 0.62;
      p.head.rz = 0;
      p.head.ry = time * 3;
      for (let i = 0; i < riser.teeth; i += 1) {
        p[`tooth${i}`].rz = mix(0.36, -0.85, bared);
      }
      riser.style.channels.maw = 0.2 + 1.5 * bend;
      riser.style.channels.melt = 0.4 + 0.15 * Math.sin(time * 2.4) + (up && own.clock < 0.35 ? 1.8 * (1 - own.clock / 0.35) : 0);
      riser.style.flash = 0.6 * kit.hit;
      // It faces the frame as it breaks out, and turns after it from there.
      const toward = Math.atan2(player.y - own.y, player.x - own.x);
      if (seen.facing === null) {
        seen.facing = toward;
        seen.hole = toward;
      } else {
        seen.facing += clamp(Math.atan2(Math.sin(toward - seen.facing), Math.cos(toward - seen.facing)), -TURN * dt, TURN * dt);
      }
      stand(riser.instance, riser.style, own.x, own.y, seen.facing, -0.95 * (1 - out));
      stand(riser.hole, { ...riser.style, flash: 0, channels: { ...riser.style.channels, melt: 0.16 } }, own.x, own.y, seen.hole, -0.17 * (1 - clamp(out * 3, 0, 1)));
      // The floor it broke stays broken for a moment under it.
      if (up && own.clock < 0.6) {
        cracks(own.x, own.y, 1, 0.7 * (1 - own.clock / 0.6));
      }
      shade(own.x, own.y, riser.shadow, 0.6 * out);
      lamp(own.x, 0.6, own.y, [0.9 + 2 * bend, 0.4 + 0.5 * bend, 0.1], 3);
      // What it throws up as it breaks the floor.
      if (up && own.clock < 0.9) {
        const since = own.clock;
        for (let i = 0; i < 24; i += 1) {
          const round = i * 0.83;
          const far = since * (1.4 + (i % 5) * 0.55);
          slab(own.x + Math.cos(round) * far, Math.max(0.02, (2.4 + (i % 4) * 0.7) * since - 4.4 * since * since), own.y + Math.sin(round) * far, 0.013, 0.013, 0.013, [1, 0.7, 0.3], 1.4 * (1 - since / 0.9));
        }
        ripple(own.x, own.y, since * 2.4, [1, 0.5, 0.12], 0.5, 2.2);
      }
    }

    // Dying (sim/bosses.js): it thrashes with its maw blazing, goes rigid as its light fails, and
    // drops back down the hole it came up through, which shuts over it.
    const LENGTH = RC.data.bosses.BOSSES.riser.death;
    function death(sim, boss, t, time, dt) {
      const own = boss.own;
      const { player } = sim.state;
      const thrash = clamp(1 - (t - 0.15) / 1.7, 0, 1);
      const dim = 1 - glide(t, 1.3, 2.2);
      const drop = glide(t, 2.1, LENGTH - 0.25);
      const p = riser.instance.pose;
      for (let i = 0; i < riser.segments; i += 1) {
        p[`seg${i}`].rz = -0.03 + thrash * 0.42 * Math.sin(t * 17 + i * 1.3) - 0.1 * (1 - thrash);
        p[`seg${i}`].ry = thrash * 0.5 * Math.sin(t * 11 + i * 2.1);
        p[`seg${i}`].ty = i ? -TALL[i - 1] * drop : 0;
      }
      p.neck.rz = 0;
      p.head.rz = -0.06 + thrash * 0.75 * Math.sin(t * 19) - 0.5 * (1 - thrash);
      p.head.ry += dt * (2 + 26 * thrash);
      for (let i = 0; i < riser.teeth; i += 1) {
        p[`tooth${i}`].rz = mix(0.36, -0.85, thrash * (0.5 + 0.5 * Math.sin(t * 23 + i * 2)));
      }
      riser.style.channels.maw = 2.6 * dim * (0.65 + 0.35 * Math.sin(t * 41));
      riser.style.channels.melt = (0.5 + 1.6 * thrash) * dim;
      riser.style.flash = 0.85 * clamp(1 - t / 0.22, 0, 1) * renderer.look.flashes;
      // It dies facing the way it was, if it was out of the floor.
      const toward = seen.facing ?? Math.atan2(player.y - own.y, player.x - own.x);
      stand(riser.instance, riser.style, own.x, own.y, toward, -1.25 * drop);
      stand(riser.hole, { ...riser.style, flash: 0, channels: { ...riser.style.channels, melt: 0.5 * dim } }, own.x, own.y, seen.facing === null ? toward : seen.hole, -0.2 * glide(t, LENGTH - 0.5, LENGTH));
      shade(own.x, own.y, riser.shadow, 0.6 * (1 - drop));
      lamp(own.x, 0.7, own.y, [3.2 * dim * (0.7 + 0.3 * Math.sin(t * 37)), 1.3 * dim, 0.2 * dim], 4.2);
      if (kit.crossed(0.02)) {
        kit.sparks(own.x, 0.9, own.y, [1, 0.92, 0.7], 40, 4.4);
        kit.flash(own.x, 0.9, own.y, [3.4, 2.2, 0.9], 7, 0.35);
      }
      for (const when of [0.45, 0.85, 1.25, 1.65]) {
        if (kit.crossed(when)) {
          kit.sparks(own.x, 0.3 + 0.9 * ((when * 7.3) % 1), own.y, [1, 0.6, 0.18], 16, 2.8);
          kit.shake(0.14, 0.5);
        }
      }
      if (kit.crossed(LENGTH - 0.45)) {
        kit.motes(own.x, 0.05, own.y, 0.5, [1, 0.5, 0.15], 34, 1.3);
        kit.shake(0.3, 0.7);
      }
      ripple(own.x, own.y, (t - (LENGTH - 0.45)) * 2.4, [1, 0.5, 0.12], 0.6, 2.2);
    }

    // In the Archive (render/showcase.js): out of the floor, its maw lit.
    const portrait = {
      height: 1.5,
      shadow: riser.shadow,
      pieces: [[riser.instance, riser.style]],
      pose() {
        riser.style.channels.melt = 1;
        riser.style.channels.maw = 1;
        riser.style.flash = 0;
      },
    };

    return { model: riser, film, fight, death, portrait };
  };
})();
