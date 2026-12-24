(function () {
  "use strict";
  const RC = globalThis.RC;
  const { clamp } = RC.core.math;
  const { rgb } = RC.render.draw;
  const { BOSS_RULES } = RC.data.bosses;
  const { HOSTILES } = RC.data.v3;

  // Where on a body a hit is seen, and the colours of one that counted and one that did not.
  const HIT_HEIGHT = 0.56;
  const WHITE_HOT = [1, 0.92, 0.72];
  const DULL = [0.5, 0.55, 0.62];

  // Draws a boss in its fight and as it dies, and plays its film (BOSS_PLAN.md 5.5, 5.6). Each
  // boss's model, its film, how it is drawn fighting and how it dies are in
  // render/bosses/<id>.js, made with the stage kit (render/stage.js) and set on the stage of
  // that boss's own ground.
  //
  // A hit that counts is seen the same way on every boss: a burst of white-hot sparks off the
  // side of it the frame is on, a flash of light, and `kit.hit` (1 as it lands, 0 a moment
  // later), which each boss shows on its own body. A hit it shrugs off throws a few dull sparks
  // and nothing else.
  //
  // A film is the one the owner approved: FILMS says which stretch of the film's own seconds
  // that cut kept. It comes up from black over FADE, cuts to black at its end, and the black is
  // held for BLACK before the fight is seen. It has a clock of its own, because the sim is held
  // for as long as it plays (sim.isFilmPlaying).
  const FILMS = {
    riser: { from: 0, to: 9.04 },
    blackheat: { from: 0, to: 8.8 },
    assay: { from: 0, to: 14.68 },
    die: { from: 0, to: 7.9 },
    mill: { from: 0, to: 19.78 },
    swarf: { from: 0, to: 9.7 },
    salamander: { from: 0.6, to: 8.68 },
  };
  const FADE = 0.8;
  const BLACK = 0.9;
  // The films were made with a softer glow than the game's own; these are put back when one ends.
  const FILM_LOOK = { emissiveBoost: 3.4, bloomStrength: 0.3 };
  const KEPT = ["emissiveBoost", "bloomStrength", "exposure", "vignette"];

  function createBosses(renderer, sim, eyeFov, draw) {
    const kit = RC.render.createStage(renderer);
    kit.hit = 0;
    // For a boss's death, which is drawn by how long it has been dying: whether that clock has
    // just passed `when`, so that what happens once in it happens once.
    kit.was = -1;
    kit.now = -1;
    kit.crossed = (when) => kit.was < when && kit.now >= when;
    // For a boss's death: sparks thrown from a point, a flash of light there, a knock to the view.
    kit.sparks = (x, y, z, color, count, speed, up = 0.6) => draw.sparks(renderer.worldParticles, x, y, z, color, count, speed, 0, up, 0);
    kit.flash = (x, y, z, color, radius, life) => draw.flash(x, y, z, color, radius, life);
    kit.shake = (amount, cap) => draw.shake(amount, cap);
    kit.motes = (x, y, z, spread, color, count, rise) => draw.motes(x, y, z, spread, color, count, rise);
    const parts = {};
    const partOf = (id) => {
      if (!parts[id]) {
        if (!RC.render.bossParts[id]) {
          throw new Error(`The boss "${id}" has nothing to draw it.`);
        }
        parts[id] = RC.render.bossParts[id](kit);
      }
      return parts[id];
    };
    // film.id: the boss whose film is playing, or null. film.time: where it is, in its own seconds.
    const film = { id: null, time: 0, kept: null };

    function end() {
      const id = film.id;
      Object.assign(renderer.look, film.kept);
      film.id = null;
      // For what plays a film's sound (js/audio/boss-audio.js).
      sim.emit("filmEnded", { id });
      sim.finishFilm();
    }

    sim.on("bossFilm", ({ id }) => {
      if (!sim.v3.films) {
        return;
      }
      kit.set(sim.groundStage(sim.state.boss.ground));
      film.id = id;
      film.time = FILMS[id].from;
      film.kept = Object.fromEntries(KEPT.map((key) => [key, renderer.look[key]]));
      Object.assign(renderer.look, FILM_LOOK);
      sim.emit("filmBegan", { id, from: FILMS[id].from, to: FILMS[id].to });
    });
    // Toward the frame from a body, as far as the body is wide: where a hit on it is seen.
    const struck = (body) => {
      const { player } = sim.state;
      const away = Math.hypot(player.x - body.x, player.y - body.y) || 1;
      const out = Math.min(body.size, away * 0.5);
      return { x: body.x + ((player.x - body.x) / away) * out, y: body.y + ((player.y - body.y) / away) * out, dx: (player.x - body.x) / away, dy: (player.y - body.y) / away };
    };
    sim.on("bossHurt", ({ id, x, y, taken }) => {
      const at = struck({ x, y, size: HOSTILES[id].size });
      const count = clamp(Math.round(6 + taken / 5), 8, 28);
      draw.sparks(renderer.worldParticles, at.x, HIT_HEIGHT, at.y, WHITE_HOT, count, 3.4, at.dx, 0.35, at.dy);
      draw.sparks(renderer.worldParticles, at.x, HIT_HEIGHT, at.y, rgb(HOSTILES[id].color), Math.ceil(count / 2), 2.2, at.dx, 0.5, at.dy);
      draw.flash(at.x, HIT_HEIGHT, at.y, [2.6, 1.9, 1.0], 3.2, 0.12);
    });
    sim.on("bossShrugged", ({ body }) => {
      const at = struck(body);
      draw.sparks(renderer.worldParticles, at.x, HIT_HEIGHT, at.y, DULL, 4, 1.6, at.dx, 0.2, at.dy);
    });
    // The kill: the view is knocked, wherever the frame stands.
    sim.on("bossDying", () => {
      draw.shake(0.5, 0.9);
    });
    // A run left in the middle of a film: the film is dropped, and everything that follows one is told.
    sim.on("runReset", () => {
      if (film.id) {
        const id = film.id;
        Object.assign(renderer.look, film.kept);
        film.id = null;
        sim.emit("filmEnded", { id });
      }
    });

    const api = {
      kit,
      partOf,
      get filming() {
        return film.id !== null;
      },
      get film() {
        return film;
      },
      // How black the picture is, 0 to 1.
      get black() {
        if (!film.id) {
          return 0;
        }
        const { from, to } = FILMS[film.id];
        return film.time >= to ? 1 : 1 - clamp((film.time - from) / FADE, 0, 1);
      },
      skip() {
        if (film.id) {
          end();
        }
      },
      // Called every frame before the camera is chosen.
      update(frameDt) {
        if (!film.id) {
          return;
        }
        film.time += frameDt;
        if (film.time >= FILMS[film.id].to + BLACK) {
          end();
          return;
        }
        // `time` is the film's own; `since` is seconds since its cut began.
        sim.emit("filmClock", { id: film.id, time: film.time, since: film.time - FILMS[film.id].from, cut: film.time >= FILMS[film.id].to });
      },
      // The film's own lens, in place of the frame's.
      aim() {
        const { wander } = kit;
        const time = Math.min(film.time, FILMS[film.id].to);
        const shot = partOf(film.id).film.shot(time);
        const eye = kit.W(shot.eye[0], shot.eye[2]);
        let yaw = kit.stage.facing + (shot.yaw || 0);
        let pitch = shot.pitch || 0;
        if (shot.at) {
          const to = kit.W(shot.at[0], shot.at[2]);
          yaw = Math.atan2(to.y - eye.y, to.x - eye.x);
          pitch = Math.atan2(shot.at[1] - shot.eye[1], Math.hypot(to.x - eye.x, to.y - eye.y));
        }
        const held = shot.hand || 0;
        renderer.setLens(eyeFov * (shot.lens || 1));
        renderer.setCamera({
          x: eye.x,
          y: shot.eye[1] + 0.006 * held * wander(time, 4.1),
          z: eye.y,
          yaw: yaw + 0.006 * held * wander(time, 1),
          pitch: pitch + 0.004 * held * wander(time, 2.3),
          roll: (shot.roll || 0) + 0.003 * held * wander(time, 5.7),
        });
      },
      // What the Archive shows of a boss (render/showcase.js): { height, shadow, pieces, pose }.
      portrait(id) {
        const { portrait } = partOf(id);
        if (!portrait) {
          throw new Error(`The boss "${id}" has no portrait.`);
        }
        return portrait;
      },
      // Called every frame once the scene has set its own look: the film's picture, or the boss
      // as it fights.
      draw(dt, time) {
        if (film.id) {
          const part = partOf(film.id);
          const at = Math.min(film.time, FILMS[film.id].to);
          part.film.cast?.(at);
          part.film.draw(at);
          return;
        }
        const { boss } = sim.state;
        if (boss && sim.state.running) {
          kit.set(sim.groundStage(boss.ground));
          kit.hit = clamp(1 - (sim.state.time - boss.hitAt) / BOSS_RULES.hitShown, 0, 1) * renderer.look.flashes;
          const part = partOf(boss.id);
          if (boss.phase === "dying") {
            kit.now = boss.clock;
            part.death(sim, boss, boss.clock, time, dt);
            kit.was = boss.clock;
          } else {
            kit.was = -1;
            part.fight(sim, boss, time, dt);
          }
        }
      },
    };
    return api;
  }

  RC.render.createBosses = createBosses;
})();
