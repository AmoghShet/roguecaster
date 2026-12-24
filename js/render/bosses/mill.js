(function () {
  "use strict";
  const RC = globalThis.RC;

  // The Mill: its model, and its film as the owner approved it. Both are drawn with the stage
  // kit (render/stage.js), on the stage of its own ground. How it is drawn in a fight is added
  // below the film.
  RC.render.bossParts = RC.render.bossParts || {};
  RC.render.bossParts.mill = function (kit) {
    const {
      stage, W, heading, at, way, side, ease, mix, clamp, INK, IRON, STEEL, BONE, EMBER, TEAL, PALE, WALL, style, ring,
      stand, slab, shade, outline, line, light, lamp, beam, dart, take, jolt, shaken, mood, drift, glide, settle, through, wander, ripple,
      mat4, SHAPES, HALF_PI, TAU, defineRig, createRigInstance, updateRig, emitRig, renderer,
    } = kit;
    const mill = (() => {
      const roll = (name) => [
        { joint: name, shape: "hex", size: [0.56, 0.92, 0.56], rot: [HALF_PI, 0, 0], color: "roll" },
        ...ring(6, (a) => ({ joint: name, shape: "cube", size: [0.05, 0.07, 0.9], offset: [Math.cos(a) * 0.27, Math.sin(a) * 0.27, 0], rot: [0, 0, a], color: "steel" })),
        ...ring(6, (a, i) => [-0.3, 0, 0.3].map((z) => ({ joint: name, shape: "spike", size: [0.08, 0.16, 0.08], offset: [Math.cos(a) * 0.33, Math.sin(a) * 0.33, z + (i % 2) * 0.15 - 0.07], rot: [0, 0, a - HALF_PI], color: "bone" }))),
      ];
      const def = defineRig({
        joints: [
          { name: "root", pos: [0, 0, 0] },
          { name: "low", parent: "root", pos: [0.16, 0.33, 0] },
          { name: "high", parent: "root", pos: [0.16, 1.1, 0] },
        ],
        parts: [
          { joint: "root", shape: "cube", size: [0.5, 1.48, 0.98], offset: [-0.26, 0.74, 0], color: "slab" },
          { joint: "root", shape: "cube", size: [0.12, 1.48, 0.07], offset: [0.02, 0.74, -0.46], color: "ink" },
          { joint: "root", shape: "cube", size: [0.12, 1.48, 0.07], offset: [0.02, 0.74, 0.46], color: "ink" },
          { joint: "root", shape: "cube", size: [0.1, 0.16, 0.84], offset: [0.02, 0.715, 0], color: "hot", emissive: 0.22, channel: "seam" },
          ...[-0.29, 0, 0.29].flatMap((z, i) => [
            { joint: "root", shape: "hex", size: [0.15, 0.1, 0.15], offset: [0.12, 0.715, z], rot: [0, 0, HALF_PI], color: "lamp", emissive: 0.9, channel: `lamp${i}` },
            { joint: "root", shape: "cube", size: [0.08, 0.2, 0.2], offset: [0.07, 0.715, z], color: "ink" },
          ]),
          ...roll("low"),
          ...roll("high"),
          ...[-0.36, -0.12, 0.12, 0.36].map((z, i) => ({ joint: "root", shape: "cube", size: [0.04, 0.1, 0.2], offset: [0.0, 1.42, z], color: i % 2 ? "ink" : "stripe", emissive: i % 2 ? 0 : 0.12 })),
          { joint: "root", shape: "wedge", size: [0.3, 0.14, 0.98], offset: [0.14, 0.07, 0], color: "ink" },
        ],
      });
      return {
        instance: createRigInstance(def),
        style: style({ slab: [0.07, 0.065, 0.075], roll: [0.15, 0.14, 0.16], steel: [0.22, 0.21, 0.23], lamp: [1.0, 0.9, 0.55], stripe: [0.95, 0.7, 0.12] }, { seam: 1, lamp0: 1, lamp1: 1, lamp2: 1 }),
        shadow: 0.6,
      };
    })();

    const film = {
      length: 20.8,
      WALK: [[0, 13.0], [1.5, 13.0], [3.0, 12.2], [14.0, 3.4], [15.2, 3.0], [16.0, 2.9], [18.6, 2.9]],
      LIT: [4.6, 8.4, 12.2],
      TURN: 16.4,
      GO: 18.6,
      come(t) {
        const k = Math.max(0, t - this.GO);
        return 12.9 * (k - 0.1 * (1 - Math.exp(-k / 0.1)));
      },
      lens(t) {
        const k = Math.max(0, t - this.GO);
        // Once it comes, the lens goes back up the gallery ahead of it, and is caught.
        return through(this.WALK, t)[0] + 11 * (k - 0.12 * (1 - Math.exp(-k / 0.12)));
      },
      draw(t) {
        mood({ site: 0.07, ambient: [0.009, 0.008, 0.008], fog: 0.075, haze: [0.006, 0.004, 0.003] });
        const travel = this.come(t);
        const p = mill.instance.pose;
        const rolled = t < this.TURN ? 0 : 0.55 * (t - this.TURN) ** 2 + travel * 4;
        p.low.rz = rolled;
        p.high.rz = -rolled - 0.4;
        this.LIT.forEach((when, i) => {
          // Each lamp strikes bright, sags, and steadies.
          const struck = clamp(1 - (t - when) / 0.22, 0, 1);
          mill.style.channels[`lamp${i}`] = t < when ? 0 : 0.2 + 0.04 * Math.sin(t * 7 + i) + 1.1 * struck - 0.1 * Math.exp(-((t - when - 0.3) ** 2) * 30);
          if (t >= when) {
            light(travel + 0.4, (i - 1) * 0.29, 0.72, [0.12 + 0.9 * struck, 0.1 + 0.75 * struck, 0.06 + 0.4 * struck], 2.6);
          }
        });
        const seam = glide(t, 15.4, 16.8);
        mill.style.channels.seam = 1.3 * seam;
        const here = W(travel, 0);
        stand(mill.instance, mill.style, here.x + 0.004 * Math.sin(t * 53) * (t > this.TURN ? 1 : 0), here.y, heading());
        shade(here.x, here.y, mill.shadow, 0.7);
        light(travel + 1.1, 0, 0.75, [0.26 * seam, 0.115 * seam, 0.032 * seam], 3.8);
        // Sparks off the rolls as they start, and off both walls once it moves.
        const sparks = t > this.GO ? 12 : t > this.TURN + 0.2 ? 4 : 0;
        for (let i = 0; i < sparks; i += 1) {
          const k = (t * 3.1 + i * 0.37) % 1;
          for (const s2 of [-0.47, 0.47]) {
            const spark = W(travel + 0.05 + k * (t > this.GO ? 1.3 : 0.5), s2 * (1 - k * 0.12));
            slab(spark.x, 0.2 + ((i * 0.23) % 1) * 1.1 - k * 0.25, spark.y, 0.022, 0.022, 0.022, [1, 0.75, 0.3], 2.0 * (1 - k));
          }
        }
      },
      shot(t) {
        const f = this.lens(t);
        // It is walked, not flown: a step's rise and fall, and a little roll, while the lens moves.
        const pace = clamp((this.lens(t - 0.05) - this.lens(t + 0.05)) / 0.1 / 1.1, 0, 1);
        const stride = ((13.0 - f) / 0.62) * Math.PI;
        const run = glide(t, this.GO, this.GO + 0.3);
        return {
          eye: [f, 0.62 - 0.016 * pace * Math.abs(Math.sin(stride)) + 0.012 * run * Math.sin(t * 47), 0.04 + 0.01 * pace * Math.sin(stride)],
          at: [this.come(t) + 0.1, mix(0.6, 0.72, glide(t, 3, 14)), 0],
          roll: 0.004 * pace * Math.sin(stride) + 0.01 * run * Math.sin(t * 39),
          hand: 1,
        };
      },
    };

    // In a fight (sim/bosses/mill.js): its rolls turning as it comes, a lamp out for each it has
    // lost, and sparks off both walls.
    let rolled = 0;
    function fight(sim, boss, time, dt) {
      const own = boss.own;
      const speed = own.stun > 0 || boss.phase !== "fight" ? 0 : RC.data.bosses.MILL_RULES.speeds[3 - own.lamps];
      rolled += speed * 4 * dt + 0.6 * dt;
      const p = mill.instance.pose;
      p.low.rz = rolled;
      p.high.rz = -rolled - 0.4;
      const hit = clamp(own.body.flash / 0.14, 0, 1);
      for (let i = 0; i < 3; i += 1) {
        const lit = i < own.lamps;
        mill.style.channels[`lamp${i}`] = lit ? 0.26 + 0.04 * Math.sin(time * 7 + i) + 0.6 * hit : 0;
        if (lit) {
          light(own.f + 0.4, (i - 1) * 0.29, 0.72, [0.14 + 0.5 * hit, 0.11 + 0.4 * hit, 0.06 + 0.2 * hit], 2.6);
        }
      }
      mill.style.channels.seam = 1.3;
      const here = W(own.f, 0);
      stand(mill.instance, mill.style, here.x + 0.004 * Math.sin(time * 53), here.y, heading());
      shade(here.x, here.y, mill.shadow, 0.7);
      light(own.f + 1.1, 0, 0.75, [0.26, 0.115, 0.032], 3.8);
      for (let i = 0; i < (speed > 0 ? 12 : 3); i += 1) {
        const k = (time * 3.1 + i * 0.37) % 1;
        for (const s2 of [-0.47, 0.47]) {
          const spark = W(own.f + 0.05 + k * 1.3, s2 * (1 - k * 0.12));
          slab(spark.x, 0.2 + ((i * 0.23) % 1) * 1.1 - k * 0.25, spark.y, 0.022, 0.022, 0.022, [1, 0.75, 0.3], 2.0 * (1 - k));
        }
      }
    }

    // In the Archive (render/showcase.js): its rolls turning, its three lamps lit.
    const portrait = {
      height: 1.6,
      shadow: mill.shadow,
      pieces: [[mill.instance, mill.style]],
      pose(time) {
        mill.instance.pose.low.rz = time * 1.4;
        mill.instance.pose.high.rz = -time * 1.4 - 0.4;
        for (let i = 0; i < 3; i += 1) {
          mill.style.channels[`lamp${i}`] = 0.3;
        }
        mill.style.channels.seam = 1.3;
      },
    };

    return { model: mill, film, fight, portrait };
  };
})();
