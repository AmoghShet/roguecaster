(function () {
  "use strict";
  const RC = globalThis.RC;

  // The Assay: its model, and its film as the owner approved it. Both are drawn with the stage
  // kit (render/stage.js), on the stage of its own ground. How it is drawn in a fight is added
  // below the film.
  RC.render.bossParts = RC.render.bossParts || {};
  RC.render.bossParts.assay = function (kit) {
    const {
      stage, W, heading, at, way, side, ease, mix, clamp, INK, IRON, STEEL, BONE, EMBER, TEAL, PALE, WALL, style, ring,
      stand, slab, shade, outline, line, light, lamp, beam, dart, take, jolt, shaken, mood, drift, glide, settle, through, wander, ripple,
      mat4, SHAPES, HALF_PI, TAU, defineRig, createRigInstance, updateRig, emitRig, renderer,
    } = kit;
    const assay = (() => {
      const frame = RC.render.rigs.frame;
      const arms = defineRig({
        joints: [{ name: "root", pos: [0, 0, 0] }],
        parts: [
          { joint: "root", shape: "cube", size: [0.34, 0.06, 0.06], offset: [0.24, 0.66, 0.13], rot: [0, -0.3, -0.12], color: "armor" },
          { joint: "root", shape: "cube", size: [0.3, 0.06, 0.06], offset: [0.26, 0.66, -0.12], rot: [0, 0.45, -0.12], color: "armor" },
          { joint: "root", shape: "cube", size: [0.5, 0.075, 0.06], offset: [0.52, 0.66, 0.04], color: "steel" },
          { joint: "root", shape: "cube", size: [0.16, 0.11, 0.07], offset: [0.3, 0.64, 0.04], color: "plate" },
          { joint: "root", shape: "cube", size: [0.05, 0.035, 0.065], offset: [0.76, 0.66, 0.04], color: "glow", emissive: 1.1, channel: "sight" },
        ],
      });
      const look = style({
        armor: [0.07, 0.07, 0.085], plate: [0.04, 0.04, 0.05], frame: [0.025, 0.025, 0.03], steel: [0.2, 0.2, 0.23], glow: PALE, visor: PALE,
        blade: [0.5, 0.55, 0.6], accent: PALE, brace: PALE, mask: [0.04, 0.04, 0.05], core: [0.34, 0.42, 0.48],
      }, { sight: 1 });
      for (const channel of frame.rig.channels) {
        look.channels[channel] = look.channels[channel] ?? 0.9;
      }
      look.channels.eye = 0.5;
      const copy = () => ({ body: createRigInstance(frame.rig), arms: createRigInstance(arms), gait: 0 });
      return { frame, copies: [copy(), copy(), copy()], look, shadow: frame.shadow };
    })();

    const film = {
      length: 15.2,
      POV: 3.4,
      PACE: 2.0,
      STOP: 1.6,
      AIM: 1.05,
      LAST: 1.4,
      EYE: { f: 6.8, s: 1.3 },
      CAST: [{ up: 0.8, long: 2.3, look: 6.4, go: 7.2 }, { up: 7.3, long: 1.4, look: 8.7, go: 9.2 }, { up: 9.3, long: 1.4, look: 10.7, go: 11.2 }],
      // The trail, from where they are cast to the lens: each point with how far along it is.
      TRAIL: (() => {
        const points = [];
        for (let i = 0; i <= 340; i += 1) {
          const f = i * 0.02;
          const k = clamp((f - 1.5) / 2.1, 0, 1);
          const s = 1.3 * k * k * (3 - 2 * k);
          points.push({ f, s, far: i ? points[i - 1].far + Math.hypot(0.02, s - points[i - 1].s) : 0 });
        }
        return points;
      })(),
      // How far along the trail it halts: where the two shots were made (f = 1.1 and f = 3.9),
      // and where it stops in front of the lens.
      halts() {
        return [1.1, this.TRAIL.find((point) => point.f >= 3.9).far, this.TRAIL[this.TRAIL.length - 1].far - 1.6];
      },
      place(far) {
        const points = this.TRAIL;
        const found = points.findIndex((point) => point.far >= far);
        const i = found < 0 ? points.length - 1 : Math.max(1, found);
        const k = clamp((far - points[i - 1].far) / (points[i].far - points[i - 1].far), 0, 1);
        return { f: mix(points[i - 1].f, points[i].f, k), s: mix(points[i - 1].s, points[i].s, k), heading: Math.atan2(points[i].s - points[i - 1].s, points[i].f - points[i - 1].f) };
      },
      // When the i-th comes to each halt. It stands STOP seconds at the first two; it does not leave the last.
      comes(i) {
        let clock = this.CAST[i].go;
        let far = 0;
        return this.halts().map((halt) => {
          const arrive = clock + (halt - far) / this.PACE;
          clock = arrive + this.STOP;
          far = halt;
          return arrive;
        });
      },
      // How far along the trail the i-th has got.
      gone(i, t) {
        const halts = this.halts();
        const comes = this.comes(i);
        for (let n = 0; n < halts.length; n += 1) {
          if (t < comes[n]) {
            return halts[n] - (comes[n] - Math.max(t, n ? comes[n - 1] + this.STOP : this.CAST[i].go)) * this.PACE;
          }
          if (n === halts.length - 1 || t < comes[n] + this.STOP) {
            return halts[n];
          }
        }
        throw new Error("The trail has an end.");
      },
      draw(t) {
        const whole = this.TRAIL[this.TRAIL.length - 1].far;
        const halts = this.halts();
        const end = this.comes(0)[2] + this.LAST;
        mood({ site: 0.12, ambient: [0.008, 0.011, 0.014], fog: 0.11, haze: [0.012, 0.02, 0.026], exposure: t >= end ? 9 : 1.15 });
        if (t < this.POV) {
          const far = W(-9, 0);
          const near = W(6, 0);
          line(far.x, 0.014, far.y, near.x, 0.014, near.y, 0.018, PALE, 0.05);
        } else {
          // The prints come up from the lens back to it, and each is worn fainter by every one that treads it.
          for (let n = 0, far = 0.34; far < whole - 0.3; n += 1, far += 0.275) {
            const at = this.place(far);
            const off = (n % 2 ? 1 : -1) * 0.085;
            const here = W(at.f - Math.sin(at.heading) * off, at.s + Math.cos(at.heading) * off);
            const from = 4.0 + 2.0 * (1 - far / whole);
            const trod = [0.65, 0.23, 0.12].reduce((sum, part, i) => sum + part * clamp((this.gone(i, t) - far + 0.1) / 0.25, 0, 1), 0);
            slab(here.x, 0.01, here.y, 0.15, 0.008, 0.06, PALE, 0.4 * ease(t, from, from + 0.15) * (1 - trod), -(stage.facing + at.heading));
          }
        }
        this.CAST.forEach((each, i) => {
          const since = t - each.up;
          if (since < -0.5) {
            return;
          }
          const rise = -0.98 * (1 - ease(since, 0, each.long));
          const far = this.gone(i, t);
          const at = this.place(far);
          const comes = this.comes(i);
          // At the two places a shot was made it turns north, holds the thin line, shoots, and turns back.
          const aside = glide(t, comes[0], comes[0] + 0.35) - glide(t, comes[0] + 1.3, comes[0] + this.STOP) + glide(t, comes[1], comes[1] + 0.35) - glide(t, comes[1] + 1.3, comes[1] + this.STOP);
          const shots = [comes[0] + this.AIM, comes[1] + this.AIM, comes[2] + this.LAST];
          const aims = [comes[0] + 0.35, comes[1] + 0.35, comes[2] + 0.3];
          const stopped = far === halts[0] || far === halts[1] || far === halts[2];
          const look = glide(t, each.look, each.look + 0.35);
          const last = shots.reduce((when, shot) => (t >= shot ? shot : when), -9);
          const aiming = aims.reduce((most, from, n) => Math.max(most, ease(t, from, shots[n]) - ease(t, shots[n] + 0.1, shots[n] + 0.3)), 0);
          const here = W(at.f, at.s);
          const copy = assay.copies[i];
          assay.frame.animate(copy.body, { time: t + i, gait: (far / 0.55) * Math.PI, walk: far > 0 && !stopped ? 1 : 0, pace: 0.45, hip: 0, backing: false, lean: [0.03, 0], kick: 0.14 * Math.exp(-(t - last) * 8), brace: 0, knock: [0, 0], twist: 0 });
          copy.body.pose.head.rz += -0.62 * (1 - look);
          // Near the lens its lights are turned down, or they fill the picture with white.
          const near = 1 - 0.85 * ease(far, whole - 3.6, whole - 1.6);
          assay.look.channels.eye = 0.08 + 0.55 * look * near;
          assay.look.channels.sight = (0.06 + 0.5 * look) * near + 0.5 * aiming;
          const yaw = stage.facing + at.heading - HALF_PI * aside;
          stand(copy.body, assay.look, here.x, here.y, yaw, rise);
          stand(copy.arms, assay.look, here.x, here.y, yaw, rise);
          shade(here.x, here.y, assay.shadow, 0.6 * ease(since, 0.5, each.long));
          // The floor it comes up through: pale squares that open, and close when it is out.
          const open = ease(since, -0.5, 0.2) - ease(since, each.long - 0.3, each.long + 0.4);
          if (open > 0) {
            const hole = W(0, 0);
            outline(hole.x, hole.y, 0.94, PALE, 0.12 * open);
            outline(hole.x, hole.y, 0.6 + 0.3 * ease(since, -0.5, each.long - 0.3), PALE, 0.07 * open);
          }
          lamp(here.x, 0.3, here.y, [0.2 * open + 0.1 * look, 0.26 * open + 0.13 * look, 0.31 * open + 0.16 * look], 2.8);
          // The shot that was made here, made again: a thin line first, and then the shot.
          for (let n = 0; n < 3; n += 1) {
            if (t <= aims[n] || t >= shots[n] + 0.1) {
              continue;
            }
            const spot = this.place(halts[n]);
            const loosed = t >= shots[n];
            const thin = 0.2 + 0.4 * ease(t, aims[n], shots[n]);
            if (n < 2) {
              const from = W(spot.f, spot.s - 0.8);
              const to = W(spot.f, spot.s - 13.4);
              line(from.x, 0.66, from.y, to.x, 0.66, to.y, loosed ? 0.03 : 0.012, PALE, loosed ? 1.2 : thin);
              if (loosed) {
                light(spot.f, spot.s - 0.9, 0.7, [3, 3.8, 4.4], 6);
                light(spot.f, spot.s - 13, 0.7, [2, 2.5, 3], 5);
              }
            } else {
              // The last is at the lens. A line that comes straight at the lens is seen end on,
              // as a point: so it is a light at the muzzle that grows, and then the picture goes white.
              const from = W(spot.f + 0.8, spot.s);
              const grown = ease(t, aims[n], shots[n]);
              lamp(from.x, 0.66, from.y, loosed ? [9, 11, 12.5] : [0.1 * grown, 0.125 * grown, 0.14 * grown], loosed ? 9 : 1.1);
            }
          }
        });
        // A pale light far behind them, so that they stand dark against it.
        light(-7.0, 0, 0.8, [0.7, 0.95, 1.2], 5.5);
        drift(-1.5, 0, 3.2, 1.3, 30, [0.7, 0.85, 1], 0.35, t, 0.05);
      },
      shot(t) {
        if (t < this.POV) {
          return take(t, [{ until: this.POV, eye: [[2.1, 0.2, 0.95], [1.85, 0.34, 0.8]], at: [[0, 0.25, 0], [0, 0.6, 0]], lens: 0.8 }]);
        }
        const kick = this.CAST.reduce((sum, each, i) => sum + jolt(t, this.comes(i)[0] + this.AIM, 0.008) + jolt(t, this.comes(i)[1] + this.AIM, 0.012), 0);
        return shaken({ eye: [this.EYE.f, 0.62, this.EYE.s], at: [0.8, 0.44, 0], lens: 0.64 }, kick);
      },
    };

    // In a fight (sim/bosses/assay.js): each cast where the frame was, coming up through pale
    // squares, walking as the frame walked, and the thin line before each shot it makes again.
    //
    // That the casts are the frame's own past has to be seen, not worked out. So the frame's
    // path is drawn where it walked: a pale thread on the floor from its feet back to the last
    // cast, an arrowhead on it every STAMP seconds pointing the way the frame faced there, and a
    // bar where it fired, along the shot. Each cast walks that thread, arrowhead by arrowhead,
    // and fires from each bar as it comes to it. All of it is flat on the floor: nothing of it
    // stands between the frame and what it is shooting at. A mark goes out when the last cast
    // has been over it.
    const RULES = RC.data.bosses.ASSAY_RULES;
    const STAMP = 0.5;
    const TRAIL = [0.3, 0.42, 0.5];
    const gaits = [0, 0, 0];

    // `fade` dims all of it.
    function echoes(state, own, fade) {
      const { record, shots, casts } = own;
      const delays = casts.filter((cast) => cast.mode === "up" || cast.mode === "rise").map((cast) => cast.delay);
      if (!delays.length || record.length < 2) {
        return;
      }
      const span = Math.max(...delays);
      const oldest = state.time - span;
      // Plainer the nearer a cast is to it.
      const glow = (time) => (0.05 + 0.2 * clamp((state.time - time) / span, 0, 1)) * fade;
      let from = null;
      for (let i = 0; i < record.length; i += 6) {
        const point = record[i];
        if (point.time < oldest) {
          continue;
        }
        if (from && Math.hypot(point.x - from.x, point.y - from.y) > 0.02) {
          line(from.x, 0.016, from.y, point.x, 0.016, point.y, 0.022, TRAIL, glow(point.time));
        }
        from = point;
      }
      let last = null;
      for (let stamp = Math.floor(state.time / STAMP) * STAMP; stamp > oldest; stamp -= STAMP) {
        const point = record.find((each) => each.time >= stamp);
        if (!point || (last && Math.hypot(point.x - last.x, point.y - last.y) < 0.35)) {
          continue;
        }
        last = point;
        const cos = Math.cos(point.angle);
        const sin = Math.sin(point.angle);
        const tip = { x: point.x + cos * 0.2, y: point.y + sin * 0.2 };
        for (const flank of [-1, 1]) {
          line(point.x - cos * 0.12 - sin * 0.2 * flank, 0.018, point.y - sin * 0.12 + cos * 0.2 * flank, tip.x, 0.018, tip.y, 0.035, TRAIL, 1.5 * glow(stamp));
        }
      }
      let fired = null;
      for (const shot of shots) {
        if (shot.time < oldest || (fired && shot.time - fired.time < 0.35 && Math.hypot(shot.x - fired.x, shot.y - fired.y) < 0.3)) {
          continue;
        }
        fired = shot;
        const cos = Math.cos(shot.angle);
        const sin = Math.sin(shot.angle);
        line(shot.x + cos * 0.25, 0.02, shot.y + sin * 0.25, shot.x + cos * 0.95, 0.02, shot.y + sin * 0.95, 0.035, PALE, 2 * glow(shot.time));
        line(shot.x + cos * 0.25 - sin * 0.16, 0.02, shot.y + sin * 0.25 + cos * 0.16, shot.x + cos * 0.25 + sin * 0.16, 0.02, shot.y + sin * 0.25 - cos * 0.16, 0.035, PALE, 2 * glow(shot.time));
      }
    }

    function fight(sim, boss, time) {
      const { state } = sim;
      echoes(state, boss.own, 1);
      boss.own.casts.forEach((cast, i) => {
        if (cast.mode === "wait" || cast.mode === "down") {
          gaits[i] = cast.walked;
          return;
        }
        const rising = cast.mode === "rise";
        const rise = rising ? -0.98 * (1 - ease(cast.clock, 0, 1)) : 0;
        const moved = cast.walked - gaits[i];
        gaits[i] = cast.walked;
        const copy = assay.copies[i];
        assay.frame.animate(copy.body, { time: time + i, gait: (cast.walked / 0.55) * Math.PI, walk: moved > 0.001 ? 1 : 0, pace: 0.45, hip: 0, backing: false, lean: [0.03, 0], kick: 0, brace: 0, knock: [0, 0], twist: 0 });
        const aiming = cast.aims.reduce((most, aim) => Math.max(most, 1 - clamp((aim.fireAt - state.time) / RULES.aim, 0, 1)), 0);
        assay.look.channels.eye = rising ? 0.08 : 0.63;
        assay.look.channels.sight = rising ? 0.06 : 0.3 + 0.7 * aiming;
        assay.look.flash = cast.body && cast.body.flash > 0 ? 0.6 * kit.hit : 0;
        stand(copy.body, assay.look, cast.x, cast.y, cast.angle, rise);
        stand(copy.arms, assay.look, cast.x, cast.y, cast.angle, rise);
        shade(cast.x, cast.y, assay.shadow, rising ? 0.6 * ease(cast.clock, 0.3, 1) : 0.6);
        if (rising) {
          const open = ease(cast.clock, 0, 0.3) - ease(cast.clock, 0.8, 1);
          outline(cast.x, cast.y, 0.94, PALE, 0.12 * open);
          outline(cast.x, cast.y, 0.6 + 0.3 * cast.clock, PALE, 0.07 * open);
        }
        lamp(cast.x, 0.3, cast.y, [0.1, 0.13, 0.16], 2.8);
        for (const aim of cast.aims) {
          const from = { x: aim.x + Math.cos(aim.angle) * 0.8, y: aim.y + Math.sin(aim.angle) * 0.8 };
          const to = { x: aim.x + Math.cos(aim.angle) * aim.length, y: aim.y + Math.sin(aim.angle) * aim.length };
          const thin = 0.2 + 0.4 * (1 - clamp((aim.fireAt - state.time) / RULES.aim, 0, 1));
          line(from.x, 0.66, from.y, to.x, 0.66, to.y, aim.fired ? 0.03 : 0.012, PALE, aim.fired ? 1.2 : thin);
          if (aim.fired) {
            lamp(from.x, 0.7, from.y, [3, 3.8, 4.4], 6);
          }
        }
      });
      assay.look.flash = 0;
    }

    // Dying (sim/bosses.js): every cast that stands stops where it is, its lights flare, and it
    // goes back down into the floor through the pale square it came up by. The thread and the
    // figures go out with them.
    const LENGTH = RC.data.bosses.BOSSES.assay.death;
    function death(sim, boss, t, time) {
      const { state } = sim;
      const fade = 1 - glide(t, 0.2, 1.6);
      echoes(state, boss.own, fade);
      const flare = clamp(1 - t / 0.6, 0, 1);
      const down = glide(t, 0.9, LENGTH - 0.3);
      boss.own.casts.forEach((cast, i) => {
        if (cast.mode !== "up" && cast.mode !== "rise") {
          return;
        }
        const copy = assay.copies[i];
        assay.frame.animate(copy.body, { time: time + i, gait: 0, walk: 0, pace: 0.45, hip: 0, backing: false, lean: [0.03 + 0.25 * down, 0], kick: 0, brace: 0, knock: [0.5 * flare * Math.sin(t * 40 + i), 0], twist: 0 });
        assay.look.channels.eye = 0.63 * (1 - down) + 2.4 * flare;
        assay.look.channels.sight = 0.3 * (1 - down) + 2.4 * flare;
        assay.look.flash = 0.85 * clamp(1 - t / 0.22, 0, 1) * renderer.look.flashes;
        stand(copy.body, assay.look, cast.x, cast.y, cast.angle, -1.02 * down);
        stand(copy.arms, assay.look, cast.x, cast.y, cast.angle, -1.02 * down);
        shade(cast.x, cast.y, assay.shadow, 0.6 * (1 - down));
        const open = ease(t, 0.5, 1.0) - ease(t, LENGTH - 0.5, LENGTH);
        outline(cast.x, cast.y, 0.94, PALE, 0.5 * open);
        outline(cast.x, cast.y, 0.6 + 0.12 * Math.sin(t * 9), PALE, 0.25 * open);
        lamp(cast.x, 0.5, cast.y, [0.5 + 3 * flare, 0.65 + 3.8 * flare, 0.8 + 4.4 * flare].map((v) => v * (1 - down)), 4);
        if (kit.crossed(0.02)) {
          kit.sparks(cast.x, 0.6, cast.y, PALE, 26, 3.6);
          kit.flash(cast.x, 0.7, cast.y, [2.4, 3.0, 3.6], 6, 0.35);
        }
        if (kit.crossed(LENGTH - 0.6)) {
          kit.motes(cast.x, 0.05, cast.y, 0.4, PALE, 18, 1.0);
        }
      });
      assay.look.flash = 0;
    }

    // In the Archive (render/showcase.js): one cast, standing.
    const portrait = {
      height: 1.05,
      shadow: assay.shadow,
      pieces: [[assay.copies[0].body, assay.look], [assay.copies[0].arms, assay.look]],
      pose(time) {
        assay.frame.animate(assay.copies[0].body, { time, gait: 0, walk: 0, pace: 0.45, hip: 0, backing: false, lean: [0.03, 0], kick: 0, brace: 0, knock: [0, 0], twist: 0 });
        assay.look.channels.eye = 0.63;
        assay.look.channels.sight = 0.6;
        assay.look.flash = 0;
      },
    };

    return { model: assay, film, fight, death, portrait };
  };
})();
