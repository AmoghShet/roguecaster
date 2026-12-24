(function () {
  "use strict";
  const RC = globalThis.RC;

  // The Black Heat: its model, and its film as the owner approved it. Both are drawn with the stage
  // kit (render/stage.js), on the stage of its own ground. How it is drawn in a fight is added
  // below the film.
  RC.render.bossParts = RC.render.bossParts || {};
  RC.render.bossParts.blackheat = function (kit) {
    const {
      stage, W, heading, at, way, side, ease, mix, clamp, INK, IRON, STEEL, BONE, EMBER, TEAL, PALE, WALL, style, ring,
      stand, slab, shade, outline, line, light, lamp, beam, dart, take, jolt, shaken, mood, drift, glide, settle, through, wander, ripple,
      mat4, SHAPES, HALF_PI, TAU, defineRig, createRigInstance, updateRig, emitRig, renderer,
    } = kit;
    const blackheat = (() => {
      const PLATES = [0.45, 0, -0.45].flatMap((x) => [-0.31, 0, 0.31].map((z) => [x, z]));
      const LEGS = [0.45, 0, -0.45].flatMap((x) => [-1, 1].map((z) => [x, z]));
      const def = defineRig({
        joints: [
          { name: "root", pos: [0, 0, 0] },
          { name: "body", parent: "root", pos: [0, 0.4, 0] },
          ...LEGS.map(([x, z], i) => ({ name: `leg${i}`, parent: "body", pos: [x, -0.02, z * 0.5] })),
        ],
        parts: [
          { joint: "body", shape: "cube", size: [1.36, 0.34, 0.9], color: "ink" },
          { joint: "body", shape: "wedge", size: [0.5, 0.38, 0.84], offset: [0.92, 0.0, 0], color: "ink" },
          { joint: "body", shape: "wedge", size: [0.44, 0.36, 0.78], offset: [-0.9, 0.0, 0], rot: [0, Math.PI, 0], color: "ink" },
          { joint: "body", shape: "cube", size: [0.2, 0.12, 0.5], offset: [1.14, -0.09, 0], color: "iron" },
          ...[-0.17, 0.17].map((z) => ({ joint: "body", shape: "spike", size: [0.09, 0.34, 0.09], offset: [1.36, -0.1, z], rot: [0, 0, -HALF_PI], color: "iron" })),
          ...[0.5, 0.25, 0, -0.25, -0.5].map((x) => ({ joint: "body", shape: "spike", size: [0.07, 0.24, 0.16], offset: [x, 0.36, 0], color: "iron" })),
          ...PLATES.map(([x, z], i) => ({ joint: "body", shape: "cube", size: [0.42, 0.06, 0.4], offset: [x, z === 0 ? 0.2 : 0.06, z * 1.55], rot: [Math.sign(z) * 1.05, 0, 0], color: `scale${i}`, emissive: 1, channel: `scar${i}` })),
          // What shows before it strikes: the whole of it heats from underneath and along the spine.
          { joint: "body", shape: "cube", size: [1.2, 0.03, 0.74], offset: [0, -0.185, 0], color: "vein", emissive: 1.5, channel: "heat" },
          { joint: "body", shape: "cube", size: [1.5, 0.03, 0.05], offset: [0, 0.245, 0], color: "vein", emissive: 1.5, channel: "heat" },
          { joint: "body", shape: "cube", size: [1.3, 0.03, 0.03], offset: [0, 0.13, -0.3], color: "vein", emissive: 1.5, channel: "heat" },
          { joint: "body", shape: "cube", size: [1.3, 0.03, 0.03], offset: [0, 0.13, 0.3], color: "vein", emissive: 1.5, channel: "heat" },
          { joint: "body", shape: "cube", size: [0.03, 0.06, 0.36], offset: [1.25, -0.07, 0], color: "vein", emissive: 1.6, channel: "heat" },
          ...LEGS.flatMap(([, z], i) => [
            { joint: `leg${i}`, shape: "cube", size: [0.09, 0.09, 0.62], offset: [0, 0.17, z * 0.27], rot: [-z * 0.6, 0, 0], color: "iron" },
            { joint: `leg${i}`, shape: "cube", size: [0.13, 0.13, 0.13], offset: [0, 0.34, z * 0.52], color: "ink" },
            { joint: `leg${i}`, shape: "spike", size: [0.11, 0.74, 0.11], offset: [0, -0.03, z * 0.54], rot: [Math.PI, 0, 0], color: "iron" },
          ]),
        ],
      });
      const colors = { vein: INK };
      const channels = { heat: 0 };
      PLATES.forEach((_, i) => {
        colors[`scale${i}`] = IRON;
        channels[`scar${i}`] = 0;
      });
      return { instance: createRigInstance(def), style: style(colors, channels), shadow: 0.9, PLATES, LEGS };
    })();

    const film = {
      length: 9.4,
      LENS: -6.6,
      LAMPS: [[9, 1.0], [6, 1.6], [3, 2.15], [0, 2.6], [-3, 3.0]],
      SEEN: [{ f: 1.6, s: -0.3, heat: 0.7 }, { f: -2.2, s: 0.45, heat: 0.85 }, { f: -4.45, s: 0, heat: 1 }],
      // When the picture blinks to black. Each is a moment the draft showed it jump.
      BLINKS: [3.3, 5.2, 6.8],
      // How far open the picture is: shut for a tenth of a second round each blink.
      open(t) {
        return this.BLINKS.reduce((least, when) => Math.min(least, clamp((Math.abs(t - when) - 0.05) / 0.07, 0, 1)), 1);
      },
      it(t) {
        if (t < 3.3) {
          const keys = [[0, 13], [1.0, 9], [1.6, 6], [2.15, 3], [2.6, 0], [3.0, -3], [3.3, -3]];
          const i = Math.max(1, keys.findIndex((key) => t <= key[0]));
          const k = (t - keys[i - 1][0]) / (keys[i][0] - keys[i - 1][0]);
          return { f: mix(keys[i - 1][1], keys[i][1], k), s: 0, moving: 1 };
        }
        const now = this.SEEN[t < this.BLINKS[1] ? 0 : t < this.BLINKS[2] ? 1 : 2];
        return { f: now.f, s: now.s, moving: 0 };
      },
      heat(t) {
        // Its heat comes up at the first place as the draft had it, and stays up until the
        // blink; at the second it is up when the picture opens; at the third it is a dull
        // thing right in front of the lens, and then comes up slowly, as the draft had it.
        return t < this.BLINKS[1] ? this.SEEN[0].heat * ease(t, 3.9, 4.35) : t < this.BLINKS[2] ? this.SEEN[1].heat : Math.max(0.14, ease(t, 7.1, 8.6));
      },
      draw(t) {
        // Once the last lamp is out the hall is darker than the draft's, so that it is seen by its own heat and nothing else.
        const dark = 1 - 0.75 * ease(t, 3.0, 3.5);
        mood({ site: 0.02 * dark, ambient: [0.008 * dark, 0.008 * dark, 0.012 * dark], fog: 0.07, haze: [0.003 * dark, 0.003 * dark, 0.005 * dark], exposure: 1.2 * this.open(t) });
        for (const [f, dies] of this.LAMPS) {
          const stutter = t > dies - 0.3 && t < dies ? (Math.sin(t * 83 + f) > -0.2 ? 0.9 : 0.12) : 1;
          const level = t < dies ? stutter : 0;
          const red = t < dies ? 0 : clamp(1 - (t - dies) / 0.5, 0, 1);
          const here = W(f, 0);
          slab(here.x, 1.475, here.y, 0.36, 0.04, 0.36, [mix(0.5, 1, level), mix(0.12, 0.9, level), mix(0.04, 0.7, level)], 1.1 * level + 0.45 * red);
          if (level + red > 0) {
            light(f, 0, 1.2, [2.3 * level + 0.7 * red, 1.8 * level + 0.14 * red, 1.2 * level], 6.5);
          }
        }
        const it = this.it(t);
        const heat = this.heat(t);
        const lunge = ease(t, 8.72, 8.9);
        blackheat.PLATES.forEach((_, i) => {
          const glow = heat * (0.42 + 0.12 * Math.sin(t * 5 + i * 1.7));
          blackheat.style.colors[`scale${i}`] = [mix(IRON[0], 0.9, glow), mix(IRON[1], 0.3, glow), mix(IRON[2], 0.07, glow)];
          blackheat.style.channels[`scar${i}`] = 0.55 * glow;
        });
        blackheat.style.channels.heat = 0.6 * heat;
        blackheat.style.colors.vein = [mix(INK[0], EMBER[0], heat), mix(INK[1], EMBER[1], heat), mix(INK[2], EMBER[2], heat)];
        const p = blackheat.instance.pose;
        blackheat.LEGS.forEach(([, z], i) => {
          p[`leg${i}`].ry = 0.32 * Math.sin(t * 13 + (i % 3) * 2.1) * z * it.moving;
        });
        p.body.ty = -0.08 * heat + 0.02 * Math.sin(t * 2.2);
        const here = W(it.f - 1.6 * lunge, it.s);
        stand(blackheat.instance, blackheat.style, here.x, here.y, stage.facing + Math.PI);
        if (heat > 0.02) {
          light(it.f - 0.2, it.s, 0.16, [2.6 * heat * heat, 0.62 * heat * heat, 0.1 * heat], 2.6 + 3.4 * heat);
          drift(it.f, it.s, 1.1, 0.9, 16, [1, 0.35, 0.08], 0.7 * heat, t, 0.2);
        }
      },
      shot(t) {
        return shaken({ eye: [mix(this.LENS - 0.7, this.LENS, ease(t, 0, 3.4)), 0.3, 0], at: [3, 0.42 + 0.12 * ease(t, 7.1, 8.6), 0], lens: 1 - 0.14 * ease(t, 6.9, 8.6) }, jolt(t, 8.74, 0.03));
      },
    };

    // In a fight (sim/bosses/blackheat.js): black in the dark, a plate glowing where it was hit,
    // all of it heating before it runs, and the line it will run on the floor.
    const RULES = RC.data.bosses.BLACKHEAT_RULES;
    const HOT = [0.9, 0.3, 0.07];
    const scars = blackheat.PLATES.map(() => 0);
    let scarred = -Infinity;
    function fight(sim, boss, time, dt) {
      const own = boss.own;
      const { body } = own;
      // Each hit leaves a plate glowing where it struck.
      if (boss.hitAt !== scarred) {
        scarred = boss.hitAt;
        if (Number.isFinite(scarred)) {
          scars[Math.floor(time * 97) % scars.length] = 1;
        }
      }
      blackheat.style.flash = 0.6 * kit.hit;
      const heat = own.heat;
      blackheat.PLATES.forEach((_, i) => {
        scars[i] = Math.max(0, scars[i] - dt / 3);
        const glow = Math.max(heat * (0.42 + 0.12 * Math.sin(time * 5 + i * 1.7)), scars[i] * 0.8);
        blackheat.style.colors[`scale${i}`] = [mix(IRON[0], HOT[0], glow), mix(IRON[1], HOT[1], glow), mix(IRON[2], HOT[2], glow)];
        blackheat.style.channels[`scar${i}`] = 0.55 * glow;
      });
      blackheat.style.channels.heat = 0.6 * heat;
      blackheat.style.colors.vein = [mix(INK[0], EMBER[0], heat), mix(INK[1], EMBER[1], heat), mix(INK[2], EMBER[2], heat)];
      const p = blackheat.instance.pose;
      const moving = own.mode === "stalk" || own.mode === "cold" || own.mode === "lunge" ? 1 : 0;
      blackheat.LEGS.forEach(([, z], i) => {
        p[`leg${i}`].ry = 0.32 * Math.sin(time * (own.mode === "stalk" ? 9 : 16) + (i % 3) * 2.1) * z * moving;
      });
      p.body.ty = -0.08 * heat + 0.02 * Math.sin(time * 2.2);
      p.body.rz = own.mode === "rear" ? 0.3 * clamp(own.clock / RULES.swipe.warn, 0, 1) : own.mode === "swiped" ? 0.3 * (1 - clamp(own.clock / 0.2, 0, 1)) : 0;
      stand(blackheat.instance, blackheat.style, body.x, body.y, own.angle);
      shade(body.x, body.y, blackheat.shadow, 0.5);
      if (heat > 0.02) {
        lamp(body.x, 0.16, body.y, [2.6 * heat * heat, 0.62 * heat * heat, 0.1 * heat], 2.6 + 3.4 * heat);
      }
      if (own.line) {
        const { x, y, angle, length } = own.line;
        line(x, 0.014, y, x + Math.cos(angle) * length, 0.014, y + Math.sin(angle) * length, 0.08, EMBER, 0.12 + 0.6 * heat);
      }
    }

    // Dying (sim/bosses.js): every plate of it goes white-hot at once, and they go out one after
    // another from its head back as it shudders and its legs give; cold and black, it goes down
    // into the floor. The lamps come back when it is gone.
    const LENGTH = RC.data.bosses.BOSSES.blackheat.death;
    function death(sim, boss, t, time) {
      const own = boss.own;
      const { body } = own;
      const flare = clamp(1 - t / 0.5, 0, 1);
      const cool = glide(t, 0.6, 2.5);
      const give = glide(t, 1.6, 2.7);
      const gone = glide(t, LENGTH - 1.0, LENGTH);
      const count = blackheat.PLATES.length;
      blackheat.PLATES.forEach((_, i) => {
        const out = clamp(cool * (count + 1) - i, 0, 1);
        const glow = (0.9 + 0.6 * flare) * (1 - out) * (0.8 + 0.2 * Math.sin(time * 31 + i * 2.3));
        const k = Math.min(1, glow);
        blackheat.style.colors[`scale${i}`] = [mix(IRON[0], HOT[0], k), mix(IRON[1], HOT[1], k), mix(IRON[2], HOT[2], k)];
        blackheat.style.channels[`scar${i}`] = 1.3 * glow;
      });
      const heat = (1 - cool) * (0.7 + 0.3 * Math.sin(time * 23));
      blackheat.style.channels.heat = 1.5 * heat;
      blackheat.style.colors.vein = [mix(INK[0], EMBER[0], heat), mix(INK[1], EMBER[1], heat), mix(INK[2], EMBER[2], heat)];
      blackheat.style.flash = 0.85 * clamp(1 - t / 0.22, 0, 1) * renderer.look.flashes;
      const p = blackheat.instance.pose;
      blackheat.LEGS.forEach(([, z], i) => {
        p[`leg${i}`].ry = 0.3 * Math.sin(time * 31 + i * 2.1) * (1 - cool) + z * 0.55 * give * (i % 2 ? 1 : 0.6);
      });
      p.body.ty = -0.04 - 0.26 * give;
      p.body.rz = 0.1 * Math.sin(t * 13) * (1 - cool) + 0.08 * give;
      stand(blackheat.instance, blackheat.style, body.x, body.y, own.angle, -0.75 * gone);
      shade(body.x, body.y, blackheat.shadow, 0.5 * (1 - gone));
      lamp(body.x, 0.3, body.y, [3.4 * heat + 1.2 * flare, 0.9 * heat + 0.8 * flare, 0.14 * heat + 0.4 * flare], 3 + 4 * heat);
      if (kit.crossed(0.02)) {
        kit.sparks(body.x, 0.5, body.y, [1, 0.9, 0.65], 44, 4.4);
        kit.flash(body.x, 0.6, body.y, [3.6, 2.0, 0.8], 8, 0.4);
      }
      for (const when of [0.8, 1.25, 1.7, 2.15]) {
        if (kit.crossed(when)) {
          const [px, pz] = blackheat.PLATES[Math.floor(when * 4) % count];
          const cos = Math.cos(own.angle);
          const sin = Math.sin(own.angle);
          kit.sparks(body.x + cos * px - sin * pz, 0.55, body.y + sin * px + cos * pz, [1, 0.5, 0.12], 14, 2.6);
          kit.shake(0.12, 0.45);
        }
      }
      if (kit.crossed(LENGTH - 1.0)) {
        kit.motes(body.x, 0.1, body.y, 0.7, [0.9, 0.35, 0.08], 30, 1.1);
      }
    }

    // In the Archive (render/showcase.js): half hot, so that it can be seen at all.
    const portrait = {
      // Wider than it is tall: sized to its span, not its back.
      height: 2.5,
      shadow: blackheat.shadow * 0.5,
      pieces: [[blackheat.instance, blackheat.style]],
      pose(time) {
        blackheat.PLATES.forEach((_, i) => {
          const glow = 0.3 + 0.12 * Math.sin(time * 2 + i * 1.7);
          blackheat.style.colors[`scale${i}`] = [mix(IRON[0], 0.9, glow), mix(IRON[1], 0.3, glow), mix(IRON[2], 0.07, glow)];
          blackheat.style.channels[`scar${i}`] = 0.5 * glow;
        });
        blackheat.style.channels.heat = 0.35;
        blackheat.style.colors.vein = [mix(INK[0], EMBER[0], 0.6), mix(INK[1], EMBER[1], 0.6), mix(INK[2], EMBER[2], 0.6)];
      },
    };

    return { model: blackheat, film, fight, death, portrait };
  };
})();
