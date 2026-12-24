(function () {
  "use strict";
  const RC = globalThis.RC;

  // The Swarf: its model, and its film as the owner approved it. Both are drawn with the stage
  // kit (render/stage.js), on the stage of its own ground. How it is drawn in a fight is added
  // below the film.
  RC.render.bossParts = RC.render.bossParts || {};
  RC.render.bossParts.swarf = function (kit) {
    const {
      stage, W, heading, at, way, side, ease, mix, clamp, INK, IRON, STEEL, BONE, EMBER, TEAL, PALE, WALL, style, ring,
      stand, slab, shade, outline, line, light, lamp, beam, dart, take, jolt, shaken, mood, drift, glide, settle, through, wander, ripple,
      mat4, SHAPES, HALF_PI, TAU, defineRig, createRigInstance, updateRig, emitRig, renderer,
    } = kit;
    const swarf = (() => {
      let seed = 7;
      const dice = () => {
        seed = (seed * 16807) % 2147483647;
        return seed / 2147483647;
      };
      const shards = Array.from({ length: 240 }, (_, i) => ({
        along: dice() * 2 - 1, across: dice() * 2 - 1, high: 0.12 + dice() * 1.0, turn: dice() * TAU, rate: (dice() - 0.5) * 5, lag: dice() * 0.45,
        size: 0.045 + dice() * 0.05, hot: i % 9 === 0, order: dice(),
      }));
      return { shards, fallen: [] };
    })();

    const film = {
      length: 10.2,
      G: { f: 0.4, s: 0.3 },
      LENS: { f: 3.3, s: 0.45 },
      ANGER: 6.4,
      DRAW: 8.6,
      LUNGE: 9.5,
      PACE: 8,
      // The arms it puts out at the lens: when, how far of the way, and on which side of it.
      // Each is a line of its own filings and runs past the lens close by on its own side, so in
      // the picture it grows as it comes and goes out at the edge, the way a hand reaching for
      // the lens does. They come oftener and reach further as it goes on.
      LASHES: Array.from({ length: 16 }, (_, i) => {
        const dice = (k) => {
          const x = Math.sin(i * 12.9898 + k * 78.233) * 43758.5453;
          return x - Math.floor(x);
        };
        const k = i / 15;
        return { born: 6.8 + 2.3 * k ** 0.7 + 0.05 * dice(1), reach: Math.min(1, 0.5 + 0.62 * k), round: (i * 2.399 + 0.6 * dice(3)) % TAU, ring: 0.24 + 0.18 * dice(4) };
      }),
      // How far its turning has got, in seconds of its turning at rest: quicker as it angers, and it winds up through the draw.
      spun(t) {
        return t + 0.35 * Math.max(0, t - this.ANGER) ** 2 + 2.6 * Math.max(0, t - this.DRAW) ** 2;
      },
      body(t) {
        const aim = Math.atan2(this.LENS.s - this.G.s, this.LENS.f - this.G.f);
        const out = 0.7 * glide(t, 7.0, 9.4) + this.PACE * Math.max(0, t - this.LUNGE);
        return { f: this.G.f + Math.cos(aim) * out, s: this.G.s + Math.sin(aim) * out, aim, spear: 0, tight: ease(t, this.DRAW, this.LUNGE) - 2.2 * ease(t, this.LUNGE, this.LUNGE + 0.4), wind: ease(t, this.DRAW, this.LUNGE), anger: ease(t, this.ANGER, 8.8) };
      },
      draw(t) {
        const near = ease(t, this.LUNGE + 0.08, this.LUNGE + 0.24);
        mood({ site: 0.1, ambient: [0.01, 0.01, 0.014], fog: 0.1, haze: [0.01, 0.01, 0.014], exposure: 1.15 + 0.7 * near });
        const it = this.body(t);
        const cos = Math.cos(it.aim);
        const sin = Math.sin(it.aim);
        const eye = W(this.LENS.f, this.LENS.s);
        light(1.6, 0.9, 1.4, [0.8, 0.88, 1.05], 6.5);
        const formed = ease(t, 3.6, 5.6);
        const fire = formed * (1 + 0.6 * it.anger + 1.2 * it.wind + 2.5 * near);
        light(it.f, it.s, 0.8, [0.8 * fire, 0.36 * fire, 0.1 * fire], 3.6 + 1.6 * it.wind);
        swarf.shards.forEach((shard, n) => {
          const lie = { f: 1 + shard.along * 4.7, s: 0.5 + shard.across * 2.3 };
          // The first stands alone, a while before the rest.
          const wake = n === 17 ? 0.7 : 1.7 + shard.order * 1.1;
          const leave = 3.0 + shard.order * 1.4;
          const gone = ease(t, leave, leave + 1.0);
          const up = ease(t, leave + 0.5, leave + 1.1);
          const swirl = shard.turn + this.spun(t) * shard.rate * 0.55 * (1 - it.spear);
          const far = (0.95 + 0.07 * Math.sin(t * 1.6)) * (1 - 0.38 * it.tight) * Math.sqrt(Math.abs(shard.across));
          const round = { f: Math.cos(swirl) * far, s: Math.sin(swirl) * far };
          const long = { f: shard.along * 1.5, s: shard.across * 0.14 };
          const f = mix(lie.f, it.f + mix(round.f, long.f * cos - long.s * sin, it.spear), gone);
          const s2 = mix(lie.s, it.s + mix(round.s, long.f * sin + long.s * cos, it.spear), gone);
          const here = W(f, s2);
          const color = shard.hot ? EMBER : [0.36, 0.36, 0.41];
          const glow = shard.hot ? 0.12 + 0.6 * ease(t, wake, wake + 0.5) : 0;
          const stood = ease(t, wake + 0.2, wake + 0.75);
          if (stood < 1) {
            const to = Math.atan2(this.G.s - lie.s, this.G.f - lie.f);
            const turned = shard.turn + Math.atan2(Math.sin(to - shard.turn), Math.cos(to - shard.turn)) * ease(t, wake, wake + 0.3) + (t > wake - 0.25 && t < wake + 0.1 ? 0.25 * Math.sin(t * 80 + n) : 0);
            const long2 = shard.size * 2.6;
            const base = W(lie.f, lie.s);
            const dir = W(lie.f + Math.cos(turned), lie.s + Math.sin(turned));
            const tip = stood * HALF_PI;
            const reach = long2 * 0.5 * Math.cos(tip);
            beam(here.x - (dir.x - base.x) * reach, 0.012, here.y - (dir.y - base.y) * reach, here.x + (dir.x - base.x) * reach, 0.012 + Math.sin(tip) * long2, here.y + (dir.y - base.y) * reach, shard.size * 0.3, color, glow, shard.size * 0.2);
            return;
          }
          // Dragged over the floor, it strikes a line of sparks behind it until it lifts.
          const dragged = Math.sin(Math.PI * gone) * (1 - up);
          if (dragged > 0.02) {
            const back = Math.hypot(lie.f - f, lie.s - s2);
            const tail = W(f + ((lie.f - f) / back) * Math.min(back, 0.4 * dragged), s2 + ((lie.s - s2) / back) * Math.min(back, 0.4 * dragged));
            line(here.x, 0.008, here.y, tail.x, 0.008, tail.y, 0.007, [1, 0.5, 0.12], 0.75 * dragged);
          }
          const high = mix(shard.high * (0.75 + 0.25 * Math.sin(t * 1.8 + shard.turn)), 0.45 + shard.high * 0.25, it.spear);
          const heat = shard.hot ? 0.6 + 0.4 * it.anger + 0.6 * it.wind : 0;
          // Angry, it leans its point toward the lens and shakes; as it comes, it points straight at it.
          const y = mix(0.0, high, up);
          const lean = clamp(it.anger * (0.42 + 0.08 * Math.sin(t * 37 + n * 1.7)) + 0.1 * ease(t, this.LUNGE - 0.12, this.LUNGE + 0.05), 0, 1);
          const far2 = Math.hypot(eye.x - here.x, 0.38 - y, eye.y - here.y);
          const aim = [((eye.x - here.x) / far2) * lean, 1 - lean + ((0.38 - y) / far2) * lean, ((eye.y - here.y) / far2) * lean];
          const size = Math.hypot(aim[0], aim[1], aim[2]);
          const half = (shard.size * 1.1) / size;
          dart(here.x - aim[0] * half, y - aim[1] * half, here.y - aim[2] * half, here.x + aim[0] * half, y + aim[1] * half, here.y + aim[2] * half, shard.size, color, heat, swirl * 3 + t * 2);
        });
        // It puts arms out at the lens: a line of filings, point first, out, held shaking, and drawn back.
        for (const lash of this.LASHES) {
          const age = t - lash.born;
          if (age <= 0 || age >= 0.83) {
            continue;
          }
          const out = age < 0.28 ? 1 - (1 - age / 0.28) ** 2 : age < 0.53 ? 1 : (1 - (age - 0.53) / 0.3) ** 2;
          const across = Math.cos(lash.round);
          const up = Math.sin(lash.round);
          const from = { f: it.f + cos * 0.3 - sin * across * 0.45, s: it.s + sin * 0.3 + cos * across * 0.45, y: 0.5 + 0.3 * up };
          const to = { f: this.LENS.f - cos * 0.1 - sin * across * lash.ring, s: this.LENS.s - sin * 0.1 + cos * across * lash.ring, y: 0.37 + 0.55 * up * lash.ring };
          const point = (u) => {
            const along = u * out * lash.reach;
            const shake = 0.025 * u * Math.sin(u * 9 - t * 30 + lash.round);
            const here = W(mix(from.f, to.f, along) - sin * shake, mix(from.s, to.s, along) + cos * shake);
            return [here.x, mix(from.y, to.y, along) + 0.5 * shake, here.y];
          };
          for (let j = 0; j < 10; j += 1) {
            const [x0, y0, z0] = point(j / 10);
            const [x1, y1, z1] = point((j + 1) / 10);
            const hot = j >= 8;
            dart(x0, y0, z0, x1, y1, z1, 0.045, hot ? EMBER : [0.36, 0.36, 0.41], hot ? 0.85 : 0, j);
          }
        }
        const here = W(it.f, it.s);
        shade(here.x, here.y, 0.8 * formed, 0.6);
      },
      shot(t) {
        const shot = take(t, [
          { until: 3.0, eye: [[1.98, 0.065, 1.58], [1.82, 0.09, 1.46]], at: [[1.2, 0.03, 0.9], [1.2, 0.08, 0.9]], lens: 0.8 },
          { until: 5.8, eye: [[6.0, 1.4, 3.0], [5.5, 1.38, 2.8]], at: [[1.4, 0, 0.3], [0.7, 0.2, 0.3]] },
          { until: 9.8, eye: [[3.75, 0.3, 0.55], [this.LENS.f, 0.38, this.LENS.s]], at: [0.4, 0.62, 0.3] },
        ]);
        return t < 5.8 ? shot : shaken(shot, 0.0035 * ease(t, this.ANGER, 8.8) * Math.sin(t * 53) + jolt(t, this.LUNGE, 0.03));
      },
    };

    // In a fight (sim/bosses/swarf.js): as many filings as it has health left, turning about
    // where it is; what was cut away lying where it fell; and the line it will go down.
    const RULES = RC.data.bosses.SWARF_RULES;
    const COLD = [0.36, 0.36, 0.41];
    // Seconds a filing cut away takes to fly off and fall, and seconds it lies glowing after.
    const FLY = 0.45;
    const COOL = 1.4;
    const fallen = [];

    // What has been cut away: each filing flies off white-hot the way the shot was going, falls,
    // and lies where it fell, cooling. `sunk` (0 to 1) takes them all down into the floor.
    function litter(time, sunk) {
      for (const piece of fallen) {
        const age = time - piece.at;
        const flying = clamp(age / FLY, 0, 1);
        const heat = clamp(1 - (age - FLY) / COOL, 0, 1);
        const x = piece.fromX + (piece.x - piece.fromX) * flying;
        const z = piece.fromY + (piece.y - piece.fromY) * flying;
        const y = flying < 1 ? piece.high * (1 - flying) + 1.4 * flying * (1 - flying) : 0.012;
        const reach = piece.size * 1.3 * (1 - sunk);
        const color = [mix(0.3, 1, heat), mix(0.3, 0.7, heat), mix(0.34, 0.3, heat)];
        beam(x - Math.cos(piece.turn) * reach, y, z - Math.sin(piece.turn) * reach, x + Math.cos(piece.turn) * reach, y, z + Math.sin(piece.turn) * reach, piece.size * 0.3, color, 1.6 * heat, piece.size * 0.2);
      }
    }

    function fight(sim, boss, time) {
      const own = boss.own;
      const { body } = own;
      const { player } = sim.state;
      const share = clamp(boss.health / boss.maxHealth, 0, 1);
      const left = Math.max(1, Math.round(swarf.shards.length * share));
      // A fight begun afresh has nothing cut away yet.
      fallen.length = Math.min(fallen.length, swarf.shards.length - left);
      const away = Math.atan2(body.y - player.y, body.x - player.x);
      while (fallen.length < swarf.shards.length - left) {
        const shard = swarf.shards[swarf.shards.length - 1 - fallen.length];
        const thrown = away + shard.along * 1.1;
        const far = 0.5 + 0.9 * shard.order;
        fallen.push({
          fromX: body.x + shard.along * 0.3, fromY: body.y + shard.across * 0.3, high: shard.high,
          x: body.x + Math.cos(thrown) * far, y: body.y + Math.sin(thrown) * far, turn: shard.turn, size: shard.size, at: time,
        });
      }
      litter(time, 0);
      const wide = RC.sim.bosses.swarf.reach(boss) / RULES.most;
      const tight = own.mode === "draw" ? clamp(own.clock / RULES.warn, 0, 1) : own.mode === "lunge" ? 1 : 0;
      const angry = own.mode === "draw" || own.mode === "lunge" ? 1 : 0.25;
      for (let n = 0; n < left; n += 1) {
        const shard = swarf.shards[n];
        const swirl = shard.turn + time * shard.rate * (0.55 + 1.6 * tight);
        const far = (0.95 + 0.07 * Math.sin(time * 1.6)) * (1 - 0.38 * tight) * Math.sqrt(Math.abs(shard.across)) * wide;
        const x = body.x + Math.cos(swirl) * far;
        const z = body.y + Math.sin(swirl) * far;
        const y = shard.high * (0.75 + 0.25 * Math.sin(time * 1.8 + shard.turn)) * (0.5 + 0.5 * wide);
        // Its points lean toward the frame, more when it is about to come.
        const lean = angry * (0.42 + 0.08 * Math.sin(time * 37 + n * 1.7));
        const away = Math.hypot(player.x - x, 0.38 - y, player.y - z) || 1;
        const aim = [((player.x - x) / away) * lean, 1 - lean + ((0.38 - y) / away) * lean, ((player.y - z) / away) * lean];
        const half = (shard.size * 1.1) / Math.hypot(aim[0], aim[1], aim[2]);
        // Hit, all of it shows the blow.
        const struck = kit.hit;
        dart(x - aim[0] * half, y - aim[1] * half, z - aim[2] * half, x + aim[0] * half, y + aim[1] * half, z + aim[2] * half, shard.size, shard.hot ? EMBER : [mix(COLD[0], 1, 0.6 * struck), mix(COLD[1], 0.9, 0.6 * struck), mix(COLD[2], 0.7, 0.6 * struck)], (shard.hot ? 0.6 + 0.9 * tight : 0) + 0.5 * struck, swirl * 3 + time * 2);
      }
      const glow = share * (1 + 1.5 * tight) + 1.5 * kit.hit;
      lamp(body.x, 0.8, body.y, [0.8 * glow, 0.36 * glow, 0.1 * glow], 3.6);
      shade(body.x, body.y, 0.8 * wide, 0.6);
      if (own.line) {
        const { x, y, angle, length } = own.line;
        line(x, 0.014, y, x + Math.cos(angle) * length, 0.014, y + Math.sin(angle) * length, 0.07, EMBER, 0.15 + 0.6 * tight);
      }
    }

    // Dying (sim/bosses.js): what held it together lets go. Every filing left is thrown out from
    // where it was, white-hot, and rains down; they lie cooling, and go down into the floor.
    const LENGTH = RC.data.bosses.BOSSES.swarf.death;
    function death(sim, boss, t, time) {
      const { body } = boss.own;
      const sunk = glide(t, LENGTH - 0.7, LENGTH);
      litter(time, sunk);
      const left = swarf.shards.length - fallen.length;
      for (let n = 0; n < left; n += 1) {
        const shard = swarf.shards[n];
        const out = 0.9 + 2.6 * shard.order;
        const lift = 2.2 + 3.2 * shard.lag;
        const landing = (lift + Math.sqrt(lift * lift + 2 * 9 * shard.high)) / 9;
        const air = Math.min(t, landing);
        const x = body.x + Math.cos(shard.turn) * (0.2 + out * air);
        const z = body.y + Math.sin(shard.turn) * (0.2 + out * air);
        const y = t < landing ? Math.max(0.012, shard.high + lift * t - 4.5 * t * t) : 0.012;
        const heat = clamp(1 - (t - landing) / COOL, 0, 1) * (t < landing ? 1 : 0.8);
        const reach = shard.size * 1.2 * (1 - sunk);
        const spin = shard.turn + (t < landing ? t * shard.rate * 3 : landing * shard.rate * 3);
        const color = [mix(0.3, 1, heat), mix(0.3, 0.75, heat), mix(0.34, 0.35, heat)];
        beam(x - Math.cos(spin) * reach, y, z - Math.sin(spin) * reach, x + Math.cos(spin) * reach, y + (t < landing ? reach * Math.sin(spin * 2) : 0), z + Math.sin(spin) * reach, shard.size * 0.3, color, 1.8 * heat, shard.size * 0.2);
      }
      const glow = clamp(1 - t / 1.6, 0, 1);
      lamp(body.x, 0.8, body.y, [3.0 * glow, 1.5 * glow, 0.4 * glow], 5);
      if (kit.crossed(0.02)) {
        kit.sparks(body.x, 0.7, body.y, [1, 0.9, 0.65], 40, 4.6);
        kit.flash(body.x, 0.8, body.y, [3.4, 2.2, 0.9], 8, 0.4);
      }
    }

    return { model: swarf, film, fight, death, portrait: null };
  };
})();
