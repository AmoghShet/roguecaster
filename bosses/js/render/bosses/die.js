(function () {
  "use strict";
  const RC = globalThis.RC;

  // The Die: its model, and its film as the owner approved it. Both are drawn with the stage
  // kit (render/stage.js), on the stage of its own ground. How it is drawn in a fight is added
  // below the film.
  RC.render.bossParts = RC.render.bossParts || {};
  RC.render.bossParts.die = function (kit) {
    const {
      stage, W, heading, at, way, side, ease, mix, clamp, INK, IRON, STEEL, BONE, EMBER, TEAL, PALE, WALL, style, ring,
      stand, slab, shade, outline, line, light, lamp, beam, dart, take, jolt, shaken, mood, drift, glide, settle, through, wander, ripple,
      mat4, SHAPES, HALF_PI, TAU, defineRig, createRigInstance, updateRig, emitRig, renderer,
    } = kit;
    const die = (() => {
      const def = defineRig({
        joints: [
          { name: "root", pos: [0, 0, 0] },
          { name: "body", parent: "root", pos: [0, 0.2, 0] },
          { name: "press", parent: "body", pos: [-0.05, 0.86, 0] },
          { name: "halfL", parent: "body", pos: [0.52, 0.3, -0.44] },
          { name: "halfR", parent: "body", pos: [0.52, 0.3, 0.44] },
        ],
        parts: [
          ...[[0.36, -0.52], [0.36, 0.52], [-0.4, -0.52], [-0.4, 0.52]].map(([x, z]) => ({ joint: "root", shape: "cube", size: [0.36, 0.2, 0.3], offset: [x, 0.1, z], color: "ink" })),
          ...[[0.36, -0.52], [0.36, 0.52], [-0.4, -0.52], [-0.4, 0.52]].map(([x, z]) => ({ joint: "root", shape: "wedge", size: [0.16, 0.2, 0.3], offset: [x + 0.26, 0.1, z], color: "iron" })),
          { joint: "body", shape: "cube", size: [1.0, 0.56, 1.26], offset: [-0.06, 0.28, 0], color: "slab" },
          { joint: "body", shape: "cube", size: [1.02, 0.05, 1.28], offset: [-0.06, 0.57, 0], color: "trim" },
          { joint: "body", shape: "cube", size: [0.12, 0.62, 1.0], offset: [0.46, 0.3, 0], color: "ink" },
          { joint: "body", shape: "cube", size: [0.06, 0.4, 0.5], offset: [0.53, 0.3, 0], color: "hot", emissive: 0.3, channel: "mould" },
          { joint: "body", shape: "cube", size: [0.2, 0.07, 1.04], offset: [0.5, 0.62, 0], color: "trim" },
          { joint: "body", shape: "wedge", size: [0.3, 0.1, 1.04], offset: [0.62, 0.02, 0], color: "iron" },
          { joint: "halfL", shape: "cube", size: [0.34, 0.5, 0.3], color: "block" },
          { joint: "halfL", shape: "cube", size: [0.35, 0.04, 0.31], offset: [0, 0.16, 0], color: "hot", emissive: 0.16, channel: "seam" },
          { joint: "halfR", shape: "cube", size: [0.34, 0.5, 0.3], color: "block" },
          { joint: "halfR", shape: "cube", size: [0.35, 0.04, 0.31], offset: [0, 0.16, 0], color: "hot", emissive: 0.16, channel: "seam" },
          { joint: "body", shape: "hex", size: [0.12, 0.62, 0.12], offset: [-0.05, 0.88, -0.46], color: "steel" },
          { joint: "body", shape: "hex", size: [0.12, 0.62, 0.12], offset: [-0.05, 0.88, 0.46], color: "steel" },
          { joint: "press", shape: "cube", size: [0.6, 0.26, 1.1], offset: [0, 0.12, 0], color: "slab" },
          { joint: "press", shape: "cube", size: [0.62, 0.04, 1.12], offset: [0, -0.02, 0], color: "hot", emissive: 0.16, channel: "seam" },
          { joint: "press", shape: "cube", size: [0.2, 0.05, 0.6], offset: [0.31, 0.16, 0], color: "eye", emissive: 0.35, channel: "eye" },
          { joint: "body", shape: "hex", size: [0.34, 0.5, 0.34], offset: [-0.6, 0.38, -0.3], color: "iron" },
          { joint: "body", shape: "hex", size: [0.34, 0.5, 0.34], offset: [-0.6, 0.38, 0.3], color: "iron" },
          { joint: "body", shape: "hex", size: [0.26, 0.03, 0.26], offset: [-0.6, 0.64, -0.3], color: "hot", emissive: 0.35, channel: "seam" },
          { joint: "body", shape: "hex", size: [0.26, 0.03, 0.26], offset: [-0.6, 0.64, 0.3], color: "hot", emissive: 0.35, channel: "seam" },
          { joint: "body", shape: "cube", size: [0.9, 0.03, 0.03], offset: [-0.06, 0.2, -0.64], color: "eye", emissive: 0.25, channel: "eye" },
          { joint: "body", shape: "cube", size: [0.9, 0.03, 0.03], offset: [-0.06, 0.2, 0.64], color: "eye", emissive: 0.25, channel: "eye" },
        ],
      });
      return {
        instance: createRigInstance(def),
        style: style({ slab: [0.2, 0.19, 0.2], block: [0.28, 0.26, 0.27], trim: [0.5, 0.4, 0.16], eye: [1.0, 0.86, 0.4] }, { mould: 1, seam: 1, eye: 1 }),
        shadow: 0.95,
      };
    })();

    const film = {
      length: 8.5,
      LENS: 7,
      // When the pair of blocks at f = 1, 2, 3 ... starts up out of the floor.
      RISE: [2.2, 3.0, 3.7, 4.3, 4.8, 5.2],
      UP: 0.28,
      EYES: 5.8,
      LINE: 6.4,
      SLAM: 7.2,
      POUR: 7.25,
      PACE: 8,
      // How far down the channel the metal has run.
      front(t) {
        return 0.75 + this.PACE * (t - this.POUR);
      },
      draw(t) {
        const front = this.front(t);
        mood({ site: 0.1, ambient: [0.011, 0.009, 0.008], fog: 0.085, haze: [0.02, 0.011, 0.005], exposure: 1.15 + 1.1 * ease(front, 3.2, 5.9) });
        const slam = ease(t, this.SLAM - 0.07, this.SLAM) - ease(t, this.SLAM + 0.1, this.SLAM + 0.8);
        const p = die.instance.pose;
        p.press.ty = 0.16 * glide(t, 5.6, 6.7) * (1 - ease(t, this.SLAM - 0.07, this.SLAM)) - 0.2 * slam;
        const parted = glide(t, 0.6, 1.9);
        p.halfL.tz = -0.16 * parted;
        p.halfR.tz = 0.16 * parted;
        const pouring = t > this.POUR ? 1 : 0;
        die.style.channels.mould = 0.04 + 1.1 * glide(t, 0.3, 2.1) + 0.5 * pouring;
        die.style.channels.seam = 0.25 * glide(t, 0.6, 2.0) + 5 * slam;
        die.style.channels.eye = 1.1 * glide(t, this.EYES, this.EYES + 0.5);
        stand(die.instance, die.style, at.x, at.y, heading());
        shade(at.x, at.y, die.shadow, 0.65);
        // Bars across the mouth of the mould, so that the heat shows between them.
        for (const across of [-0.17, 0, 0.17]) {
          const bar = W(0.585, across);
          slab(bar.x, 0.5, bar.y, 0.025, 0.42, 0.06, INK, 0);
        }
        const glow = die.style.channels.mould;
        light(1.2, 0, 0.6, [0.4 * glow + 6 * slam, 0.16 * glow + 4 * slam, 0.03 * glow + 1.4 * slam], 4.2);
        // A furnace light behind it: it stands dark against it.
        light(-1.8, 0, 0.9, [0.55, 0.22, 0.05], 5);
        if (t > this.EYES) {
          const seen = glide(t, this.EYES, this.EYES + 0.5);
          light(0.9, 0, 1.0, [0.5 * seen, 0.42 * seen, 0.18 * seen], 2.6);
        }
        drift(0.5, 0, 1.2, 1.3, 22, [1, 0.6, 0.18], 0.75 * glide(t, 0.6, 2.2), t, 0.14);
        // The walls of the channel: a mark on the floor, and then the block, hard up into the roof.
        this.RISE.forEach((when, k) => {
          const f = k + 1;
          const up = clamp((t - when) / this.UP, 0, 1);
          const tall = 1.5 * up ** 1.6;
          const marked = ease(t, when - 0.45, when - 0.1);
          const age = t - when - this.UP;
          for (const side of [-1, 1]) {
            const cell = W(f, side);
            if (up < 1) {
              outline(cell.x, cell.y, 0.94, EMBER, 0.55 * marked);
            }
            if (tall > 0.01) {
              slab(cell.x, tall / 2, cell.y, 0.98, tall, 0.98, WALL, 0);
              slab(cell.x, tall + 0.012, cell.y, 1.0, 0.02, 1.0, [0.3, 0.25, 0.12], 0);
              slab(cell.x, 0.02, cell.y, 1.05, 0.03, 1.05, EMBER, 0.9 * clamp(1 - age / 1.6, 0, 1));
            }
          }
          const hot = marked * clamp(1 - age / 1.4, 0, 1);
          if (hot > 0.02) {
            light(f, 0, 0.25, [1.5 * hot, 0.6 * hot, 0.13 * hot], 3.2);
          }
          // What it knocks off the roof where it strikes. Only the far ones: near the lens a
          // speck is a square.
          if (f <= 4 && age > 0 && age < 0.6) {
            for (let n = 0; n < 12; n += 1) {
              const fall = age * (0.7 + 0.5 * ((n * 0.37) % 1));
              const speck = W(f - 0.45 + ((n * 0.618) % 1) * 0.9, (n % 2 ? 1 : -1) * (0.52 - 0.3 * fall * ((n * 0.21) % 1)));
              slab(speck.x, 1.47 - 3.2 * fall * fall, speck.y, 0.012, 0.012, 0.012, [1, 0.7, 0.3], 1.2 * (1 - age / 0.6));
            }
          }
        });
        // The line the metal will take, drawn thin down the channel before it.
        if (t > this.LINE && front < this.LENS + 1) {
          const from = W(0.8, 0);
          const to = W(mix(0.8, this.LENS + 0.6, ease(t, this.LINE, this.LINE + 0.5)), 0);
          line(from.x, 0.014, from.y, to.x, 0.014, to.y, 0.022, [1, 0.6, 0.2], 0.5);
        }
        if (t > this.POUR) {
          const lip = W(0.62, 0);
          const foot = W(1.25, 0);
          beam(lip.x, 0.38, lip.y, foot.x, 0.03, foot.y, 0.07, [1, 0.88, 0.55], 1.6, 0.16);
          const head = Math.min(front, this.LENS + 0.8);
          const from = W(0.9, 0);
          const to = W(head, 0);
          const flick = 0.9 + 0.1 * Math.sin(t * 31);
          line(from.x, 0.022, from.y, to.x, 0.022, to.y, 0.16, [1, 0.9, 0.55], 2.2 * flick, 0.014);
          line(from.x, 0.016, from.y, to.x, 0.016, to.y, 0.5, [1, 0.45, 0.1], 0.32 * flick, 0.01);
          slab(to.x, 0.03, to.y, 0.3, 0.05, 0.24, [1, 0.95, 0.7], 2.4);
          // What spits off it.
          for (let f = 1; f < head; f += 1) {
            for (let k = 0; k < 2; k += 1) {
              const hop = (t * (1.7 + k * 0.6) + f * 0.37 + k * 0.5) % 1;
              const spark = W(f - 0.4 + ((f * 7 + k * 3) % 8) * 0.1, 0.25 * Math.sin(f * 3 + k * 2) * hop);
              slab(spark.x, 0.03 + 0.5 * hop * (1 - hop), spark.y, 0.014, 0.014, 0.014, [1, 0.75, 0.3], 1.5 * (1 - hop));
            }
          }
          // The light it brings down the channel with it, on the walls from below.
          light(head - 0.3, 0, 0.3, [2.6, 1.1, 0.24], 4.6);
          for (const f of [1.5, 3.5, 5.5]) {
            if (f < head - 1) {
              light(f, 0, 0.3, [2.0, 0.85, 0.18], 4.2);
            }
          }
        }
      },
      shot(t) {
        const knocks = this.RISE.reduce((sum, when, k) => sum + jolt(t, when + this.UP, 0.007 + 0.0055 * k * (1 + 0.15 * k)), 0);
        const dread = 0.004 * ease(t, this.POUR, this.POUR + 0.7) * Math.sin(t * 57);
        return shaken({ eye: [this.LENS, 0.36, 0], at: [0, 0.62, 0], lens: 0.75 }, knocks + jolt(t, this.SLAM, 0.03) + dread);
      },
    };

    // In a fight (sim/bosses/die.js): the marks, the blocks up out of them, the thin line, the
    // metal, the strips still burning, and its mould open while it can be hurt.
    const RULES = RC.data.bosses.DIE_RULES;
    const HOT = [1, 0.9, 0.55];
    // A block stands as tall as a wall, in either view.
    const TALL = RC.render.worldmesh.WALL_HEIGHT;
    const LOW = 0.42;
    const { OVERHEAD_RULES } = RC.data.v3;
    // How much of its height each block shows, by block: from overhead, one that stands between
    // the lens and the frame is let down, as a wall there is cut open, so the frame is never hidden.
    const shown = new WeakMap();
    function blocks(sim, dt) {
      const { state } = sim;
      const { player } = state;
      const lookX = Math.cos(OVERHEAD_RULES.yaw);
      const lookY = Math.sin(OVERHEAD_RULES.yaw);
      for (const block of state.blocks) {
        const dx = player.x - (block.x + 0.5);
        const dy = player.y - (block.y + 0.5);
        const behind = dx * lookX + dy * lookY;
        const hides = sim.overhead && behind > 0.2 && behind < 2.7 && Math.abs(dx * lookY - dy * lookX) < 1.05;
        const want = hides ? LOW / TALL : 1;
        const had = shown.has(block) ? shown.get(block) : 1;
        const share = had + clamp(want - had, -dt * 6, dt * 6);
        shown.set(block, share);
        const up = clamp((state.time - block.up) / RULES.rise, 0, 1) ** 1.6;
        const down = block.down === null ? 0 : clamp((state.time - block.down) / block.sink, 0, 1);
        const tall = TALL * share * up * (1 - down);
        if (tall > 0.01) {
          slab(block.x + 0.5, tall / 2, block.y + 0.5, 0.98, tall, 0.98, WALL, 0);
          slab(block.x + 0.5, tall + 0.012, block.y + 0.5, 1.0, 0.02, 1.0, [0.3, 0.25, 0.12], 0);
          slab(block.x + 0.5, 0.02, block.y + 0.5, 1.05, 0.03, 1.05, EMBER, 0.9 * clamp(1 - (state.time - block.up - RULES.rise) / 1.6, 0, 1));
        }
      }
    }

    function fight(sim, boss, time, dt) {
      const { state } = sim;
      const own = boss.own;
      const { body } = own;
      const open = RC.sim.bosses.die.open(boss) ? 1 : 0;
      const p = die.instance.pose;
      const slam = own.mode === "pour" ? clamp(1 - own.clock / 0.5, 0, 1) : 0;
      p.press.ty = own.mode === "warn" ? 0.16 * ease(own.clock, 0, RULES.warn) : -0.2 * slam;
      p.halfL.tz = -0.16 * open;
      p.halfR.tz = 0.16 * open;
      die.style.channels.mould = 0.12 + 1.2 * open + (own.mode === "warn" ? 0.6 * ease(own.clock, 0, RULES.warn) : 0);
      die.style.channels.seam = 0.25 + 5 * slam;
      die.style.channels.eye = 1.1;
      die.style.flash = 0.6 * kit.hit;
      stand(die.instance, die.style, body.x, body.y, own.angle);
      shade(body.x, body.y, die.shadow, 0.65);
      const cos = Math.cos(own.angle);
      const sin = Math.sin(own.angle);
      for (const across of [-0.17, 0, 0.17]) {
        slab(body.x + cos * 0.585 - sin * across, 0.5, body.y + sin * 0.585 + cos * across, 0.025, 0.42, 0.06, INK, 0, -own.angle);
      }
      const glow = die.style.channels.mould;
      lamp(body.x + cos * 1.2, 0.6, body.y + sin * 1.2, [0.4 * glow + 6 * slam, 0.16 * glow + 4 * slam, 0.03 * glow + 1.4 * slam], 4.2);
      lamp(body.x + cos * 0.9, 1.0, body.y + sin * 0.9, [0.5, 0.42, 0.18], 2.6);
      // Marks, then the blocks that come up out of them. A mark is on the floor, where an eye in
      // the hall is not looking: so from each a post of light stands at every corner, as tall as
      // the block will be by the time it comes, with a rim joining their heads.
      const marked = own.mode === "mark" ? ease(own.clock, 0, RULES.mark * 0.6) : 0;
      const grown = own.mode === "mark" ? clamp(own.clock / RULES.mark, 0, 1) : 0;
      for (const mark of own.marks) {
        const x = mark.x + 0.5;
        const z = mark.y + 0.5;
        const pulse = 0.75 + 0.25 * Math.sin(time * 26);
        outline(x, z, 0.94, EMBER, 0.6 * marked * pulse);
        slab(x, 0.012, z, 0.9, 0.008, 0.9, EMBER, 0.16 * marked);
        const tall = TALL * (0.25 + 0.75 * grown);
        for (const [qx, qz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) {
          slab(x + qx * 0.46, tall / 2, z + qz * 0.46, 0.035, tall, 0.035, EMBER, 0.4 * marked * pulse);
        }
        for (const [qx, qz, sx, sz] of [[0, -1, 0.94, 0.03], [0, 1, 0.94, 0.03], [-1, 0, 0.03, 0.94], [1, 0, 0.03, 0.94]]) {
          slab(x + qx * 0.46, tall, z + qz * 0.46, sx, 0.03, sz, EMBER, 0.35 * marked * pulse);
        }
      }
      blocks(sim, dt);
      const run = (strip, length, heat) => {
        const to = { x: strip.x + Math.cos(strip.angle) * length, y: strip.y + Math.sin(strip.angle) * length };
        const flick = 0.9 + 0.1 * Math.sin(time * 31);
        line(strip.x, 0.022, strip.y, to.x, 0.022, to.y, 0.16, [1, mix(0.3, 0.9, heat), mix(0.04, 0.55, heat)], 2.2 * heat * flick, 0.014);
        line(strip.x, 0.016, strip.y, to.x, 0.016, to.y, RULES.pour.width * 2, [1, 0.45, 0.1], 0.32 * (0.4 + 0.6 * heat) * flick, 0.01);
        return to;
      };
      for (const strip of own.strips) {
        run(strip, strip.length, 0.25 + 0.5 * clamp((strip.until - state.time) / RULES.strip, 0, 1));
      }
      if (own.mode === "warn") {
        const { x, y, angle, length } = own.line;
        line(x, 0.014, y, x + Math.cos(angle) * length, 0.014, y + Math.sin(angle) * length, 0.022, [1, 0.6, 0.2], 0.3 + 0.4 * ease(own.clock, 0, RULES.warn));
      }
      if (own.mode === "pour") {
        const head = run(own.line, own.front, 1);
        beam(body.x + cos * 0.62, 0.38, body.y + sin * 0.62, own.line.x + cos * 0.5, 0.03, own.line.y + sin * 0.5, 0.07, HOT, 1.6, 0.16);
        slab(head.x, 0.03, head.y, 0.3, 0.05, 0.24, [1, 0.95, 0.7], 2.4, -own.line.angle);
        lamp(head.x, 0.3, head.y, [2.6, 1.1, 0.24], 4.6);
      }
    }

    // Dying (sim/bosses.js): its mould is thrown open and stays open, the metal in it runs out
    // over the floor round it, and it goes down into its own pour, which cools and closes.
    const LENGTH = RC.data.bosses.BOSSES.die.death;
    function death(sim, boss, t, time, dt) {
      const own = boss.own;
      const { body } = own;
      const burst = clamp(1 - t / 0.5, 0, 1);
      const melt = glide(t, 0.3, 1.8);
      const sink = glide(t, 1.7, LENGTH - 0.3);
      const cold = glide(t, LENGTH - 1.1, LENGTH);
      const p = die.instance.pose;
      p.press.ty = -0.2 - 0.25 * melt;
      p.halfL.tz = -0.16 - 0.2 * glide(t, 0, 0.25);
      p.halfR.tz = 0.16 + 0.2 * glide(t, 0, 0.25);
      die.style.channels.mould = (1.4 + 2.2 * burst + 0.4 * Math.sin(time * 19)) * (1 - cold);
      die.style.channels.seam = (0.6 + 5 * burst + 1.5 * melt) * (1 - cold);
      die.style.channels.eye = 1.1 * (1 - melt) * (0.5 + 0.5 * Math.sin(time * 47));
      die.style.flash = 0.85 * clamp(1 - t / 0.22, 0, 1) * renderer.look.flashes;
      const shudder = 0.02 * (1 - sink) * Math.sin(time * 61);
      stand(die.instance, die.style, body.x + shudder, body.y, own.angle, -1.75 * sink);
      shade(body.x, body.y, die.shadow, 0.65 * (1 - sink));
      // The pour it goes down into: it spreads, then cools from the rim in and is gone.
      const wide = 2.6 * melt * (1 - cold);
      if (wide > 0.05) {
        slab(body.x, 0.016, body.y, wide, 0.012, wide, [1, 0.45, 0.1], 0.5 * (1 - cold), time * 0.2, SHAPES.hex);
        slab(body.x, 0.022, body.y, wide * 0.62, 0.012, wide * 0.62, [1, 0.85, 0.5], 2.0 * (1 - cold) * (1 - 0.6 * sink), -time * 0.3, SHAPES.hex);
      }
      lamp(body.x, 0.5, body.y, [3.4 * (1 - cold) + 3 * burst, 1.5 * (1 - cold) + 2 * burst, 0.3 * (1 - cold) + 0.8 * burst], 6);
      blocks(sim, dt);
      for (const strip of own.strips) {
        const to = { x: strip.x + Math.cos(strip.angle) * strip.length, y: strip.y + Math.sin(strip.angle) * strip.length };
        line(strip.x, 0.016, strip.y, to.x, 0.016, to.y, RULES.pour.width * 2, [1, 0.45, 0.1], 0.3 * (1 - glide(t, 0, 1.2)), 0.01);
      }
      if (kit.crossed(0.02)) {
        kit.sparks(body.x, 0.7, body.y, [1, 0.92, 0.7], 44, 4.6);
        kit.flash(body.x, 0.8, body.y, [3.6, 2.4, 1.0], 8, 0.4);
      }
      for (const when of [0.6, 1.05, 1.5, 1.95]) {
        if (kit.crossed(when)) {
          kit.sparks(body.x + Math.cos(when * 9) * 0.6, 0.2, body.y + Math.sin(when * 9) * 0.6, [1, 0.6, 0.18], 16, 2.8);
          kit.shake(0.14, 0.5);
        }
      }
      if (kit.crossed(LENGTH - 1.1)) {
        kit.motes(body.x, 0.05, body.y, 0.9, [1, 0.55, 0.15], 36, 1.2);
      }
    }

    // In the Archive (render/showcase.js): its mould a little open.
    const portrait = {
      height: 1.7,
      shadow: die.shadow,
      pieces: [[die.instance, die.style]],
      pose(time) {
        const open = 0.5 + 0.5 * Math.sin(time * 0.8);
        die.instance.pose.press.ty = 0;
        die.instance.pose.halfL.tz = -0.16 * open;
        die.instance.pose.halfR.tz = 0.16 * open;
        die.style.channels.mould = 0.2 + open;
        die.style.channels.seam = 0.25;
        die.style.channels.eye = 1.1;
        die.style.flash = 0;
      },
    };

    return { model: die, film, fight, death, portrait };
  };
})();
